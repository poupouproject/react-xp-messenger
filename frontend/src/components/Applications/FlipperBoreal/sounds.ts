import type { GameEvent } from "./engine";

// Short synthesised sounds: [wave, start Hz, end Hz, seconds]
type Tone = [OscillatorType, number, number, number];

const TONES: Partial<Record<GameEvent, Tone[]>> = {
    launch: [["sawtooth", 120, 420, 0.18]],
    bumper: [["square", 520, 260, 0.08]],
    sling: [["triangle", 340, 180, 0.07]],
    target: [["triangle", 700, 900, 0.1]],
    lane: [["sine", 880, 1180, 0.14]],
    bonus: [["triangle", 523, 523, 0.1], ["triangle", 659, 659, 0.1], ["triangle", 880, 880, 0.22]],
    cabin: [["sine", 392, 392, 0.12], ["sine", 294, 294, 0.2]],
    flipper: [["square", 95, 60, 0.04]],
    drain: [["sine", 300, 70, 0.45]],
    saved: [["sine", 440, 740, 0.25]],
    extraBall: [["triangle", 740, 740, 0.12], ["triangle", 988, 988, 0.25]],
    gameOver: [["triangle", 392, 392, 0.2], ["triangle", 330, 330, 0.2], ["triangle", 247, 247, 0.45]],
};

export const playSounds = (audio: AudioContext, events: GameEvent[]) => {
    for (const event of new Set(events)) {
        let start = audio.currentTime;
        for (const [wave, from, to, length] of TONES[event] ?? []) {
            const oscillator = audio.createOscillator();
            const gain = audio.createGain();
            oscillator.type = wave;
            oscillator.frequency.setValueAtTime(from, start);
            oscillator.frequency.exponentialRampToValueAtTime(to, start + length);
            gain.gain.setValueAtTime(0.06, start);
            gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
            oscillator.connect(gain).connect(audio.destination);
            oscillator.start(start);
            oscillator.stop(start + length);
            start += length;
        }
    }
};
