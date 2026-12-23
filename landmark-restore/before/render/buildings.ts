import { BUILDINGS, type BuildingKey } from "./artMetrics";
import { dot, fill, makeCanvas, outline, shadow, type Ctx } from "./canvas";
import { palette as C } from "./palette";

export function createBuildingCanvases(): { key: string; canvas: HTMLCanvasElement }[] {
  return (Object.keys(painters) as (keyof typeof painters)[]).map((name) => {
    const spec = BUILDINGS[name];
    const { canvas, ctx } = makeCanvas(spec.w, spec.h);
    painters[name](ctx, spec.w, spec.h);
    outline(ctx, C.outline);
    return { key: spec.key, canvas };
  });
}

const painters = {
  cottage: paintCottage,
  castle: paintCastle,
  workshop: paintWorkshop,
  forestGate: paintForestGate,
  monument: paintMonument,
} satisfies Record<BuildingKey, (ctx: Ctx, w: number, h: number) => void>;

/**
 * Broader front-facing peach cottage: steep terracotta gable, brick chimney,
 * plank walls, attic + twin ground windows, centered door. Clean ground sit —
 * only two short steps under the door (no protruding platform).
 */
function paintCottage(ctx: Ctx, w: number, h: number): void {
  const peach = "#f0b888";
  const peachLite = "#f8d0a8";
  const peachMid = "#e09870";
  const peachDeep = "#c87858";
  const roof = "#e07058";
  const roofLite = "#f09878";
  const roofDeep = "#a84840";
  const plum = "#5c2848";
  const glass = "#7a88c8";
  const glassLite = "#a8b8e8";
  const frame = "#f4d8b8";
  const door = "#6a3030";
  const doorLite = "#8a4840";

  shadow(ctx, w / 2, h - 1, w * 0.38, 3);

  // Wider facade; door stays horizontally centered.
  const wallL = 8;
  const wallR = w - 8;
  const wallW = wallR - wallL;
  const wallTop = 34;
  const wallBot = h - 3;
  fill(ctx, wallL, wallTop, wallW, wallBot - wallTop, peach);
  plankFace(ctx, wallL, wallTop, wallW, wallBot - wallTop, peach, peachLite, peachMid);
  fill(ctx, wallL, wallTop, 2, wallBot - wallTop, peachDeep);
  fill(ctx, wallR - 2, wallTop, 2, wallBot - wallTop, peachDeep);

  // Gable plank face under the roof.
  for (let row = 0; row < wallTop - 6; row += 1) {
    const t = row / Math.max(1, wallTop - 7);
    const half = Math.floor((wallW / 2) * t);
    const x0 = Math.floor(w / 2) - half;
    const span = half * 2;
    if (span < 2) continue;
    const tone = row % 3 === 0 ? peachMid : row % 2 === 0 ? peach : peachLite;
    fill(ctx, x0, 6 + row, span, 1, tone);
  }

  // Steep gable roof with eaves past the walls.
  const roofH = 36;
  const roofTop = 2;
  const eave = 6;
  for (let row = 0; row < roofH; row += 1) {
    const t = row / Math.max(1, roofH - 1);
    const half = Math.max(1, Math.floor((wallW / 2 + eave) * t));
    const x0 = Math.floor(w / 2) - half;
    const span = half * 2;
    const y = roofTop + row;
    fill(ctx, x0, y, span, 1, row % 4 === 0 ? roofDeep : row % 2 === 0 ? roof : roofLite);
    if (span > 4) {
      fill(ctx, x0, y, 2, 1, roofLite);
      fill(ctx, x0 + span - 2, y, 2, 1, plum);
    }
    if (row % 5 === 3 && span > 10) {
      dot(ctx, x0 + Math.floor(span * 0.3), y, roofDeep);
      dot(ctx, x0 + Math.floor(span * 0.7), y, roofDeep);
    }
  }
  for (let row = 2; row < roofH - 1; row += 1) {
    const t = row / Math.max(1, roofH - 1);
    const half = Math.max(1, Math.floor((wallW / 2 + eave) * t));
    const x0 = Math.floor(w / 2) - half;
    fill(ctx, x0 - 1, roofTop + row, 1, 1, plum);
    fill(ctx, x0 + half * 2, roofTop + row, 1, 1, plum);
  }
  fill(ctx, wallL - 3, wallTop - 2, wallW + 6, 2, plum);
  fill(ctx, wallL, wallTop, wallW, 1, peachDeep);

  // Chimney on the right roof slope.
  const chimX = Math.floor(w / 2) + 14;
  const chimY = 8;
  fill(ctx, chimX, chimY, 10, 18, peachMid);
  for (let by = 0; by < 18; by += 3) {
    fill(ctx, chimX, chimY + by, 10, 1, plum);
    for (let bx = 0; bx < 10; bx += 3) {
      const odd = Math.floor(by / 3) % 2;
      fill(ctx, chimX + bx + (odd ? 1 : 0), chimY + by + 1, 2, 2, bx % 6 === 0 ? peach : roof);
    }
  }
  fill(ctx, chimX - 1, chimY - 2, 12, 3, peachDeep);
  fill(ctx, chimX, chimY - 1, 10, 1, peachLite);
  fill(ctx, chimX + 2, chimY - 1, 6, 2, plum);

  // Awning above the ground-floor openings.
  const awningY = 48;
  fill(ctx, wallL - 1, awningY, wallW + 2, 4, roof);
  fill(ctx, wallL - 1, awningY, wallW + 2, 1, roofLite);
  fill(ctx, wallL - 1, awningY + 3, wallW + 2, 1, plum);
  fill(ctx, wallL, awningY + 4, wallW, 1, peachDeep);

  // Windows: attic centered; ground windows spaced evenly from the door.
  cottageWindow(ctx, Math.floor(w / 2) - 5, 22, 10, 10, frame, plum, glass, glassLite);
  cottageWindow(ctx, wallL + 8, 54, 12, 12, frame, plum, glass, glassLite);
  cottageWindow(ctx, wallR - 20, 54, 12, 12, frame, plum, glass, glassLite);

  // Centered door sitting flush on the wall base — no protruding steps/platform.
  const doorW = 10;
  const doorH = 20;
  const doorX = Math.floor(w / 2) - Math.floor(doorW / 2);
  const doorY = wallBot - doorH;
  fill(ctx, doorX - 1, doorY - 1, doorW + 2, doorH + 1, plum);
  fill(ctx, doorX, doorY, doorW, doorH, door);
  fill(ctx, doorX + 1, doorY + 2, 3, 7, doorLite);
  fill(ctx, doorX + 6, doorY + 2, 3, 7, doorLite);
  fill(ctx, doorX + 1, doorY + 11, 3, 7, doorLite);
  fill(ctx, doorX + 6, doorY + 11, 3, 7, doorLite);
  dot(ctx, doorX + doorW - 2, doorY + 10, C.gold);

  // Clean foundation flush with the grass — no extra geometry below the walls.
  fill(ctx, wallL, wallBot - 1, wallW, 2, peachDeep);
  fill(ctx, wallL + 2, wallBot, wallW - 4, 1, peachMid);

  // Ground blend: chunky bushes + flowers + grass tuck the walls into the lawn.
  // Keep a clear gap under the centered doorway.
  cottageBush(ctx, wallL - 6, wallBot - 14, 18);
  cottageBush(ctx, wallR - 12, wallBot - 15, 20);
  cottageBush(ctx, wallL + 2, wallBot - 8, 10);
  cottageBush(ctx, wallR - 16, wallBot - 8, 10);
  cottageGrass(ctx, wallL - 1, wallBot, 9);
  cottageGrass(ctx, wallR - 8, wallBot, 9);
  cottageGrass(ctx, wallL + 12, wallBot + 1, 6);
  cottageGrass(ctx, wallR - 20, wallBot + 1, 6);
  cottageBloom(ctx, wallL + 1, wallBot - 8, C.flowerRed);
  cottageBloom(ctx, wallL + 5, wallBot - 7, C.flowerWhite);
  cottageBloom(ctx, wallL + 9, wallBot - 5, C.flowerYellow);
  cottageBloom(ctx, wallR - 12, wallBot - 8, C.flowerYellow);
  cottageBloom(ctx, wallR - 8, wallBot - 7, C.flowerBlue);
  cottageBloom(ctx, wallR - 4, wallBot - 5, C.flowerRed);
  cottageBloom(ctx, wallL + 16, wallBot - 4, C.flowerBlue);
  cottageBloom(ctx, wallR - 22, wallBot - 4, C.flowerWhite);
}

