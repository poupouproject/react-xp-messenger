import { useEffect, useMemo, useRef, useState } from "react";
import { useContext } from "../../../context/context";
import { closeWindow, generateUniqueId, updateCurrentActiveWindow } from "../../../utils/general";
import { stripEmoticons } from "../../../utils/msnEmoticons";
import { formatDate, groupLetter, monthFormatter, nameKey } from "../../../utils/msnFormat";
import { stripPlusCodes } from "../../../utils/msnPlus";
import { addLogFiles, clearLogs, contactLabel, contactSideOf, loadContact, ownerNickname, useMsnStore, visibleContacts } from "../../../utils/msnStore";
import { t } from "../../../utils/msnStrings";
import { AddBuddyIcon, Buddy, DefaultAvatar, InfoIcon } from "../../Msn/MsnIcons";
import MsnText from "../../Msn/MsnText";
import WindowMenu from "../../WindowMenu/WindowMenu";
import XPScrollbars from "../../XPScrollbars/XPScrollbars";
import styles from "./Messenger.module.scss";
import MessengerSignIn from "./MessengerSignIn";
import type { MsnContact } from "../../../utils/msnStore";
import type { WindowMenuDef } from "../../WindowMenu/WindowMenu";
import type { ChangeEvent, DragEvent } from "react";

// Reading a few files takes no time: keep "Connexion en cours" long enough to see it
const MIN_SIGN_IN_MS = 2500;

interface MessengerProps {
    id?: string | number;
}

