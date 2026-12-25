import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useContext } from "../../../context/context";
import { closeWindow } from "../../../utils/general";
import { dateFormatter, dayFormatter, formatDate, hueOf, shortDateFormatter, timeFormatter } from "../../../utils/msnFormat";
import { lastSentNicks, nickAt, nickHistory, searchMsnLog } from "../../../utils/msnLog";
import { stripPlusCodes } from "../../../utils/msnPlus";
import { loadContact, ownerSideOf, toggleOwnerSwap, useMsnStore } from "../../../utils/msnStore";
import { t } from "../../../utils/msnStrings";
import { ConversationIcon, DefaultAvatar, FormatIcon, InfoIcon } from "../../Msn/MsnIcons";
import MsnText from "../../Msn/MsnText";
import WindowMenu from "../../WindowMenu/WindowMenu";
import XPScrollbars from "../../XPScrollbars/XPScrollbars";
import styles from "./MessengerChat.module.scss";
import type { MsnEvent, MsnSession } from "../../../utils/msnLog";
import type { ConversationIconName, FormatIconName } from "../../Msn/MsnIcons";
import type { WindowMenuDef } from "../../WindowMenu/WindowMenu";
import type { ReactNode } from "react";

interface MessengerChatProps {
    id?: string | number;
    content?: unknown;
}

// Where to scroll: an event of a session, or the start of a session (eventIndex null)
interface Focus {
    sessionId: number;
    eventIndex: number | null;
}

interface ConversationProps {
    // One session, or all of them one after the other
    sessions: MsnSession[];
    // Position of sessions[0] in the file and number of sessions, for the separators
    firstIndex: number;
    total: number;
    // Separator line before each session (when showing them all)
    separators: boolean;
    // Last pseudo of each side before sessions[0], to show the ones changed in between
    previousNicks: [string, string];
    query: string;
    focus: Focus | null;
    // Told which event is at the top of the view while scrolling
    onReadingAt?: (sessionId: number, eventIndex: number) => void;
}

const NO_NICKS: [string, string] = ["", ""];
const SHOW_ALL_KEY = "msn-show-all";
// "Tout afficher" is the default; the person's choice is kept
const readShowAll = () => localStorage.getItem(SHOW_ALL_KEY) !== "false";

const scrollParentOf = (element: HTMLElement | null): HTMLElement | null => {
    for (let parent = element?.parentElement ?? null; parent; parent = parent.parentElement) {
        if (/(auto|scroll)/.test(getComputedStyle(parent).overflowY)) return parent;
    }
    return null;
};

const lastMessageOf = (session: MsnSession): MsnEvent | null => {
    for (let index = session.events.length - 1; index >= 0; index--) {
        if (session.events[index].kind === "message") return session.events[index];
    }
    return null;
};

const CONVERSATION_TOOLS: [ConversationIconName, string][] = [
    ["invite", "Inviter"], ["files", "Envoyer des fichiers"], ["webcam", "Vidéo"], ["audio", "Voix"], ["activities", "Activités"], ["games", "Jeux"],
];

const FORMAT_TOOLS: [FormatIconName, string, boolean][] = [
    ["smiley", "", true], ["wink", "Clins d'œil", true], ["background", "", true], ["gift", "", true], ["nudge", "", false],
];