function cottageGrass(ctx: Ctx, x: number, y: number, blades: number): void {
  for (let i = 0; i < blades; i += 1) {
    const px = x + i * 2;
    const h = 3 + (i % 3);
    fill(ctx, px, y - h + 1, 1, h, i % 2 === 0 ? C.grassLite : C.grassTuft);
    if (i % 2 === 0) dot(ctx, px - 1, y - h + 2, C.grassDark);
  }
}

function cottageBush(ctx: Ctx, x: number, y: number, size: number): void {
  fillCircle(ctx, x + size * 0.45, y + size * 0.55, size * 0.38, C.leafDark);
  fillCircle(ctx, x + size * 0.6, y + size * 0.4, size * 0.32, C.leaf);
  fillCircle(ctx, x + size * 0.35, y + size * 0.35, size * 0.22, C.leafLite);
}

function cottageBloom(ctx: Ctx, x: number, y: number, color: string): void {
  fill(ctx, x, y, 1, 4, C.leafDark);
  dot(ctx, x - 1, y - 1, color);
  dot(ctx, x, y - 2, color);
  dot(ctx, x + 1, y - 1, color);
  dot(ctx, x, y - 1, C.flowerYellow);
}

function plankFace(
  ctx: Ctx,
  x: number,
  y: number,
  width: number,
  height: number,
  base: string,
  lite: string,
  mid: string,
): void {
  for (let row = 0; row < height; row += 1) {
    const tone = row % 3 === 0 ? mid : row % 2 === 0 ? base : lite;
    fill(ctx, x, y + row, width, 1, tone);
  }
}

function cottageWindow(
  ctx: Ctx,
  x: number,
  y: number,
  width: number,
  height: number,
  frame: string,
  border: string,
  glass: string,
  glassLite: string,
): void {
  fill(ctx, x - 1, y - 1, width + 2, height + 2, border);
  fill(ctx, x, y, width, height, frame);
  fill(ctx, x + 2, y + 2, width - 4, height - 4, glass);
  // Crossbar.
  fill(ctx, x + Math.floor(width / 2) - 1, y + 2, 2, height - 4, border);
  fill(ctx, x + 2, y + Math.floor(height / 2) - 1, width - 4, 2, border);
  // Highlight.
  fill(ctx, x + 3, y + 3, 2, 2, glassLite);
}

