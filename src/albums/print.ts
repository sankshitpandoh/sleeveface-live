/** Drawing helpers for the printed parts of a sleeve. */

export type Ctx = CanvasRenderingContext2D;

export const FAMILY = '"Archivo Variable", "Archivo", sans-serif';

/** Display faces for hand-drawn and lettered titles. */
export const FACES = {
  blackletter: '"Pirata One", serif',
  script: '"Playball", cursive',
  pen: '"Rock Salt", cursive',
  marker: '"Permanent Marker", cursive',
  pixel: '"Silkscreen", monospace',
  engraved: '"Rye", serif',
  slab: '"Besley", serif',
  roman: '"Times New Roman", Times, serif',
};

/** Font faces used on sleeves. They must be loaded before anything is drawn. */
export const SLEEVE_FONTS = [
  `italic 900 expanded 40px ${FAMILY}`,
  `900 expanded 40px ${FAMILY}`,
  `900 condensed 40px ${FAMILY}`,
  `600 expanded 40px ${FAMILY}`,
  `500 expanded 40px ${FAMILY}`,
  ...Object.values(FACES).map((family) => `40px ${family}`),
];

/** Draws one line of text scaled to fill the box exactly. */
export function fitText(
  ctx: Ctx,
  text: string,
  font: string,
  box: { x: number; y: number; w: number; h: number },
  family = FAMILY,
) {
  ctx.save();
  ctx.font = `${font.replace('$', '100px')} ${family}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const m = ctx.measureText(text);
  const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
  const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  ctx.translate(box.x, box.y);
  ctx.scale(box.w / w, box.h / h);
  ctx.fillText(text, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
  ctx.restore();
}

/**
 * Sets text along a circle, centred on `angle` (radians, 0 = right, clockwise).
 * A negative radius puts the letters on the inside, for text that smiles.
 */
export function arcText(
  ctx: Ctx,
  text: string,
  font: string,
  { x, y, radius, angle, spacing = 0 }: { x: number; y: number; radius: number; angle: number; spacing?: number },
) {
  ctx.save();
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const widths = [...text].map((letter) => ctx.measureText(letter).width + spacing);
  let at = -widths.reduce((sum, w) => sum + w, 0) / 2;
  [...text].forEach((letter, i) => {
    const a = angle + (at + widths[i] / 2) / radius;
    at += widths[i];
    ctx.save();
    ctx.translate(x + Math.cos(a) * Math.abs(radius), y + Math.sin(a) * Math.abs(radius));
    ctx.rotate(a + (radius > 0 ? Math.PI / 2 : -Math.PI / 2));
    ctx.fillText(letter, 0, 0);
    ctx.restore();
  });
  ctx.restore();
}

/** The "parental advisory" label. Its height is 0.63 times its width. */
export function advisory(ctx: Ctx, x: number, y: number, w: number) {
  const h = w * 0.63;
  const u = w / 100;
  ctx.save();
  ctx.fillStyle = '#000';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#fff';
  ctx.fillRect(x + 3 * u, y + 17 * u, 94 * u, 30 * u);
  const heavy = '900 condensed $';
  fitText(ctx, 'PARENTAL', heavy, { x: x + 8 * u, y: y + 4.5 * u, w: 84 * u, h: 9 * u });
  fitText(ctx, 'EXPLICIT CONTENT', heavy, { x: x + 5 * u, y: y + 51 * u, w: 90 * u, h: 7.5 * u });
  ctx.fillStyle = '#000';
  fitText(ctx, 'ADVISORY', heavy, { x: x + 6 * u, y: y + 20 * u, w: 88 * u, h: 24 * u });
  ctx.restore();
}

export function barcode(ctx: Ctx, x: number, y: number, w: number, h: number) {
  // Bar and gap widths, alternating.
  const runs = [1, 1, 1, 3, 2, 1, 1, 1, 2, 2, 1, 3, 1, 1, 2, 1, 1, 1, 1, 1, 2, 3, 1, 1, 3, 1, 1, 2, 1, 1, 1, 2, 3, 1, 1, 1, 1];
  const unit = w / runs.reduce((sum, run) => sum + run, 0);
  let at = x;
  runs.forEach((run, i) => {
    if (i % 2 === 0) {
      const guard = i < 3 || i > runs.length - 4 || (i > 16 && i < 20);
      ctx.fillRect(at, y, run * unit, guard ? h : h * 0.88);
    }
    at += run * unit;
  });
}
