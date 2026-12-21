// Parser for the XML chat history files written by MSN Messenger 6/7 and
// Windows Live Messenger 8/9 ("My Received Files/<account>/History/*.xml").
//
// Shape of a file (one file per contact, many sessions inside):
//   <Log FirstSessionID="1" LastSessionID="12">
//     <Message Date="2006-03-04" Time="21:03:44" DateTime="2006-03-05T02:03:44.123Z" SessionID="1">
//       <From><User FriendlyName="Bob"/></From>
//       <To><User FriendlyName="Jon"/></To>
//       <Text Style="font-family:Arial; color:#0000FF; ">Salut</Text>
//     </Message>
//     <Join .../> <Leave .../> <Invitation .../> <InvitationResponse .../>
//   </Log>

export type MsnEventKind = "message" | "join" | "leave" | "invitation" | "invitationResponse";

// Only these CSS properties are ever kept from the (untrusted) Style attribute
export interface MsnTextStyle {
    color?: string;
    fontFamily?: string;
    fontWeight?: string;
    fontStyle?: string;
    textDecoration?: string;
}

export interface MsnEvent {
    kind: MsnEventKind;
    // Epoch ms, or null when the file carries no usable date for this event
    time: number | null;
    sessionId: number;
    from: string;
    to: string;
    text: string;
    style?: MsnTextStyle;
}

export interface MsnSession {
    id: number;
    start: number | null;
    events: MsnEvent[];
    messageCount: number;
}

export interface MsnLog {
    sessions: MsnSession[];
    participants: string[];
    messageCount: number;
    first: number | null;
    last: number | null;
    // True when the file was cut off (e.g. Messenger crashed) and was repaired
    repaired: boolean;
}

export interface MsnSearchHit {
    sessionId: number;
    eventIndex: number;
    time: number | null;
    from: string;
    snippet: string;
}

// ---- Decoding --------------------------------------------------------------

// Old logs are usually UTF-8 but some are UTF-16 (BOM) or legacy Windows-1252
// (French accents!). Try them in that order.
export const decodeLogBuffer = (buffer: ArrayBuffer): string => {
    const bytes = new Uint8Array(buffer);
    let text: string;

    if (bytes[0] === 0xff && bytes[1] === 0xfe) text = new TextDecoder("utf-16le").decode(bytes.subarray(2));
    else if (bytes[0] === 0xfe && bytes[1] === 0xff) text = new TextDecoder("utf-16be").decode(bytes.subarray(2));
    else {
        try {
            text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
        } catch {
            text = new TextDecoder("windows-1252").decode(bytes);
        }
    }

    return text.replace(/^\uFEFF/, "");
};

// ---- Date handling ---------------------------------------------------------

const parseTimeOfDay = (time: string): [number, number, number] | null => {
    const match = time.trim().match(/^(\d{1,2})[:h.](\d{2})(?:[:.](\d{2}))?\s*([AaPp])?\.?[Mm]?\.?$/);
    if (!match) return null;
    let hours = Number(match[1]);
    const minutes = Number(match[2]);
    const seconds = Number(match[3] ?? 0);
    const meridiem = match[4]?.toLowerCase();
    if (meridiem === "p" && hours < 12) hours += 12;
    if (meridiem === "a" && hours === 12) hours = 0;
    return [hours, minutes, seconds];
};

// "Date" is written in the PC's locale, so the order is ambiguous. Year-first is
// unambiguous; otherwise day-first unless the middle number can't be a day.
const parseLocalDate = (date: string): [number, number, number] | null => {
    const parts = date.trim().split(/[/\-.\s]+/).map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
    let [a, b, c] = parts;
    if (a > 31) return [a, b, c];
    if (c < 100) c += (c < 70) ? 2000 : 1900;
    if (b > 12) [a, b] = [b, a];
    return [c, b, a];
};

const parseEventTime = (element: Element): number | null => {
    const iso = element.getAttribute("DateTime");
    if (iso) {
        const parsed = Date.parse(iso);
        if (!Number.isNaN(parsed)) return parsed;
    }

    const date = element.getAttribute("Date");
    if (!date) return null;
    const ymd = parseLocalDate(date);
    if (!ymd) return null;
    const hms = parseTimeOfDay(element.getAttribute("Time") ?? "") ?? [0, 0, 0];
    return new Date(ymd[0], ymd[1] - 1, ymd[2], hms[0], hms[1], hms[2]).getTime();
};

// ---- Style sanitising ------------------------------------------------------