/**
 * Front-facing medieval fortress: twin roofed main towers, corner watchtowers,
 * continuous crenellations on the curtain wall, fortified arched gate + stairs.
 * Fits the existing 8×7-tile footprint.
 */
function paintCastle(ctx: Ctx, w: number, h: number): void {
  shadow(ctx, w / 2, h - 2, w * 0.42, 4);

  // Dominant main towers (left carries the pennant tip).
  const left = { x: 10, y: 34, w: 32, h: h - 50, roofH: 18 };
  const right = { x: 86, y: 26, w: 34, h: h - 42, roofH: 22 };
  // Smaller corner watchtowers — shorter/narrower, tucked into outer flanks.
  const watchL = { x: 2, y: 52, w: 16, h: h - 66 };
  const watchR = { x: w - 18, y: 48, w: 16, h: h - 62 };

  // Draw rear/side watchtowers first so main towers read in front.
  watchTower(ctx, watchL.x, watchL.y, watchL.w, watchL.h);
  watchTower(ctx, watchR.x, watchR.y, watchR.w, watchR.h);

  mainTower(ctx, left.x, left.y, left.w, left.h, false);
  mainTower(ctx, right.x, right.y, right.w, right.h, true);

  // Curtain wall / gatehouse between the main towers.
  const wallX = 38;
  const wallY = 46;
  const wallW = 50;
  const wallH = h - 60;
  fill(ctx, wallX, wallY, wallW, wallH, C.rock);
  fill(ctx, wallX, wallY, 3, wallH, C.rockLite);
  fill(ctx, wallX + wallW - 3, wallY, 3, wallH, C.rockDark);
  stoneBrick(ctx, wallX, wallY, wallW, wallH, false);
  // Stone ledge / string course.
  fill(ctx, wallX - 1, wallY + 16, wallW + 2, 3, C.rockLite);
  fill(ctx, wallX - 1, wallY + 18, wallW + 2, 1, C.rockDark);
  // Corner reinforcements where wall meets towers.
  fill(ctx, wallX, wallY, 4, wallH, C.rockMid);
  fill(ctx, wallX + wallW - 4, wallY, 4, wallH, C.rockMid);
  crenellations(ctx, wallX + 2, wallY, wallW - 4);

  // Arrow-slit above the gate + small arched lookout.
  arrowSlit(ctx, Math.floor(w / 2) - 2, wallY + 8, 8);
  fill(ctx, Math.floor(w / 2) - 6, wallY + 22, 12, 12, C.ink);
  fill(ctx, Math.floor(w / 2) - 4, wallY + 24, 8, 8, C.waterWindow);
  fill(ctx, Math.floor(w / 2) - 1, wallY + 22, 2, 12, C.ink);
  fill(ctx, Math.floor(w / 2) - 6, wallY + 27, 12, 2, C.ink);
  fill(ctx, Math.floor(w / 2) - 6, wallY + 22, 12, 2, C.rockDark);

  // Fortified arched wooden gate.
  const doorX = Math.floor(w / 2) - 12;
  const doorTop = 66;
  const doorH = h - 94;
  // Stone arch frame.
  fill(ctx, doorX - 3, doorTop - 4, 30, doorH + 6, C.rockDark);
  fill(ctx, doorX - 1, doorTop - 2, 26, doorH + 3, C.rockMid);
  fill(ctx, doorX + 2, doorTop - 6, 20, 4, C.rockDark);
  fill(ctx, doorX + 5, doorTop - 8, 14, 3, C.rockDark);
  // Door recess + dark wood leaves.
  fill(ctx, doorX, doorTop, 24, doorH, C.ink);
  fill(ctx, doorX + 1, doorTop + 2, 10, doorH - 3, "#3a2214");
  fill(ctx, doorX + 13, doorTop + 2, 10, doorH - 3, "#3a2214");
  fill(ctx, doorX + 2, doorTop + 4, 3, 6, C.woodDark);
  fill(ctx, doorX + 19, doorTop + 4, 3, 6, C.woodDark);
  // Iron accents.
  fill(ctx, doorX + 1, doorTop + Math.floor(doorH / 2), 22, 2, C.iron);
  dot(ctx, doorX + 9, doorTop + Math.floor(doorH / 2) + 1, C.goldDark);
  dot(ctx, doorX + 15, doorTop + Math.floor(doorH / 2) + 1, C.goldDark);
  fill(ctx, doorX + 4, doorTop - 1, 16, 2, C.goldDark);
  // Stone highlights around the arch.
  fill(ctx, doorX - 2, doorTop + 2, 2, 3, C.rockLite);
  fill(ctx, doorX + 24, doorTop + 2, 2, 3, C.rockLite);

  // Stone staircase — centered, attached to the gate.
  for (let step = 0; step < 5; step += 1) {
    const sw = 26 + step * 5;
    const sx = Math.floor(w / 2 - sw / 2);
    const sy = h - 28 + step * 4;
    fill(ctx, sx, sy, sw, 4, step % 2 === 0 ? C.stone : C.stoneLite);
    fill(ctx, sx, sy + 3, sw, 1, C.stoneDark);
    fill(ctx, sx, sy, 1, 4, C.rockLite);
    fill(ctx, sx + sw - 1, sy, 1, 4, C.rockDark);
  }
  fill(ctx, w / 2 - 10, h - 30, 20, 3, C.stoneDark);

  // Base foliage (same clusters as before — part of the castle sprite).
  bushCluster(ctx, 2, h - 28, 26);
  bushCluster(ctx, w - 34, h - 30, 30);
  bushCluster(ctx, 18, h - 18, 16);
  bushCluster(ctx, w - 38, h - 16, 18);
  for (const [px, py] of [
    [10, h - 8],
    [16, h - 6],
    [w - 14, h - 8],
    [w - 22, h - 6],
    [30, h - 4],
    [w - 34, h - 4],
  ] as const) {
    fill(ctx, px, py, 3, 2, C.rockDark);
  }

  // Main-tower roofs last so they seat cleanly on the stone rims.
  const rightRoofTop = right.y - right.roofH;
  conicalRoof(ctx, right.x + 3, rightRoofTop, right.w - 6, right.roofH, C.roofRed, C.roofRedDark);
  fill(ctx, right.x + Math.floor(right.w / 2) - 1, rightRoofTop - 3, 2, 5, C.iron);
  dot(ctx, right.x + Math.floor(right.w / 2) - 1, rightRoofTop - 4, C.gold);

  const leftRoofTop = left.y - left.roofH;
  conicalRoof(ctx, left.x + 3, leftRoofTop, left.w - 6, left.roofH, C.roofRed, C.roofRedDark);
  fill(ctx, left.x + Math.floor(left.w / 2) - 1, leftRoofTop - 4, 2, 6, C.iron);
  // Animated pennant sits just above the left tip (see artMetrics flag offset).
}