// The contact list window. Each contact is an XML history file; opening one
// (double-click) starts a conversation window, like the real client.
const Messenger = ({ id }: MessengerProps) => {
    const { currentWindows, dispatch } = useContext();
    const store = useMsnStore();
    const { contacts, loads } = store;
    const shown = useMemo(() => visibleContacts(store), [store]);
    const folderInputRef = useRef<HTMLInputElement | null>(null);
    const filesInputRef = useRef<HTMLInputElement | null>(null);

    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [filter, setFilter] = useState("");
    const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
    const [isDragging, setIsDragging] = useState(false);

    const [connecting, setConnecting] = useState(false);

    useEffect(() => {
        if (!connecting) return;
        const timer = setTimeout(() => setConnecting(false), MIN_SIGN_IN_MS);
        return () => clearTimeout(timer);
    }, [connecting]);

    // Every way of picking files goes through here; only the first one signs in
    const openLogs = (files: FileList | File[] | null) => {
        if (!contacts.length) setConnecting(true);
        addLogFiles(files);
    };

    useEffect(() => {
        // Not part of the React/TS input typings
        folderInputRef.current?.setAttribute("webkitdirectory", "");
    }, []);

    const groups = useMemo(() => {
        const needle = filter.trim().toLowerCase();
        const key = (contact: MsnContact) => nameKey(stripEmoticons(stripPlusCodes(contactLabel(store, contact)))) || nameKey(contact.name);
        const visible = (needle ? shown.filter((contact) => `${contact.name} ${stripPlusCodes(contactLabel(store, contact))}`.toLowerCase().includes(needle)) : [...shown])
            .sort((a, b) => key(a).localeCompare(key(b), "fr", { sensitivity: "base" }));
        const byLetter = new Map<string, MsnContact[]>();
        for (const contact of visible) {
            const letter = groupLetter(key(contact));
            byLetter.set(letter, [...(byLetter.get(letter) ?? []), contact]);
        }
        return Array.from(byLetter.entries()).sort(([a], [b]) => (a === "#" ? 1 : b === "#" ? -1 : a.localeCompare(b)));
    }, [shown, filter, store]);

    const openConversation = (contact: MsnContact) => {
        void loadContact(contact);

        const existing = currentWindows.find((item) => item.appId === "msnConversation" && (item.content as { contactId?: string } | undefined)?.contactId === contact.id);
        if (existing) {
            dispatch({ type: "SET_CURRENT_WINDOWS", payload: updateCurrentActiveWindow(existing.id, currentWindows) });
            return;
        }

        const offset = currentWindows.filter((item) => item.appId === "msnConversation").length * 25;
        const conversation = {
            id: generateUniqueId(),
            appId: "msnConversation",
            active: true,
            history: [],
            forward: [],
            title: `${stripPlusCodes(contactLabel(store, contact))} - ${t.conversation}`,
            top: 40 + offset,
            left: 60 + offset,
            content: { contactId: contact.id },
        };
        const updated = currentWindows.filter((item) => item.appId !== "run");
        updated.push(conversation);
        dispatch({ type: "SET_CURRENT_WINDOWS", payload: updateCurrentActiveWindow(conversation.id, updated) });
    };

    const signOut = () => {
        clearLogs();
        setConnecting(false);
        setSelectedId(null);
        setFilter("");
    };

    const onInputChange = (event: ChangeEvent<HTMLInputElement>) => {
        openLogs(event.target.files);
        event.target.value = "";
    };

    const onDrop = (event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsDragging(false);
        openLogs(event.dataTransfer.files);
    };

    const pickFolder = () => folderInputRef.current?.click();
    const pickFiles = () => filesInputRef.current?.click();

    // Signed out until history is chosen, "signing in" while the files are read
    const pending = contacts.filter((contact) => !loads[contact.id] || loads[contact.id].status === "loading").length;
    const phase = !contacts.length ? "signedOut" : (pending || connecting) ? "signingIn" : "signedIn";
    const ownerNick = ownerNickname(store);

    const menus: WindowMenuDef[] = [
        { label: t.menuFile, items: [
            ...(phase === "signedOut" ? [{ label: t.signIn, onClick: pickFolder }] : [{ label: t.openFolder, onClick: pickFolder }]),
            { label: t.openFiles, onClick: pickFiles },
            { separator: true },
            { label: t.close, onClick: signOut, disabled: phase !== "signedIn" },
            { separator: true },
            { label: t.exit, onClick: () => { if (id !== undefined) closeWindow(id, currentWindows, dispatch); } },
        ] },
        { label: t.menuContacts, disabled: true },
        { label: t.menuActions, disabled: true },
        { label: t.menuTools, disabled: true },
        { label: t.menuHelp, items: [{ label: t.about, disabled: true }] },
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

            {phase !== "signedIn" ? (
                <MessengerSignIn progress={phase === "signingIn" ? { done: contacts.length - pending, total: contacts.length } : null} onSignIn={openLogs} onCancel={signOut} />
            ) : (
                <div className={styles.body}>
                    <section className={styles.profile}>
                        <div className={styles.brand}>
                            <span className={styles.expand} />
                            <img src="/icon__msn--large.png" width={18} height={18} alt="" />
                            <strong>{t.appName}</strong>
                        </div>
                        <div className={styles.profileRow}>
                            <div className={styles.avatarFrame}><DefaultAvatar hue={210} className={styles.avatarImage} /></div>
                            <div className={styles.profileText}>
                                <strong title={ownerNick ? stripPlusCodes(ownerNick) : undefined}>{ownerNick ? <MsnText text={ownerNick} /> : t.ownerName} <span className={styles.ownerStatus}>({t.online})</span><span className={styles.dropArrow} /></strong>
                                <em>{t.ownerMessage}<span className={styles.dropArrow} /></em>
                            </div>
                        </div>
                    </section>

                    <section className={styles.contactsPanel}>
                        <div className={styles.buddyTab}><Buddy size={34} /></div>
                        <div className={styles.contactsHead}>
                            <button type="button" className={styles.infoBar} onClick={pickFolder}><InfoIcon /> <span>{t.infoBar}</span></button>
                            <button type="button" className={styles.addContact} onClick={pickFiles}><AddBuddyIcon /> <span>{t.addContact}</span></button>
                            <input className={styles.filter} type="search" placeholder={t.filterContacts} value={filter} onChange={(event) => setFilter(event.target.value)} disabled={!contacts.length} />
                        </div>

                        <XPScrollbars className={styles.list} contentClassName="h-full">
                            <div className={styles.groups}>
                                {!contacts.length && <p className={styles.muted}>{t.emptyList}</p>}
                                {groups.map(([letter, members]) => {
                                    const isCollapsed = collapsed[letter] && !filter;
                                    return (
                                        <section key={letter}>
                                            <button type="button" className={styles.groupHeader} onClick={() => setCollapsed((current) => ({ ...current, [letter]: !current[letter] }))}>
                                                <span className={styles.caret} data-collapsed={!!isCollapsed} />
                                                {letter} ({members.length})
                                            </button>
                                            {!isCollapsed && (
                                                <ul>
                                                    {members.map((contact) => {
                                                        const load = loads[contact.id];
                                                        const log = (load?.status === "ready") ? load.log : null;
                                                        return (
                                                            <li key={contact.id}>
                                                                <button
                                                                    type="button"
                                                                    className={styles.contact}
                                                                    data-selected={contact.id === selectedId}
                                                                    title={log ? `${stripPlusCodes(log.sides[contactSideOf(store, contact.id)].last)} <${contact.name}>${log.last != null ? `\n${t.lastSeen(formatDate(log.last, monthFormatter))}` : ""}` : contact.name}
                                                                    onClick={() => setSelectedId(contact.id)}
                                                                    onDoubleClick={() => openConversation(contact)}
                                                                    onKeyDown={(event) => { if (event.key === "Enter") openConversation(contact); }}
                                                                >
                                                                    <span className={styles.contactIcon}><Buddy status={load?.status === "ready" ? "online" : "offline"} /></span>
                                                                    <span className={styles.contactLine}>
                                                                        <span className={styles.contactName}><MsnText text={log ? contactLabel(store, contact) : contact.name} /></span>
                                                                        {log && <span className={styles.status}> {t.messagesCount(log.messageCount)}</span>}
                                                                        {load?.status === "loading" && <span className={styles.status}> {t.loading}</span>}
                                                                        {load?.status === "error" && <span className={styles.status}> {t.error}</span>}
                                                                    </span>
                                                                </button>
                                                            </li>
                                                        );
                                                    })}
                                                </ul>
                                            )}
                                        </section>
                                    );
                                })}
                                {!!contacts.length && !groups.length && <p className={styles.muted}>{t.noMatch}</p>}
                            </div>
                        </XPScrollbars>
                    </section>

                    <footer className={styles.banner}>
                        <img src="/icon__msn--large.png" width={34} height={34} alt="" />
                        <div>
                            <strong>{t.appName}</strong>
                            <span>{t.footerCount(shown.length)}</span>
                        </div>
                    </footer>
                </div>
            )}
        </div>
    );
};

export default Messenger;
