import type { ReactNode } from "react";

// Emoticons drawn for this project (original artwork, no Microsoft assets):
// pebble-shaped faces, mint by default. Shown when the downloaded pack is not
// there, as in the published builds. Keys are the "file" of msnEmoticons.json.

const INK = "#17414a";

const eyes = <><rect x="7.2" y="8" width="2.2" height="4" rx="1.1" fill={INK} /><rect x="14.6" y="8" width="2.2" height="4" rx="1.1" fill={INK} /></>;

const line = (d: string, color = INK) => <path d={d} fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />;

const face = (children: ReactNode, fill = "#7fdcc4", edge = "#2b8f80") => (
    <>
        <rect x="1.5" y="3" width="21" height="18.5" rx="8" fill={fill} stroke={edge} strokeWidth="1.3" />
        <path d="M5 8.5C5.6 6.6 7 5.4 9 5.2" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" opacity="0.8" />
        {children}
    </>
);

const heart = "M12 21C5 16 2 12.5 2 8.5 2 5.5 4.3 3.5 7 3.5c2.2 0 4 1.2 5 3.2 1-2 2.8-3.2 5-3.2 2.7 0 5 2 5 5 0 4-3 7.5-10 12.5z";

const hand = (
    <>
        <rect x="2" y="11" width="5" height="10" rx="1.4" fill="#5a6fd6" stroke="#34459b" strokeWidth="1.1" />
        <path d="M7.5 12 11.5 3.2c2.3-.4 3.2 1.3 2.7 3.3L13.5 9.5h5.7c2 0 2.8 1.5 2.4 3l-1.5 6.3c-.4 1.5-1.3 2.2-2.8 2.2H7.5z" fill="#a9ecda" stroke="#2b8f80" strokeWidth="1.2" strokeLinejoin="round" />
    </>
);

const person = (hair: ReactNode, shirt: string) => (
    <>
        <path d="M4 22.5c0-4.5 3-6.5 8-6.5s8 2 8 6.5z" fill={shirt} stroke={INK} strokeWidth="1" />
        <rect x="6.5" y="4.5" width="11" height="12" rx="5" fill="#e9b48c" stroke={INK} strokeWidth="1" />
        {hair}
        <circle cx="9.8" cy="11" r="0.9" fill={INK} /><circle cx="14.2" cy="11" r="0.9" fill={INK} />
        <path d="M10 13.6q2 1.5 4 0" fill="none" stroke={INK} strokeWidth="1" strokeLinecap="round" />
    </>
);

