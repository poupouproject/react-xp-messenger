import { ARC_POINTS, BALL_RADIUS, BALLS_PER_GAME, BUMPERS, CABIN, flipperTip, LANE_X, LANES, PIVOTS, SLINGS, TABLE, TARGETS, WALLS } from "./engine";
import type { Game, Point } from "./engine";

// Drawing of Flipper Boréal: a winter night in the woods (original artwork)

export const HUD_HEIGHT = 40;
export const VIEW = { width: TABLE.width, height: TABLE.height + HUD_HEIGHT };

type Context = CanvasRenderingContext2D;

const path = (ctx: Context, points: Point[], close = false) => {
    ctx.beginPath();
    points.forEach(([x, y], index) => { if (index) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
    if (close) ctx.closePath();
};

const disc = (ctx: Context, x: number, y: number, r: number, fill: string) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
};

const text = (ctx: Context, value: string, x: number, y: number, size: number, color: string, align: CanvasTextAlign = "center") => {
    ctx.font = `bold ${size}px Tahoma, Verdana, sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    ctx.fillText(value, x, y);
};

const drawSky = (ctx: Context, time: number, lit: number) => {
    const sky = ctx.createLinearGradient(0, 0, 0, TABLE.height);
    sky.addColorStop(0, "#0d1b3e");
    sky.addColorStop(0.6, "#1d3f66");
    sky.addColorStop(1, "#3c6a8c");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, TABLE.width, TABLE.height);

    // Northern lights: brighter with each lane lit
    ["90, 240, 180", "120, 200, 255", "200, 130, 255"].forEach((color, band) => {
        ctx.beginPath();
        for (let x = 0; x <= TABLE.width; x += 12) ctx.lineTo(x, 70 + band * 34 + Math.sin(x / 46 + time * 0.5 + band * 2) * 16);
        for (let x = TABLE.width; x >= 0; x -= 12) ctx.lineTo(x, 130 + band * 40 + Math.sin(x / 60 + time * 0.35 + band) * 20);
        ctx.closePath();
        ctx.fillStyle = `rgba(${color}, ${0.1 + lit * 0.08})`;
        ctx.fill();
    });

    for (let i = 0; i < 40; i++) disc(ctx, (i * 97) % 350, (i * 61) % 400, i % 3 ? 0.7 : 1.2, "rgba(255, 255, 255, 0.55)");

    // Snowy hills
    ctx.fillStyle = "#a9c8dc";
    ctx.beginPath();
    ctx.moveTo(0, 600);
    ctx.lineTo(0, 440);
    ctx.quadraticCurveTo(100, 370, 210, 430);
    ctx.quadraticCurveTo(290, 465, 360, 405);
    ctx.lineTo(360, 600);
    ctx.fill();
    ctx.fillStyle = "#d9e8f1";
    ctx.beginPath();
    ctx.moveTo(0, 600);
    ctx.lineTo(0, 520);
    ctx.quadraticCurveTo(170, 440, 360, 530);
    ctx.lineTo(360, 600);
    ctx.fill();
};

// A fir tree seen from above, on a round of snow
const drawTree = (ctx: Context, x: number, y: number, r: number, glow: boolean) => {
    disc(ctx, x, y + 3, r, "rgba(0, 0, 0, 0.3)");
    disc(ctx, x, y, r, glow ? "#fff3b8" : "#eef6fb");
    [["#1f6b4c", 0.84], ["#2f8f63", 0.6], ["#58b985", 0.36]].forEach(([color, scale], layer) => {
        const points = Array.from({ length: 18 }, (_, i): Point => {
            const angle = (Math.PI * i) / 9 + layer * 0.2;
            const radius = r * (scale as number) * (i % 2 ? 0.7 : 1);
            return [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius];
        });
        path(ctx, points, true);
        ctx.fillStyle = color as string;
        ctx.fill();
    });
    disc(ctx, x, y, 3, glow ? "#ffd84a" : "#ffffff");
};

const drawCabin = (ctx: Context, game: Game) => {
    const { x, y } = CABIN;
    const isOpen = game.cabinCooldown <= 0;
    disc(ctx, x, y, CABIN.r + 3, isOpen ? "#ffcf6b" : "#5b4632");
    disc(ctx, x, y, CABIN.r, "#2b1c12");
    ctx.fillStyle = "#8a4f2a";
    ctx.fillRect(x - 13, y - 36, 26, 16);
    path(ctx, [[x - 18, y - 35], [x, y - 50], [x + 18, y - 35]], true);
    ctx.fillStyle = "#f4f9fc";
    ctx.fill();
    ctx.fillStyle = isOpen ? "#ffd977" : "#4a3220";
    ctx.fillRect(x - 4, y - 32, 8, 8);
};

const drawFlipper = (ctx: Context, pivot: Point, tip: Point) => {
    ctx.lineCap = "round";
    path(ctx, [pivot, tip]);
    ctx.strokeStyle = "#5a2412";
    ctx.lineWidth = 13;
    ctx.stroke();
    ctx.strokeStyle = "#e2703a";
    ctx.lineWidth = 9;
    ctx.stroke();
    disc(ctx, pivot[0], pivot[1], 3, "#ffe2b8");
};

const drawHud = (ctx: Context, game: Game, best: number) => {
    const bar = ctx.createLinearGradient(0, 0, 0, HUD_HEIGHT);
    bar.addColorStop(0, "#23395f");
    bar.addColorStop(1, "#0b1530");
    ctx.fillStyle = bar;
    ctx.fillRect(0, 0, VIEW.width, HUD_HEIGHT);
    text(ctx, game.score.toLocaleString("fr-CA"), 12, 20, 20, "#ffe08a", "left");
    text(ctx, `×${game.multiplier}`, 180, 20, 15, "#8df0c8");
    text(ctx, `Bille ${game.ballNumber}/${BALLS_PER_GAME}${game.extraBalls ? ` +${game.extraBalls}` : ""}`, 348, 12, 11, "#dbe8f7", "right");
    text(ctx, `Record ${best.toLocaleString("fr-CA")}`, 348, 28, 11, "#9fb6d6", "right");
};

const drawBanner = (ctx: Context, title: string, lines: string[]) => {
    ctx.fillStyle = "rgba(8, 16, 38, 0.82)";
    ctx.beginPath();
    ctx.roundRect(34, 330, 268, 44 + lines.length * 18, 10);
    ctx.fill();
    text(ctx, title, 168, 354, 17, "#ffe08a");
    lines.forEach((line, index) => text(ctx, line, 168, 380 + index * 18, 12, "#e6f0fa"));
};

export const drawGame = (ctx: Context, game: Game, best: number, time: number, isPaused: boolean) => {
    drawHud(ctx, game, best);
    ctx.save();
    ctx.translate(0, HUD_HEIGHT);
    ctx.beginPath();
    ctx.rect(0, 0, TABLE.width, TABLE.height);
    ctx.clip();
    drawSky(ctx, time, game.lanes.filter(Boolean).length);

    // Wood around the table, outside of the outer wall
    path(ctx, [[14, 600], ...ARC_POINTS, [348, 600], [360, 600], [360, 0], [0, 0], [0, 600]], true);
    ctx.fillStyle = "#4a2d1c";
    ctx.fill();
    ctx.fillStyle = "rgba(10, 20, 45, 0.45)";
    ctx.fillRect(322, 158, 26, 442);

    LANES.forEach(({ x, y }, index) => {
        disc(ctx, x, y, 11, game.lanes[index] ? "#8df0c8" : "rgba(255, 255, 255, 0.16)");
        disc(ctx, x, y, 5, game.lanes[index] ? "#ffffff" : "rgba(255, 255, 255, 0.35)");
    });

    // Sap buckets
    TARGETS.forEach(([[x, top], [, bottom]], index) => {
        ctx.fillStyle = game.targets[index] ? "#ffb52e" : "#8fa3b5";
        ctx.fillRect(x - 3, top, 6, bottom - top);
        ctx.fillStyle = game.targets[index] ? "#fff0c2" : "#d5e0e8";
        ctx.fillRect(x - 3, top, 6, 4);
    });

    SLINGS.forEach((points, index) => {
        path(ctx, points, true);
        ctx.fillStyle = game.slingGlow[index] > 0 ? "#ff9c8a" : "#b8323c";
        ctx.fill();
        ctx.lineJoin = "round";
        ctx.lineWidth = 4;
        ctx.strokeStyle = "#f4f9fc";
        ctx.stroke();
    });

    path(ctx, WALLS[WALLS.length - 1], true);
    ctx.fillStyle = "#6b4027";
    ctx.fill();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    // Dark edge first: white walls would vanish on the snow
    for (const [width, color] of [[7, "#35597a"], [4, "#e3f0f8"]] as const) {
        ctx.lineWidth = width;
        ctx.strokeStyle = color;
        for (const points of WALLS) {
            path(ctx, points);
            ctx.stroke();
        }
    }

    BUMPERS.forEach(({ x, y, r }, index) => drawTree(ctx, x, y, r, game.bumperGlow[index] > 0));
    drawCabin(ctx, game);
    drawFlipper(ctx, PIVOTS.left, flipperTip(game, "left"));
    drawFlipper(ctx, PIVOTS.right, flipperTip(game, "right"));

    // Plunger: goes down and reddens while charging
    const plungerY = 578 + game.charge * 14;
    ctx.fillStyle = `hsl(${120 - game.charge * 120} 70% 50%)`;
    ctx.fillRect(LANE_X - 9, plungerY, 18, 5);
    ctx.fillStyle = "#c9d6e2";
    ctx.fillRect(LANE_X - 2, plungerY + 5, 4, 30);

    if (game.phase !== "over") {
        const y = game.ball.y + (game.phase === "ready" ? game.charge * 14 : 0);
        const snow = ctx.createRadialGradient(game.ball.x - 3, y - 3, 1, game.ball.x, y, BALL_RADIUS);
        snow.addColorStop(0, "#ffffff");
        snow.addColorStop(1, "#9db6cb");
        ctx.beginPath();
        ctx.arc(game.ball.x, y, BALL_RADIUS, 0, Math.PI * 2);
        ctx.fillStyle = snow;
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = "#4b647c";
        ctx.stroke();
    }

    if (game.saveTimer > 0 && game.phase === "playing") text(ctx, "Bille protégée", 168, 588, 11, "#1d3f66");

    if (game.phase === "over") drawBanner(ctx, "Partie terminée", [`${game.score.toLocaleString("fr-CA")} points`, "Entrée : nouvelle partie"]);
    else if (isPaused) drawBanner(ctx, "Pause", ["Cliquez sur la table ou appuyez sur P"]);
    else if (game.messageTimer > 0) text(ctx, game.message, 168, 325, 15, "#ffe08a");
    else if (game.phase === "ready" && game.score === 0) drawBanner(ctx, "Flipper Boréal", ["Espace : maintenir, puis relâcher", "← → : flippers     P : pause"]);
    ctx.restore();
};
