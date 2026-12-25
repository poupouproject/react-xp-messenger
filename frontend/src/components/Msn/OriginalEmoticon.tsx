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

const cloud = <path d="M6 16.5a4.5 4.5 0 0 1-.5-9 6 6 0 0 1 11.5-1 5 5 0 0 1 1 10z" fill="#a9b6cc" stroke="#55637d" strokeWidth="1.2" strokeLinejoin="round" />;

// Character opening its arms towards the right; mirrored for the other hug
const hug = (
    <>
        <path d="M3 22c0-5 2-8 6-8s6 3 6 8z" fill="#ee7b3c" stroke="#97410f" strokeWidth="1.1" />
        <path d="M10 17c4 .5 7-1 10.5-5M10.5 20.5c4.5.5 8-1 11-4" fill="none" stroke="#97410f" strokeWidth="3.6" strokeLinecap="round" />
        <path d="M10 17c4 .5 7-1 10.5-5M10.5 20.5c4.5.5 8-1 11-4" fill="none" stroke="#ffb27d" strokeWidth="2" strokeLinecap="round" />
        <rect x="3" y="2.5" width="12.5" height="11.5" rx="5" fill="#7fdcc4" stroke="#2b8f80" strokeWidth="1.2" />
        <path d="M7 7.8q1-1.2 2 0M11 7.8q1-1.2 2 0M8 10.5q2 1.7 4 0" fill="none" stroke={INK} strokeWidth="1.1" strokeLinecap="round" />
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

    // ---- Faces
    "dont-tell-anyone-smile": face(<>{eyes}{line("M7.5 16h9")}{line("M9 14.6v2.8M12 14.6v2.8M15 14.6v2.8")}</>),
    "baring-teeth-smile": face(<>{eyes}<rect x="6.5" y="13.8" width="11" height="4.8" rx="2" fill="#fff" stroke={INK} strokeWidth="1.2" /><path d="M6.5 16.2h11M9.3 13.8v4.8M12 13.8v4.8M14.7 13.8v4.8" stroke={INK} strokeWidth="0.8" /></>, "#ff9478", "#b8432b"),
    "nerd-smile": face(<><rect x="4.5" y="7.2" width="6.2" height="5.8" rx="1.6" fill="#fff" stroke="#3a2a66" strokeWidth="1.4" /><rect x="13.3" y="7.2" width="6.2" height="5.8" rx="1.6" fill="#fff" stroke="#3a2a66" strokeWidth="1.4" /><path d="M10.7 9.5h2.6" stroke="#3a2a66" strokeWidth="1.4" /><circle cx="8" cy="10.2" r="1.2" fill={INK} /><circle cx="16" cy="10.2" r="1.2" fill={INK} />{line("M8.5 16q3.5 2.6 7 0")}</>),
    "sarcastic-smile": face(<>{eyes}{line("M6.5 6.7h3.6M14 5.6l3.6-1")}{line("M8.5 16.8q4 .6 7-2")}</>),
    "secret-telling-smile": face(<>{eyes}<ellipse cx="10" cy="16" rx="1.5" ry="1.7" fill={INK} /><path d="M13 19.5c0-3 1.2-5.5 3.5-6l5 1.5v5.5z" fill="#a9ecda" stroke="#2b8f80" strokeWidth="1.1" strokeLinejoin="round" /></>),
    "sick-smile": face(<>{line("M7 9l2.6 1.3L7 11.6M17 9l-2.6 1.3 2.6 1.3")}{line("M7.5 16.5q1.5-2 3 0t3 0 3 0")}</>, "#c5d95c", "#76892a"),
    "i-dont-know-smile": face(<><circle cx="8.3" cy="9" r="1.3" fill={INK} /><circle cx="15.7" cy="9" r="1.3" fill={INK} />{line("M9.5 15.5l5-1")}<path d="M1.5 18.5q2.5-3 5 0M17.5 18.5q2.5-3 5 0" fill="#a9ecda" stroke="#2b8f80" strokeWidth="1.3" strokeLinecap="round" /></>, "#c9b8f2", "#7459b8"),
    "thinking-smile": face(<><circle cx="9.3" cy="8.5" r="1.3" fill={INK} /><circle cx="16.7" cy="8.5" r="1.3" fill={INK} />{line("M10 14.3h5")}<path d="M5.5 21.5c-1.5-2-.5-4.5 1.5-4.5h5.5c1.5 0 1.5 2 0 2H11c.5 2-1 3.5-3 3.5-1 0-2-.3-2.5-1z" fill="#a9ecda" stroke="#2b8f80" strokeWidth="1.1" strokeLinejoin="round" /></>),
    "party-smile": <>{face(<>{eyes}{line("M8 15q4 3.4 8 0")}</>)}<path d="M7.5 5.5 13.5.6l3.3 5.6z" fill="#e5387f" stroke="#941b4c" strokeWidth="1" strokeLinejoin="round" /><circle cx="13.5" cy="1.3" r="1.2" fill="#ffc857" /><path d="M2 3.5l1.5 1M20 2l1.5-1M21 7l2-.5" stroke="#5a6fd6" strokeWidth="1.4" strokeLinecap="round" /></>,
    "eye-rolling-smile": face(<><circle cx="8.3" cy="10" r="2.7" fill="#fff" stroke={INK} strokeWidth="1" /><circle cx="15.7" cy="10" r="2.7" fill="#fff" stroke={INK} strokeWidth="1" /><circle cx="8.8" cy="8.7" r="1.2" fill={INK} /><circle cx="16.2" cy="8.7" r="1.2" fill={INK} />{line("M9 16.8h6")}</>),
    "sleepy-smile": <>{face(<>{line("M6.5 11q1.5 1.3 3 0M14.5 11q1.5 1.3 3 0")}<ellipse cx="12" cy="16.5" rx="2.2" ry="1.8" fill={INK} /></>, "#9cc4f2", "#41729f")}<path d="M17 1h4.5L17 5.5h4.5" fill="none" stroke="#5a3fa8" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" /></>,

    // ---- Animals
    "cat-face": <><path d="M4 11V2.5l5.5 3.5h5L20 2.5V11c1.5 6-2.5 10-8 10S2.5 17 4 11z" fill="#8f9bb8" stroke="#4f5a78" strokeWidth="1.2" strokeLinejoin="round" /><circle cx="8.5" cy="11.5" r="1.3" fill={INK} /><circle cx="15.5" cy="11.5" r="1.3" fill={INK} /><path d="M10.8 14.3h2.4L12 15.8z" fill="#ff7d92" /><path d="M9.5 17q1.5 1 2.5-1 1 2 2.5 1M1 13l5 1M1 17l5-1M23 13l-5 1M23 17l-5-1" fill="none" stroke="#4f5a78" strokeWidth="0.9" strokeLinecap="round" /></>,
    "dog-face": <><rect x="5" y="3.5" width="14" height="17.5" rx="6.5" fill="#f0cfa0" stroke="#8a5a2c" strokeWidth="1.2" /><path d="M6.5 4C3 3.5 1 7 1.5 13c.3 2.5 3.5 2.5 4 0zM17.5 4c3.5-.5 5.5 3 5 9-.3 2.5-3.5 2.5-4 0z" fill="#8a5a2c" /><circle cx="9.3" cy="10" r="1.2" fill={INK} /><circle cx="14.7" cy="10" r="1.2" fill={INK} /><ellipse cx="12" cy="13.8" rx="2.2" ry="1.5" fill={INK} /><path d="M10.7 17h2.6v1.8a1.3 1.3 0 0 1-2.6 0z" fill="#ff7d92" /><path d="M9 16.5q1.5 1 3-1 1.5 2 3 1" fill="none" stroke={INK} strokeWidth="1" strokeLinecap="round" /></>,
    "bunny": <><rect x="6" y="0.8" width="4.6" height="11" rx="2.3" fill="#f3ecf8" stroke="#8d7aa8" strokeWidth="1.1" /><rect x="13.4" y="0.8" width="4.6" height="11" rx="2.3" fill="#f3ecf8" stroke="#8d7aa8" strokeWidth="1.1" /><path d="M8.3 3v5M15.7 3v5" stroke="#ffb3c7" strokeWidth="1.5" strokeLinecap="round" /><rect x="4" y="9" width="16" height="13" rx="6" fill="#f3ecf8" stroke="#8d7aa8" strokeWidth="1.1" /><circle cx="9" cy="14" r="1.2" fill={INK} /><circle cx="15" cy="14" r="1.2" fill={INK} /><path d="M10.9 16h2.2L12 17.3z" fill="#e5387f" /><path d="M12 17.3v2" stroke="#8d7aa8" strokeWidth="1" /></>,
    "vampire-bat": <><path d="M12 8C10 5 6 4 1 6c1.5 1.5 2 3.5 1.5 6 2-.8 3.5-.3 4.5 1.5 1.5-1 3-.5 5 3 2-3.5 3.5-4 5-3 1-1.8 2.5-2.3 4.5-1.5-.5-2.5 0-4.5 1.5-6-5-2-9-1-11 2z" fill="#5a3fa8" stroke="#33216b" strokeWidth="1" strokeLinejoin="round" /><path d="M8.8 9.5V4.5L11 6.5h2l2.2-2v5c0 5-1 7.5-3.2 7.5s-3.2-2.5-3.2-7.5z" fill="#7b61c9" stroke="#33216b" strokeWidth="1" strokeLinejoin="round" /><circle cx="10.7" cy="9.5" r="0.9" fill="#ffc857" /><circle cx="13.3" cy="9.5" r="0.9" fill="#ffc857" /><path d="m10.5 12 .6 1.6.6-1.6zM12.3 12l.6 1.6.6-1.6z" fill="#fff" /></>,
    "goat": <><path d="M8 6C7 3 5 1.5 2.5 2 4 3 4.5 5 5.5 8zM16 6c1-3 3-4.5 5.5-4-1.5 1-2 3-3 6z" fill="#c9a46a" stroke="#7a5a2c" strokeWidth="0.9" /><path d="M7 10 1.5 10.5 6.5 13zM17 10l5.5.5-5 2.5z" fill="#d8d2c4" stroke="#7d7466" strokeWidth="0.9" /><path d="M6.5 9c0-3 2-4.5 5.5-4.5s5.5 1.5 5.5 4.5L16 17c-.5 1.5-2 2-4 2s-3.5-.5-4-2z" fill="#f3efe4" stroke="#7d7466" strokeWidth="1.1" /><path d="M10 18.8h4L12 23.2z" fill="#c9bfa8" /><circle cx="9.5" cy="10" r="1.1" fill={INK} /><circle cx="14.5" cy="10" r="1.1" fill={INK} /><path d="M10.5 15.5q1.5 1.3 3 0" fill="none" stroke={INK} strokeWidth="1" strokeLinecap="round" /></>,
    "black-sheep": <><path d="M8 18v4M15 18v4" stroke="#1f2430" strokeWidth="2" strokeLinecap="round" /><path d="M5 18.5a3.5 3.5 0 0 1-1.5-6 3.5 3.5 0 0 1 4-5 4 4 0 0 1 7 0 3.5 3.5 0 0 1 4 5 3.5 3.5 0 0 1-1.5 6 4 4 0 0 1-6 .5 4 4 0 0 1-6-.5z" fill="#4a5063" stroke="#1f2430" strokeWidth="1.1" /><rect x="15" y="7" width="7.5" height="8.5" rx="3.5" fill="#8b91a5" stroke="#1f2430" strokeWidth="1.1" /><circle cx="17.5" cy="10.5" r="0.9" fill="#fff" /><circle cx="20.3" cy="10.5" r="0.9" fill="#fff" /><path d="M17.5 13.3h2.5" stroke="#1f2430" strokeWidth="1" strokeLinecap="round" /></>,
    "snail": <><path d="M1.5 20.5c5-1 11 0 14.5-1.5 2-1 1.5-5 2-8 .3-2 4-2 4.2.5.3 5-1.2 9.5-6.2 9.5H3c-1 0-1.5-.2-1.5-.5z" fill="#f0cfa0" stroke="#8a5a2c" strokeWidth="1.1" strokeLinejoin="round" /><path d="M19 9.5 17.8 6M21.3 9.5 22.3 6" stroke="#8a5a2c" strokeWidth="1.2" strokeLinecap="round" /><circle cx="9.5" cy="12" r="7" fill="#e5387f" stroke="#941b4c" strokeWidth="1.2" /><path d="M9.5 12a1.5 1.5 0 0 1 2.8.5c0 2-2 3-3.8 2.5-2.5-.8-3-3.5-1.8-5.3 1.5-2 4.3-2.2 6-.8" fill="none" stroke="#ffd0e0" strokeWidth="1.4" strokeLinecap="round" /></>,
    "turtle": <><rect x="4.5" y="16" width="4" height="4.5" rx="1.5" fill="#a9ecda" stroke="#2b8f80" strokeWidth="1" /><rect x="12.5" y="16" width="4" height="4.5" rx="1.5" fill="#a9ecda" stroke="#2b8f80" strokeWidth="1" /><rect x="16" y="9.5" width="7" height="6.5" rx="3" fill="#a9ecda" stroke="#2b8f80" strokeWidth="1.1" /><circle cx="20.5" cy="12" r="0.9" fill={INK} /><path d="M1.5 17c0-7 3.5-11 9-11s8.5 4 8.5 11z" fill="#7a8f3a" stroke="#48571c" strokeWidth="1.2" strokeLinejoin="round" /><path d="M7.5 9.5h5.5l1.5 3.5-2 3.5H8L6 13z" fill="#a9bf5a" stroke="#48571c" strokeWidth="0.9" strokeLinejoin="round" /></>,

    // ---- Weather and nature
    "sleeping-half-moon": <><path d="M16 2C9 1 3.5 6 3.5 12S9 23 16 22c-4-2-6-5.5-6-10s2-8 6-10z" fill="#b9c8f5" stroke="#4a5fae" strokeWidth="1.2" strokeLinejoin="round" /><path d="M5.5 11.5q1.2 1.2 2.5 0M7 16.5q1.2.8 2.3 0" fill="none" stroke={INK} strokeWidth="1.2" strokeLinecap="round" /><path d="M15.5 8.5h4.5L15.5 13H20" fill="none" stroke="#5a3fa8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></>,
    "sun": <><path d="M12 .8v3.5M12 19.7v3.5M.8 12h3.5M19.7 12h3.5M4 4l2.5 2.5M17.5 17.5 20 20M4 20l2.5-2.5M17.5 6.5 20 4" stroke="#ee7b3c" strokeWidth="2.2" strokeLinecap="round" /><rect x="5.5" y="5.5" width="13" height="13" rx="5.5" fill="#ffc15c" stroke="#c9601c" strokeWidth="1.2" /><path d="M9.3 13.5q2.7 2.3 5.4 0" fill="none" stroke={INK} strokeWidth="1.2" strokeLinecap="round" /><circle cx="9.8" cy="10.5" r="1" fill={INK} /><circle cx="14.2" cy="10.5" r="1" fill={INK} /></>,
    "rainbow": <><g fill="none" strokeWidth="2.2"><path d="M2.5 18a9.5 9.5 0 0 1 19 0" stroke="#e5387f" /><path d="M4.7 18a7.3 7.3 0 0 1 14.6 0" stroke="#ffb03c" /><path d="M6.9 18a5.1 5.1 0 0 1 10.2 0" stroke="#4fc3a1" /><path d="M9.1 18a2.9 2.9 0 0 1 5.8 0" stroke="#5a6fd6" /></g><rect x="0.8" y="16" width="8" height="4.5" rx="2.2" fill="#fff" stroke="#8aa4d0" strokeWidth="1" /><rect x="15.2" y="16" width="8" height="4.5" rx="2.2" fill="#fff" stroke="#8aa4d0" strokeWidth="1" /></>,
    "storm-cloud": <>{cloud}<path d="M7 17.5 5.5 21M12 17.5 10.5 21M17 17.5 15.5 21" stroke="#2f86e0" strokeWidth="1.8" strokeLinecap="round" /></>,
    "lightning": <>{cloud}<path d="M13 12 8.5 18h3L10 23l5.5-7h-3L15 12z" fill="#ffc857" stroke="#b8701c" strokeWidth="0.9" strokeLinejoin="round" /></>,
    "umbrella": <><path d="M12 11v8.5a2.2 2.2 0 0 0 4.4 0" fill="none" stroke="#5a3a28" strokeWidth="1.7" strokeLinecap="round" /><path d="M1.5 12.5C1.5 6.5 6 3 12 3s10.5 3.5 10.5 9.5q-1.8-2-3.5 0-1.8-2-3.5 0-1.8-2-3.5 0-1.8-2-3.5 0-1.8-2-3.5 0-1.7-2-3.5 0z" fill="#5a6fd6" stroke="#34459b" strokeWidth="1.1" strokeLinejoin="round" /><path d="M12 3V1.3" stroke="#34459b" strokeWidth="1.5" strokeLinecap="round" /></>,
    "island-with-a-palm-tree": <><path d="M1 19q2.7-2 5.5 0t5.5 0 5.5 0 5.5 0v3.5H1z" fill="#4aa8e0" /><path d="M4.5 19.5c1-3 4-4.5 7.5-4.5s6.5 1.5 7.5 4.5z" fill="#f0cfa0" stroke="#b08a4c" strokeWidth="0.9" /><path d="M11 16c.3-3.5 1-6 2.5-8.5" fill="none" stroke="#8a5a2c" strokeWidth="2" strokeLinecap="round" /><path d="M13.5 7.5C11 4.5 7.5 4.5 5 7.5c3-.8 5.5-.6 8.5 0zM13.5 7.5C13 4 10.5 1.8 7.5 2c2.5 1 4 3 6 5.5zM13.5 7.5c.5-3.5 3-5.5 6-5-2.5 1-4 2.5-6 5zM13.5 7.5c3-2 6.5-1 8 2.5-2.5-1.5-5-2-8-2.5z" fill="#4fae6a" stroke="#256b3a" strokeWidth="0.8" strokeLinejoin="round" /></>,
    "red-rose": <><path d="M12 11v11.5" stroke="#2f8a4a" strokeWidth="1.8" strokeLinecap="round" /><path d="M12 19c-4 .5-6-1-6.5-4 3.5-.3 6 1 6.5 4zM12 17c3.5.2 5.5-1.2 6-3.8-3.3-.2-5.5 1-6 3.8z" fill="#4fae6a" stroke="#256b3a" strokeWidth="0.8" /><path d="M6.5 2.5 9.5 4 12 1l2.5 3 3-1.5V7c0 3.5-2 5.5-5.5 5.5S6.5 10.5 6.5 7z" fill="#e0405a" stroke="#8f1c33" strokeWidth="1.1" strokeLinejoin="round" /><path d="M9.5 6.5q2.5 3 5 0" fill="none" stroke="#8f1c33" strokeWidth="1.1" strokeLinecap="round" /></>,
    "wilted-rose": <><path d="M9 22.5C9 13 10 6 14 5.5c2-.2 3 1 3 3" fill="none" stroke="#7d7a3a" strokeWidth="1.8" strokeLinecap="round" /><path d="M9.3 16c-3-.5-5 .8-5.8 3.5 3 .3 5-.7 5.8-3.5z" fill="#a39a4a" stroke="#6b642a" strokeWidth="0.8" /><path d="M12.5 8.5h9l-.7 5-2 -.8L17 16l-1.8-3.3-2 .8z" fill="#a0607a" stroke="#5f3045" strokeWidth="1.1" strokeLinejoin="round" /><path d="M18 19.5l2 1" stroke="#a0607a" strokeWidth="1.8" strokeLinecap="round" /></>,

    // ---- Food and drink
    "birthday-cake": <><path d="M8 8V4.5M12 8V4.5M16 8V4.5" stroke="#5a6fd6" strokeWidth="1.6" /><path d="M8 1.2l1 2.3H7zM12 1.2l1 2.3h-2zM16 1.2l1 2.3h-2z" fill="#ff9f3c" /><rect x="3" y="8" width="18" height="12" rx="2.5" fill="#f7d9b0" stroke="#a5683a" strokeWidth="1.2" /><path d="M3 10.5C3 9 4 8 5.5 8h13C20 8 21 9 21 10.5v2q-1.5 2.5-3 0-1.5 2.5-3 0-1.5 2.5-3 0-1.5 2.5-3 0-1.5 2.5-3 0-1.5 2.5-3 0z" fill="#ff8fb0" /><path d="M1.5 21h21" stroke="#8a9aa8" strokeWidth="1.8" strokeLinecap="round" /></>,
    "beer-mug": <><path d="M17 9.5h2.5a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H17" fill="none" stroke="#8aa4b0" strokeWidth="1.9" /><path d="M4 7h13v13.5c0 1-.7 1.5-1.5 1.5h-10C4.7 22 4 21.5 4 20.5z" fill="#e8982c" stroke="#8a5210" strokeWidth="1.2" /><path d="M7.5 12v6.5M10.5 12v6.5M13.5 12v6.5" stroke="#ffd79a" strokeWidth="1.4" strokeLinecap="round" /><path d="M3 8.5C2 5.5 4 3.5 6 4c1-2.5 4.5-2.5 5.5-.5 2-1 4 0 4 1.5 2.5 0 3 2.5 1.8 4z" fill="#fff" stroke="#b9a98a" strokeWidth="1" /></>,
    "martini-glass": <><path d="M12 13v8M7.5 22h9" stroke="#5f8fa8" strokeWidth="1.7" strokeLinecap="round" /><path d="M2.5 4h19L12 14z" fill="#e6f6fb" stroke="#5f8fa8" strokeWidth="1.2" strokeLinejoin="round" /><path d="M5.8 6.8h12.4L12 13.2z" fill="#ff9fb5" /><path d="M9 9.5 17.5 1.5" stroke="#8a5a2c" strokeWidth="1.1" strokeLinecap="round" /><circle cx="11" cy="8" r="1.8" fill="#7a9a3a" stroke="#48571c" strokeWidth="0.8" /></>,
    "plate": <><ellipse cx="12" cy="12" rx="6.7" ry="6.7" fill="#fff" stroke="#5a6fd6" strokeWidth="1.3" /><circle cx="12" cy="12" r="3.7" fill="#dfe6fb" stroke="#a5b2ea" strokeWidth="0.9" /><path d="M2.5 3v18M1 3v4q1.5 2 3 0V3M21.5 21V3q-2 2-2 6.5 0 2 2 2.5" fill="none" stroke="#73858c" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></>,
    "bowl": <><path d="M8 8q-1.5-2 0-4M12 8q-1.5-2 0-4M16 8q-1.5-2 0-4" fill="none" stroke="#8aa4b0" strokeWidth="1.3" strokeLinecap="round" /><path d="M2 11h20c0 5.5-3 9-7 10H9c-4-1-7-4.5-7-10z" fill="#ee7b3c" stroke="#97410f" strokeWidth="1.2" strokeLinejoin="round" /><ellipse cx="12" cy="11" rx="10" ry="2" fill="#ffe2b8" stroke="#97410f" strokeWidth="1" /><path d="M5 15.5q3.5 2 7 0t7 0" fill="none" stroke="#ffd3a8" strokeWidth="1.3" /></>,
    "pizza": <><path d="M3 6.5 12 22.5 21 6.5z" fill="#ffd27a" stroke="#b8701c" strokeWidth="1.1" strokeLinejoin="round" /><path d="M2 6.5C2 3 7 1.5 12 1.5S22 3 22 6.5c0 1.5-1.5 1.7-2.5 1.3C15 6.5 9 6.5 4.5 7.8 3.5 8.2 2 8 2 6.5z" fill="#d98a42" stroke="#8a4a14" strokeWidth="1.1" /><circle cx="9" cy="10.5" r="1.9" fill="#d9434a" /><circle cx="14.8" cy="11.5" r="1.9" fill="#d9434a" /><circle cx="12" cy="16.5" r="1.6" fill="#d9434a" /><path d="M11.7 9.3l1 .8M8.8 14l1.2.3" stroke="#3f8f4a" strokeWidth="1.3" strokeLinecap="round" /></>,

    // ---- Objects
    "messenger": <><path d="M10 9h9.5A2.5 2.5 0 0 1 22 11.5V17a2.5 2.5 0 0 1-2.5 2.5H19l.5 3-4-3H10A2.5 2.5 0 0 1 7.5 17v-5.5A2.5 2.5 0 0 1 10 9z" fill="#ff9f5a" stroke="#b85a1c" strokeWidth="1.2" strokeLinejoin="round" /><path d="M4.5 2h10A2.5 2.5 0 0 1 17 4.5v6a2.5 2.5 0 0 1-2.5 2.5H9l-4 3.5.5-3.5h-1A2.5 2.5 0 0 1 2 10.5v-6A2.5 2.5 0 0 1 4.5 2z" fill="#7fdcc4" stroke="#2b8f80" strokeWidth="1.2" strokeLinejoin="round" /><circle cx="6" cy="7.5" r="1.1" fill={INK} /><circle cx="9.5" cy="7.5" r="1.1" fill={INK} /><circle cx="13" cy="7.5" r="1.1" fill={INK} /></>,
    "filmstrip": <><rect x="1.5" y="4" width="21" height="16" rx="1.8" fill="#3a2a66" /><path d="M4 6.5h16M4 17.5h16" stroke="#fff" strokeWidth="1.7" strokeDasharray="1.8 1.7" /><rect x="3.5" y="8.8" width="7.8" height="6.4" rx="0.8" fill="#7fdcc4" /><rect x="12.7" y="8.8" width="7.8" height="6.4" rx="0.8" fill="#ffc4b8" /></>,
    "e-mail": <><rect x="1.5" y="5" width="21" height="14.5" rx="2" fill="#f4f7ff" stroke="#5a6fd6" strokeWidth="1.3" /><path d="M2.5 6.5 12 14l9.5-7.5M2.5 18.5l6.5-6.5M21.5 18.5 15 12" fill="none" stroke="#5a6fd6" strokeWidth="1.2" strokeLinejoin="round" /><circle cx="12" cy="13.5" r="2.3" fill="#e5387f" /></>,
    "clock": <><path d="M6 20l-2 2.5M18 20l2 2.5" stroke="#97410f" strokeWidth="1.8" strokeLinecap="round" /><circle cx="5" cy="4.5" r="2.8" fill="#ee7b3c" stroke="#97410f" strokeWidth="1" /><circle cx="19" cy="4.5" r="2.8" fill="#ee7b3c" stroke="#97410f" strokeWidth="1" /><circle cx="12" cy="12.5" r="9" fill="#fff" stroke="#ee7b3c" strokeWidth="2" /><path d="M12 7v5.5l3.8 2.3" fill="none" stroke={INK} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></>,
    "gift-with-a-bow": <><path d="M12 6.5C9 1 4 2 5.5 5c.7 1.3 3.5 1.5 6.5 1.5zM12 6.5c3-5.5 8-4.5 6.5-1.5-.7 1.3-3.5 1.5-6.5 1.5z" fill="#ffc857" stroke="#b8701c" strokeWidth="1.1" /><rect x="3.5" y="10" width="17" height="12" rx="1.2" fill="#5a6fd6" stroke="#34459b" strokeWidth="1.2" /><rect x="2" y="6.5" width="20" height="4.5" rx="1.2" fill="#7f92ea" stroke="#34459b" strokeWidth="1.2" /><path d="M12 6.5V22" stroke="#ffc857" strokeWidth="3" /></>,
    "camera": <><path d="M8 6l1.5-2.7h5L16 6" fill="#8d7aa8" stroke="#3a2a66" strokeWidth="1.2" strokeLinejoin="round" /><rect x="1.5" y="6" width="21" height="14.5" rx="2.8" fill="#8d7aa8" stroke="#3a2a66" strokeWidth="1.2" /><circle cx="12" cy="13.3" r="5" fill="#fff" stroke="#3a2a66" strokeWidth="1.2" /><circle cx="12" cy="13.3" r="2.9" fill="#3a2a66" /><circle cx="11" cy="12.3" r="0.9" fill="#fff" /><rect x="17.5" y="8" width="3" height="2" rx="0.7" fill="#ffc857" /></>,
    "light-bulb": <><path d="M12 1.5c-4.5 0-7.5 3-7.5 7 0 3.5 2.5 5 3.5 8h8c1-3 3.5-4.5 3.5-8 0-4-3-7-7.5-7z" fill="#ffe39a" stroke="#c9861c" strokeWidth="1.2" /><path d="M9.5 9.5 11 11l1-1.5 1 1.5 1.5-1.5M12 11.5v5" fill="none" stroke="#c9861c" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" /><path d="M8.5 18.5h7M9.5 21h5" stroke="#73858c" strokeWidth="1.9" strokeLinecap="round" /></>,
    "telephone-receiver": <><path d="M3 5.5C4 3 6 2 7.5 2.5l2 4.5c.3.8 0 1.5-1.7 3 1.2 2.7 3.3 4.8 6 6 1.5-1.7 2.2-2 3-1.7l4.7 2c.5 1.5-.7 4-3 4.7C11 22 1.5 13 3 5.5z" fill="#e0405a" stroke="#8f1c33" strokeWidth="1.2" strokeLinejoin="round" /><path d="M14 3.5c3.5.5 6 3 6.5 6.5M13.5 7c2 .3 3.3 1.6 3.5 3.5" fill="none" stroke="#5a6fd6" strokeWidth="1.5" strokeLinecap="round" /></>,
    "computer": <><rect x="2" y="2.5" width="20" height="14" rx="2" fill="#cfd8dc" stroke="#55666d" strokeWidth="1.2" /><rect x="4.3" y="4.8" width="15.4" height="9.4" rx="0.9" fill="#3a6fb8" /><path d="M7 8l2 1.7L7 11.4M11 11.5h4" fill="none" stroke="#a9ecda" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /><path d="M10 16.5h4l.8 3.5H9.2z" fill="#9fb0b8" /><path d="M6 21h12" stroke="#55666d" strokeWidth="2" strokeLinecap="round" /></>,
    "mobile-phone": <><path d="M8.5 4V1.2" stroke="#33454c" strokeWidth="1.9" strokeLinecap="round" /><rect x="6.5" y="3" width="11" height="20" rx="2.8" fill="#5f7a86" stroke="#33454c" strokeWidth="1.2" /><rect x="8.3" y="5.5" width="7.4" height="6" rx="0.8" fill="#c5e8a0" /><path d="M9.3 14.3h5.4M9.3 17h5.4M9.3 19.7h5.4" stroke="#fff" strokeWidth="1.5" strokeDasharray="1.2 0.9" /></>,
    "money": <><ellipse cx="9" cy="18.5" rx="7.5" ry="3" fill="#d98a42" stroke="#8a4a14" strokeWidth="1.1" /><ellipse cx="9" cy="15.5" rx="7.5" ry="3" fill="#f0a95c" stroke="#8a4a14" strokeWidth="1.1" /><circle cx="15.5" cy="8" r="6.5" fill="#ffc15c" stroke="#b8701c" strokeWidth="1.3" /><path d="M17.5 5.5c-2.5-1.3-4.5-.3-4 1 .5 1.5 4 1 4.2 2.8.1 1.5-2.5 2-4.4.9M15.5 3.7v8.6" fill="none" stroke="#8a4a14" strokeWidth="1.2" strokeLinecap="round" /></>,
    "soccer-ball": <><circle cx="12" cy="12" r="10" fill="#fff" stroke={INK} strokeWidth="1.3" /><path d="m12 7.5 4.3 3.1-1.6 5H9.3l-1.6-5z" fill="#2b8f80" /><path d="M12 7.5V2.3M16.3 10.6l5-1.6M14.7 15.6l3.2 4.3M9.3 15.6l-3.2 4.3M7.7 10.6 2.7 9" stroke={INK} strokeWidth="1.2" /></>,
    "auto": <><path d="M5.5 11 8 5.5h7.5L19 11z" fill="#cdeafc" stroke="#97410f" strokeWidth="1.2" strokeLinejoin="round" /><path d="M11.8 5.5V11" stroke="#97410f" strokeWidth="1.2" /><path d="M1.5 13c0-1.5 1-2.3 2.5-2.3h15.5c2 0 3 1.3 3 3v3.8h-21z" fill="#ee7b3c" stroke="#97410f" strokeWidth="1.2" strokeLinejoin="round" /><circle cx="6.5" cy="17.5" r="2.9" fill={INK} /><circle cx="17.5" cy="17.5" r="2.9" fill={INK} /><circle cx="6.5" cy="17.5" r="1.1" fill="#fff" /><circle cx="17.5" cy="17.5" r="1.1" fill="#fff" /><circle cx="21" cy="13.3" r="1" fill="#ffe39a" /></>,
    "airplane": <g transform="rotate(-20 12 12)"><path d="M4 10 1.5 5.5h2.7L8 10z" fill="#5a6fd6" stroke="#34459b" strokeWidth="1" strokeLinejoin="round" /><path d="M3 10h14c3 0 5.5 1.5 5.5 3s-2.5 2.5-5.5 2.5H7c-2.5 0-4-2.5-4-5.5z" fill="#f4f7ff" stroke="#34459b" strokeWidth="1.2" strokeLinejoin="round" /><path d="M10 13h5l-5.5 7.5H7z" fill="#5a6fd6" stroke="#34459b" strokeWidth="1" strokeLinejoin="round" /><path d="M8 11.7h7" stroke="#34459b" strokeWidth="1.1" strokeDasharray="1.2 1.1" /><path d="M18 10.3q2.5.5 3.3 1.7H18z" fill="#7fdcc4" /></g>,

    // ---- Gestures
    "left-hug": hug,
    "right-hug": <g transform="matrix(-1 0 0 1 24 0)">{hug}</g>,
    "high-five": <><path d="M6 13V6.5a1.3 1.3 0 0 1 2.6 0V4a1.3 1.3 0 0 1 2.6 0v-.7a1.3 1.3 0 0 1 2.6 0V5a1.3 1.3 0 0 1 2.6 0v7l1.5-2c1-1.2 3-.3 2.3 1.3L17 18c-1 2.5-2.7 4-5.5 4C8 22 6 19.5 6 16z" fill="#a9ecda" stroke="#2b8f80" strokeWidth="1.2" strokeLinejoin="round" /><path d="M8.6 6.5V12M11.2 4.5V11.5M13.8 5V12" stroke="#2b8f80" strokeWidth="1" strokeLinecap="round" /><path d="M3 4 1.5 2.5M3 8.5H1M19.5 4 21 2.5" stroke="#ee7b3c" strokeWidth="1.6" strokeLinecap="round" /></>,
    "be-right-back": <><path d="M12 1.5 6 6.5M12 1.5l6 5" stroke="#73858c" strokeWidth="1.2" /><rect x="1.5" y="6.5" width="21" height="14" rx="3" fill="#5a3fa8" stroke="#33216b" strokeWidth="1.2" /><path d="M16.5 16.5H9.5a3 3 0 0 1 0-6h7M14 8l2.8 2.5L14 13" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></>,
};

export const OriginalEmoticon = ({ file, label, className, fallback }: { file: string; label: string; className?: string; fallback: ReactNode }) => {
    const drawing = DRAWINGS[file];
    if (!drawing) return fallback;
    return <svg viewBox="0 0 24 24" className={className} role="img" aria-label={label}><title>{label}</title>{drawing}</svg>;
};
