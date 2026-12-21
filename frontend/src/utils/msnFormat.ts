import { t } from "./msnStrings";

export const dateFormatter = new Intl.DateTimeFormat("fr-CA", { dateStyle: "long", timeStyle: "short" });
export const shortDateFormatter = new Intl.DateTimeFormat("fr-CA", { dateStyle: "medium", timeStyle: "short" });
export const dayFormatter = new Intl.DateTimeFormat("fr-CA", { dateStyle: "long" });
export const monthFormatter = new Intl.DateTimeFormat("fr-CA", { month: "long", year: "numeric" });
export const timeFormatter = new Intl.DateTimeFormat("fr-CA", { timeStyle: "short" });

export const formatDate = (time: number | null, formatter: Intl.DateTimeFormat = dateFormatter) => (time === null) ? t.unknownDate : formatter.format(time);

// Letters people used in place of ordinary ones in their pseudos (§amuel, St£pH, ÐÅ®këZêÑ…)
const LOOKALIKES: Record<string, string> = {
    "§": "s", "$": "s", "@": "a", "£": "e", "€": "e", "¢": "c", "¥": "y", "ß": "b", "µ": "u",
    "ð": "d", "đ": "d", "ø": "o", "æ": "a", "œ": "o", "þ": "p", "ł": "l", "ı": "i",
};

// "°o.O", "Oo", "O.o°": eyes drawn around a name, not part of it
const EYES = /(^|[^a-z])[°º•.]*(?:o\.?o)[°º•.]*(?=[^a-z]|$)/gi;

// Sort key of a pseudo for the contact list: decoration before the first real
// letter dropped ("- Spleak -", "--> NaD <--", "*KIM*", "~¤~ tite-karine"…),
// accents removed, lookalike letters read as letters. Emoticons and Plus! codes
// must already be stripped (replace emoticons with a space).
export const nameKey = (name: string): string => {
    const plain = Array.from(name.toLowerCase().replace(EYES, "$1 "))
        .map((char) => LOOKALIKES[char] ?? char.normalize("NFD").replace(/[\u0300-\u036f]/g, ""))
        .join("");
    const start = plain.search(/[a-z0-9]/);
    return start < 0 ? "" : plain.slice(start);
};

// Group heading for the contact list: first letter of the sort key, "#" for digits or nothing
export const groupLetter = (key: string) => {
    const letter = key.charAt(0).toUpperCase();
    return /[A-Z]/.test(letter) ? letter : "#";
};

export const hueOf = (value: string) => Array.from(value).reduce((sum, char) => sum + char.charCodeAt(0), 0) % 360;
