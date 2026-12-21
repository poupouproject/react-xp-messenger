import type { CSSProperties } from "react";

// Messenger Plus! formatting codes, very common in 2005-2007 pseudos:
//   ·$4 / ·$#8080FF      text colour (palette index or hex)
//   ·$4,8 / ·$,8         text and/or background colour
//   ·# bold  ·& italic  ·' underline  ·@ strikethrough  ·0 reset
// and the Plus! 4 "BBCode" style: [c=4]…[/c], [a=8]…[/a], [b], [i], [u], [s].
// Without Plus! the real client showed them raw; with it (most people), they
// were drawn as colours and the codes were hidden. We draw them.

export interface PlusSegment {
    text: string;
    style: CSSProperties;
}

// Plus! palette, first 16 entries (the ones people actually typed)
const PALETTE = [
    "#ffffff", "#000000", "#00007f", "#009300", "#ff0000", "#7f0000", "#9c009c", "#fc7f00",
    "#ffff00", "#00fc00", "#009393", "#00ffff", "#0000fc", "#ff00ff", "#7f7f7f", "#d2d2d2",
];

const colorOf = (value: string | undefined): string | undefined => {
    if (!value) return undefined;
    if (value.startsWith("#")) return /^#[0-9a-f]{6}$/i.test(value) ? value : undefined;
    return PALETTE[Number(value)];
};

const TOKEN = /·\$(#[0-9a-f]{6}|\d{1,2})?(?:,(#[0-9a-f]{6}|\d{1,2}))?|·[#&'@0]|\[(\/?)([bius])\]|\[([ca])=(#[0-9a-f]{6}|\d{1,2})\]|\[\/([ca])\]/gi;

interface State {
    color?: string;
    background?: string;
    bold: boolean;
    italic: boolean;
    underline: boolean;
    strike: boolean;
}

const toStyle = (state: State): CSSProperties => {
    const style: CSSProperties = {};
    if (state.color) style.color = state.color;
    if (state.background) style.backgroundColor = state.background;
    if (state.bold) style.fontWeight = "bold";
    if (state.italic) style.fontStyle = "italic";
    const decorations = [state.underline && "underline", state.strike && "line-through"].filter(Boolean);
    if (decorations.length) style.textDecoration = decorations.join(" ");
    return style;
};

export const parsePlusCodes = (input: string): PlusSegment[] => {
    const segments: PlusSegment[] = [];
    let state: State = { bold: false, italic: false, underline: false, strike: false };
    let cursor = 0;

    const push = (end: number) => {
        if (end > cursor) segments.push({ text: input.slice(cursor, end), style: toStyle(state) });
    };

    for (const match of input.matchAll(TOKEN)) {
        const [token, fg, bg, close, tag, openTag, openValue, closeTag] = match;
        push(match.index);
        cursor = match.index + token.length;

        if (token.startsWith("·$")) {
            // "·$" alone resets the colours
            state = (fg === undefined && bg === undefined) ? { ...state, color: undefined, background: undefined } : { ...state, color: colorOf(fg) ?? state.color, background: colorOf(bg) ?? state.background };
        } else if (token === "·#") state = { ...state, bold: !state.bold };
        else if (token === "·&") state = { ...state, italic: !state.italic };
        else if (token === "·'") state = { ...state, underline: !state.underline };
        else if (token === "·@") state = { ...state, strike: !state.strike };
        else if (token === "·0") state = { bold: false, italic: false, underline: false, strike: false };
        else if (tag) {
            const on = close !== "/";
            const key = ({ b: "bold", i: "italic", u: "underline", s: "strike" } as const)[tag.toLowerCase() as "b" | "i" | "u" | "s"];
            state = { ...state, [key]: on };
        } else if (openTag) {
            state = openTag.toLowerCase() === "c" ? { ...state, color: colorOf(openValue) } : { ...state, background: colorOf(openValue) };
        } else if (closeTag) {
            state = closeTag.toLowerCase() === "c" ? { ...state, color: undefined } : { ...state, background: undefined };
        }
    }
    push(input.length);
    return segments;
};

// Plain text of a pseudo, for sorting, tooltips and window titles
export const stripPlusCodes = (input: string) => parsePlusCodes(input).map((segment) => segment.text).join("");