function mainTower(ctx: Ctx, x: number, y: number, width: number, height: number, tall: boolean): void {
  fill(ctx, x, y, width, height, C.rock);
  fill(ctx, x, y, 3, height, C.rockLite);
  fill(ctx, x + width - 3, y, 3, height, C.rockDark);
  // Corner quoins.
  for (let qy = 0; qy < height; qy += 6) {
    fill(ctx, x, y + qy, 4, 3, C.rockLite);
    fill(ctx, x + width - 4, y + qy, 4, 3, C.rockDark);
  }
  stoneBrick(ctx, x, y, width, height, true);
  // Rim the roof will cover — clean, no merlons under the cone.
  fill(ctx, x, y, width, 3, C.rockLite);
  fill(ctx, x + 1, y + 1, width - 2, 1, C.rock);
  // Mid decorative ledge + short merlon ring (below the roof).
  const ledgeY = tall ? y + 20 : y + 16;
  fill(ctx, x + 1, ledgeY, width - 2, 3, C.rockLite);
  fill(ctx, x + 1, ledgeY + 2, width - 2, 1, C.rockDark);
  for (let i = 2; i < width - 4; i += 6) {
    fill(ctx, x + i, ledgeY - 3, 3, 3, C.rock);
    fill(ctx, x + i, ledgeY - 3, 1, 3, C.rockLite);
    fill(ctx, x + i + 2, ledgeY - 3, 1, 3, C.rockDark);
  }
  // Arrow slits.
  const slots = tall ? [8, 32, 52] : [10, 34];
  for (const sy of slots) arrowSlit(ctx, x + Math.floor(width / 2) - 1, y + sy, 9);
}

function watchTower(ctx: Ctx, x: number, y: number, width: number, height: number): void {
  fill(ctx, x, y, width, height, C.rock);
  fill(ctx, x, y, 2, height, C.rockLite);
  fill(ctx, x + width - 2, y, 2, height, C.rockDark);
  stoneBrick(ctx, x, y, width, height, true);
  // Raised parapet with crenellations (no large roof — hierarchy under main towers).
  fill(ctx, x - 1, y, width + 2, 4, C.rockLite);
  crenellations(ctx, x, y, width);
  arrowSlit(ctx, x + Math.floor(width / 2) - 1, y + 12, 7);
  if (height > 28) arrowSlit(ctx, x + Math.floor(width / 2) - 1, y + 28, 7);
}

function arrowSlit(ctx: Ctx, cx: number, y: number, height: number): void {
  fill(ctx, cx - 1, y, 3, height, C.ink);
  fill(ctx, cx, y + 1, 1, height - 2, C.rockFaceDark);
  // Tiny stone surround.
  fill(ctx, cx - 2, y - 1, 5, 1, C.rockDark);
  fill(ctx, cx - 2, y + height, 5, 1, C.rockDark);
}

function stoneBrick(ctx: Ctx, x: number, y: number, width: number, height: number, roundish: boolean): void {
  for (let row = 0; row < height; row += 5) {
    const offset = Math.floor(row / 5) % 2 === 0 ? 0 : 3;
    for (let col = offset; col < width; col += 7) {
      const px = x + col;
      const py = y + row;
      if (roundish && (col < 2 || col > width - 5)) continue;
      if (px + 2 >= x + width || py + 1 >= y + height) continue;
      const tone = (col + row) % 14 === 0 ? C.rockLite : (col + row) % 11 === 0 ? C.rockDark : C.rockMid;
      fill(ctx, px, py, 2, 1, tone);
    }
  }
}

/** Classic alternating merlons and crenels — tooth-like silhouette. */
function crenellations(ctx: Ctx, x: number, y: number, width: number): void {
  // Cap course the merlons sit on.
  fill(ctx, x, y, width, 4, C.rock);
  fill(ctx, x, y + 3, width, 1, C.rockDark);
  fill(ctx, x, y, width, 1, C.rockLite);
  const merlon = 4;
  const gap = 3;
  const period = merlon + gap;
  for (let i = 0; i + merlon <= width; i += period) {
    const mx = x + i;
    const my = y - 5;
    fill(ctx, mx, my, merlon, 5, C.rock);
    fill(ctx, mx, my, 1, 5, C.rockLite);
    fill(ctx, mx + merlon - 1, my, 1, 5, C.rockDark);
    fill(ctx, mx, my, merlon, 1, C.rockLite);
    fill(ctx, mx + 1, my + 4, merlon - 2, 1, C.rockDark);
  }
}

