// Physics and rules of Flipper Boréal, an original pinball table. No drawing and
// no DOM here: the window calls step() and reads the state.
// Units are table pixels and seconds; y goes down.

export const TABLE = { width: 360, height: 600 };
export const BALL_RADIUS = 8;
export const BALLS_PER_GAME = 3;
export const FLIPPER_LENGTH = 56;

const GRAVITY = 620;
const MAX_SPEED = 1400;
const STEP = 1 / 600;
const BALL_SAVE_SECONDS = 8;
const EXTRA_BALL_SCORE = 75000;
const MAX_MULTIPLIER = 5;
const FLIPPER_REST = 0.5;
const FLIPPER_UP = -0.5;
const FLIPPER_SPEED = 16;
const CABIN_SECONDS = 1;

export type Point = [number, number];
export type GameEvent = "launch" | "bumper" | "sling" | "target" | "lane" | "bonus" | "cabin" | "flipper" | "drain" | "saved" | "extraBall" | "gameOver";
export type Side = "left" | "right";

interface Segment { a: Point; b: Point; bounce: number; kind: "wall" | "sling" | "target"; index: number }

// ---- Table ------------------------------------------------------------------

const LANE_WALL_X = 322;
const ARC = { x: 181, y: 180, r: 167 };
export const LANE_X = 335;
const PLUNGER_Y = 575;

export const ARC_POINTS: Point[] = Array.from({ length: 41 }, (_, i) => {
    const angle = Math.PI + (Math.PI * i) / 40;
    return [ARC.x + ARC.r * Math.cos(angle), ARC.y + ARC.r * Math.sin(angle)];
});

export const WALLS: Point[][] = [
    [[14, 600], ...ARC_POINTS, [348, 600]],
    [[LANE_WALL_X, 600], [LANE_WALL_X, 158]],
    [[44, 430], [44, 478], [96, 515]],
    [[292, 430], [292, 478], [240, 515]],
    // Sends the launched ball towards the bumpers instead of down the left side
    [[27, 115], [62, 150], [14, 190]],
];

// Triangles above the flippers: the long side kicks the ball back
export const SLINGS: Point[][] = [
    [[72, 420], [108, 488], [72, 462]],
    [[264, 420], [228, 488], [264, 462]],
];

export const BUMPERS = [{ x: 110, y: 190, r: 22 }, { x: 226, y: 190, r: 22 }, { x: 168, y: 270, r: 22 }];
export const LANES = [{ x: 110, y: 105 }, { x: 168, y: 85 }, { x: 226, y: 105 }];
export const TARGETS: [Point, Point][] = [[[18, 290], [18, 314]], [[18, 322], [18, 346]], [[18, 354], [18, 378]]];
export const CABIN = { x: 284, y: 330, r: 12 };
export const PIVOTS: Record<Side, Point> = { left: [98, 520], right: [238, 520] };

// Closes the launch lane behind the ball: only stops what comes from above
const GATE: [Point, Point] = [[LANE_WALL_X, 158], [347, 146]];

const toSegments = (points: Point[], bounce: number): Segment[] => points.slice(1).map((b, i) => ({ a: points[i], b, bounce, kind: "wall", index: -1 }));

const SEGMENTS: Segment[] = [
    ...WALLS.flatMap((points) => toSegments(points, 0.35)),
    { a: [LANE_WALL_X, PLUNGER_Y], b: [348, PLUNGER_Y], bounce: 0.1, kind: "wall", index: -1 },
    ...SLINGS.flatMap(([top, low, back], index): Segment[] => [
        { a: top, b: low, bounce: 0.5, kind: "sling", index },
        ...toSegments([low, back, top], 0.35),
    ]),
    ...TARGETS.map(([a, b], index): Segment => ({ a, b, bounce: 0.6, kind: "target", index })),
];

// ---- State ------------------------------------------------------------------

