import { useSyncExternalStore } from "react";
import { decodeLogBuffer, nickKey, parseMsnLog } from "./msnLog";
import type { MsnLog } from "./msnLog";

// In-memory store shared by the Messenger contact list and every conversation
// window. Nothing is persisted or uploaded: reloading the page forgets it all.

export interface MsnContact {
    id: string;
    name: string;
    file: File;
}

export type MsnLoadState = { status: "loading" } | { status: "ready"; log: MsnLog } | { status: "error"; message: string };

export interface Snapshot {
    contacts: MsnContact[];
    loads: Record<string, MsnLoadState>;
    // For each loaded file: which side (0 or 1) of the log is the account owner ("moi")
    owners: Record<string, 0 | 1>;
    // Files where the person flipped the automatic guess
    swaps: Record<string, boolean>;
    // Files whose every event is already in other files (MSN sometimes filed a
    // copy of conversations under the account's own name): hidden everywhere
    duplicates: Record<string, true>;
}

const XML_FILE = /\.xml$/i;

let snapshot: Snapshot = { contacts: [], loads: {}, owners: {}, swaps: {}, duplicates: {} };
const listeners = new Set<() => void>();

// The file never says who owns the account, but the owner is in every file.
// So the side whose pseudo (or its first word: "Jon", "John"...) shows up in the
// most other files is "me". With a single file there is nothing to compare:
// the first speaker is assumed to be me, and Actions > Inverser flips it.
const firstWord = (nick: string) => nickKey(nick).split(" ")[0];
const sideKeys = (log: MsnLog, side: 0 | 1) => new Set(log.sides[side].nicks.flatMap((nick) => [nickKey(nick), firstWord(nick)]).filter((key) => key.length > 1));

// An event is the same in two files when it has the same time (to the
// millisecond) and the same text
const eventKeys = (log: MsnLog) => log.sessions.flatMap((session) => session.events.flatMap((event) => (event.time === null ? [] : [`${event.time}|${event.text}`])));

// A file is a copy when every one of its events is also in another file still
// shown. Biggest candidates go first: a mixed copy (conversations with many
// people) is hidden, the real contacts files it overlaps stay; of two
// identical files, one stays.
const findDuplicates = (loads: Record<string, MsnLoadState>): Record<string, true> => {
    const logs = Object.entries(loads).flatMap(([id, load]) => (load.status === "ready" ? [{ id, keys: new Set(eventKeys(load.log)) }] : []));
    const holders = new Map<string, number>();
    for (const { keys } of logs) keys.forEach((key) => holders.set(key, (holders.get(key) ?? 0) + 1));

    const duplicates: Record<string, true> = {};
    const candidates = logs
        .filter(({ keys }) => keys.size > 0 && [...keys].every((key) => (holders.get(key) ?? 0) > 1))
        .sort((a, b) => b.keys.size - a.keys.size || a.id.localeCompare(b.id));
    for (const { id, keys } of candidates) {
        if (![...keys].every((key) => (holders.get(key) ?? 0) > 1)) continue;
        duplicates[id] = true;
        keys.forEach((key) => holders.set(key, (holders.get(key) ?? 0) - 1));
    }
    return duplicates;
};

const guessOwners = (loads: Record<string, MsnLoadState>, duplicates: Record<string, true>): Record<string, 0 | 1> => {
    const logs = Object.entries(loads).flatMap(([id, load]) => (load.status === "ready" && !duplicates[id] ? [{ id, log: load.log }] : []));
    const keys = logs.map(({ log }) => [sideKeys(log, 0), sideKeys(log, 1)] as const);
    const owners: Record<string, 0 | 1> = {};

    logs.forEach(({ id }, index) => {
        const score = [0, 0];
        keys.forEach((other, otherIndex) => {
            if (otherIndex === index) return;
            const otherAll = new Set([...other[0], ...other[1]]);
            for (const side of [0, 1] as const) if ([...keys[index][side]].some((key) => otherAll.has(key))) score[side]++;
        });
        owners[id] = (score[1] > score[0]) ? 1 : 0;
    });

    return owners;
};