function conicalRoof(
  ctx: Ctx,
  x: number,
  top: number,
  width: number,
  height: number,
  lite: string,
  dark: string,
): void {
  // Apex at top, wide base seated on the tower rim.
  for (let row = 0; row < height; row += 1) {
    const t = 1 - row / Math.max(1, height - 1);
    const shrink = Math.floor((width / 2 - 1) * t);
    const span = width - shrink * 2;
    const color = row % 3 === 0 ? dark : row % 5 === 0 ? C.plankDark : lite;
    fill(ctx, x + shrink, top + row, span, 1, color);
    if (span > 4) {
      fill(ctx, x + shrink, top + row, 1, 1, C.plankLite);
      fill(ctx, x + shrink + span - 1, top + row, 1, 1, dark);
    }
  }
  // Soft highlight on the lit (left) face.
  for (let row = 2; row < height - 2; row += 3) {
    const t = 1 - row / Math.max(1, height - 1);
    const shrink = Math.floor((width / 2 - 1) * t);
    fill(ctx, x + shrink + 1, top + row, 2, 1, C.plankLite);
  }
  // Dark underside lip where the roof meets the stone.
  fill(ctx, x, top + height - 1, width, 1, dark);
}

function bushCluster(ctx: Ctx, x: number, y: number, size: number): void {
  fillCircle(ctx, x + size * 0.4, y + size * 0.55, size * 0.38, C.forestDeep);
  fillCircle(ctx, x + size * 0.65, y + size * 0.45, size * 0.42, C.forestMid);
  fillCircle(ctx, x + size * 0.35, y + size * 0.35, size * 0.28, C.forestLite);
  fillCircle(ctx, x + size * 0.7, y + size * 0.3, size * 0.22, C.leafLite);
  for (let i = 0; i < 5; i += 1) {
    dot(ctx, Math.round(x + 4 + i * 5), Math.round(y + size * 0.25 + (i % 3) * 3), C.leafLite);
  }
}

/**
 * Engineer's Guild Workshop — asymmetric silhouette so it never reads as a cottage:
 * main timber hall + lower right forge lean-to, gear crest, outdoor bench, clear door.
 */