export interface Game {
    phase: "ready" | "playing" | "over";
    ball: { x: number; y: number; vx: number; vy: number };
    flippers: Record<Side, { angle: number; spin: number; pressed: boolean }>;
    charging: boolean;
    charge: number;
    score: number;
    ballNumber: number;
    multiplier: number;
    lanes: boolean[];
    targets: boolean[];
    // Seconds left of light on what was just hit
    bumperGlow: number[];
    slingGlow: number[];
    cabinTimer: number;
    cabinCooldown: number;
    saveTimer: number;
    // Once per ball
    saveUsed: boolean;
    stillTimer: number;
    extraBallGiven: boolean;
    extraBalls: number;
    message: string;
    messageTimer: number;
    leftover: number;
    events: GameEvent[];
}

const ballOnPlunger = () => ({ x: LANE_X, y: PLUNGER_Y - BALL_RADIUS - 2, vx: 0, vy: 0 });
const restingFlipper = () => ({ angle: FLIPPER_REST, spin: 0, pressed: false });

export const createGame = (): Game => ({
    phase: "ready",
    ball: ballOnPlunger(),
    flippers: { left: restingFlipper(), right: restingFlipper() },
    charging: false,
    charge: 0,
    score: 0,
    ballNumber: 1,
    multiplier: 1,
    lanes: LANES.map(() => false),
    targets: TARGETS.map(() => false),
    bumperGlow: BUMPERS.map(() => 0),
    slingGlow: SLINGS.map(() => 0),
    cabinTimer: 0,
    cabinCooldown: 0,
    saveTimer: 0,
    saveUsed: false,
    stillTimer: 0,
    extraBallGiven: false,
    extraBalls: 0,
    message: "",
    messageTimer: 0,
    leftover: 0,
    events: [],
});

export const flipperTip = (game: Game, side: Side): Point => {
    const [x, y] = PIVOTS[side];
    const { angle } = game.flippers[side];
    return [x + (side === "left" ? 1 : -1) * Math.cos(angle) * FLIPPER_LENGTH, y + Math.sin(angle) * FLIPPER_LENGTH];
};

export const pressFlipper = (game: Game, side: Side, pressed: boolean) => {
    if (game.phase === "over") return;
    if (pressed && !game.flippers[side].pressed) game.events.push("flipper");
    game.flippers[side].pressed = pressed;
};

export const startCharge = (game: Game) => {
    if (game.phase === "ready") game.charging = true;
};

export const releaseCharge = (game: Game) => {
    if (!game.charging) return;
    game.charging = false;
    if (game.phase === "ready") {
        game.ball.vy = -(500 + 750 * game.charge);
        game.phase = "playing";
        game.saveTimer = 0;
        game.events.push("launch");
    }
    game.charge = 0;
};

// ---- Rules ------------------------------------------------------------------

const say = (game: Game, message: string) => {
    game.message = message;
    game.messageTimer = 2;
};

const addScore = (game: Game, points: number) => {
    game.score += points * game.multiplier;
    if (!game.extraBallGiven && game.score >= EXTRA_BALL_SCORE) {
        game.extraBallGiven = true;
        game.extraBalls++;
        game.events.push("extraBall");
        say(game, "BILLE SUPPLÉMENTAIRE");
    }
};

const completeSet = (game: Game, lights: boolean[], points: number, message: string) => {
    if (!lights.every(Boolean)) return;
    lights.fill(false);
    addScore(game, points);
    game.multiplier = Math.min(MAX_MULTIPLIER, game.multiplier + 1);
    game.events.push("bonus");
    say(game, `${message} — ×${game.multiplier}`);
};

const loseBall = (game: Game) => {
    game.ball = ballOnPlunger();
    game.phase = "ready";
    game.stillTimer = 0;
    if (game.saveTimer > 0) {
        game.saveTimer = 0;
        game.saveUsed = true;
        game.events.push("saved");
        say(game, "BILLE SAUVÉE");
        return;
    }
    game.events.push("drain");
    game.saveUsed = false;
    game.multiplier = 1;
    game.lanes.fill(false);
    game.targets.fill(false);
    if (game.extraBalls > 0) {
        game.extraBalls--;
        say(game, "REJOUEZ");
    } else if (game.ballNumber < BALLS_PER_GAME) {
        game.ballNumber++;
    } else {
        game.phase = "over";
        game.flippers.left.pressed = false;
        game.flippers.right.pressed = false;
        game.events.push("gameOver");
    }
};

