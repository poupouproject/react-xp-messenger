import type { ReactNode } from "react";

// Small drawn icons in the spirit of MSN Messenger 7.5 (original artwork, no
// Microsoft assets).

interface BuddyProps {
    // Online contacts are plum, offline ones grey
    status?: "online" | "offline";
    size?: number;
}

const FIGURE_COLORS = {
    plum: { light: "#c79be8", base: "#7b3fa8", stroke: "#4c2370", scarf: "#ffc857" },
    apricot: { light: "#ffd3a8", base: "#ee7b3c", stroke: "#97410f", scarf: "#2a9d9a" },
    grey: { light: "#d9dce2", base: "#9aa1ad", stroke: "#666d79", scarf: "#c3c8d0" },
};

type FigureTone = keyof typeof FIGURE_COLORS;

// Tiny version of BuddyFigure for the 16-18 px icons: square-ish head, scarf, waving arm
const SmallFigure = ({ tone }: { tone: FigureTone }) => {
    const { base, stroke, scarf } = FIGURE_COLORS[tone];
    return (
        <>
            <path d="M12.2 12.2 15.6 8.6" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
            <path d="M12.2 12.2 15.6 8.6" stroke={base} strokeWidth="1.6" strokeLinecap="round" />
            <path d="M5.2 9.5h7.2l1.2 6.2q.2 1.5-1.3 1.5H5.3q-1.5 0-1.3-1.5z" fill={base} stroke={stroke} strokeWidth="0.8" strokeLinejoin="round" />
            <rect x="5" y="1" width="7.6" height="7.4" rx="2.6" fill={base} stroke={stroke} strokeWidth="0.8" transform="rotate(-8 8.8 4.7)" />
            <rect x="4.6" y="8" width="8.4" height="2.4" rx="1.2" fill={scarf} stroke={stroke} strokeWidth="0.5" />
        </>
    );
};

export const Buddy = ({ status = "online", size = 18 }: BuddyProps) => (
    <svg width={size} height={size} viewBox="0 0 18 18" aria-hidden="true">
        <SmallFigure tone={status === "online" ? "plum" : "grey"} />
    </svg>
);

