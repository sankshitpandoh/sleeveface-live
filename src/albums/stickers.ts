import { type Ctx, FAMILY } from './print';

/** Small shiny stickers. Each draws itself around the origin at radius 1. */

type Sticker = (ctx: Ctx, colour: string) => void;

function shape(ctx: Ctx, points: number, inner: number, outer = 1) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = (i * Math.PI) / points - Math.PI / 2;
    const r = i % 2 ? inner : outer;
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
}

function shine(ctx: Ctx, x: number, y: number, r: number) {
  ctx.fillStyle = 'rgb(255 255 255 / 0.75)';
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.6, -0.6, 0, Math.PI * 2);
  ctx.fill();
}

const gem: Sticker = (ctx, colour) => {
  ctx.fillStyle = colour;
  shape(ctx, 6, 0.93);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  // Facets: alternate light and dark wedges around a bright table.
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.fillStyle = i % 2 ? 'rgb(255 255 255 / 0.3)' : 'rgb(0 0 0 / 0.22)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 0.92, a, a + Math.PI / 6);
    ctx.fill();
  }
  ctx.fillStyle = colour;
  shape(ctx, 4, 0.5, 0.55);
  ctx.fill();
  shine(ctx, -0.25, -0.3, 0.3);
};

const star: Sticker = (ctx, colour) => {
  ctx.fillStyle = colour;
  shape(ctx, 5, 0.45);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  shine(ctx, -0.15, -0.3, 0.2);
};

const heart: Sticker = (ctx, colour) => {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, 0.95);
  ctx.bezierCurveTo(-1.5, -0.1, -0.85, -1.15, 0, -0.45);
  ctx.bezierCurveTo(0.85, -1.15, 1.5, -0.1, 0, 0.95);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  shine(ctx, -0.45, -0.35, 0.25);
};

const flower: Sticker = (ctx, colour) => {
  ctx.fillStyle = colour;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
    ctx.moveTo(Math.cos(a) * 0.55 + 0.46, Math.sin(a) * 0.55);
    ctx.arc(Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0.46, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = colour === '#ffc928' ? '#fff3c4' : '#ffc928';
  ctx.beginPath();
  ctx.arc(0, 0, 0.34, 0, Math.PI * 2);
  ctx.fill();
};

const smiley: Sticker = (ctx, colour) => {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = ctx.strokeStyle = '#3b2a05';
  for (const x of [-0.32, 0.32]) {
    ctx.beginPath();
    ctx.ellipse(x, -0.25, 0.11, 0.18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.lineWidth = 0.14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0.05, 0.55, 0.25, Math.PI - 0.25);
  ctx.stroke();
};

const butterfly: Sticker = (ctx, colour) => {
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.fillStyle = '#10204f';
    ctx.beginPath();
    ctx.ellipse(0.62, -0.32, 0.66, 0.46, -0.6, 0, Math.PI * 2);
    ctx.ellipse(0.45, 0.45, 0.46, 0.36, 0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.ellipse(0.62, -0.32, 0.5, 0.31, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0.45, 0.45, 0.32, 0.23, 0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#10204f';
  ctx.beginPath();
  ctx.ellipse(0, 0.05, 0.1, 0.6, 0, 0, Math.PI * 2);
  ctx.fill();
};

const STICKERS = { gem, star, heart, flower, smiley, butterfly };

export type Placement = readonly [
  kind: keyof typeof STICKERS,
  colour: string,
  x: number,
  y: number,
  radius: number,
  turn?: number,
];

/** Sticks everything on a square face map; positions and radii are fractions of it. */
export function stick(ctx: Ctx, size: number, placements: readonly Placement[]) {
  for (const [kind, colour, x, y, radius, turn = 0] of placements) {
    ctx.save();
    lift(ctx, size);
    ctx.translate(x * size, y * size);
    ctx.rotate(turn);
    ctx.scale(radius * size, radius * size);
    STICKERS[kind](ctx, colour);
    ctx.restore();
  }
}

/** One letter on its own little square of paper. */
export function letterTile(ctx: Ctx, size: number, letter: string, x: number, y: number, side: number, turn: number) {
  ctx.save();
  lift(ctx, size);
  ctx.translate(x * size, y * size);
  ctx.rotate(turn);
  const s = side * size;
  ctx.fillStyle = '#fbfbf6';
  ctx.fillRect(-s / 2, -s / 2, s, s);
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#111';
  ctx.font = `900 ${s * 0.82}px ${FAMILY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, 0, s * 0.05);
  ctx.restore();
}

function lift(ctx: Ctx, size: number) {
  ctx.shadowColor = 'rgb(30 10 20 / 0.55)';
  ctx.shadowBlur = size * 0.006;
  ctx.shadowOffsetY = size * 0.003;
}
