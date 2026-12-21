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
    menuHelp: "Aide",
    openFolder: "Ouvrir un dossier d'historique…",
    openFiles: "Ouvrir des fichiers .xml…",
    close: "Fermer l'historique chargé",
    exit: "Quitter",
    about: "À propos de l'historique",
    contacts: "Conversations",
    filterContacts: "Filtrer les contacts…",
    search: "Rechercher dans cette conversation…",
    sessions: "Sessions",
    emptyTitle: "Visionneuse d'historique MSN Messenger",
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
    hitsTruncated: "Résultats limités aux premières occurrences.",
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
const timeFormatter = new Intl.DateTimeFormat("fr-CA", { timeStyle: "short" });

const formatDate = (time: number | null, formatter = dateFormatter) => (time === null) ? t.unknownDate : formatter.format(time);

const toContact = (file: File): Contact => ({
    id: `${file.webkitRelativePath || file.name}:${file.size}:${file.lastModified}`,
    name: file.name.replace(XML_FILE, ""),
    file,
});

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

    session.events.forEach((event, index) => {
        if (event.kind === "message") {
            const isSameSender = previous?.kind === "message" && previous.from === event.from;
            if (!isSameSender) {
                rows.push(
                    <p key={`h${index}`} className={styles.sender}>
                        {event.from || "?"} {t.says}
                        {event.time !== null && <span className={styles.time}> ({formatDate(event.time, timeFormatter)})</span>} :
                    </p>
                );
            }
            rows.push(
                <p key={index} data-event={index} data-focus={index === focusIndex} className={styles.message} style={event.style} title={formatDate(event.time, shortDateFormatter)}>
                    {highlight(event.text, query)}
                </p>
            );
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

    return <div ref={containerRef} className={styles.conversationBody}>{rows}</div>;
};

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
    const [query, setQuery] = useState("");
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

    const filteredContacts = useMemo(() => {
        const needle = contactFilter.trim().toLowerCase();
        return needle ? contacts.filter((contact) => contact.name.toLowerCase().includes(needle)) : contacts;
    }, [contacts, contactFilter]);

    const stepSession = (delta: number) => {
        if (!log || !activeSession) return;
        const index = log.sessions.indexOf(activeSession) + delta;
        const next = log.sessions[index];
        if (next) {
            setSelectedSessionId(next.id);
            setFocusIndex(null);
        }
    };

    const menus: WindowMenuDef[] = [
        { label: t.menuFile, items: [
            { label: t.openFolder, onClick: () => folderInputRef.current?.click() },
            { label: t.openFiles, onClick: () => filesInputRef.current?.click() },
            { separator: true },
            { label: t.close, onClick: clearAll, disabled: !contacts.length },
            { separator: true },
            { label: t.exit, onClick: () => closeWindow(currentWindows.find((item) => item.appId === "winMessenger" && item.active)?.id ?? "", currentWindows, dispatch) },
        ] },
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

            {!contacts.length ? (
                <div className={styles.empty}>
                    <img src="/icon__messenger--large.png" width={64} height={64} alt="" />
                    <h2>{t.emptyTitle}</h2>
                    <p>{t.emptyBody}</p>
                    <div className={styles.emptyActions}>
                        <button type="button" onClick={() => folderInputRef.current?.click()}>{t.openFolder}</button>
                        <button type="button" onClick={() => filesInputRef.current?.click()}>{t.openFiles}</button>
                    </div>
                </div>
            ) : (
                <div className={styles.body}>
                    <aside className={styles.contacts}>
                        <h3 className={styles.paneTitle}>{t.contacts} ({contacts.length})</h3>
                        <input className={styles.input} type="search" placeholder={t.filterContacts} value={contactFilter} onChange={(event) => setContactFilter(event.target.value)} />
                        <XPScrollbars className={styles.list} contentClassName="h-full">
                            <ul>
                                {filteredContacts.map((contact) => (
                                    <li key={contact.id}>
                                        <button type="button" className={styles.listItem} data-selected={contact.id === selectedId} onClick={() => selectContact(contact)} title={contact.name}>
                                            <img src="/icon__messenger--large.png" width={16} height={16} alt="" />
                                            <span>{contact.name}</span>
                                        </button>
                                    </li>
                                ))}
                                {!filteredContacts.length && <li className={styles.muted}>{t.noMatch}</li>}
                            </ul>
                        </XPScrollbars>
                    </aside>

                    <section className={styles.main}>
                        {!selectedContact && <p className={styles.placeholder}>{t.pickConversation}</p>}
                        {loadState?.status === "loading" && <p className={styles.placeholder}>{t.loading}</p>}
                        {loadState?.status === "error" && <p className={styles.placeholder}>{loadState.message}</p>}

                        {log && activeSession && (
                            <>
                                <header className={styles.header}>
                                    <div className={styles.headerTitle}>
                                        <strong>{log.participants.join(" · ") || selectedContact?.name}</strong>
                                        <span>{log.messageCount.toLocaleString("fr-CA")} messages · {log.sessions.length} sessions</span>
                                    </div>
                                    <input className={styles.input} type="search" placeholder={t.search} value={query} onChange={(event) => setQuery(event.target.value)} />
                                </header>
                                {log.repaired && <p className={styles.warning}>{t.repaired}</p>}

                                <div className={styles.split}>
                                    <div className={styles.sessions}>
                                        <h3 className={styles.paneTitle}>{isSearching ? `${hits.length} résultat(s)` : t.sessions}</h3>
                                        <XPScrollbars className={styles.list} contentClassName="h-full">
                                            {isSearching ? (
                                                <ul>
                                                    {hits.map((hit, index) => (
                                                        <li key={index}>
                                                            <button type="button" className={styles.listItem} data-selected={hit.sessionId === activeSession.id && hit.eventIndex === focusIndex}
                                                                onClick={() => { setSelectedSessionId(hit.sessionId); setFocusIndex(hit.eventIndex); }}>
                                                                <span className={styles.hit}>
                                                                    <small>{formatDate(hit.time, shortDateFormatter)} — {hit.from}</small>
                                                                    <span>{hit.snippet}</span>
                                                                </span>
                                                            </button>
                                                        </li>
                                                    ))}
                                                    {!hits.length && <li className={styles.muted}>{t.noMatch}</li>}
                                                </ul>
                                            ) : (
                                                <ul>
                                                    {log.sessions.map((session) => (
                                                        <li key={session.id}>
                                                            <button type="button" className={styles.listItem} data-selected={session.id === activeSession.id}
                                                                onClick={() => { setSelectedSessionId(session.id); setFocusIndex(null); }}>
                                                                <span className={styles.hit}>
                                                                    <small>{formatDate(session.start, shortDateFormatter)}</small>
                                                                    <span>{session.messageCount} msg</span>
                                                                </span>
                                                            </button>
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}
                                        </XPScrollbars>
                                    </div>

                                    <div className={styles.conversation}>
                                        <div className={styles.sessionBar}>
                                            <button type="button" onClick={() => stepSession(-1)} disabled={log.sessions.indexOf(activeSession) === 0} aria-label="Session précédente">◀</button>
                                            <span>{formatDate(activeSession.start)}</span>
                                            <button type="button" onClick={() => stepSession(1)} disabled={log.sessions.indexOf(activeSession) === log.sessions.length - 1} aria-label="Session suivante">▶</button>
                                        </div>
                                        <XPScrollbars className={styles.list} contentClassName="h-full">
                                            <Conversation key={`${selectedId}:${activeSession.id}`} session={activeSession} query={query} focusIndex={focusIndex} />
                                        </XPScrollbars>
                                    </div>
                                </div>
                            </>
                        )}
                    </section>
                </div>
            )}
        </div>
    );
};

export default Messenger;