const SAFE_COLOR = /^(#[0-9a-f]{3,8}|[a-z]{3,20})$/i;
const SAFE_FONT = /^[\w\s,'"-]{1,80}$/;

const parseStyle = (style: string | null): MsnTextStyle | undefined => {
    if (!style) return undefined;
    const result: MsnTextStyle = {};

    for (const declaration of style.split(";")) {
        const separator = declaration.indexOf(":");
        if (separator < 0) continue;
        const property = declaration.slice(0, separator).trim().toLowerCase();
        const value = declaration.slice(separator + 1).trim();

        if (property === "color" && SAFE_COLOR.test(value)) result.color = value;
        else if (property === "font-family" && SAFE_FONT.test(value)) result.fontFamily = value;
        else if (property === "font-weight" && /^(bold|normal|[1-9]00)$/i.test(value)) result.fontWeight = value;
        else if (property === "font-style" && /^(italic|normal)$/i.test(value)) result.fontStyle = value;
        else if (property === "text-decoration" && /^(underline|line-through|none)( (underline|line-through))?$/i.test(value)) result.textDecoration = value;
    }

    return Object.keys(result).length ? result : undefined;
};

// ---- Parsing ---------------------------------------------------------------

const userNames = (container: Element | null): string => {
    if (!container) return "";
    return Array.from(container.getElementsByTagName("User"))
        .map((user) => user.getAttribute("FriendlyName") ?? "")
        .filter(Boolean)
        .join(", ");
};

// Control characters other than tab/newline/CR are illegal in XML 1.0 but do
// show up in 2005-era logs and would make the whole file unparseable
// eslint-disable-next-line no-control-regex
const ILLEGAL_XML_CHARS = /[\x00-\x08\x0B\x0C\x0E-\x1F]/g;

const parseXml = (xml: string): Document | null => {
    const doc = new DOMParser().parseFromString(xml, "application/xml");
    return doc.getElementsByTagName("parsererror").length ? null : doc;
};

// A log cut off mid-write: keep everything up to the last complete event
const repairTruncatedXml = (xml: string): string | null => {
    const closing = /<\/(Message|Join|Leave|Invitation|InvitationResponse)>|<(Join|Leave)\b[^>]*\/>/g;
    let end = -1;
    for (const match of xml.matchAll(closing)) end = (match.index ?? 0) + match[0].length;
    if (end < 0) return null;
    return xml.slice(0, end) + "</Log>";
};

const EVENT_KINDS: Record<string, MsnEventKind> = {
    Message: "message",
    Join: "join",
    Leave: "leave",
    Invitation: "invitation",
    InvitationResponse: "invitationResponse",
};

export const parseMsnLog = (rawXml: string): MsnLog => {
    const xml = rawXml.replace(ILLEGAL_XML_CHARS, "");
    let repaired = false;
    let doc = parseXml(xml);

    if (!doc) {
        const fixed = repairTruncatedXml(xml);
        doc = fixed ? parseXml(fixed) : null;
        repaired = true;
    }
    if (!doc || doc.documentElement.nodeName !== "Log") throw new Error("Ce fichier n'est pas un historique MSN Messenger valide.");

    const sessions = new Map<number, MsnSession>();
    const participants = new Set<string>();
    let messageCount = 0;
    let first: number | null = null;
    let last: number | null = null;

    for (const element of Array.from(doc.documentElement.children)) {
        const kind = EVENT_KINDS[element.nodeName];
        if (!kind) continue;

        const sessionId = Number(element.getAttribute("SessionID") ?? 0) || 0;
        const time = parseEventTime(element);
        const directUsers = Array.from(element.children).filter((child) => child.nodeName === "User");
        const from = userNames(element.getElementsByTagName("From")[0] ?? null) || directUsers.map((user) => user.getAttribute("FriendlyName") ?? "").filter(Boolean).join(", ");
        const to = userNames(element.getElementsByTagName("To")[0] ?? null);
        const textElement = element.getElementsByTagName("Text")[0];
        const file = element.getElementsByTagName("File")[0]?.textContent ?? "";
        const text = (textElement?.textContent ?? file).replace(/\r\n?/g, "\n");

        const event: MsnEvent = { kind, time, sessionId, from, to, text, style: parseStyle(textElement?.getAttribute("Style") ?? null) };

        let session = sessions.get(sessionId);
        if (!session) {
            session = { id: sessionId, start: time, events: [], messageCount: 0 };
            sessions.set(sessionId, session);
        }
        session.events.push(event);
        if (session.start === null) session.start = time;

        if (kind === "message") {
            session.messageCount++;
            messageCount++;
        }
        if (from) participants.add(from);
        if (to) to.split(", ").forEach((name) => participants.add(name));
        if (time !== null) {
            first = (first === null) ? time : Math.min(first, time);
            last = (last === null) ? time : Math.max(last, time);
        }
    }

    const ordered = Array.from(sessions.values()).sort((a, b) => (a.start ?? 0) - (b.start ?? 0) || a.id - b.id);
    return { sessions: ordered, participants: Array.from(participants), messageCount, first, last, repaired };
};

// ---- Search ----------------------------------------------------------------

const SNIPPET_RADIUS = 40;
export const MAX_SEARCH_HITS = 300;

export const searchMsnLog = (log: MsnLog, query: string): MsnSearchHit[] => {
    const needle = query.trim().toLowerCase();
    if (needle.length < 2) return [];
    const hits: MsnSearchHit[] = [];

    for (const session of log.sessions) {
        for (let eventIndex = 0; eventIndex < session.events.length; eventIndex++) {
            const event = session.events[eventIndex];
            if (event.kind !== "message") continue;
            const position = event.text.toLowerCase().indexOf(needle);
            if (position < 0) continue;

            const start = Math.max(0, position - SNIPPET_RADIUS);
            const end = Math.min(event.text.length, position + needle.length + SNIPPET_RADIUS);
            const snippet = `${start > 0 ? "…" : ""}${event.text.slice(start, end).replace(/\s+/g, " ")}${end < event.text.length ? "…" : ""}`;
            hits.push({ sessionId: session.id, eventIndex, time: event.time, from: event.from, snippet });
            if (hits.length >= MAX_SEARCH_HITS) return hits;
        }
    }

    return hits;
};
