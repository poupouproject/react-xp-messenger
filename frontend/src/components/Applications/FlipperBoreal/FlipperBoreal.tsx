import { useEffect, useRef, useState } from "react";
import { useContext } from "../../../context/context";
import { closeWindow } from "../../../utils/general";
import WindowMenu from "../../WindowMenu/WindowMenu";
import { drawGame, VIEW } from "./draw";
import { createGame, pressFlipper, releaseCharge, startCharge, step } from "./engine";
import styles from "./FlipperBoreal.module.scss";
import { playSounds } from "./sounds";
import type { Game, Side } from "./engine";
import type { WindowMenuDef } from "../../WindowMenu/WindowMenu";
import type { FocusEvent, KeyboardEvent, PointerEvent } from "react";

interface FlipperBorealProps {
    id?: string | number;
}

const BEST_KEY = "xp-flipper-boreal-best";
const SOUND_KEY = "xp-flipper-boreal-sound";
const FLIPPER_KEYS: Record<string, Side> = { ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right" };
const LAUNCH_KEYS = ["Space", "ArrowDown"];

const readBest = () => Number(localStorage.getItem(BEST_KEY)) || 0;

// Flipper Boréal, an original pinball game. The game itself lives in a ref: it
// changes at every frame and is drawn on a canvas, React only handles the window.
const FlipperBoreal = ({ id }: FlipperBorealProps) => {
    const { currentWindows, dispatch } = useContext();
    const rootRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const gameRef = useRef<Game | null>(null);
    const bestRef = useRef(0);
    const audioRef = useRef<AudioContext | null>(null);
    // Flipper held by each finger, wherever it slides
    const touchesRef = useRef(new Map<number, Side>());
    const [isPaused, setIsPaused] = useState(false);
    const [hasSound, setHasSound] = useState(() => localStorage.getItem(SOUND_KEY) !== "false");

    useEffect(() => {
        bestRef.current = readBest();
        rootRef.current?.focus();
        return () => {
            void audioRef.current?.close();
            audioRef.current = null;
        };
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d");
        if (!canvas || !ctx) return;
        let frame = 0;
        let previous = performance.now();

        const onFrame = (now: number) => {
            const game = (gameRef.current ??= createGame());
            const seconds = Math.max(0, (now - previous) / 1000);
            previous = now;
            if (!isPaused) {
                const events = step(game, seconds);
                if (hasSound && audioRef.current) playSounds(audioRef.current, events);
                if (events.includes("gameOver") && game.score > bestRef.current) {
                    bestRef.current = game.score;
                    localStorage.setItem(BEST_KEY, String(game.score));
                }
            }

            const ratio = window.devicePixelRatio || 1;
            const width = Math.round(canvas.clientWidth * ratio);
            const height = Math.round(canvas.clientHeight * ratio);
            if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
            const scale = Math.min(width / VIEW.width, height / VIEW.height);
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, width, height);
            ctx.setTransform(scale, 0, 0, scale, (width - VIEW.width * scale) / 2, (height - VIEW.height * scale) / 2);
            drawGame(ctx, game, bestRef.current, now / 1000, isPaused);
            frame = requestAnimationFrame(onFrame);
        };
        frame = requestAnimationFrame(onFrame);
        return () => cancelAnimationFrame(frame);
    }, [isPaused, hasSound]);

    const releaseAll = () => {
        const game = gameRef.current;
        if (!game) return;
        pressFlipper(game, "left", false);
        pressFlipper(game, "right", false);
        game.charging = false;
        game.charge = 0;
    };

    const pause = (paused: boolean) => {
        releaseAll();
        setIsPaused(paused);
    };

    const newGame = () => {
        gameRef.current = createGame();
        setIsPaused(false);
        rootRef.current?.focus();
    };

    // Browsers only allow sound after a key press or a click
    const wakeAudio = () => {
        if (hasSound) audioRef.current ??= new AudioContext();
    };

    const onKeyDown = (event: KeyboardEvent) => {
        const game = gameRef.current;
        if (!game || event.ctrlKey || event.altKey || event.metaKey) return;
        const isMenu = event.target !== rootRef.current;
        if (isMenu && ["Enter", "Space"].includes(event.code)) return;
        wakeAudio();
        const side = FLIPPER_KEYS[event.code];
        if (side || LAUNCH_KEYS.includes(event.code)) event.preventDefault();
        if (event.repeat) return;
        if (event.code === "F2" || (event.code === "Enter" && game.phase === "over")) {
            event.preventDefault();
            newGame();
        } else if (event.code === "KeyP") pause(!isPaused);
        else if (isPaused) return;
        else if (side) pressFlipper(game, side, true);
        else if (LAUNCH_KEYS.includes(event.code)) startCharge(game);
    };

    const onKeyUp = (event: KeyboardEvent) => {
        const game = gameRef.current;
        if (!game) return;
        const side = FLIPPER_KEYS[event.code];
        if (side) pressFlipper(game, side, false);
        else if (LAUNCH_KEYS.includes(event.code)) releaseCharge(game);
    };

    // Leaving the window pauses the game
    const onBlur = (event: FocusEvent) => {
        if (event.currentTarget.contains(event.relatedTarget)) return;
        releaseAll();
        if (gameRef.current?.phase === "playing") setIsPaused(true);
    };

    // Mouse and touch: hold to launch, then each half of the table is a flipper
    const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
        const game = gameRef.current;
        if (!game) return;
        event.preventDefault();
        rootRef.current?.focus();
        wakeAudio();
        if (isPaused) { pause(false); return; }
        if (game.phase === "over") { newGame(); return; }
        event.currentTarget.setPointerCapture(event.pointerId);
        const box = event.currentTarget.getBoundingClientRect();
        if (game.phase === "ready") startCharge(game);
        else {
            const side = event.clientX < box.left + box.width / 2 ? "left" : "right";
            touchesRef.current.set(event.pointerId, side);
            pressFlipper(game, side, true);
        }
    };

    const onPointerUp = (event: PointerEvent<HTMLCanvasElement>) => {
        const game = gameRef.current;
        if (!game) return;
        if (game.charging) { releaseCharge(game); return; }
        const side = touchesRef.current.get(event.pointerId);
        touchesRef.current.delete(event.pointerId);
        if (side) pressFlipper(game, side, false);
    };

    const toggleSound = () => {
        localStorage.setItem(SOUND_KEY, String(!hasSound));
        setHasSound(!hasSound);
        rootRef.current?.focus();
    };

    const menus: WindowMenuDef[] = [
        { label: "Partie", items: [
            { label: "Nouvelle partie", shortcut: "F2", onClick: newGame },
            { label: isPaused ? "Reprendre" : "Pause", shortcut: "P", onClick: () => { pause(!isPaused); rootRef.current?.focus(); } },
            { separator: true },
            { label: "Quitter", onClick: () => { if (id !== undefined) closeWindow(id, currentWindows, dispatch); } },
        ] },
        { label: "Options", items: [{ label: hasSound ? "Couper les sons" : "Activer les sons", onClick: toggleSound }] },
        { label: "Aide", items: [
            { label: "Lancer : maintenir, relâcher", shortcut: "Espace", disabled: true },
            { label: "Flippers", shortcut: "← →", disabled: true },
            { label: "3 lumières ou 3 seaux : multiplicateur", disabled: true },
        ] },
    ];

    return (
        <div ref={rootRef} className={styles.game} tabIndex={0} onKeyDown={onKeyDown} onKeyUp={onKeyUp} onBlur={onBlur}>
            <WindowMenu menus={menus} />
            <div className={styles.table}>
                <canvas ref={canvasRef} role="img" aria-label="Table de flipper" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={releaseAll} />
            </div>
        </div>
    );
};

export default FlipperBoreal;