const Conversation = ({ sessions, firstIndex, total, separators, previousNicks, query, focus, onReadingAt }: ConversationProps) => {
    const containerRef = useRef<HTMLDivElement | null>(null);

    // Report the first event visible at the top, so the window can follow (« À : »)
    useEffect(() => {
        const viewport = scrollParentOf(containerRef.current);
        if (!viewport || !onReadingAt) return;
        let frame = 0;
        const report = () => {
            frame = 0;
            const top = viewport.getBoundingClientRect().top;
            const events = containerRef.current?.querySelectorAll<HTMLElement>("[data-event]") ?? [];
            const first = Array.from(events).find((element) => element.getBoundingClientRect().bottom > top + 4);
            const [sessionId, eventIndex] = (first?.dataset.event ?? "").split(":").map(Number);
            if (first && !Number.isNaN(sessionId) && !Number.isNaN(eventIndex)) onReadingAt(sessionId, eventIndex);
        };
        const onScroll = () => { if (!frame) frame = requestAnimationFrame(report); };
        viewport.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            viewport.removeEventListener("scroll", onScroll);
            if (frame) cancelAnimationFrame(frame);
        };
    }, [onReadingAt, sessions]);

    useEffect(() => {
        if (focus === null) return;
        const selector = (focus.eventIndex === null) ? `[data-session="${focus.sessionId}"]` : `[data-event="${focus.sessionId}:${focus.eventIndex}"]`;
        containerRef.current?.querySelector(selector)?.scrollIntoView({ block: focus.eventIndex === null ? "start" : "center" });
    }, [focus, sessions]);

    const rows: ReactNode[] = [];
    // Pseudo each side had last, to point out when someone changes it: since
    // the previous session first, then during this one
    const knownNick: [string, string] = [...previousNicks];

    sessions.forEach((session, sessionIndex) => {
        let previous: MsnEvent | null = null;
        const seenHere = [false, false];
        const at = (index: number | string) => `${session.id}:${index}`;

        if (separators) {
            rows.push(
                <div key={at("s")} data-session={session.id} className={styles.sessionSeparator}>
                    <span>{t.separator(formatDate(session.start, dateFormatter), firstIndex + sessionIndex + 1, total, session.messageCount)}</span>
                </div>
            );
        }

        session.events.forEach((event, index) => {
            if (event.fromSide !== -1) {
                // Only the sender's own pseudo is reliable (see nickHistory)
                const side = event.fromSide;
                const nick = event.fromNick;
                if (nick) {
                    if (knownNick[side] && knownNick[side] !== nick) {
                        rows.push(
                            <p key={at(`n${index}`)} className={styles.nickChange}>
                                {!seenHere[side] && <small>{t.nickChangedSince}</small>}
                                <span><MsnText text={knownNick[side]} /></span> {t.nickChanged} <span><MsnText text={nick} /></span>
                            </p>
                        );
                    }
                    knownNick[side] = nick;
                    seenHere[side] = true;
                }
            }

            const isFocus = focus?.sessionId === session.id && focus.eventIndex === index;
            if (event.kind === "message") {
                const lastRow = rows[rows.length - 1] as { key?: string } | undefined;
                const isSameSender = previous?.kind === "message" && previous.from === event.from && lastRow?.key?.startsWith(at("n")) !== true;
                if (!isSameSender) {
                    rows.push(
                        <p key={at(`h${index}`)} className={styles.sender} title={formatDate(event.time, shortDateFormatter)}>
                            {event.time !== null && <small>({formatDate(event.time, timeFormatter)}) </small>}
                            <MsnText text={event.from || "?"} /> {t.says} :
                        </p>
                    );
                }
                rows.push(
                    <p key={at(index)} data-event={at(index)} data-focus={isFocus} className={styles.message} style={event.style} title={formatDate(event.time, shortDateFormatter)}>
                        <MsnText text={event.text} query={query} />
                    </p>
                );
            } else {
                const label = (event.kind === "join") ? t.joined
                    : (event.kind === "leave") ? t.left
                        : (event.kind === "invitation") ? t.invitation : t.invitationResponse;
                const detail = (event.kind === "invitation" || event.kind === "invitationResponse") && event.text ? ` — ${event.text}` : "";
                rows.push(<p key={at(index)} data-event={at(index)} className={styles.system}><MsnText text={event.from || "?"} /> {label}{detail}</p>);
            }
            previous = event;
        });
    });

    return <div ref={containerRef} className={styles.conversationBody}>{rows}</div>;
};