function paintWorkshop(ctx: Ctx, w: number, h: number): void {
  const plaster = "#f0e2c4";
  const plasterMid = "#e0ceb0";
  const plasterDeep = "#c8b090";
  const beam = "#4a301c";
  const beamLite = "#6d4a2c";
  const roof = "#c4473a";
  const roofLite = "#e07058";
  const roofDeep = "#8a2e28";
  const stone = "#8d877c";
  const stoneLite = "#c9c3b4";
  const stoneDark = "#5d5850";
  const amber = "#f0c060";
  const amberHot = "#f8e090";
  const forge = "#e07030";
  const forgeHot = "#f8c050";

  shadow(ctx, w / 2 + 4, h - 1, w * 0.42, 3);

  // Layout: hall on the left/center, forge bay on the right (breaks house symmetry).
  const hallL = 8;
  const hallR = 72;
  const forgeL = 70;
  const forgeR = w - 4;
  const wallBot = h - 10;
  const hallTop = 34;
  const forgeTop = 48;

  // Continuous stone foundation under both wings.
  fill(ctx, hallL - 2, wallBot, forgeR - hallL + 4, 8, stone);
  fill(ctx, hallL - 2, wallBot, forgeR - hallL + 4, 2, stoneLite);
  fill(ctx, hallL - 2, h - 4, forgeR - hallL + 4, 2, stoneDark);
  for (let i = 0; i < 9; i += 1) {
    fill(ctx, hallL + 2 + i * 11, wallBot + 3, 4, 3, i % 2 === 0 ? stoneLite : stoneDark);
  }
  // Door apron paving.
  fill(ctx, Math.floor(w / 2) - 14, wallBot + 1, 28, 5, stoneLite);
  fill(ctx, Math.floor(w / 2) - 12, wallBot + 2, 24, 3, stone);

  // —— Main hall body ——
  fill(ctx, hallL, hallTop, hallR - hallL, wallBot - hallTop, plaster);
  for (let y = hallTop; y < wallBot; y += 1) {
    if (y % 3 === 0) fill(ctx, hallL, y, hallR - hallL, 1, plasterMid);
  }
  fill(ctx, hallL, hallTop, 3, wallBot - hallTop, beam);
  fill(ctx, hallR - 3, hallTop, 3, wallBot - hallTop, beam);
  fill(ctx, hallL + 1, hallTop, 1, wallBot - hallTop, beamLite);
  // Mid timber post + cross rails.
  fill(ctx, Math.floor((hallL + hallR) / 2) - 1, hallTop, 3, wallBot - hallTop, beam);
  fill(ctx, hallL, hallTop + 16, hallR - hallL, 3, beam);
  fill(ctx, hallL, hallTop + 16, hallR - hallL, 1, beamLite);
  fill(ctx, hallL, wallBot - 5, hallR - hallL, 3, beam);
  // Corner braces.
  for (let i = 0; i < 5; i += 1) {
    fill(ctx, hallL + 3 + i, hallTop + 3 + i, 2, 2, beam);
    fill(ctx, hallR - 5 - i, hallTop + 3 + i, 2, 2, beam);
  }
  fill(ctx, hallL, hallTop, hallR - hallL, 2, plasterDeep);

  // Main hall roof — offset gable (peak left of center) for a non-cottage silhouette.
  const peakX = hallL + 28;
  const roofTop = 2;
  const roofH = 34;
  for (let row = 0; row < roofH; row += 1) {
    const t = row / Math.max(1, roofH - 1);
    const leftHalf = Math.floor(26 * t) + 4;
    const rightHalf = Math.floor(38 * t) + 4;
    const x0 = peakX - leftHalf;
    const span = leftHalf + rightHalf;
    const y = roofTop + row;
    fill(ctx, x0, y, span, 1, row % 4 === 0 ? roofDeep : row % 2 === 0 ? roof : roofLite);
    if (span > 8) {
      fill(ctx, x0, y, 2, 1, roofLite);
      fill(ctx, x0 + span - 2, y, 2, 1, C.ink);
    }
    if (row % 5 === 3 && span > 14) {
      for (let s = 5; s < span - 5; s += 7) dot(ctx, x0 + s, y, roofDeep);
    }
  }
  fill(ctx, hallL - 3, hallTop - 2, hallR - hallL + 8, 2, C.ink);
  fill(ctx, hallL - 2, hallTop - 1, hallR - hallL + 6, 1, roofDeep);

  // —— Right forge lean-to (lower wing) ——
  fill(ctx, forgeL, forgeTop, forgeR - forgeL, wallBot - forgeTop, stone);
  fill(ctx, forgeL, forgeTop, 3, wallBot - forgeTop, stoneLite);
  fill(ctx, forgeR - 3, forgeTop, 3, wallBot - forgeTop, stoneDark);
  for (let row = 0; row < wallBot - forgeTop; row += 4) {
    fill(ctx, forgeL + 2, forgeTop + row, forgeR - forgeL - 4, 1, stoneDark);
  }
  // Lean-to roof sloping down to the right.
  for (let row = 0; row < 16; row += 1) {
    const x0 = forgeL - 2 + Math.floor(row * 0.35);
    const span = forgeR - forgeL + 6 - Math.floor(row * 0.2);
    const y = forgeTop - 14 + row;
    fill(ctx, x0, y, span, 1, row % 3 === 0 ? roofDeep : row % 2 === 0 ? roof : roofLite);
    fill(ctx, x0, y, 1, 1, roofLite);
    fill(ctx, x0 + span - 1, y, 1, 1, C.ink);
  }
  fill(ctx, forgeL - 2, forgeTop - 1, forgeR - forgeL + 4, 2, C.ink);

  // Tall forge chimney — primary vertical landmark.
  const chimX = forgeL + 8;
  fill(ctx, chimX, 6, 16, forgeTop - 4, stone);
  for (let by = 0; by < forgeTop - 8; by += 4) {
    fill(ctx, chimX, 6 + by, 16, 1, stoneDark);
    fill(ctx, chimX + (Math.floor(by / 4) % 2 === 0 ? 1 : 3), 7 + by, 5, 2, stoneLite);
    fill(ctx, chimX + 9, 7 + by, 5, 2, by % 8 === 0 ? stoneLite : stone);
  }
  fill(ctx, chimX - 2, 4, 20, 4, stoneDark);
  fill(ctx, chimX, 5, 16, 2, stoneLite);
  fill(ctx, chimX + 4, 4, 8, 2, C.ink);
  // Open forge mouth.
  fill(ctx, forgeL + 4, forgeTop + 8, 22, 20, stoneDark);
  fill(ctx, forgeL + 6, forgeTop + 10, 18, 14, C.ink);
  fill(ctx, forgeL + 8, forgeTop + 12, 14, 10, forge);
  fill(ctx, forgeL + 11, forgeTop + 14, 8, 6, forgeHot);
  fill(ctx, forgeL + 13, forgeTop + 16, 4, 3, amberHot);
  fill(ctx, forgeL + 4, forgeTop + 6, 22, 3, stoneLite);
  // Anvil silhouette in front of the forge.
  fill(ctx, forgeL + 10, wallBot - 10, 12, 4, C.iron);
  fill(ctx, forgeL + 8, wallBot - 8, 16, 3, C.iron);
  fill(ctx, forgeL + 14, wallBot - 12, 4, 3, C.iron);

  // Outdoor workbench under the lean-to front edge.
  fill(ctx, forgeL - 6, wallBot - 14, 18, 5, C.plank);
  fill(ctx, forgeL - 6, wallBot - 14, 18, 1, C.plankLite);
  fill(ctx, forgeL - 4, wallBot - 9, 3, 5, beam);
  fill(ctx, forgeL + 8, wallBot - 9, 3, 5, beam);
  fill(ctx, forgeL - 4, wallBot - 18, 10, 5, "#d8e8f8");
  fill(ctx, forgeL - 3, wallBot - 17, 8, 1, C.iron);
  fill(ctx, forgeL - 3, wallBot - 15, 5, 1, C.iron);
  fillCircle(ctx, forgeL + 10, wallBot - 16, 4, C.iron);
  fillCircle(ctx, forgeL + 10, wallBot - 16, 2, C.goldDark);
  fill(ctx, forgeL + 2, wallBot - 22, 2, 7, beam);
  fill(ctx, forgeL, wallBot - 23, 6, 2, C.iron);

  // Tool rack on the hall/forge join.
  fill(ctx, hallR - 6, hallTop + 20, 8, 2, beam);
  fill(ctx, hallR - 5, hallTop + 22, 2, 10, C.iron);
  fill(ctx, hallR - 2, hallTop + 22, 2, 8, C.iron);
  fill(ctx, hallR - 8, hallTop + 24, 2, 6, beam);

  // Guild hanging sign — bracketed to the left hall wall.
  fill(ctx, hallL + 2, hallTop + 6, 3, 3, C.iron);
  fill(ctx, 3, hallTop + 7, 10, 2, beam);
  fill(ctx, 2, hallTop + 10, 14, 12, C.plank);
  fill(ctx, 2, hallTop + 10, 14, 2, C.plankLite);
  fill(ctx, 2, hallTop + 20, 14, 2, beam);
  // Crossed hammers icon.
  fill(ctx, 5, hallTop + 14, 8, 2, C.iron);
  fill(ctx, 8, hallTop + 12, 2, 8, C.iron);
  fill(ctx, 4, hallTop + 13, 3, 3, beam);
  fill(ctx, 11, hallTop + 13, 3, 3, beam);

  // Gear crest above the door (hall identity).
  const gearCX = Math.floor((hallL + hallR) / 2);
  const gearCY = hallTop + 10;
  fillCircle(ctx, gearCX, gearCY, 6, C.iron);
  fillCircle(ctx, gearCX, gearCY, 3, C.goldDark);
  fillCircle(ctx, gearCX, gearCY, 1, amberHot);
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    fill(ctx, Math.round(gearCX + Math.cos(a) * 6) - 1, Math.round(gearCY + Math.sin(a) * 6) - 1, 2, 2, C.iron);
  }

  // Balanced amber windows on the hall (forge side is the open hearth).
  const winL = gearCX - 22;
  workshopWindow(ctx, winL, hallTop + 22, 11, 11, amber, amberHot, beam);
  workshopWindow(ctx, gearCX + 10, hallTop + 22, 11, 11, amber, amberHot, beam);
  // Small attic loft window under the peak.
  workshopWindow(ctx, peakX - 5, hallTop - 12, 9, 8, amber, amberHot, beam);
  // Tiny glowing monitor / invention glow in the left window.
  fill(ctx, winL + 2, hallTop + 28, 5, 3, "#6ec8a0");
  fill(ctx, winL + 3, hallTop + 29, 3, 1, "#b8f0d0");

  // Prominent centered door on the hall.
  const doorW = 14;
  const doorH = 24;
  const doorX = gearCX - Math.floor(doorW / 2);
  const doorY = wallBot - doorH;
  fill(ctx, doorX - 3, doorY - 3, doorW + 6, doorH + 3, beam);
  fill(ctx, doorX - 2, doorY - 2, doorW + 4, 2, beamLite);
  fill(ctx, doorX, doorY, doorW, doorH, C.woodDark);
  fill(ctx, doorX + 1, doorY + 2, 5, 9, C.wood);
  fill(ctx, doorX + 8, doorY + 2, 5, 9, C.wood);
  fill(ctx, doorX + 1, doorY + 13, 5, 9, C.wood);
  fill(ctx, doorX + 8, doorY + 13, 5, 9, C.wood);
  fill(ctx, doorX + 6, doorY, 2, doorH, beam);
  fill(ctx, doorX, doorY + 11, doorW, 2, beam);
  dot(ctx, doorX + doorW - 3, doorY + 12, C.gold);
  // Stone doorstep — short, centered, attached.
  fill(ctx, doorX - 2, wallBot, doorW + 4, 2, stoneLite);
  fill(ctx, doorX - 3, wallBot + 2, doorW + 6, 2, stone);
  fill(ctx, doorX - 1, wallBot + 1, doorW + 2, 1, stoneDark);

  // Bracket lanterns on the doorframe (not floating).
  fill(ctx, doorX - 7, doorY + 1, 4, 2, C.iron);
  fill(ctx, doorX - 6, doorY + 3, 3, 5, C.iron);
  fill(ctx, doorX - 5, doorY + 4, 2, 3, amberHot);
  fill(ctx, doorX + doorW + 3, doorY + 1, 4, 2, C.iron);
  fill(ctx, doorX + doorW + 4, doorY + 3, 3, 5, C.iron);
  fill(ctx, doorX + doorW + 5, doorY + 4, 2, 3, amberHot);

  // Left storage nestled into the foundation (not a floating crate).
  fill(ctx, hallL - 2, wallBot - 14, 12, 12, C.wood);
  fill(ctx, hallL - 2, wallBot - 14, 12, 2, C.woodDark);
  fill(ctx, hallL + 3, wallBot - 14, 1, 12, C.woodDark);
  fill(ctx, hallL + 8, wallBot - 11, 8, 9, C.plank);
  fill(ctx, hallL + 8, wallBot - 11, 8, 2, C.woodDark);
  fill(ctx, hallL + 1, wallBot - 8, 7, 8, C.woodDark);
  fill(ctx, hallL + 2, wallBot - 7, 5, 2, C.plank);

  // Sparse ground blend — keep door clear.
  for (let i = 0; i < 4; i += 1) {
    fill(ctx, hallL + 2 + i * 2, wallBot + 4, 1, 2, C.grassLite);
    fill(ctx, forgeR - 12 + i * 2, wallBot + 4, 1, 2, C.grassTuft);
  }
  dot(ctx, hallL + 4, wallBot + 3, C.flowerYellow);
}

