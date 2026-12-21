import type { ReactNode } from "react";

// Small drawn icons in the spirit of MSN Messenger 7.5 (original artwork, no
// Microsoft assets).

interface BuddyProps {
    // Online contacts are green, offline ones orange, like in the contact list
    status?: "online" | "offline";
    size?: number;
}

const BUDDY_COLORS = {
    online: { body: "#35a05a", head: "#2c7fb0", stroke: "#1b5a37" },
    offline: { body: "#d9783a", head: "#c25a2a", stroke: "#8a3d17" },
};

export const Buddy = ({ status = "online", size = 18 }: BuddyProps) => {
    const { body, head, stroke } = BUDDY_COLORS[status];
    return (
        <svg width={size} height={size} viewBox="0 0 18 18" aria-hidden="true">
            <path d="M2 17c0-4.6 2.7-6.8 7-6.8s7 2.2 7 6.8z" fill={body} stroke={stroke} strokeWidth="0.8" />
            <circle cx="9" cy="5" r="3.6" fill={head} stroke={stroke} strokeWidth="0.8" />
            <ellipse cx="7.8" cy="3.8" rx="1.3" ry="0.9" fill="#fff" opacity="0.5" />
        </svg>
    );
};

export const InfoIcon = ({ size = 16 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r="7" fill="#2f6fd0" stroke="#1d4b96" strokeWidth="1" />
        <circle cx="8" cy="4.6" r="1.2" fill="#fff" />
        <rect x="7" y="6.8" width="2" height="5" rx="0.6" fill="#fff" />
    </svg>
);

export const AddBuddyIcon = ({ size = 18 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 18 18" aria-hidden="true">
        <path d="M2 17c0-4.2 2.4-6.2 6-6.2s6 2 6 6.2z" fill="#35a05a" stroke="#1b5a37" strokeWidth="0.8" />
        <circle cx="8" cy="5.2" r="3.3" fill="#2c7fb0" stroke="#1b5a37" strokeWidth="0.8" />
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
