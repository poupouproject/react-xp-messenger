import { useEffect, useMemo, useRef, useState } from "react";
import { useContext } from "../../../context/context";
import { closeWindow } from "../../../utils/general";
import { dayFormatter, formatDate, hueOf, shortDateFormatter, timeFormatter } from "../../../utils/msnFormat";
import { searchMsnLog } from "../../../utils/msnLog";
import { stripPlusCodes } from "../../../utils/msnPlus";
import { loadContact, ownerSideOf, toggleOwnerSwap, useMsnStore } from "../../../utils/msnStore";
import { t } from "../../../utils/msnStrings";
import { ConversationIcon, DefaultAvatar, FlagIcon, FormatIcon, InfoIcon } from "../../Msn/MsnIcons";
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

interface ConversationProps {
    session: MsnSession;
    query: string;
    focusIndex: number | null;
}

const lastMessageOf = (session: MsnSession): MsnEvent | null => {
    for (let index = session.events.length - 1; index >= 0; index--) {
        if (session.events[index].kind === "message") return session.events[index];
    }
    return null;
};

const CONVERSATION_TOOLS: [ConversationIconName, string][] = [
    ["invite", "Inviter"], ["files", "Envoyer des fichiers"], ["webcam", "Webcam"], ["audio", "Audio"], ["activities", "Activités"], ["games", "Jeux"],
];

const FORMAT_TOOLS: [FormatIconName, string, boolean][] = [
    ["smiley", "", true], ["wink", "Clins d'œil", true], ["background", "", true], ["gift", "", true], ["nudge", "", false],
];

