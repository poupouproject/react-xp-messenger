import { useState } from "react";
import { EMOTICON_PATTERN, emoticonByCode } from "../../utils/msnEmoticons";
import { parsePlusCodes } from "../../utils/msnPlus";
import styles from "./MsnText.module.scss";
import { OriginalEmoticon } from "./OriginalEmoticon";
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

    if (isMissing) {
        const emoji = <span className={styles.emoji} title={code}>{emoticon.emoji ?? code}</span>;
        return <OriginalEmoticon file={emoticon.file} label={`${emoticon.name} ${code}`} className={styles.emoticon} fallback={emoji} />;
    }
    return <img className={styles.emoticon} src={`/emoticons/${emoticon.file}.png`} alt={code} title={`${emoticon.name} ${code}`} onError={() => setIsMissing(true)} />;
};

interface MsnTextProps {
    text: string;
    query?: string;
}

// One run of text: MSN emoticons turned into their pictures, search hits marked
const renderRun = (text: string, query: string, keyPrefix: string): ReactNode[] => {
    const parts: ReactNode[] = [];
    let cursor = 0;

    for (const match of text.matchAll(EMOTICON_PATTERN)) {
        const emoticon = emoticonByCode.get(match[0].toLowerCase());
        if (!emoticon) continue;
        const start = match.index;
        if (start > cursor) parts.push(<span key={`${keyPrefix}t${cursor}`}>{highlight(text.slice(cursor, start), query)}</span>);
        parts.push(<Emoticon key={`${keyPrefix}e${start}`} emoticon={emoticon} code={match[0]} />);
        cursor = start + match[0].length;
    }
    if (cursor < text.length) parts.push(<span key={`${keyPrefix}t${cursor}`}>{highlight(text.slice(cursor), query)}</span>);
    return parts;
};

// Message or pseudo text: Messenger Plus! colour codes applied, then emoticons
const MsnText = ({ text, query = "" }: MsnTextProps) => {
    const segments = parsePlusCodes(text);
    if (segments.length === 1 && !Object.keys(segments[0].style).length) return <>{renderRun(segments[0].text, query, "")}</>;
    return <>{segments.map((segment, index) => <span key={index} style={segment.style}>{renderRun(segment.text, query, `${index}:`)}</span>)}</>;
};

export default MsnText;