// ---- Physics ----------------------------------------------------------------

const closestOnSegment = (x: number, y: number, [ax, ay]: Point, [bx, by]: Point): Point => {
    const dx = bx - ax;
    const dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    return [ax + dx * t, ay + dy * t];
};

// Pushes the ball out of what it touches at (px, py) and bounces it. Returns the
// impact speed, or -1 without contact. (wx, wy) is the speed of the surface.
const collide = (game: Game, px: number, py: number, radius: number, bounce: number, wx = 0, wy = 0): number => {
    const { ball } = game;
    const dx = ball.x - px;
    const dy = ball.y - py;
    const distance = Math.hypot(dx, dy);
    if (distance >= radius + BALL_RADIUS || distance === 0) return -1;
    const nx = dx / distance;
    const ny = dy / distance;
    ball.x = px + nx * (radius + BALL_RADIUS);
    ball.y = py + ny * (radius + BALL_RADIUS);
    const impact = -((ball.vx - wx) * nx + (ball.vy - wy) * ny);
    if (impact <= 0) return 0;
    ball.vx += (1 + bounce) * impact * nx;
    ball.vy += (1 + bounce) * impact * ny;
    return impact;
};

// Gives the ball at least this speed away from a point
const kick = (game: Game, px: number, py: number, speed: number) => {
    const { ball } = game;
    const distance = Math.hypot(ball.x - px, ball.y - py) || 1;
    const nx = (ball.x - px) / distance;
    const ny = (ball.y - py) / distance;
    const missing = speed - (ball.vx * nx + ball.vy * ny);
    if (missing > 0) {
        ball.vx += nx * missing;
        ball.vy += ny * missing;
    }
};

const moveFlippers = (game: Game) => {
    for (const side of ["left", "right"] as const) {
        const flipper = game.flippers[side];
        const goal = flipper.pressed ? FLIPPER_UP : FLIPPER_REST;
        const move = Math.max(-FLIPPER_SPEED * STEP, Math.min(FLIPPER_SPEED * STEP, goal - flipper.angle));
        flipper.angle += move;
        flipper.spin = move / STEP;
    }
};

const hitSegments = (game: Game) => {
    const { ball } = game;
    for (const segment of SEGMENTS) {
        const [px, py] = closestOnSegment(ball.x, ball.y, segment.a, segment.b);
        const impact = collide(game, px, py, 2, segment.bounce);
        if (impact <= 0) continue;
        if (segment.kind === "sling" && impact > 40) {
            kick(game, px, py, 420);
            game.slingGlow[segment.index] = 0.15;
            addScore(game, 25);
            game.events.push("sling");
        } else if (segment.kind === "target" && impact > 20 && !game.targets[segment.index]) {
            game.targets[segment.index] = true;
            addScore(game, 250);
            game.events.push("target");
            completeSet(game, game.targets, 3000, "SIROP PRÊT");
        }
    }

    const [gx, gy] = closestOnSegment(ball.x, ball.y, ...GATE);
    if (ball.y < gy && ball.vy > 0) collide(game, gx, gy, 2, 0.3);
};

const hitFlippers = (game: Game) => {
    for (const side of ["left", "right"] as const) {
        const pivot = PIVOTS[side];
        const [px, py] = closestOnSegment(game.ball.x, game.ball.y, pivot, flipperTip(game, side));
        const spin = game.flippers[side].spin * (side === "left" ? 1 : -1);
        collide(game, px, py, 6, 0.35, -spin * (py - pivot[1]), spin * (px - pivot[0]));
    }
};