const Conversation = ({ session, query, focusIndex }: ConversationProps) => {
    const containerRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (focusIndex === null) return;
        containerRef.current?.querySelector(`[data-event="${focusIndex}"]`)?.scrollIntoView({ block: "center" });
    }, [focusIndex, session]);

    const rows: ReactNode[] = [];
    let previous: MsnEvent | null = null;
    // Pseudo each side had last, to point out when someone changes it mid-session
    const knownNick: [string, string] = ["", ""];

    session.events.forEach((event, index) => {
        if (event.fromSide !== -1) {
            const seen: [0 | 1, string][] = [[event.fromSide, event.from.split(", ")[0]], [event.fromSide === 0 ? 1 : 0, event.toNick]];
            for (const [side, nick] of seen) {
                if (!nick) continue;
                if (knownNick[side] && knownNick[side] !== nick) {
                    rows.push(
                        <p key={`n${index}${side}`} className={styles.system}>
                            <MsnText text={knownNick[side]} /> {t.nickChanged} « <MsnText text={nick} /> »
                        </p>
                    );
                }
                knownNick[side] = nick;
            }
        }

        if (event.kind === "message") {
            const isSameSender = previous?.kind === "message" && previous.from === event.from && rows[rows.length - 1] !== undefined && (rows[rows.length - 1] as { key?: string }).key?.startsWith("n") !== true;
            if (!isSameSender) {
                rows.push(
                    <p key={`h${index}`} className={styles.sender} title={formatDate(event.time, shortDateFormatter)}>
                        {event.time !== null && <small>({formatDate(event.time, timeFormatter)}) </small>}
                        <MsnText text={event.from || "?"} /> {t.says} :
                    </p>
                );
            }
            rows.push(
                <p key={index} data-event={index} data-focus={index === focusIndex} className={styles.message} style={event.style} title={formatDate(event.time, shortDateFormatter)}>
                    <MsnText text={event.text} query={query} />
                </p>
            );
        } else {
            const label = (event.kind === "join") ? t.joined
                : (event.kind === "leave") ? t.left
                    : (event.kind === "invitation") ? t.invitation : t.invitationResponse;
            const detail = (event.kind === "invitation" || event.kind === "invitationResponse") && event.text ? ` — ${event.text}` : "";
            rows.push(<p key={index} data-event={index} className={styles.system}><MsnText text={event.from || "?"} /> {label}{detail}</p>);
        }
        previous = event;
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
    const [focusIndex, setFocusIndex] = useState<number | null>(null);
    const [query, setQuery] = useState("");
    const [isHitsOpen, setIsHitsOpen] = useState(false);
    const [isSessionsOpen, setIsSessionsOpen] = useState(false);

    useEffect(() => {
        if (contact) void loadContact(contact);
    }, [contact]);

    const activeSession = useMemo(() => {
        if (!log) return null;
        return log.sessions.find((session) => session.id === selectedSessionId) ?? log.sessions[0] ?? null;
    }, [log, selectedSessionId]);

    const hits = useMemo(() => (log ? searchMsnLog(log, query) : []), [log, query]);
    const isSearching = query.trim().length >= 2;
    const showHits = isSearching && isHitsOpen;
    const activeIndex = (log && activeSession) ? log.sessions.indexOf(activeSession) : 0;

    const openSession = (sessionId: number, eventIndex: number | null = null) => {
        setSelectedSessionId(sessionId);
        setFocusIndex(eventIndex);
        setIsSessionsOpen(false);
        setIsHitsOpen(false);
    };

    const stepSession = (delta: number) => {
        const next = log?.sessions[activeIndex + delta];
        if (next) openSession(next.id);
    };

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
            { label: t.swapSides, onClick: () => { if (contactId) toggleOwnerSwap(contactId); } },
        ] },
        { label: t.menuTools, disabled: true },
        { label: t.menuHelp, disabled: true },
    ];

    const ownerSide = contactId ? ownerSideOf(store, contactId) : 0;
    const contactSide = ownerSide === 0 ? 1 : 0;
    // Pseudo shown in the window: the one the contact had in the session being read
    const contactNick = activeSession?.nicks[contactSide] || log?.sides[contactSide].last || contact?.name || "";
    const ownerNick = activeSession?.nicks[ownerSide] || log?.sides[ownerSide].last || "";
    const lastMessage = activeSession ? lastMessageOf(activeSession) : null;

    return (
        <div className={`${styles.chat} flex flex-col h-full`}>
            <WindowMenu menus={menus} />

            {/* Period toolbar: decoration, nothing to invite or send in an archive */}
            <div className={styles.toolbar}>
                {CONVERSATION_TOOLS.map(([icon, label]) => (
                    <span key={icon} className={styles.tool} title={t.unavailable}><ConversationIcon name={icon} /><span>{label}</span></span>
                ))}
                <span className={styles.brand}>msn<FlagIcon /></span>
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
                                        {showHits ? t.hits(hits.length) : t.session(formatDate(activeSession.start), activeIndex + 1, log.sessions.length)}
                                    </button>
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
                                    ) : (
                                        <Conversation key={`${contactId}:${activeSession.id}`} session={activeSession} query={query} focusIndex={focusIndex} />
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
                    </div>
                </div>

                <div className={styles.avatars}>
                    <div className={styles.avatarPanel} title={stripPlusCodes(contactNick)}>
                        <div className={styles.avatarFrame}><DefaultAvatar hue={hueOf(contact?.name ?? contactNick)} className={styles.avatarImage} /></div>
                        <span className={styles.arrow} />
                    </div>
                    <div className={styles.avatarPanel} title={`${t.me} : ${stripPlusCodes(ownerNick)}`}>
                        <div className={styles.avatarFrame}><DefaultAvatar hue={210} className={styles.avatarImage} /></div>
                        <span className={styles.arrow} />
                    </div>
                </div>
            </div>

            <div className={styles.statusBar}>
                {log && lastMessage?.time != null ? t.lastMessage(formatDate(lastMessage.time, timeFormatter), formatDate(lastMessage.time, dayFormatter)) : "\u00a0"}
                {log && <span>{log.messageCount.toLocaleString("fr-CA")} messages · {log.sessions.length} sessions</span>}
            </div>
        </div>
    );
};

export default MessengerChat;
