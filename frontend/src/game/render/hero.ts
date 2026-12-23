import { fill, makeCanvas, outline, type Ctx } from "./canvas";
import { palette as C } from "./palette";

export type Facing = "down" | "up" | "side";
export type HeroPose = Facing | "wave";

/** Matches the reference sheet: a readable top-down figure, not a 16px speck. */
export const HERO_W = 24;
export const HERO_H = 36;
export const HERO_SCALE = 1;

const HAIR = "#1a1420";
const SKIN = "#f0c0a0";
const SKIN_SHADE = "#d9a484";
const LENS = "#1c1c22";
const SHIRT = "#d5d5da";
const SHIRT_SHADE = "#a8a8b0";
const PANTS = "#2a2a30";
const PANTS_SHADE = "#1c1c22";
const SHOE = "#f4f4f6";
const SOLE = "#9aa0a8";

export function createHeroCanvases(): { key: string; canvas: HTMLCanvasElement }[] {
  const sheets: { key: string; canvas: HTMLCanvasElement }[] = [];
  for (const facing of ["down", "up", "side"] as Facing[]) {
    for (let frame = 0; frame < 4; frame += 1) {
      sheets.push(frameOf(`hero-${facing}-${frame}`, (ctx) => paintHero(ctx, facing, frame, false)));
    }
  }
  sheets.push(frameOf("hero-wave-0", (ctx) => paintHero(ctx, "down", 0, true)));
  sheets.push(frameOf("hero-wave-1", (ctx) => paintHero(ctx, "down", 1, true)));
  return sheets;
}

function frameOf(key: string, paint: (ctx: Ctx) => void): { key: string; canvas: HTMLCanvasElement } {
  const { canvas, ctx } = makeCanvas(HERO_W, HERO_H);
  paint(ctx);
  outline(ctx, C.outline);
  return { key, canvas };
}

function paintHero(ctx: Ctx, facing: Facing, frame: number, waving: boolean): void {
  const step = frame === 1 ? 1 : frame === 3 ? -1 : 0;
  const bob = step === 0 ? 0 : -1;
  const y = 2 + bob;

  fill(ctx, 6, 33, 12, 2, "rgba(20, 24, 28, 0.35)");

  if (facing === "up") {
    paintBack(ctx, y, step);
    return;
  }
  if (facing === "side") {
    paintSide(ctx, y, step);
    return;
  }
  paintFront(ctx, y, step, waving);
}

function paintFront(ctx: Ctx, y: number, step: number, waving: boolean): void {
  fill(ctx, 7, y, 10, 3, HAIR);
  fill(ctx, 6, y + 2, 12, 4, HAIR);
  fill(ctx, 8, y + 5, 8, 6, SKIN);
  fill(ctx, 8, y + 10, 8, 1, SKIN_SHADE);
  fill(ctx, 8, y + 7, 3, 2, LENS);
  fill(ctx, 13, y + 7, 3, 2, LENS);
  fill(ctx, 11, y + 7, 2, 1, LENS);
  fill(ctx, 9, y + 9, 2, 1, SKIN_SHADE);

  fill(ctx, 7, y + 12, 10, 8, SHIRT);
  fill(ctx, 7, y + 12, 2, 8, SHIRT_SHADE);
  fill(ctx, 15, y + 12, 2, 8, SHIRT_SHADE);
  fill(ctx, 10, y + 15, 4, 1, SHIRT_SHADE);

  if (waving) {
    fill(ctx, 4, y + 6, 2, 7, SHIRT);
    fill(ctx, 4, y + 4, 2, 3, SKIN);
    fill(ctx, 17, y + 13, 2, 6, SHIRT);
    fill(ctx, 17, y + 18, 2, 2, SKIN);
  } else {
    fill(ctx, 4, y + 13 - step, 2, 6, SHIRT);
    fill(ctx, 18, y + 13 + step, 2, 6, SHIRT);
    fill(ctx, 4, y + 18 - step, 2, 2, SKIN);
    fill(ctx, 18, y + 18 + step, 2, 2, SKIN);
  }

  fill(ctx, 8 - step, y + 20, 3, 8, PANTS);
  fill(ctx, 13 + step, y + 20, 3, 8, PANTS);
  fill(ctx, 8 - step, y + 20, 3, 2, PANTS_SHADE);
  fill(ctx, 13 + step, y + 20, 3, 2, PANTS_SHADE);
  fill(ctx, 8 - step, y + 27, 3, 3, SHOE);
  fill(ctx, 13 + step, y + 27, 3, 3, SHOE);
  fill(ctx, 8 - step, y + 29, 3, 1, SOLE);
  fill(ctx, 13 + step, y + 29, 3, 1, SOLE);
}

function paintSide(ctx: Ctx, y: number, step: number): void {
  fill(ctx, 8, y, 8, 3, HAIR);
  fill(ctx, 7, y + 2, 10, 5, HAIR);
  fill(ctx, 6, y + 4, 3, 4, HAIR);
  fill(ctx, 10, y + 5, 6, 6, SKIN);
  fill(ctx, 13, y + 7, 3, 2, LENS);
  fill(ctx, 12, y + 9, 2, 1, SKIN_SHADE);

  fill(ctx, 9, y + 12, 7, 8, SHIRT);
  fill(ctx, 9, y + 12, 2, 8, SHIRT_SHADE);
  fill(ctx, 14, y + 13 + step, 2, 6, SHIRT);
  fill(ctx, 14, y + 18 + step, 2, 2, SKIN);

  fill(ctx, 10, y + 20, 4, 8, PANTS);
  fill(ctx, 10, y + 20, 4, 2, PANTS_SHADE);
  fill(ctx, 9 + step, y + 26, 3, 4, PANTS);
  fill(ctx, 12 - step, y + 27, 3, 3, SHOE);
  fill(ctx, 9 + step, y + 29, 3, 2, SHOE);
  fill(ctx, 9 + step, y + 30, 3, 1, SOLE);
}

function paintBack(ctx: Ctx, y: number, step: number): void {
  fill(ctx, 7, y, 10, 3, HAIR);
  fill(ctx, 6, y + 2, 12, 8, HAIR);
  fill(ctx, 7, y + 12, 10, 8, SHIRT);
  fill(ctx, 7, y + 12, 10, 2, SHIRT_SHADE);
  fill(ctx, 10, y + 15, 4, 4, SHIRT_SHADE);
  fill(ctx, 4, y + 13 + step, 2, 6, SHIRT);
  fill(ctx, 18, y + 13 - step, 2, 6, SHIRT);
  fill(ctx, 8 - step, y + 20, 3, 8, PANTS);
  fill(ctx, 13 + step, y + 20, 3, 8, PANTS);
  fill(ctx, 8 - step, y + 27, 3, 3, SHOE);
  fill(ctx, 13 + step, y + 27, 3, 3, SHOE);
  fill(ctx, 8 - step, y + 29, 3, 1, SOLE);
  fill(ctx, 13 + step, y + 29, 3, 1, SOLE);
}