const hitFeatures = (game: Game) => {
    const { ball } = game;
    BUMPERS.forEach(({ x, y, r }, index) => {
        if (collide(game, x, y, r, 0.6) < 0) return;
        kick(game, x, y, 380);
        game.bumperGlow[index] = 0.15;
        addScore(game, 100);
        game.events.push("bumper");
    });
    LANES.forEach(({ x, y }, index) => {
        if (game.lanes[index] || Math.hypot(ball.x - x, ball.y - y) > 16) return;
        game.lanes[index] = true;
        addScore(game, 500);
        game.events.push("lane");
        completeSet(game, game.lanes, 5000, "AURORE COMPLÈTE");
    });
    if (game.cabinCooldown <= 0 && Math.hypot(ball.x - CABIN.x, ball.y - CABIN.y) < CABIN.r) {
        game.cabinTimer = CABIN_SECONDS;
        Object.assign(ball, { x: CABIN.x, y: CABIN.y, vx: 0, vy: 0 });
        addScore(game, 2500);
        game.events.push("cabin");
        say(game, "PAUSE À LA CABANE");
    }
};

const stepOnce = (game: Game, random: () => number) => {
    moveFlippers(game);
    game.bumperGlow = game.bumperGlow.map((time) => Math.max(0, time - STEP));
    game.slingGlow = game.slingGlow.map((time) => Math.max(0, time - STEP));
    game.messageTimer = Math.max(0, game.messageTimer - STEP);
    if (game.charging) game.charge = Math.min(1, game.charge + STEP * 0.9);
    if (game.phase !== "playing") return;

    const { ball } = game;
    game.cabinCooldown = Math.max(0, game.cabinCooldown - STEP);
    if (game.cabinTimer > 0) {
        game.cabinTimer -= STEP;
        if (game.cabinTimer <= 0) {
            game.cabinCooldown = 1;
            ball.vx = -260 - 160 * random();
            ball.vy = -120 - 160 * random();
        }
        return;
    }

    game.saveTimer = Math.max(0, game.saveTimer - STEP);
    ball.vy += GRAVITY * STEP;
    const speed = Math.hypot(ball.vx, ball.vy);
    if (speed > MAX_SPEED) {
        ball.vx *= MAX_SPEED / speed;
        ball.vy *= MAX_SPEED / speed;
    }
    ball.x += ball.vx * STEP;
    ball.y += ball.vy * STEP;

    hitSegments(game);
    hitFlippers(game);
    hitFeatures(game);

    const inLane = ball.x > LANE_WALL_X && ball.y > 158;
    if (inLane) {
        // The clock of the saved ball starts once it is on the table
        if (!game.saveUsed) game.saveTimer = BALL_SAVE_SECONDS;
        // Launched too softly: back on the plunger
        if (ball.y > PLUNGER_Y - BALL_RADIUS - 6 && Math.abs(ball.vy) < 60) {
            game.ball = ballOnPlunger();
            game.phase = "ready";
            return;
        }
    }

    // A ball resting on nothing useful gets a push (holding it on a raised flipper is fair play)
    const isHeld = game.flippers.left.pressed || game.flippers.right.pressed;
    game.stillTimer = (Math.hypot(ball.vx, ball.vy) < 25 && !isHeld) ? game.stillTimer + STEP : 0;
    if (game.stillTimer > 1.5) {
        game.stillTimer = 0;
        ball.vx = (random() - 0.5) * 300;
        ball.vy = -250;
    }

    if (ball.y > TABLE.height + 20) loseBall(game);
};

// Advances the game by the time elapsed, in fixed steps so that it plays the
// same at every frame rate. Returns what happened, for the sounds.
export const step = (game: Game, seconds: number, random: () => number = Math.random): GameEvent[] => {
    game.leftover += Math.min(seconds, 0.05);
    while (game.leftover >= STEP) {
        game.leftover -= STEP;
        stepOnce(game, random);
    }
    const events = game.events;
    game.events = [];
    return events;
};
