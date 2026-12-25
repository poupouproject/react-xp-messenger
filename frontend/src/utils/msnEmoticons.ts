import emoticonsJSON from "../data/msnEmoticons.json";

// MSN Messenger's built-in emoticons: shortcut text -> picture. The pictures
// themselves (© Microsoft) are NOT part of this repository: `npm run emoticons`
// downloads them into public/emoticons/. Without them the drawings
// of OriginalEmoticon.tsx are used (the emoji below are a last resort).

export interface MsnEmoticon {
    file: string;
    name: string;
    codes: string[];
    emoji: string | null;
    animated: boolean;
}

export const msnEmoticons = emoticonsJSON as MsnEmoticon[];

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const emoticonByCode = new Map<string, MsnEmoticon>();
for (const emoticon of msnEmoticons) {
    for (const code of emoticon.codes) emoticonByCode.set(code.toLowerCase(), emoticon);
}

// Longest codes first so "(brb)" wins over "(b)". Letter-ended codes such as
// ":s" or ":p" must not be followed by a letter, and letter-started ones such
// as "(h)" aren't preceded by one: "Note:suite" stays text.
export const EMOTICON_PATTERN = new RegExp(
    Array.from(emoticonByCode.keys())
        .sort((a, b) => b.length - a.length)
        .map((code) => `${/^[a-z0-9]/i.test(code) ? "(?<![a-z0-9])" : ""}${escapeRegExp(code)}${/[a-z0-9]$/i.test(code) ? "(?![a-z])" : ""}`)
        .join("|"),
    "gi"
);

// Text without its emoticon codes, to sort and group pseudos by their first letter
export const stripEmoticons = (text: string) => text.replace(EMOTICON_PATTERN, " ");
