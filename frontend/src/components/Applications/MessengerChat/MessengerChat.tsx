import { useEffect, useMemo, useRef, useState } from "react";
import { useContext } from "../../../context/context";
import { closeWindow } from "../../../utils/general";
import { dayFormatter, formatDate, hueOf, shortDateFormatter, timeFormatter } from "../../../utils/msnFormat";
import { searchMsnLog } from "../../../utils/msnLog";
import { loadContact, useMsnStore } from "../../../utils/msnStore";
import { t } from "../../../utils/msnStrings";
import { Buddy, DefaultAvatar, InfoIcon, ToolIcon } from "../../Msn/MsnIcons";
import MsnText from "../../Msn/MsnText";
import WindowMenu from "../../WindowMenu/WindowMenu";
import XPScrollbars from "../../XPScrollbars/XPScrollbars";
import styles from "./MessengerChat.module.scss";
import type { MsnEvent, MsnSession } from "../../../utils/msnLog";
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

const Conversation = ({ session, query, focusIndex }: ConversationProps) => {
    const containerRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (focusIndex === null) return;
        containerRef.current?.querySelector(`[data-event="${focusIndex}"]`)?.scrollIntoView({ block: "center" });
    }, [focusIndex, session]);

    const rows: ReactNode[] = [];
    let previous: MsnEvent | null = null;

    session.events.forEach((event, index) => {
        if (event.kind === "message") {
            const isSameSender = previous?.kind === "message" && previous.from === event.from;
            if (!isSameSender) {
                rows.push(
                    <p key={`h${index}`} className={styles.sender}>
                        <Buddy size={14} />
                        <span>{event.from || "?"} {t.says} :</span>
                        {event.time !== null && <small>({formatDate(event.time, timeFormatter)})</small>}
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
            rows.push(<p key={index} data-event={index} className={styles.system}>{event.from || "?"} {label}{detail}</p>);
        }
        previous = event;
    });

    return <div ref={containerRef} className={styles.conversationBody}>{rows}</div>;
};

// One conversation window: a single contact's history file, one session at a time
const MessengerChat = ({ id, content }: MessengerChatProps) => {
    const { currentWindows, dispatch } = useContext();
    const { contacts, loads } = useMsnStore();
    const searchRef = useRef<HTMLInputElement | null>(null);

    const contactId = (content as { contactId?: string } | undefined)?.contactId;
    const contact = contacts.find((item) => item.id === contactId) ?? null;
    const load = contactId ? loads[contactId] : undefined;
    const log = (load?.status === "ready") ? load.log : null;

    const [selectedSessionId, setSelectedSessionId] = useState<number | null>(null);
    const [focusIndex, setFocusIndex] = useState<number | null>(null);
    const [query, setQuery] = useState("");
    const [isSessionsOpen, setIsSessionsOpen] = useState(true);

    useEffect(() => {
        if (contact) void loadContact(contact);
    }, [contact]);

    const activeSession = useMemo(() => {
        if (!log) return null;
        return log.sessions.find((session) => session.id === selectedSessionId) ?? log.sessions[0] ?? null;
    }, [log, selectedSessionId]);

    const hits = useMemo(() => (log ? searchMsnLog(log, query) : []), [log, query]);
    const isSearching = query.trim().length >= 2;
    const activeIndex = (log && activeSession) ? log.sessions.indexOf(activeSession) : 0;

    const stepSession = (delta: number) => {
        const next = log?.sessions[activeIndex + delta];
        if (next) {
            setSelectedSessionId(next.id);
            setFocusIndex(null);
        }
    };

    const menus: WindowMenuDef[] = [
        { label: t.menuFile, items: [{ label: t.exit, onClick: () => { if (id !== undefined) closeWindow(id, currentWindows, dispatch); } }] },
        { label: "Édition", disabled: true },
        { label: t.menuActions, disabled: true },
        { label: t.menuTools, disabled: true },
        { label: t.menuHelp, disabled: true },
    ];

    const contactName = log?.participants[0] ?? contact?.name ?? "";
    const lastMessage = activeSession ? lastMessageOf(activeSession) : null;
    const showPanel = isSessionsOpen || isSearching;

    return (
        <div className={`${styles.chat} flex flex-col h-full`}>
            <WindowMenu menus={menus} />

            <div className={styles.toolbar}>
                <button type="button" onClick={() => setIsSessionsOpen((open) => !open)} data-active={isSessionsOpen} disabled={!log}><ToolIcon name="sessions" /><span>{t.toolSessions}</span></button>
                <button type="button" onClick={() => stepSession(-1)} disabled={!log || activeIndex === 0}><ToolIcon name="previous" /><span>{t.toolPrevious}</span></button>
                <button type="button" onClick={() => stepSession(1)} disabled={!log || activeIndex === (log?.sessions.length ?? 1) - 1}><ToolIcon name="next" /><span>{t.toolNext}</span></button>
                <button type="button" onClick={() => searchRef.current?.focus()} disabled={!log}><ToolIcon name="search" /><span>{t.toolSearch}</span></button>
                <img className={styles.logo} src="/icon__msn--large.png" width={32} height={32} alt="" />
            </div>

            <div className={styles.body}>
                {!contact && <p className={styles.placeholder}>{t.pickConversation}</p>}
                {contact && load?.status === "loading" && <p className={styles.placeholder}>{t.loadingFile}</p>}
                {load?.status === "error" && <p className={styles.placeholder}>{load.message}</p>}

                {log && activeSession && (
                    <>
                        <div className={styles.toRow}>
                            <span>{t.to}</span>
                            <strong>{log.participants.join(", ") || contact?.name}</strong>
                            <small>&lt;{contact?.name}&gt;</small>
                        </div>

                        <div className={styles.notice}>
                            <InfoIcon />
                            <span>{t.session(formatDate(activeSession.start), activeIndex + 1, log.sessions.length)} · {t.readOnly}</span>
                        </div>
                        {log.repaired && <div className={styles.notice} data-warning="true"><InfoIcon /><span>{t.repaired}</span></div>}

                        <div className={styles.middle}>
                            {showPanel && (
                                <div className={styles.sessions}>
                                    <h3>{isSearching ? t.hits(hits.length) : t.sessions}</h3>
                                    <XPScrollbars className={styles.list} contentClassName="h-full">
                                        {isSearching ? (
                                            <ul>
                                                {hits.map((hit, index) => (
                                                    <li key={index}>
                                                        <button type="button" className={styles.sessionItem} data-selected={hit.sessionId === activeSession.id && hit.eventIndex === focusIndex}
                                                            onClick={() => { setSelectedSessionId(hit.sessionId); setFocusIndex(hit.eventIndex); }}>
                                                            <small>{formatDate(hit.time, shortDateFormatter)} — {hit.from}</small>
                                                            <span>{hit.snippet}</span>
                                                        </button>
                                                    </li>
                                                ))}
                                                {!hits.length && <li className={styles.muted}>{t.noMatch}</li>}
                                            </ul>
                                        ) : (
                                            <ul>
                                                {log.sessions.map((session) => (
                                                    <li key={session.id}>
                                                        <button type="button" className={styles.sessionItem} data-selected={session.id === activeSession.id}
                                                            onClick={() => { setSelectedSessionId(session.id); setFocusIndex(null); }}>
                                                            <small>{formatDate(session.start, shortDateFormatter)}</small>
                                                            <span>{session.messageCount} msg</span>
                                                        </button>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </XPScrollbars>
                                </div>
                            )}

                            <div className={styles.history}>
                                <XPScrollbars className={styles.list} contentClassName="h-full">
                                    <Conversation key={`${contactId}:${activeSession.id}`} session={activeSession} query={query} focusIndex={focusIndex} />
                                </XPScrollbars>
                            </div>

                            <div className={styles.avatars}>
                                <div className={styles.avatarPanel}>
                                    <div className={styles.avatarFrame}><DefaultAvatar hue={hueOf(contactName)} className={styles.avatarImage} /></div>
                                    <span className={styles.arrow} />
                                </div>
                                <p>{contactName}</p>
                                <div className={styles.avatarPanel}>
                                    <div className={styles.avatarFrame}><DefaultAvatar hue={210} className={styles.avatarImage} /></div>
                                    <span className={styles.arrow} />
                                </div>
                                <p>{t.me}</p>
                            </div>
                        </div>

                        <div className={styles.actionBar}>
                            <ToolIcon name="search" />
                            <input ref={searchRef} className={styles.search} type="search" placeholder={t.search} value={query} onChange={(event) => setQuery(event.target.value)} />
                            <small>{log.messageCount.toLocaleString("fr-CA")} messages · {log.sessions.length} sessions</small>
                        </div>
                    </>
                )}
            </div>

            <div className={styles.statusBar}>
                {lastMessage?.time != null && t.lastMessage(formatDate(lastMessage.time, timeFormatter), formatDate(lastMessage.time, dayFormatter))}
            </div>
        </div>
    );
};

export default MessengerChat;