export const InfoIcon = ({ size = 16 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r="7" fill="#2f6fd0" stroke="#1d4b96" strokeWidth="1" />
        <circle cx="8" cy="4.6" r="1.2" fill="#fff" />
        <rect x="7" y="6.8" width="2" height="5" rx="0.6" fill="#fff" />
    </svg>
);

export const AddBuddyIcon = ({ size = 18 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 18 18" aria-hidden="true">
        <g transform="translate(-3 0)"><SmallFigure tone="plum" /></g>
        <circle cx="13.5" cy="4.5" r="3.6" fill="#4cb34c" stroke="#26702a" strokeWidth="0.8" />
        <path d="M13.5 2.6v3.8M11.6 4.5h3.8" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
);

export const DefaultAvatar = ({ hue, className }: { hue: number; className?: string }) => (
    <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
        <defs>
            <linearGradient id={`msn-avatar-${hue}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={`hsl(${hue} 70% 90%)`} />
                <stop offset="1" stopColor={`hsl(${hue} 55% 60%)`} />
            </linearGradient>
        </defs>
        <rect width="96" height="96" fill={`url(#msn-avatar-${hue})`} />
        <circle cx="48" cy="36" r="16" fill="#fff" opacity="0.92" />
        <path d="M14 96c0-24 14-36 34-36s34 12 34 36z" fill="#fff" opacity="0.92" />
    </svg>
);

type ToolIconName = "sessions" | "previous" | "next" | "search";

const TOOL_ICONS: Record<ToolIconName, ReactNode> = {
    sessions: <>
        <rect x="4" y="6" width="22" height="19" rx="2.5" fill="#fff" stroke="#4a6fb5" strokeWidth="1.3" />
        <rect x="4" y="6" width="22" height="6" rx="2.5" fill="#5f8fdc" stroke="#4a6fb5" strokeWidth="1.3" />
        <path d="M9 16.5h12M9 21h8" stroke="#8aa4d0" strokeWidth="1.6" strokeLinecap="round" />
    </>,
    previous: <path d="M18 6 7 16l11 10v-6h5V12h-5z" fill="#5b8bd9" stroke="#2f58a3" strokeWidth="1.1" strokeLinejoin="round" />,
    next: <path d="M12 6l11 10-11 10v-6H7V12h5z" fill="#5b8bd9" stroke="#2f58a3" strokeWidth="1.1" strokeLinejoin="round" />,
    search: <>
        <circle cx="13" cy="13" r="7" fill="#e8f1ff" stroke="#4a6fb5" strokeWidth="1.8" />
        <path d="m18.5 18.5 7 7" stroke="#4a6fb5" strokeWidth="2.8" strokeLinecap="round" />
    </>,
};

export const ToolIcon = ({ name }: { name: ToolIconName }) => (
    <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true" style={{ display: "block" }}>{TOOL_ICONS[name]}</svg>
);

// ---- MSN 7.5 conversation toolbar (original drawings) -----------------------

export type ConversationIconName = "invite" | "files" | "webcam" | "audio" | "activities" | "games";

const CONVERSATION_ICONS: Record<ConversationIconName, ReactNode> = {
    invite: <>
        <g transform="translate(-3 4) scale(1.35)"><SmallFigure tone="plum" /></g>
        <rect x="17" y="3" width="11" height="8" rx="2" fill="#fff" stroke="#6f8cc2" strokeWidth="0.9" />
        <path d="M19.5 6h6M19.5 8.4h4" stroke="#9fb2d6" strokeWidth="1" />
    </>,
    files: <>
        <rect x="4" y="5" width="16" height="20" rx="1" fill="#fff" stroke="#7d8ca6" strokeWidth="0.9" />
        <rect x="6" y="8" width="12" height="9" fill="#8ec2f0" />
        <path d="M6 17l4-5 3 3 2-2 3 4z" fill="#4c9a3c" />
        <path d="M16 22h11M23 18l4 4-4 4" stroke="#2f7d2f" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>,
    webcam: <>
        <circle cx="15" cy="12" r="8.5" fill="#dfe6ee" stroke="#6b7a90" strokeWidth="1" />
        <circle cx="15" cy="12" r="5" fill="#2a3e66" stroke="#0f1d38" strokeWidth="0.8" />
        <circle cx="13.5" cy="10.5" r="1.5" fill="#9cc2ff" />
        <path d="M11 20.5l-3 6h14l-3-6" fill="#b9c4d2" stroke="#6b7a90" strokeWidth="0.9" strokeLinejoin="round" />
    </>,
    audio: <>
        <rect x="11" y="3" width="8" height="14" rx="4" fill="#c5cfdc" stroke="#5d6b82" strokeWidth="1" />
        <path d="M8 13c0 4 3 6.5 7 6.5s7-2.5 7-6.5" fill="none" stroke="#5d6b82" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M15 19.5V25M10.5 26h9" stroke="#5d6b82" strokeWidth="1.8" strokeLinecap="round" />
    </>,
    activities: <>
        <rect x="3" y="9" width="11" height="17" rx="2" fill="#7b4fd1" stroke="#4b2a8f" strokeWidth="0.9" />
        <rect x="11" y="4" width="10" height="16" rx="2" fill="#2fa3e3" stroke="#17699d" strokeWidth="0.9" />
        <rect x="17" y="11" width="10" height="15" rx="2" fill="#f1a52b" stroke="#a5680d" strokeWidth="0.9" />
        <circle cx="22" cy="18.5" r="2.4" fill="#fff" opacity="0.8" />
    </>,
    games: <>
        <rect x="6" y="3" width="14" height="20" rx="1.6" fill="#fff" stroke="#6b7a90" strokeWidth="0.9" transform="rotate(-12 13 13)" />
        <rect x="11" y="6" width="14" height="20" rx="1.6" fill="#fff" stroke="#6b7a90" strokeWidth="0.9" transform="rotate(8 18 16)" />
        <path d="M18 11.5c-1.6-2-4.5-.2-3 2l3 3.5 3-3.5c1.5-2.2-1.4-4-3-2z" fill="#d42a2a" transform="rotate(8 18 16)" />
    </>,
};

export const ConversationIcon = ({ name }: { name: ConversationIconName }) => (
    <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true" style={{ display: "block" }}>{CONVERSATION_ICONS[name]}</svg>
);

// ---- Formatting bar above the typing area -----------------------------------

export type FormatIconName = "smiley" | "wink" | "background" | "gift" | "nudge";

const FORMAT_ICONS: Record<FormatIconName, ReactNode> = {
    smiley: <>
        <circle cx="9" cy="9" r="7.5" fill="#ffd93b" stroke="#b9860b" strokeWidth="0.9" />
        <circle cx="6.5" cy="7" r="1" fill="#4a3000" /><circle cx="11.5" cy="7" r="1" fill="#4a3000" />
        <path d="M5 10.5c1.2 2.5 6.8 2.5 8 0" fill="none" stroke="#4a3000" strokeWidth="1.1" strokeLinecap="round" />
    </>,
    wink: <>
        <circle cx="9" cy="9" r="7.5" fill="#ffd93b" stroke="#b9860b" strokeWidth="0.9" />
        <path d="M5.5 7h2.2" stroke="#4a3000" strokeWidth="1.1" strokeLinecap="round" /><circle cx="11.5" cy="7" r="1" fill="#4a3000" />
        <path d="M5 10.5c1.2 2.5 6.8 2.5 8 0" fill="none" stroke="#4a3000" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M13 2l1 1.6 1.8.3-1.3 1.3.3 1.8-1.8-.9" fill="#fff6a0" stroke="#d9a400" strokeWidth="0.5" />
    </>,
    background: <>
        <rect x="1.5" y="3" width="15" height="12" rx="1" fill="#9fd0ff" stroke="#5d6b82" strokeWidth="0.9" />
        <path d="M1.5 15l5-6 3.5 4 2.5-2.5 4 4.5z" fill="#4c9a3c" /><circle cx="12.5" cy="6.5" r="1.6" fill="#fff4a0" />
    </>,
    gift: <>
        <rect x="2.5" y="7" width="13" height="9" rx="0.8" fill="#e8475a" stroke="#9c1f2e" strokeWidth="0.9" />
        <rect x="1.5" y="5" width="15" height="3" rx="0.8" fill="#f2697a" stroke="#9c1f2e" strokeWidth="0.9" />
        <path d="M9 5v11" stroke="#ffd93b" strokeWidth="2" />
        <path d="M9 5C6 1 3.5 3.5 6 5M9 5c3-4 5.5-1.5 3 0" fill="none" stroke="#ffd93b" strokeWidth="1.3" />
    </>,
    nudge: <>
        <circle cx="9" cy="9" r="6.5" fill="#ffd93b" stroke="#b9860b" strokeWidth="0.9" />
        <circle cx="7" cy="8" r="0.9" fill="#4a3000" /><circle cx="11" cy="8" r="0.9" fill="#4a3000" />
        <ellipse cx="9" cy="11.5" rx="1.6" ry="1.1" fill="#4a3000" />
        <path d="M1 5.5c-.8 2-.8 5 0 7M17 5.5c.8 2 .8 5 0 7" fill="none" stroke="#5d6b82" strokeWidth="1" strokeLinecap="round" />
    </>,
};

export const FormatIcon = ({ name }: { name: FormatIconName }) => (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" style={{ display: "block" }}>{FORMAT_ICONS[name]}</svg>
);

// Four-colour flag after the "msn" wordmark
export const FlagIcon = () => (
    <svg width="14" height="13" viewBox="0 0 14 13" aria-hidden="true" style={{ display: "inline-block", verticalAlign: "top" }}>
        <path d="M1 3c1.5-1.2 3-1.2 4.5 0L5 7C3.5 5.8 2 5.8.5 7z" fill="#e8402a" />
        <path d="M6 3c1.5 1.2 3 1.2 4.5 0L10 7c-1.5 1.2-3 1.2-4.5 0z" fill="#4caf3a" />
        <path d="M.5 7.5c1.5-1.2 3-1.2 4.5 0L4.5 11.5C3 10.3 1.5 10.3 0 11.5z" fill="#2f7fd8" />
        <path d="M5.5 7.5c1.5 1.2 3 1.2 4.5 0l-.5 4c-1.5 1.2-3 1.2-4.5 0z" fill="#f5b819" />
    </svg>
);

// One of the two characters of the sign-in window (original design): squared
// head tilted to one side, scarf, one arm waving. "faded" is the pale version
// filling the corner of the window.
export const BuddyFigure = ({ tone, faded = false, className }: { tone: "plum" | "apricot"; faded?: boolean; className?: string }) => {
    const colors = FIGURE_COLORS[tone];
    const id = `msn-figure-${tone}`;
    const fill = faded ? "#d9e0ef" : `url(#${id})`;
    const stroke = faded ? "#d9e0ef" : colors.stroke;
    const scarf = faded ? "#e9edf7" : colors.scarf;
    return (
        <svg viewBox="0 0 64 90" className={className} aria-hidden="true">
            {!faded && (
                <defs>
                    <linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={colors.light} /><stop offset="0.65" stopColor={colors.base} /></linearGradient>
                </defs>
            )}
            <path d="M44 53 56 36" stroke={stroke} strokeWidth="11" strokeLinecap="round" />
            <path d="M44 53 56 36" stroke={faded ? stroke : colors.base} strokeWidth="8.6" strokeLinecap="round" />
            <path d="M17 44h26l6 36q1 7-6 7H17q-7 0-6-7z" fill={fill} stroke={stroke} strokeWidth="1.2" strokeLinejoin="round" />
            <rect x="14" y="5" width="32" height="32" rx="11" fill={fill} stroke={stroke} strokeWidth="1.2" transform="rotate(-8 30 21)" />
            <path d="M20 44 15 62l8 2 5-18z" fill={scarf} stroke={faded ? "none" : stroke} strokeWidth="0.8" strokeLinejoin="round" />
            <rect x="13" y="37" width="34" height="9.5" rx="4.7" fill={scarf} stroke={faded ? "none" : stroke} strokeWidth="0.8" />
        </svg>
    );
};

// Small key-and-person mark before "Microsoft Passport Network" (original drawing)
export const PassportIcon = () => (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" style={{ display: "block" }}>
        <path d="M1 15c0-3.6 1.8-5.4 4.6-5.4s4.6 1.8 4.6 5.4z" fill="#5a6f99" />
        <circle cx="5.6" cy="5.4" r="2.8" fill="#5a6f99" />
        <path d="M10 15c0-2.8 1.4-4.3 3-4.3S15.5 12 15.5 15z" fill="#9aa9c6" />
        <circle cx="12.8" cy="7.6" r="2.1" fill="#9aa9c6" />
    </svg>
);
