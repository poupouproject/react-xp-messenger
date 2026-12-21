import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useContext } from "../../../context/context";
import { closeWindow } from "../../../utils/general";
import { decodeLogBuffer, parseMsnLog, searchMsnLog } from "../../../utils/msnLog";
import WindowMenu from "../../WindowMenu/WindowMenu";
import XPScrollbars from "../../XPScrollbars/XPScrollbars";
import styles from "./Messenger.module.scss";
import type { MsnEvent, MsnLog, MsnSession } from "../../../utils/msnLog";
import type { WindowMenuDef } from "../../WindowMenu/WindowMenu";
import type { ChangeEvent, DragEvent, ReactNode } from "react";

// All user-facing text lives here so the app can be translated in one place
const t = {
    menuFile: "Fichier",
    menuContacts: "Contacts",
    menuActions: "Actions",
    menuTools: "Outils",
    menuHelp: "?",
    openFolder: "Ouvrir un dossier d'historique…",
    openFiles: "Ouvrir des fichiers .xml…",
    close: "Fermer l'historique chargé",
    exit: "Quitter",
    about: "À propos de l'historique",
    contacts: "Conversations",
    filterContacts: "Filtrer les contacts…",
    search: "Rechercher dans cette conversation…",
    sessions: "Sessions",
    previous: "Précédente",
    next: "Suivante",
    searchLabel: "Rechercher",
    to: "À :",
    ownerName: "Mes conversations",
    ownerStatus: "(Archives)",
    ownerMessage: "Lecture seule · fichiers locaux",
    lastMessage: (time: string, date: string) => `Dernier message reçu à ${time} le ${date}.`,
    me: "Moi",
    emptyTitle: "Historique MSN Messenger",
    emptyBody: "Ouvrez le dossier « History » de MSN Messenger ou de Windows Live Messenger (fichiers .xml). Les fichiers sont lus uniquement dans votre navigateur : rien n'est envoyé ni enregistré.",
    pickConversation: "Choisissez une conversation dans la liste.",
    loading: "Lecture du fichier…",
    noMatch: "Aucun résultat.",
    unknownDate: "Date inconnue",
    says: "dit",
    joined: "a rejoint la conversation.",
    left: "a quitté la conversation.",
    invitation: "a envoyé une invitation",
    invitationResponse: "a répondu à une invitation",
    repaired: "Fichier tronqué : la fin de l'historique a été ignorée.",
    footerCount: (contacts: number) => `${contacts} contact${contacts > 1 ? "s" : ""}`,
};

type LoadState = { status: "loading" } | { status: "ready"; log: MsnLog } | { status: "error"; message: string };

interface Contact {
    id: string;
    name: string;
    file: File;
}

const XML_FILE = /\.xml$/i;

const dateFormatter = new Intl.DateTimeFormat("fr-CA", { dateStyle: "long", timeStyle: "short" });
const shortDateFormatter = new Intl.DateTimeFormat("fr-CA", { dateStyle: "medium", timeStyle: "short" });
const dayFormatter = new Intl.DateTimeFormat("fr-CA", { dateStyle: "long" });
const timeFormatter = new Intl.DateTimeFormat("fr-CA", { timeStyle: "short" });

const formatDate = (time: number | null, formatter = dateFormatter) => (time === null) ? t.unknownDate : formatter.format(time);

const toContact = (file: File): Contact => ({
    id: `${file.webkitRelativePath || file.name}:${file.size}:${file.lastModified}`,
    name: file.name.replace(XML_FILE, ""),
    file,
});

// Group heading for the contact list: first letter, accents stripped
const groupLetter = (name: string) => {
    const letter = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").charAt(0).toUpperCase();
    return /[A-Z]/.test(letter) ? letter : "#";
};

// ---- Text rendering --------------------------------------------------------

// Text emoticons MSN turned into pictures. Mapped to emoji as a stand-in.
const EMOTICONS: Record<string, string> = {
    ":)": "🙂", ":-)": "🙂", ":(": "🙁", ":-(": "🙁", ":d": "😃", ":-d": "😃", ":p": "😛", ":-p": "😛",
    ";)": "😉", ";-)": "😉", ":'(": "😢", ":o": "😮", ":-o": "😮", ":s": "😕", ":-s": "😕", ":|": "😐", ":-|": "😐",
    "(a)": "😇", "(6)": "😈", "(l)": "❤️", "(u)": "💔", "(y)": "👍", "(n)": "👎", "(h)": "😎", "8-)": "😎",
    ":$": "😳", ":@": "😠", "(k)": "😘", "(*)": "⭐", "(@)": "🐱", "(8)": "🎵", "(e)": "✉️", "(f)": "🌹", "(w)": "🥀",
};
const EMOTICON_PATTERN = new RegExp(`(^|\\s)(${Object.keys(EMOTICONS).map((code) => code.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?=\\s|$)`, "gi");

