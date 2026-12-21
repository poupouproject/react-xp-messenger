import { useSyncExternalStore } from "react";
import { decodeLogBuffer, parseMsnLog } from "./msnLog";
import type { MsnLog } from "./msnLog";

// In-memory store shared by the Messenger contact list and every conversation
// window. Nothing is persisted or uploaded: reloading the page forgets it all.

export interface MsnContact {
    id: string;
    name: string;
    file: File;
}

export type MsnLoadState = { status: "loading" } | { status: "ready"; log: MsnLog } | { status: "error"; message: string };

interface Snapshot {
    contacts: MsnContact[];
    loads: Record<string, MsnLoadState>;
}

const XML_FILE = /\.xml$/i;

let snapshot: Snapshot = { contacts: [], loads: {} };
const listeners = new Set<() => void>();

const update = (next: Snapshot) => {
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
};

export const clearLogs = () => update({ contacts: [], loads: {} });

export const loadContact = async (contact: MsnContact) => {
    if (snapshot.loads[contact.id]) return;
    update({ ...snapshot, loads: { ...snapshot.loads, [contact.id]: { status: "loading" } } });

    let state: MsnLoadState;
    try {
        state = { status: "ready", log: parseMsnLog(decodeLogBuffer(await contact.file.arrayBuffer())) };
    } catch (error) {
        state = { status: "error", message: (error instanceof Error) ? error.message : String(error) };
    }
    update({ ...snapshot, loads: { ...snapshot.loads, [contact.id]: state } });
};
