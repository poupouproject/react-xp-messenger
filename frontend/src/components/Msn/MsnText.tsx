import { useState } from "react";
import { EMOTICON_PATTERN, emoticonByCode } from "../../utils/msnEmoticons";
import styles from "./MsnText.module.scss";
import type { MsnEmoticon } from "../../utils/msnEmoticons";
import type { ReactNode } from "react";

// Wraps every case-insensitive occurrence of the query in <mark>
const highlight = (text: string, query: string): ReactNode => {
    const needle = query.trim();
    if (needle.length < 2) return text;
    const lower = text.toLowerCase();
    const lowerNeedle = needle.toLowerCase();
    const parts: ReactNode[] = [];
    let cursor = 0;
    let position = lower.indexOf(lowerNeedle);

    while (position >= 0) {
        if (position > cursor) parts.push(text.slice(cursor, position));
        parts.push(<mark key={position} className={styles.mark}>{text.slice(position, position + needle.length)}</mark>);
        cursor = position + needle.length;
        position = lower.indexOf(lowerNeedle, cursor);
    }
    if (cursor < text.length) parts.push(text.slice(cursor));
    return parts;
};

const Emoticon = ({ emoticon, code }: { emoticon: MsnEmoticon; code: string }) => {
    const [isMissing, setIsMissing] = useState(false);

    if (isMissing) return <span className={styles.emoji} title={code}>{emoticon.emoji ?? code}</span>;
    return <img className={styles.emoticon} src={`/emoticons/${emoticon.file}.png`} alt={code} title={`${emoticon.name} ${code}`} onError={() => setIsMissing(true)} />;
};

interface MsnTextProps {
    text: string;
    query?: string;
}

// Message text with MSN emoticons turned into their pictures and search hits marked
const MsnText = ({ text, query = "" }: MsnTextProps) => {
    const parts: ReactNode[] = [];
    let cursor = 0;

    for (const match of text.matchAll(EMOTICON_PATTERN)) {
        const emoticon = emoticonByCode.get(match[0].toLowerCase());
        if (!emoticon) continue;
        const start = match.index ?? 0;
        if (start > cursor) parts.push(<span key={`t${cursor}`}>{highlight(text.slice(cursor, start), query)}</span>);
        parts.push(<Emoticon key={`e${start}`} emoticon={emoticon} code={match[0]} />);
        cursor = start + match[0].length;
    }
    if (cursor < text.length) parts.push(<span key={`t${cursor}`}>{highlight(text.slice(cursor), query)}</span>);

    return <>{parts}</>;
};

export default MsnText;