// Wraps every case-insensitive occurrence of the query in <mark>
const highlight = (text: string, query: string): ReactNode => {
    const needle = query.trim();
    if (needle.length < 2) return text;
    const lower = text.toLowerCase();
    const lowerNeedle = needle.toLowerCase();
    const parts: ReactNode[] = [];
    let cursor = 0;
    let position = lower.indexOf(lowerNeedle);

    while (position >= 0) {
        if (position > cursor) parts.push(text.slice(cursor, position));
        parts.push(<mark key={position}>{text.slice(position, position + needle.length)}</mark>);
        cursor = position + needle.length;
        position = lower.indexOf(lowerNeedle, cursor);
    }
    if (cursor < text.length) parts.push(text.slice(cursor));
    return parts;
};

const renderText = (text: string, query: string): ReactNode => {
    const parts: ReactNode[] = [];
    let cursor = 0;

    for (const match of text.matchAll(EMOTICON_PATTERN)) {
        const start = (match.index ?? 0) + match[1].length;
        if (start > cursor) parts.push(<span key={`t${cursor}`}>{highlight(text.slice(cursor, start), query)}</span>);
        parts.push(<span key={`e${start}`} className={styles.emoticon} title={match[2]}>{EMOTICONS[match[2].toLowerCase()]}</span>);
        cursor = start + match[2].length;
    }
    if (cursor < text.length) parts.push(<span key={`t${cursor}`}>{highlight(text.slice(cursor), query)}</span>);
    return parts;
};

// ---- Little drawn icons (original artwork, no Microsoft assets) ------------

