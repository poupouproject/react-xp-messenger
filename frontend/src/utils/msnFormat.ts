import { t } from "./msnStrings";

export const dateFormatter = new Intl.DateTimeFormat("fr-CA", { dateStyle: "long", timeStyle: "short" });
export const shortDateFormatter = new Intl.DateTimeFormat("fr-CA", { dateStyle: "medium", timeStyle: "short" });
export const dayFormatter = new Intl.DateTimeFormat("fr-CA", { dateStyle: "long" });
export const monthFormatter = new Intl.DateTimeFormat("fr-CA", { month: "long", year: "numeric" });
export const timeFormatter = new Intl.DateTimeFormat("fr-CA", { timeStyle: "short" });

export const formatDate = (time: number | null, formatter: Intl.DateTimeFormat = dateFormatter) => (time === null) ? t.unknownDate : formatter.format(time);

// Group heading for the contact list: first letter, accents stripped
export const groupLetter = (name: string) => {
    const letter = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").charAt(0).toUpperCase();
    return /[A-Z]/.test(letter) ? letter : "#";
};

export const hueOf = (value: string) => Array.from(value).reduce((sum, char) => sum + char.charCodeAt(0), 0) % 360;