function workshopWindow(
  ctx: Ctx,
  x: number,
  y: number,
  width: number,
  height: number,
  glass: string,
  glow: string,
  frame: string,
): void {
  fill(ctx, x - 1, y - 1, width + 2, height + 2, frame);
  fill(ctx, x, y, width, height, glass);
  fill(ctx, x + 2, y + 2, width - 4, height - 4, glow);
  fill(ctx, x + Math.floor(width / 2) - 1, y, 2, height, frame);
  fill(ctx, x, y + Math.floor(height / 2) - 1, width, 2, frame);
  fill(ctx, x + 2, y + 2, 2, 2, "#fff6d0");
}

/** Root-and-vine arch: two trunks, a leafy canopy, and a clear passage between them. */
function paintForestGate(ctx: Ctx, w: number, h: number): void {
  shadow(ctx, w / 2, h - 2, w * 0.4, 3);
  canopy(ctx, 4, 2, w - 8, 28);
  trunk(ctx, 4, 24, 18, h - 26);
  trunk(ctx, w - 22, 24, 18, h - 26);
  vine(ctx, 20, 20, 1);
  vine(ctx, w - 24, 18, -1);
  fill(ctx, 28, 18, 24, 10, C.forestMid);
  fill(ctx, 30, 16, 20, 6, C.forestLite);
  for (const [px, color] of [
    [10, C.moss],
    [14, C.moss],
    [w - 14, C.moss],
    [w - 10, C.moss],
  ] as const) {
    fill(ctx, px, h - 10, 3, 2, color);
  }
  fill(ctx, 24, h - 4, w - 48, 3, C.dirt);
  for (let i = 0; i < 5; i += 1) {
    dot(ctx, 28 + i * 5, h - 8, C.leafLite);
  }
}