const DRAWINGS: Record<string, ReactNode> = {
    "smile": face(<>{eyes}{line("M8 15q4 3.4 8 0")}</>),
    "open-mouthed-smile": face(<>{eyes}<path d="M7 13.8h10c0 3.4-2 5.2-5 5.2s-5-1.8-5-5.2z" fill={INK} /><path d="M9.3 17.9q2.7-1.8 5.4 0-2.7 1.8-5.4 0z" fill="#ff8a80" /></>),
    "winking-smile": face(<><rect x="7.2" y="8" width="2.2" height="4" rx="1.1" fill={INK} />{line("M14 10.5h3.6")}{line("M8 15q4 3.4 8 0")}</>),
    "surprised-smile": face(<>{eyes}<ellipse cx="12" cy="16.3" rx="2" ry="2.5" fill={INK} /></>),
    "smile-with-tongue-out": face(<>{eyes}<path d="M10.5 15.5h4.5v3a2.25 2.25 0 0 1-4.5 0z" fill="#ff7d92" stroke="#b83a55" strokeWidth="0.8" />{line("M7.5 15h9")}</>),
    "hot-smile": face(<><path d="M4 8h16l-1 3.8c-.4 1.3-1.2 1.7-2.5 1.7h-1.3c-1.3 0-2-.6-2.3-1.7L12.5 10h-1l-.4 1.8c-.3 1.1-1 1.7-2.3 1.7H7.5c-1.3 0-2.1-.4-2.5-1.7z" fill="#3a2a66" />{line("M9 16.8q3.5 2 6.5-.6")}</>),
    "angry-smile": face(<>{line("M6.5 8 10 9.8M17.5 8 14 9.8")}<circle cx="8.7" cy="11.7" r="1.2" fill={INK} /><circle cx="15.3" cy="11.7" r="1.2" fill={INK} />{line("M8.5 17.5q3.5-2.8 7 0")}</>, "#ff9478", "#b8432b"),
    "embarrassed-smile": face(<>{eyes}<ellipse cx="6" cy="14.5" rx="2" ry="1.3" fill="#ff7d92" /><ellipse cx="18" cy="14.5" rx="2" ry="1.3" fill="#ff7d92" />{line("M10 16.5h4")}</>, "#ffc4b8", "#c96a5c"),
    "confused-smile": face(<>{eyes}{line("M7.5 16.5q1.5-2 3 0t3 0 3 0")}</>, "#c9b8f2", "#7459b8"),
    "sad-smile": face(<>{eyes}{line("M8 17.3q4-3.4 8 0")}</>, "#9cc4f2", "#41729f"),
    "crying-face": face(<>{eyes}{line("M8.5 17.5q3.5-2.8 7 0")}<path d="M18.5 12c1.7 2.4 2.3 3.5 2.3 4.6a2.3 2.3 0 0 1-4.6 0c0-1.1.6-2.2 2.3-4.6z" fill="#2f86e0" stroke="#fff" strokeWidth="0.7" /></>, "#9cc4f2", "#41729f"),
    "disappointed-smile": face(<>{eyes}{line("M8 16h8")}</>, "#cfd8dc", "#73858c"),
    "devil": <><path d="M4.5 7.5 3 .8l6 3.2zM19.5 7.5 21 .8l-6 3.2z" fill="#6a2c91" />{face(<>{line("M6.5 8.2 10 10M17.5 8.2 14 10")}<circle cx="8.7" cy="11.8" r="1.2" fill={INK} /><circle cx="15.3" cy="11.8" r="1.2" fill={INK} />{line("M7.5 15q4.5 4 9 0")}</>, "#c58be0", "#6a2c91")}</>,
    "angel": <><path d="M3.5 14C-.5 11 .2 7.5 1.5 6.5 3 8 5 9 6 10zM20.5 14c4-3 3.3-6.5 2-7.5C21 8 19 9 18 10z" fill="#fff" stroke="#8aa4d0" strokeWidth="0.8" />{face(<>{line("M7 10.8q1.4-1.6 2.8 0M14.2 10.8q1.4-1.6 2.8 0")}{line("M8.5 15q3.5 3 7 0")}</>, "#d8f3ff", "#5a9fc4")}<ellipse cx="12" cy="2.2" rx="5" ry="1.4" fill="none" stroke="#f0a92e" strokeWidth="1.2" /></>,
    "red-heart": <><path d={heart} fill="#e5387f" stroke="#941b4c" strokeWidth="1.2" strokeLinejoin="round" /><path d="M5 9c0-1.6.8-2.6 2.3-2.8" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" opacity="0.8" /></>,
    "broken-heart": <><path d={heart} fill="#8d7aa8" stroke="#4d3d66" strokeWidth="1.2" strokeLinejoin="round" /><path d="M12 6.5 9.5 10.5l4 2.5-2.5 3.5 1 4.5" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" /></>,
    "red-lips": <><path d="M1.5 12C5 9 7 6.5 9 6.5c1.3 0 2.2.8 3 1.6.8-.8 1.7-1.6 3-1.6 2 0 4 2.5 7.5 5.5-3 4-6.5 6.5-10.5 6.5S4.5 16 1.5 12z" fill="#e5387f" stroke="#941b4c" strokeWidth="1.1" strokeLinejoin="round" /><path d="M5 12q3.5-1.2 7 0 3.5-1.2 7 0-3.5 2.3-7 2.3T5 12z" fill="#fff" /></>,
    "thumbs-up": hand,
    "thumbs-down": <g transform="matrix(1 0 0 -1 0 24)">{hand}</g>,
    "star": <path d="m12 2 2.9 6.4 7 .8-5.2 4.7 1.5 6.9L12 17.3l-6.2 3.5 1.5-6.9L2.1 9.2l7-.8z" fill="#ff9f5a" stroke="#b85a1c" strokeWidth="1.3" strokeLinejoin="round" />,
    "boy": person(<path d="M6.5 9C6 4 9 2 13 2.5c3.5.3 5 2.8 4.5 6.5-2-.5-3-1.5-4-3-1.5 2-4 3-7 3z" fill="#5a3a28" />, "#5a6fd6"),
    "girl": person(<path d="M6.5 9.5c2.5-.3 4.5-1.5 5.5-3.5 1 2 3 3.2 5.5 3.5l.3 7c2.7-1 2.7-5 2.2-8.5C19.3 3.5 16 1.5 12 1.5S4.7 3.5 4 8c-.5 3.5-.5 7.5 2.2 8.5z" fill="#a34a2c" />, "#e5387f"),
    "coffee-cup": <><path d="M8 2q-1.5 1.8 0 3.5M12.5 2q-1.5 1.8 0 3.5" fill="none" stroke="#8aa4b0" strokeWidth="1.3" strokeLinecap="round" /><path d="M17 10h2.2a2.8 2.8 0 0 1 0 5.6H16.5" fill="none" stroke="#2b8f80" strokeWidth="1.7" /><path d="M3 7.5h14.5v8c0 3-2 5-5 5H8c-3 0-5-2-5-5z" fill="#7fdcc4" stroke="#2b8f80" strokeWidth="1.2" /><path d="M4.5 9h11.5v1.5H4.5z" fill="#6b4226" /></>,
    "note": <><path d="M9 17V4.5l11-2v12.5" fill="none" stroke="#5a3fa8" strokeWidth="2" strokeLinejoin="round" /><path d="M9 5l11-2v3L9 8z" fill="#5a3fa8" /><ellipse cx="6.3" cy="17.8" rx="3.3" ry="2.6" fill="#5a3fa8" /><ellipse cx="17.3" cy="15.8" rx="3.3" ry="2.6" fill="#5a3fa8" /></>,
};

export const OriginalEmoticon = ({ file, label, className, fallback }: { file: string; label: string; className?: string; fallback: ReactNode }) => {
    const drawing = DRAWINGS[file];
    if (!drawing) return fallback;
    return <svg viewBox="0 0 24 24" className={className} role="img" aria-label={label}><title>{label}</title>{drawing}</svg>;
};