const update = (next: Snapshot) => {
    if (next.loads !== snapshot.loads) {
        const duplicates = findDuplicates(next.loads);
        next = { ...next, duplicates, owners: guessOwners(next.loads, duplicates) };
    }
    snapshot = next;
    listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
};

export const useMsnStore = () => useSyncExternalStore(subscribe, () => snapshot);

const toContact = (file: File): MsnContact => ({
    id: `${file.webkitRelativePath || file.name}:${file.size}:${file.lastModified}`,
    name: file.name.replace(XML_FILE, ""),
    file,
});

export const addLogFiles = (fileList: FileList | File[] | null) => {
    const files = Array.from(fileList ?? []).filter((file) => XML_FILE.test(file.name));
    if (!files.length) return;

    const known = new Set(snapshot.contacts.map((contact) => contact.id));
    const added = files.map(toContact).filter((contact) => !known.has(contact.id));
    if (!added.length) return;

    const contacts = [...snapshot.contacts, ...added].sort((a, b) => a.name.localeCompare(b.name, "fr", { sensitivity: "base" }));
    update({ ...snapshot, contacts });
    void loadAll(added);
};

// Parse every file in the background so the list can show each contact's
// pseudo and so "me" can be found by comparing files; one at a time to keep the UI responsive
const loadAll = async (contacts: MsnContact[]) => {
    for (const contact of contacts) {
        // Signed out or cancelled in the meantime
        if (!snapshot.contacts.includes(contact)) return;
        await loadContact(contact);
        await new Promise((resolve) => setTimeout(resolve, 0));
    }
};

export const clearLogs = () => update({ contacts: [], loads: {}, owners: {}, swaps: {}, duplicates: {} });

// Contacts to show: every file except the hidden copies
export const visibleContacts = (state: Snapshot) => state.contacts.filter((contact) => !state.duplicates[contact.id]);

export const toggleOwnerSwap = (id: string) => update({ ...snapshot, swaps: { ...snapshot.swaps, [id]: !snapshot.swaps[id] } });

// Which side of a log is me (0 or 1)
export const ownerSideOf = (state: Snapshot, id: string): 0 | 1 => {
    const guess = state.owners[id] ?? 0;
    return state.swaps[id] ? (guess === 0 ? 1 : 0) : guess;
};

export const loadContact = async (contact: MsnContact) => {
    if (snapshot.loads[contact.id]) return;
    update({ ...snapshot, loads: { ...snapshot.loads, [contact.id]: { status: "loading" } } });

    let state: MsnLoadState;
    try {
        state = { status: "ready", log: parseMsnLog(decodeLogBuffer(await contact.file.arrayBuffer())) };
    } catch (error) {
        state = { status: "error", message: (error instanceof Error) ? error.message : String(error) };
    }
    if (!snapshot.contacts.includes(contact)) return;
    update({ ...snapshot, loads: { ...snapshot.loads, [contact.id]: state } });
};

export const contactSideOf = (state: Snapshot, id: string): 0 | 1 => (ownerSideOf(state, id) === 0 ? 1 : 0);

// What to call a contact in the list: the latest pseudo once the file is read, else the file name
export const contactLabel = (state: Snapshot, contact: MsnContact): string => {
    const load = state.loads[contact.id];
    return (load?.status === "ready" && load.log.sides[contactSideOf(state, contact.id)].last) || contact.name;
};

// My pseudo for the window header: the one I had in the most recent conversation
export const ownerNickname = (state: Snapshot): string => {
    let best: { time: number; nick: string } | null = null;
    for (const [id, load] of Object.entries(state.loads)) {
        if (load.status !== "ready" || load.log.last === null || state.duplicates[id]) continue;
        const nick = load.log.sides[ownerSideOf(state, id)].last;
        if (nick && (!best || load.log.last > best.time)) best = { time: load.log.last, nick };
    }
    return best?.nick ?? "";
};