function canopy(ctx: Ctx, x: number, y: number, width: number, height: number): void {
  fill(ctx, x + 8, y + 4, width - 16, height - 4, C.forestDeep);
  fill(ctx, x, y + 10, width, height - 12, C.forestMid);
  fillCircle(ctx, x + 18, y + 14, 14, C.forestDeep);
  fillCircle(ctx, x + width - 18, y + 14, 14, C.forestDeep);
  fillCircle(ctx, x + width / 2, y + 8, 16, C.forestMid);
  fillCircle(ctx, x + width / 2 - 10, y + 18, 10, C.forestLite);
  fillCircle(ctx, x + width / 2 + 12, y + 16, 9, C.forestLite);
  for (let i = 0; i < 8; i += 1) {
    const px = x + 6 + ((i * 11) % (width - 12));
    const py = y + 8 + ((i * 7) % (height - 10));
    dot(ctx, px, py, i % 2 === 0 ? C.leafLite : C.forestDeep);
  }
}

function trunk(ctx: Ctx, x: number, y: number, width: number, height: number): void {
  fill(ctx, x + 2, y, width - 4, height, C.trunk);
  fill(ctx, x, y + 4, 4, height - 4, C.trunkDark);
  fill(ctx, x + width - 4, y + 6, 4, height - 8, C.trunkDark);
  fill(ctx, x + 4, y + 2, 2, height - 4, C.dirtLite);
  for (let i = 0; i < 4; i += 1) {
    fill(ctx, x + 3, y + 8 + i * 12, width - 6, 2, C.trunkDark);
  }
  fill(ctx, x - 2, y + height - 10, 8, 4, C.trunkDark);
  fill(ctx, x + width - 6, y + height - 8, 8, 4, C.trunkDark);
}

function vine(ctx: Ctx, x: number, y: number, dir: number): void {
  for (let i = 0; i < 10; i += 1) {
    const px = x + dir * Math.floor(i / 2);
    const py = y + i * 3;
    fill(ctx, px, py, 2, 3, C.vine);
    if (i % 3 === 0) fill(ctx, px + dir * 2, py + 1, 3, 2, C.leafLite);
  }
}

function fillCircle(ctx: Ctx, cx: number, cy: number, r: number, color: string): void {
  for (let y = -r; y <= r; y += 1) {
    for (let x = -r; x <= r; x += 1) {
      if (x * x + y * y <= r * r) dot(ctx, cx + x, cy + y, color);
    }
  }
}

/** Cairn of stacked stones with a flag pole and a small plaque. */
function paintMonument(ctx: Ctx, w: number, h: number): void {
  shadow(ctx, w / 2, h - 2, 14, 3);
  fill(ctx, 6, h - 16, w - 12, 12, C.rockMidDark);
  fill(ctx, 8, h - 14, w - 16, 4, C.rockMidLite);
  fill(ctx, 10, h - 28, w - 20, 14, C.rockMid);
  fill(ctx, 12, h - 26, w - 24, 3, C.rockMidLite);
  fill(ctx, 14, h - 40, w - 28, 14, C.rockHigh);
  fill(ctx, 16, h - 38, w - 32, 3, C.rockHighLite);
  fill(ctx, 18, h - 48, w - 36, 10, C.granite);
  fill(ctx, 20, h - 46, w - 40, 2, C.graniteLite);
  fill(ctx, w / 2 - 1, 8, 2, h - 52, C.iron);
  fill(ctx, w / 2 - 1, 6, 2, 3, C.gold);
  fill(ctx, 8, h - 20, 10, 6, C.graniteDark);
  fill(ctx, 10, h - 18, 6, 2, C.gold);
}