// One conversation window, drawn after MSN Messenger 7.5: a single contact's
// history file, one session at a time. The typing area is the search box.
const MessengerChat = ({ id, content }: MessengerChatProps) => {
    const { currentWindows, dispatch } = useContext();
    const store = useMsnStore();
    const { contacts, loads } = store;
    const searchRef = useRef<HTMLTextAreaElement | null>(null);

    const contactId = (content as { contactId?: string } | undefined)?.contactId;
    const contact = contacts.find((item) => item.id === contactId) ?? null;
    const load = contactId ? loads[contactId] : undefined;
    const log = (load?.status === "ready") ? load.log : null;

    const [selectedSessionId, setSelectedSessionId] = useState<number | null>(null);
    const [focus, setFocus] = useState<Focus | null>(null);
    // Every session one after the other instead of one at a time
    const [showAll, setShowAll] = useState(readShowAll);
    // Event at the top of the view when showing them all
    const [readingAt, setReadingAt] = useState<{ sessionId: number; eventIndex: number } | null>(null);
    const onReadingAt = useCallback((sessionId: number, eventIndex: number) => {
        setReadingAt((current) => (current?.sessionId === sessionId && current.eventIndex === eventIndex) ? current : { sessionId, eventIndex });
    }, []);
    const [query, setQuery] = useState("");
    const [isHitsOpen, setIsHitsOpen] = useState(false);
    const [isSessionsOpen, setIsSessionsOpen] = useState(false);
    // Side whose pseudo history is open (under its display picture), if any
    const [nickSide, setNickSide] = useState<0 | 1 | null>(null);

    useEffect(() => {
        if (contact) void loadContact(contact);
    }, [contact]);

    const activeSession = useMemo(() => {
        if (!log) return null;
        // Showing them all: the session being read is the one at the top of the view
        const id = (showAll && readingAt) ? readingAt.sessionId : selectedSessionId;
        return log.sessions.find((session) => session.id === id) ?? log.sessions[0] ?? null;
    }, [log, selectedSessionId, showAll, readingAt]);

    const hits = useMemo(() => (log ? searchMsnLog(log, query) : []), [log, query]);
    const isSearching = query.trim().length >= 2;
    const showHits = isSearching && isHitsOpen;
    const activeIndex = (log && activeSession) ? log.sessions.indexOf(activeSession) : 0;

    const openSession = (sessionId: number, eventIndex: number | null = null) => {
        setSelectedSessionId(sessionId);
        // Showing them all: scroll to the session (or the event); one at a time: the session opens at its top
        setFocus((showAll || eventIndex !== null) ? { sessionId, eventIndex } : null);
        setIsSessionsOpen(false);
        setIsHitsOpen(false);
        setNickSide(null);
    };

    const toggleShowAll = () => {
        const next = !showAll;
        setShowAll(next);
        localStorage.setItem(SHOW_ALL_KEY, String(next));
        setReadingAt(null);
        // Keep the place: the session being read
        setFocus(next && activeSession ? { sessionId: activeSession.id, eventIndex: null } : null);
    };

    const stepSession = (delta: number) => {
        const next = log?.sessions[activeIndex + delta];
        if (next) openSession(next.id);
    };

    const ownerSide = contactId ? ownerSideOf(store, contactId) : 0;
    const contactSide = ownerSide === 0 ? 1 : 0;
    const nickSpans = useMemo(() => (log && nickSide !== null ? nickHistory(log, nickSide) : []), [log, nickSide]);
    // Pseudos last used before this session, by each side, in any earlier session
    const previousNicks = useMemo((): [string, string] => {
        const nicks: [string, string] = ["", ""];
        for (const session of log?.sessions.slice(0, activeIndex) ?? []) {
            lastSentNicks(session).forEach((nick, side) => { if (nick) nicks[side] = nick; });
        }
        return nicks;
    }, [log, activeIndex]);

    const menus: WindowMenuDef[] = [
        { label: t.menuFile, items: [
            { label: t.sessions, onClick: () => setIsSessionsOpen(true), disabled: !log },
            { separator: true },
            { label: t.exit, onClick: () => { if (id !== undefined) closeWindow(id, currentWindows, dispatch); } },
        ] },
        { label: "Édition", items: [{ label: t.toolSearch, onClick: () => searchRef.current?.focus(), disabled: !log }] },
        { label: t.menuActions, items: [
            { label: t.toolPrevious, onClick: () => stepSession(-1), disabled: !log || activeIndex === 0 },
            { label: t.toolNext, onClick: () => stepSession(1), disabled: !log || activeIndex === (log?.sessions.length ?? 1) - 1 },
            { separator: true },
            { label: showAll ? t.showOne : t.showAll, onClick: () => toggleShowAll(), disabled: !log },
            { separator: true },
            { label: t.nickHistoryOf(t.contact), onClick: () => setNickSide(contactSide), disabled: !log },
            { label: t.nickHistoryOf(t.me), onClick: () => setNickSide(ownerSide), disabled: !log },
            { separator: true },
            { label: t.swapSides, onClick: () => { if (contactId) toggleOwnerSwap(contactId); } },
        ] },
        { label: t.menuTools, disabled: true },
        { label: t.menuHelp, disabled: true },
    ];

    // Pseudo shown in the window: the one the contact had in the session being read
    // (what each one sent with first: the other's copy can be stale)
    const sentNicks = lastSentNicks(activeSession ?? undefined);
    // Showing them all, « À : » follows the scrolling: the pseudo at the top of the view
    const readingNicks = useMemo((): [string, string] => (log && showAll && readingAt)
        ? [nickAt(log, readingAt.sessionId, readingAt.eventIndex, 0), nickAt(log, readingAt.sessionId, readingAt.eventIndex, 1)]
        : ["", ""], [log, showAll, readingAt]);
    const contactNick = readingNicks[contactSide] || sentNicks[contactSide] || previousNicks[contactSide] || activeSession?.nicks[contactSide] || log?.sides[contactSide].last || contact?.name || "";
    const ownerNick = readingNicks[ownerSide] || sentNicks[ownerSide] || previousNicks[ownerSide] || activeSession?.nicks[ownerSide] || log?.sides[ownerSide].last || "";
    const lastMessage = activeSession ? lastMessageOf(activeSession) : null;

    return (
        <div className={`${styles.chat} flex flex-col h-full`}>
            <WindowMenu menus={menus} />

            {/* Period toolbar: decoration, nothing to invite or send in an archive */}
            <div className={styles.toolbar}>
                <div className={styles.shelf}>
                    <span className={styles.expand} />
                    {CONVERSATION_TOOLS.map(([icon, label]) => (
                        <span key={icon} className={styles.tool} title={t.unavailable}><ConversationIcon name={icon} /><span>{label}</span></span>
                    ))}
                </div>
                <span className={styles.brand}><img src="/icon__msn--large.png" width={20} height={20} alt="" />{t.appName}</span>
            </div>

            <div className={styles.body}>
                <div className={styles.main}>
                    <div className={styles.history}>
                        <div className={styles.toRow}>
                            <span>{t.to}</span>
                            <strong title={stripPlusCodes(contactNick)}><MsnText text={contactNick} /></strong>
                            {contact && <small>&lt;{contact.name}&gt;</small>}
                        </div>

                        {!contact && <p className={styles.placeholder}>{t.pickConversation}</p>}
                        {contact && load?.status === "loading" && <p className={styles.placeholder}>{t.loadingFile}</p>}
                        {load?.status === "error" && <p className={styles.placeholder}>{load.message}</p>}

                        {log && activeSession && (
                            <>
                                <div className={styles.notice}>
                                    <InfoIcon size={14} />
                                    <button type="button" className={styles.noticeText} onClick={() => setIsSessionsOpen((open) => !open)} title={t.pickSession}>
                                        {showHits ? t.hits(hits.length) : showAll ? t.allSessions(log.sessions.length, log.messageCount) : t.session(formatDate(activeSession.start), activeIndex + 1, log.sessions.length)}
                                    </button>
                                    <button type="button" className={styles.showAll} data-active={showAll} onClick={toggleShowAll} title={showAll ? t.showOne : t.showAll}>{showAll ? t.showOneShort : t.showAllShort}</button>
                                    <span className={styles.noticeArrows}>
                                        <button type="button" onClick={() => stepSession(-1)} disabled={activeIndex === 0} title={t.toolPrevious} aria-label={t.toolPrevious}><span data-dir="up" /></button>
                                        <button type="button" onClick={() => stepSession(1)} disabled={activeIndex === log.sessions.length - 1} title={t.toolNext} aria-label={t.toolNext}><span data-dir="down" /></button>
                                    </span>
                                </div>
                                {log.repaired && <div className={styles.notice} data-warning="true"><InfoIcon size={14} /><span>{t.repaired}</span></div>}

                                {isSessionsOpen && (
                                    <div className={styles.popup}>
                                        <XPScrollbars className={styles.list} contentClassName="h-full">
                                            <ul>
                                                {log.sessions.map((session, index) => (
                                                    <li key={session.id}>
                                                        <button type="button" className={styles.popupItem} data-selected={session.id === activeSession.id} onClick={() => openSession(session.id)}>
                                                            <span>{index + 1}. {formatDate(session.start, shortDateFormatter)}</span>
                                                            <small>{session.messageCount} msg</small>
                                                        </button>
                                                    </li>
                                                ))}
                                            </ul>
                                        </XPScrollbars>
                                    </div>
                                )}

                                <XPScrollbars className={styles.list} contentClassName="h-full">
                                    {showHits ? (
                                        <ul className={styles.hits}>
                                            {hits.map((hit, index) => (
                                                <li key={index}>
                                                    <button type="button" className={styles.popupItem} onClick={() => openSession(hit.sessionId, hit.eventIndex)}>
                                                        <small>{formatDate(hit.time, shortDateFormatter)} — <MsnText text={hit.from} /></small>
                                                        <span><MsnText text={hit.snippet} query={query} /></span>
                                                    </button>
                                                </li>
                                            ))}
                                            {!hits.length && <li className={styles.muted}>{t.noMatch}</li>}
                                        </ul>
                                    ) : showAll ? (
                                        <Conversation key={`${contactId}:all`} sessions={log.sessions} firstIndex={0} total={log.sessions.length} separators previousNicks={NO_NICKS} query={query} focus={focus} onReadingAt={onReadingAt} />
                                    ) : (
                                        <Conversation key={`${contactId}:${activeSession.id}`} sessions={[activeSession]} firstIndex={activeIndex} total={log.sessions.length} separators={false} previousNicks={previousNicks} query={query} focus={focus} />
                                    )}
                                </XPScrollbars>
                            </>
                        )}
                    </div>

                    <div className={styles.compose}>
                        <div className={styles.formatBar}>
                            <span className={styles.fontButton}>A</span>
                            {FORMAT_TOOLS.map(([icon, label, hasMenu]) => (
                                <span key={icon} className={styles.formatTool} title={t.unavailable}>
                                    <FormatIcon name={icon} />{label && <span>{label}</span>}{hasMenu && <span className={styles.dropArrow} />}
                                </span>
                            ))}
                        </div>
                        <div className={styles.typeArea}>
                            <textarea
                                ref={searchRef}
                                className={styles.typeBox}
                                placeholder={t.search}
                                value={query}
                                disabled={!log}
                                onChange={(event) => { setQuery(event.target.value); setIsHitsOpen(true); }}
                                onKeyDown={(event) => {
                                    if (event.key === "Enter") { event.preventDefault(); setIsHitsOpen(true); }
                                    if (event.key === "Escape") { setQuery(""); setIsHitsOpen(false); }
                                }}
                            />
                            <button type="button" className={styles.sendButton} disabled={!isSearching} onClick={() => setIsHitsOpen(true)}>{t.toolSearch}</button>
                        </div>
                        <div className={styles.composeTabs} aria-hidden="true"><span>A</span></div>
                    </div>
                </div>

                <div className={styles.avatars}>
                    <div className={styles.avatarPanel} title={stripPlusCodes(contactNick)}>
                        <div className={styles.avatarFrame}><DefaultAvatar hue={hueOf(contact?.name ?? contactNick)} className={styles.avatarImage} /></div>
                        <button type="button" className={styles.arrow} data-open={nickSide === contactSide} onClick={() => setNickSide((side) => (side === contactSide ? null : contactSide))} disabled={!log} title={t.nickHistoryOf(t.contact)} aria-label={t.nickHistoryOf(t.contact)}><span /></button>
                    </div>
                    <div className={styles.avatarPanel} title={`${t.me} : ${stripPlusCodes(ownerNick)}`}>
                        <div className={styles.avatarFrame}><DefaultAvatar hue={210} className={styles.avatarImage} /></div>
                        <button type="button" className={styles.arrow} data-open={nickSide === ownerSide} onClick={() => setNickSide((side) => (side === ownerSide ? null : ownerSide))} disabled={!log} title={t.nickHistoryOf(t.me)} aria-label={t.nickHistoryOf(t.me)}><span /></button>
                    </div>
                </div>

                {log && nickSide !== null && (
                    <div className={styles.nickPanel} data-side={nickSide === ownerSide ? "me" : "contact"}>
                        <h3>
                            {t.nickHistoryTitle(nickSide === ownerSide ? t.me : (contact?.name ?? ""), nickSpans.length)}
                            <button type="button" onClick={() => setNickSide(null)} aria-label={t.closePanel}>×</button>
                        </h3>
                        <XPScrollbars className={styles.list} contentClassName="h-full">
                            <ol>
                                {nickSpans.map((span, index) => {
                                    const isCurrent = activeSession?.id === span.sessionId;
                                    return (
                                        <li key={index}>
                                            <button type="button" className={styles.nickItem} data-selected={isCurrent} onClick={() => openSession(span.sessionId, span.eventIndex)}>
                                                <small>{t.nickPeriod(formatDate(span.from, dayFormatter), span.to !== null && span.from !== null && formatDate(span.to, dayFormatter) !== formatDate(span.from, dayFormatter) ? formatDate(span.to, dayFormatter) : null)} · {t.sessionCount(span.sessions)}</small>
                                                <span><MsnText text={span.nick} /></span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ol>
                        </XPScrollbars>
                    </div>
                )}
            </div>

            <div className={styles.statusBar}>
                {log && lastMessage?.time != null ? t.lastMessage(formatDate(lastMessage.time, timeFormatter), formatDate(lastMessage.time, dayFormatter)) : "\u00a0"}
                {log && <span>{log.messageCount.toLocaleString("fr-CA")} messages · {log.sessions.length} sessions</span>}
            </div>
        </div>
    );
};

export default MessengerChat;