const Buddy = ({ color = "#3aa335", size = 16 }: { color?: string; size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="4.6" r="3.1" fill={color} stroke="#1d5d1a" strokeWidth="0.8" />
        <path d="M1.8 15c0-4.2 2.4-6.2 6.2-6.2s6.2 2 6.2 6.2z" fill={color} stroke="#1d5d1a" strokeWidth="0.8" />
        <ellipse cx="6.9" cy="3.6" rx="1.1" ry="0.8" fill="#fff" opacity="0.55" />
    </svg>
);

const DefaultAvatar = ({ hue }: { hue: number }) => (
    <svg viewBox="0 0 96 96" className={styles.avatarImage} aria-hidden="true">
        <defs>
            <linearGradient id={`bg${hue}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={`hsl(${hue} 70% 88%)`} />
                <stop offset="1" stopColor={`hsl(${hue} 60% 62%)`} />
            </linearGradient>
        </defs>
        <rect width="96" height="96" fill={`url(#bg${hue})`} />
        <circle cx="48" cy="36" r="16" fill="#fff" opacity="0.92" />
        <path d="M14 96c0-24 14-36 34-36s34 12 34 36z" fill="#fff" opacity="0.92" />
    </svg>
);

const Icon = ({ name }: { name: "sessions" | "previous" | "next" | "search" }) => (
    <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true" className={styles.toolIcon}>
        {name === "sessions" && <>
            <rect x="3.5" y="5" width="19" height="17" rx="2" fill="#fff" stroke="#4a6fb5" strokeWidth="1.2" />
            <rect x="3.5" y="5" width="19" height="5" rx="2" fill="#6f96d8" stroke="#4a6fb5" strokeWidth="1.2" />
            <path d="M8 14h10M8 18h7" stroke="#8aa4d0" strokeWidth="1.4" strokeLinecap="round" />
        </>}
        {name === "previous" && <path d="M16 5 7 13l9 8v-5h4V10h-4z" fill="#5b8bd9" stroke="#2f58a3" strokeWidth="1" strokeLinejoin="round" />}
        {name === "next" && <path d="M10 5l9 8-9 8v-5H6V10h4z" fill="#5b8bd9" stroke="#2f58a3" strokeWidth="1" strokeLinejoin="round" />}
        {name === "search" && <>
            <circle cx="11" cy="11" r="6" fill="#e8f1ff" stroke="#4a6fb5" strokeWidth="1.6" />
            <path d="m15.5 15.5 6 6" stroke="#4a6fb5" strokeWidth="2.4" strokeLinecap="round" />
        </>}
    </svg>
);

// ---- Conversation ----------------------------------------------------------

interface ConversationProps {
    session: MsnSession;
    query: string;
    focusIndex: number | null;
}

const Conversation = ({ session, query, focusIndex }: ConversationProps) => {
    const containerRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (focusIndex === null) return;
        containerRef.current?.querySelector(`[data-event="${focusIndex}"]`)?.scrollIntoView({ block: "center" });
    }, [focusIndex, session]);

    const rows: ReactNode[] = [];
    let previous: MsnEvent | null = null;
    let lastMessage: MsnEvent | null = null;

    session.events.forEach((event, index) => {
        if (event.kind === "message") {
            const isSameSender = previous?.kind === "message" && previous.from === event.from;
            if (!isSameSender) {
                rows.push(
                    <p key={`h${index}`} className={styles.sender}>
                        {event.from || "?"} {t.says} :
                        {event.time !== null && <span className={styles.time}> ({formatDate(event.time, timeFormatter)})</span>}
                    </p>
                );
            }
            rows.push(
                <p key={index} data-event={index} data-focus={index === focusIndex} className={styles.message} style={event.style} title={formatDate(event.time, shortDateFormatter)}>
                    {renderText(event.text, query)}
                </p>
            );
            lastMessage = event;
        } else {
            const label = (event.kind === "join") ? t.joined
                : (event.kind === "leave") ? t.left
                    : (event.kind === "invitation") ? t.invitation : t.invitationResponse;
            rows.push(
                <p key={index} data-event={index} className={styles.system}>
                    {event.from || "?"} {label}{(event.kind === "invitation" || event.kind === "invitationResponse") && event.text ? ` — ${event.text}` : ""}
                </p>
            );
        }
        previous = event;
    });

    const last = lastMessage as MsnEvent | null;

    return (
        <div ref={containerRef} className={styles.conversationBody}>
            {rows}
            {last?.time != null && <p className={styles.lastMessage}>{t.lastMessage(formatDate(last.time, timeFormatter), formatDate(last.time, dayFormatter))}</p>}
        </div>
    );
};

// ---- Main window -----------------------------------------------------------

const Messenger = () => {
    const { currentWindows, dispatch } = useContext();
    const folderInputRef = useRef<HTMLInputElement | null>(null);
    const filesInputRef = useRef<HTMLInputElement | null>(null);

    const [contacts, setContacts] = useState<Contact[]>([]);
    const [loadStates, setLoadStates] = useState<Record<string, LoadState>>({});
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [selectedSessionId, setSelectedSessionId] = useState<number | null>(null);
    const [focusIndex, setFocusIndex] = useState<number | null>(null);
    const [contactFilter, setContactFilter] = useState("");
    const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
    const [query, setQuery] = useState("");
    const [isSessionsOpen, setIsSessionsOpen] = useState(true);
    const [isDragging, setIsDragging] = useState(false);

    useEffect(() => {
        // Not part of the React/TS input typings
        folderInputRef.current?.setAttribute("webkitdirectory", "");
    }, []);

    const loadContact = useCallback(async (contact: Contact) => {
        setLoadStates((current) => ({ ...current, [contact.id]: { status: "loading" } }));
        try {
            const log = parseMsnLog(decodeLogBuffer(await contact.file.arrayBuffer()));
            setLoadStates((current) => ({ ...current, [contact.id]: { status: "ready", log } }));
        } catch (error) {
            const message = (error instanceof Error) ? error.message : String(error);
            setLoadStates((current) => ({ ...current, [contact.id]: { status: "error", message } }));
        }
    }, []);

    const selectContact = useCallback((contact: Contact) => {
        setSelectedId(contact.id);
        setSelectedSessionId(null);
        setFocusIndex(null);
        setQuery("");
        if (!loadStates[contact.id]) void loadContact(contact);
    }, [loadContact, loadStates]);

    const addFiles = useCallback((fileList: FileList | File[] | null) => {
        const files = Array.from(fileList ?? []).filter((file) => XML_FILE.test(file.name));
        if (!files.length) return;
        setContacts((current) => {
            const known = new Set(current.map((contact) => contact.id));
            const added = files.map(toContact).filter((contact) => !known.has(contact.id));
            return [...current, ...added].sort((a, b) => a.name.localeCompare(b.name, "fr", { sensitivity: "base" }));
        });
    }, []);

    const onInputChange = (event: ChangeEvent<HTMLInputElement>) => {
        addFiles(event.target.files);
        event.target.value = "";
    };

    const onDrop = (event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsDragging(false);
        addFiles(event.dataTransfer.files);
    };

    const clearAll = () => {
        setContacts([]);
        setLoadStates({});
        setSelectedId(null);
        setSelectedSessionId(null);
        setFocusIndex(null);
        setQuery("");
    };

    const selectedContact = contacts.find((contact) => contact.id === selectedId) ?? null;
    const loadState = selectedId ? loadStates[selectedId] : undefined;
    const log = (loadState?.status === "ready") ? loadState.log : null;

    const activeSession = useMemo(() => {
        if (!log) return null;
        return log.sessions.find((session) => session.id === selectedSessionId) ?? log.sessions[0] ?? null;
    }, [log, selectedSessionId]);

    const hits = useMemo(() => (log ? searchMsnLog(log, query) : []), [log, query]);
    const isSearching = query.trim().length >= 2;

    const groups = useMemo(() => {
        const needle = contactFilter.trim().toLowerCase();
        const visible = needle ? contacts.filter((contact) => contact.name.toLowerCase().includes(needle)) : contacts;
        const byLetter = new Map<string, Contact[]>();
        for (const contact of visible) {
            const letter = groupLetter(contact.name);
            byLetter.set(letter, [...(byLetter.get(letter) ?? []), contact]);
        }
        return Array.from(byLetter.entries());
    }, [contacts, contactFilter]);

    const stepSession = (delta: number) => {
        if (!log || !activeSession) return;
        const next = log.sessions[log.sessions.indexOf(activeSession) + delta];
        if (next) {
            setSelectedSessionId(next.id);
            setFocusIndex(null);
        }
    };

    // The participant who isn't the file's contact is (almost always) the owner
    const contactName = log?.participants[0] ?? selectedContact?.name ?? "";
    const hueOf = (value: string) => Array.from(value).reduce((sum, char) => sum + char.charCodeAt(0), 0) % 360;
    const activeIndex = (log && activeSession) ? log.sessions.indexOf(activeSession) : 0;

    const menus: WindowMenuDef[] = [
        { label: t.menuFile, items: [
            { label: t.openFolder, onClick: () => folderInputRef.current?.click() },
            { label: t.openFiles, onClick: () => filesInputRef.current?.click() },
            { separator: true },
            { label: t.close, onClick: clearAll, disabled: !contacts.length },
            { separator: true },
            { label: t.exit, onClick: () => closeWindow(currentWindows.find((item) => item.appId === "winMessenger" && item.active)?.id ?? "", currentWindows, dispatch) },
        ] },
        { label: t.menuContacts, disabled: true },
        { label: t.menuActions, disabled: true },
        { label: t.menuTools, disabled: true },
        { label: t.menuHelp, items: [
            { label: t.about, disabled: true },
        ] },
    ];

    return (
        <div
            className={`${styles.messenger} flex flex-col h-full`}
            data-dragging={isDragging}
            onDragOver={(event) => { event.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={onDrop}
        >
            <WindowMenu menus={menus} />
            <input ref={folderInputRef} type="file" multiple hidden onChange={onInputChange} />
            <input ref={filesInputRef} type="file" accept=".xml,text/xml" multiple hidden onChange={onInputChange} />

            <div className={styles.body}>
                {/* ---- Contact list window ---- */}
                <aside className={styles.contactWindow}>
                    <div className={styles.profile}>
                        <div className={styles.avatarFrame} data-size="small"><DefaultAvatar hue={210} /></div>
                        <div className={styles.profileText}>
                            <strong>{t.ownerName} <span>{t.ownerStatus}</span></strong>
                            <em>{t.ownerMessage}</em>
                        </div>
                    </div>
                    <div className={styles.searchRow}>
                        <input className={styles.input} type="search" placeholder={t.filterContacts} value={contactFilter} onChange={(event) => setContactFilter(event.target.value)} disabled={!contacts.length} />
                    </div>

                    {!contacts.length ? (
                        <div className={styles.emptyList}>
                            <p>{t.emptyBody}</p>
                            <button type="button" className={styles.xpButton} onClick={() => folderInputRef.current?.click()}>{t.openFolder}</button>
                            <button type="button" className={styles.xpButton} onClick={() => filesInputRef.current?.click()}>{t.openFiles}</button>
                        </div>
                    ) : (
                        <XPScrollbars className={styles.list} contentClassName="h-full">
                            <div className={styles.groups}>
                                {groups.map(([letter, members]) => {
                                    const isCollapsed = collapsed[letter] && !contactFilter;
                                    return (
                                        <section key={letter}>
                                            <button type="button" className={styles.groupHeader} onClick={() => setCollapsed((current) => ({ ...current, [letter]: !current[letter] }))}>
                                                <span className={styles.caret} data-collapsed={!!isCollapsed} />
                                                {letter} ({members.length})
                                            </button>
                                            {!isCollapsed && (
                                                <ul>
                                                    {members.map((contact) => (
                                                        <li key={contact.id}>
                                                            <button type="button" className={styles.contact} data-selected={contact.id === selectedId} onClick={() => selectContact(contact)} title={contact.name}>
                                                                <Buddy />
                                                                <span>{contact.name}</span>
                                                            </button>
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}
                                        </section>
                                    );
                                })}
                                {!groups.length && <p className={styles.muted}>{t.noMatch}</p>}
                            </div>
                        </XPScrollbars>
                    )}

                    <footer className={styles.contactFooter}>
                        <img src="/icon__msn--large.png" width={22} height={22} alt="" />
                        <span>{t.footerCount(contacts.length)}</span>
                    </footer>
                </aside>

                {/* ---- Conversation window ---- */}
                <section className={styles.chatWindow}>
                    {!selectedContact && (
                        <div className={styles.placeholder}>
                            <img src="/icon__msn--large.png" width={64} height={64} alt="" />
                            <h2>{t.emptyTitle}</h2>
                            <p>{contacts.length ? t.pickConversation : t.emptyBody}</p>
                        </div>
                    )}
                    {loadState?.status === "loading" && <p className={styles.placeholder}>{t.loading}</p>}
                    {loadState?.status === "error" && <p className={styles.placeholder}>{loadState.message}</p>}

                    {log && activeSession && (
                        <>
                            <div className={styles.toRow}>
                                <span>{t.to}</span>
                                <strong>{log.participants.join(", ") || selectedContact?.name}</strong>
                                <small>&lt;{selectedContact?.name}&gt;</small>
                            </div>

                            <div className={styles.toolbar}>
                                <button type="button" onClick={() => setIsSessionsOpen((open) => !open)} data-active={isSessionsOpen}><Icon name="sessions" /><span>{t.sessions}</span></button>
                                <button type="button" onClick={() => stepSession(-1)} disabled={activeIndex === 0}><Icon name="previous" /><span>{t.previous}</span></button>
                                <button type="button" onClick={() => stepSession(1)} disabled={activeIndex === log.sessions.length - 1}><Icon name="next" /><span>{t.next}</span></button>
                                <div className={styles.toolbarSearch}>
                                    <Icon name="search" />
                                    <input className={styles.input} type="search" placeholder={t.search} value={query} onChange={(event) => setQuery(event.target.value)} aria-label={t.searchLabel} />
                                </div>
                                <small className={styles.toolbarInfo}>{log.messageCount.toLocaleString("fr-CA")} messages · {log.sessions.length} sessions</small>
                            </div>
                            {log.repaired && <p className={styles.warning}>{t.repaired}</p>}

                            <div className={styles.chatRow}>
                                {isSessionsOpen && (
                                    <div className={styles.sessions}>
                                        <h3>{isSearching ? `${hits.length} résultat(s)` : t.sessions}</h3>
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
                                        <Conversation key={`${selectedId}:${activeSession.id}`} session={activeSession} query={query} focusIndex={focusIndex} />
                                    </XPScrollbars>
                                </div>

                                <div className={styles.avatars}>
                                    <div className={styles.avatarFrame}><DefaultAvatar hue={hueOf(contactName)} /></div>
                                    <p>{contactName}</p>
                                    <div className={styles.avatarFrame}><DefaultAvatar hue={210} /></div>
                                    <p>{t.me}</p>
                                </div>
                            </div>
                        </>
                    )}
                </section>
            </div>
        </div>
    );
};

export default Messenger;
