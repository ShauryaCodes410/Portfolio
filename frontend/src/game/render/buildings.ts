import { BUILDINGS, type BuildingKey } from "./artMetrics";
import { dot, fill, makeCanvas, outline, shadow, type Ctx } from "./canvas";
import { hash } from "../world/hash";
import { palette as C } from "./palette";

export function createBuildingCanvases(): { key: string; canvas: HTMLCanvasElement }[] {
  const buildings: { key: string; canvas: HTMLCanvasElement }[] = (Object.keys(painters) as (keyof typeof painters)[]).map((name) => {
    const spec = BUILDINGS[name];
    const { canvas, ctx } = makeCanvas(spec.w, spec.h);
    painters[name](ctx, spec.w, spec.h);
    outline(ctx, C.outline);
    return { key: spec.key, canvas };
  });
  for (const name of ["castle", "cottage", "workshop"] as const) {
    const { w } = BUILDINGS[name];
    const { canvas, ctx } = makeCanvas(w + 16, 28);
    paintFooting(ctx, w, name);
    buildings.push({ key: name + "-footing", canvas });
  }
  for (const [key, width, height, paint] of [
    ["summit-ridge", 204, 132, paintRidge],
    ["summit-cherry", 68, 68, paintCherry],
    ["summit-stairs", 60, 80, paintStairs],
    ["summit-gate", 80, 56, paintGate],
  ] as const) {
    const { canvas, ctx } = makeCanvas(width, height);
    paint(ctx);
    buildings.push({ key, canvas });
  }
  return buildings;
}

// Ground layer extends past the wall without affecting depth sorting or collisions.
function paintFooting(ctx: Ctx, width: number, name: "castle" | "cottage" | "workshop") {
  const mid = width / 2 + 8;
  const gate = name === "workshop" ? mid - 16 : mid;
  const opening = name === "castle" ? 19 : 11;
  const edge = width / 2 - 4;
  shadow(ctx, mid + 2, 15, edge + 7, 9);
  for (let dx = -edge; dx <= edge; dx++) {
    const x = mid + dx;
    const grain = hash(x, width, 38);
    const depth = Math.floor(5 + grain * 4);
    fill(ctx, x, 12, 1, depth, "rgba(39,31,22,.26)");
    if (Math.abs(x - gate) < opening || Math.abs(dx) < edge * 0.45) continue;
    if (grain > 0.70) {
      const y = 18 + Math.floor(hash(x, width, 13) * 5);
      fill(ctx, x, y, 3, 2, "#32622c");
      fill(ctx, x + 1, y - 2, 1, 3, "#72a445");
      dot(ctx, x + 2, y - 1, "#99b759");
    } else if (grain < 0.09) {
      fill(ctx, x, 22, 4, 2, "#655b4e");
      fill(ctx, x, 21, 3, 2, "#ad9f83");
    }
  }
  // Two staggered courses of worn paving meet the door.
  for (let row = 0; row < 2; row++) {
    const y = 18 + 4 * row;
    const start = gate - opening + row * 3;
    for (let x = start; x < gate + opening - 4; x += 8) {
      fill(ctx, x, y, 8, 4, "#776b5a");
      fill(ctx, x, y, 7, 3, row ? "#b8ac96" : "#a29583");
      fill(ctx, x, y, 6, 1, "#daceb3");
    }
  }
}

const painters = {
  cottage: paintCottage,
  castle: paintCastle,
  workshop: paintWorkshop,
  forestGate: paintForestGate,
  shrine: paintShrine,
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

/** Receding rooflines behind a crenellated gatehouse. */
function paintCastle(ctx: Ctx, w: number, h: number): void {
  const mid = w / 2;
  const dark = "#383441";
  const shade = "#66606a";
  const stone = "#a59d96";
  const light = "#d4cbb6";

  function arch(x: number, top: number, radius: number, bottom: number, color: string) {
    fillCircle(ctx, x, top + radius, radius, color);
    fill(ctx, x - radius, top + radius, radius * 2, bottom - top - radius, color);
  }

  function windowSlit(x: number, y: number) {
    arch(x, y, 2, y + 8, "#302d39");
    fill(ctx, x - 1, y + 2, 1, 5, "#856344");
    fill(ctx, x - 3, y + 8, 6, 1, light);
  }

  function masonry(x: number, y: number, width: number, height: number) {
    fill(ctx, x, y, width, height, dark);
    fill(ctx, x + 1, y, width - 2, height - 2, shade);
    fill(ctx, x + 1, y, Math.floor(width * .7), height - 3, stone);
    fill(ctx, x + 2, y, 2, height - 4, light);
    stoneBrick(ctx, x + 1, y + 2, width - 2, height - 5, true);
  }

  function roof(x: number, top: number, half: number, height: number, ridge = 1) {
    for (let i = 0; i < height; i++) {
      const r = ridge + Math.floor((half - ridge) * i / (height - 1));
      const lit = i % 4 === 3 ? "#a12c30" : "#d44939";
      fill(ctx, x - r - 1, top + i, r * 2 + 2, 1, dark);
      fill(ctx, x - r, top + i, r * 2, 1, i % 4 === 3 ? "#702331" : "#942d36");
      fill(ctx, x - r, top + i, r + Math.floor(r * .26), 1, lit);
      if (i % 4 !== 3) dot(ctx, x - r, top + i, "#f08557");
    }
    fill(ctx, x - half - 1, top + height, half * 2 + 2, 2, dark);
  }

  function turret(x: number, peak: number, eave: number, radius: number, base: number) {
    masonry(x - radius, eave, radius * 2, base - eave);
    for (let i = -radius + 2; i < radius; i += 4) fill(ctx, x + i, eave, 2, 5, shade);
    windowSlit(x, eave + 7);
    if (base - eave > 39) windowSlit(x, eave + 26);
    fill(ctx, x - 1, peak - 4, 2, 5, dark);
    dot(ctx, x - 1, peak - 4, C.gold);
    roof(x, peak, radius + 2, eave - peak);
  }

  // The upper hall and twin spires rise above the lower wings.
  for (const side of [-1, 1]) turret(mid + side * 25, 10, 34, 11, 89);
  masonry(mid - 21, 49, 42, 45);
  roof(mid, 28, 23, 20, 14);
  for (const offset of [-8, 0, 8]) windowSlit(mid + offset, 54);
  fill(ctx, mid - 16, 67, 32, 2, light);
  for (const side of [-1, 1]) {
    const x = mid + side * 47;
    masonry(x - 14, 76, 28, 24);
    roof(x, 65, 15, 10, 9);
    windowSlit(x + side * 8, 79);
    turret(mid + side * 37, 38, 61, 10, 99);
  }

  masonry(10, 93, w - 20, 29);
  crenellations(ctx, 11, 93, w - 22);
  fill(ctx, 12, 98, w - 24, 2, shade);
  for (const side of [-1, 1]) {
    turret(mid + side * 72, 58, 79, 10, 124);
    turret(mid + side * 24, 61, 83, 10, 124);
    bushCluster(ctx, mid + side * 48 - 9, 106, 18);
  }

  // Recess the double doors in three bands of cut stone.
  const sill = h - 9;
  arch(mid, 96, 13, sill, shade);
  arch(mid, 97, 11, sill, light);
  arch(mid, 99, 9, sill, dark);
  arch(mid, 101, 7, sill, "#622e26");
  for (const x of [-5, -2, 1, 4]) fill(ctx, mid + x, 106, 1, 13, "#9a5030");
  fill(ctx, mid - 7, 108, 14, 2, dark);
  fill(ctx, mid - 1, 101, 2, 18, dark);
  fill(ctx, mid - 2, 96, 4, 4, C.gold);
  for (const x of [-3, 2]) fill(ctx, mid + x, 112, 2, 2, C.gold);
  for (let i = 0; i < 3; i++) {
    const r = 11 + i * 3;
    fill(ctx, mid - r, sill + i * 3, r * 2, 3, shade);
    fill(ctx, mid - r, sill + i * 3, r * 2, 1, light);
  }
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
  trunk(ctx, 4, 24, 18, h - 26);
  trunk(ctx, w - 22, 24, 18, h - 26);
  // Two curved limbs frame the same walkable opening.
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 20; i++) {
      const x = w / 2 + side * i;
      const y = 19 + Math.round(15 * (i / 20) ** 3);
      fill(ctx, x - 2, y - 6, 5, 11, C.trunkDark);
      fill(ctx, x - 1, y - 5, 3, 7, C.wood);
    }
    const x = w / 2 + side * 14;
    fill(ctx, x, 22, 1, 8, C.trunkDark);
    fill(ctx, x - 3, 29, 7, 9, C.woodDark);
    fill(ctx, x - 2, 30, 5, 6, C.gold);
    fill(ctx, x - 1, 31, 3, 4, "#fff0ad");
    fill(ctx, x - 4, 28, 9, 2, C.trunkDark);
  }
  for (const [x, y, r] of [[12,21,10], [67,21,10], [24,15,11], [55,14,11], [40,11,10], [9,26,7], [71,25,7]]) {
    fillCircle(ctx, x, y, r, C.forestDeep);
    fillCircle(ctx, x - 1, y - 2, r - 2, C.forestMid);
    for (const dx of [-4, 0, 4]) {
      const top = y - r + 4 + Math.abs(dx) / 2;
      fillCircle(ctx, x + dx, top, 3, C.forestLite);
      fill(ctx, x + dx - 2, top - 2, 3, 1, C.leafLite);
    }
  }
  vine(ctx, 6, 26, 1);
  vine(ctx, w - 8, 24, -1);
  for (const [px, color] of [
    [10, C.moss],
    [14, C.moss],
    [w - 14, C.moss],
    [w - 10, C.moss],
  ] as const) {
    fill(ctx, px, h - 10, 3, 2, color);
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

/** Timber shrine with a pair of inset doors. */
function paintShrine(ctx: Ctx, w: number, h: number): void {
  const mid = w / 2;
  const ink = "#263246";
  const vermilion = "#bf432a";
  const brass = "#f0bb58";
  // Seat the sill directly on the top edge of the main stair sprite.
  ctx.save();
  ctx.translate(0, h - 64);
  fill(ctx, 11, 57, 58, 7, C.rockDark);
  fill(ctx, 10, 57, 60, 2, C.graniteLite);
  for (let x = 12; x < 68; x += 8) fill(ctx, x, 60, 7, 4, C.granite);
  // Continue the main flight through the masonry up to the threshold.
  for (const [y, r] of [[57, 14], [60, 15]]) {
    fill(ctx, mid - r - 3, y, r * 2 + 6, 4, "#384651");
    fill(ctx, mid - r, y, r * 2, 3, "#a2acad");
    fill(ctx, mid - r, y, r * 2, 1, "#d3d1bc");
    fill(ctx, mid + (y === 57 ? 4 : -4), y, 1, 3, "#66737a");
  }
  fill(ctx, 23, 35, 34, 22, "#342634");
  for (const x of [21, 59]) {
    fill(ctx, x - 3, 35, 6, 23, "#792923");
    fill(ctx, x - 2, 36, 4, 20, vermilion);
    fill(ctx, x - 2, 38, 1, 17, "#f87d47");
    fill(ctx, x - 4, 54, 8, 3, brass);
    const lamp = x < mid ? x - 8 : x + 8;
    fill(ctx, lamp - 1, 32, 2, 10, ink);
    fill(ctx, lamp - 3, 41, 6, 10, C.woodDark);
    fill(ctx, lamp - 3, 43, 6, 6, C.glow);
    fill(ctx, lamp - 1, 44, 2, 4, "#fff9bd");
  }
  fill(ctx, 14, 34, 52, 5, vermilion);
  fill(ctx, 13, 35, 54, 1, brass);
  // Latticed windows flank the entry.
  for (const x of [25, 48]) {
    fill(ctx, x, 40, 8, 15, "#8c3a2b");
    for (const dx of [1, 4]) {
      for (const dy of [1, 5, 9]) fill(ctx, x + dx, 40 + dy, 2, 3, "#ffb35c");
    }
  }
  fill(ctx, 21, 56, 38, 1, brass);
  for (const x of [mid - 6, mid + 1]) {
    fill(ctx, x, 40, 5, 16, "#793326");
    fill(ctx, x + 1, 41, 3, 6, "#ec9950");
    fill(ctx, x, 44, 5, 1, "#793326");
    fill(ctx, x + 1, 51, 3, 4, "#552926");
    dot(ctx, x < mid ? x + 4 : x, 49, brass);
  }

  // Two tiers of blue tile with lifted corners and a thin gilded fascia.
  function roof(radius: number, crown: number, base: number) {
    for (let dx = -radius; dx <= radius; dx++) {
      const d = Math.abs(dx) / radius;
      const lift = Math.round(7 * d ** 6);
      const y = crown + Math.round((base - crown - 5) * (1 - (1 - d) ** 2)) - lift;
      const edge = base - lift;
      const x = mid + dx;
      fill(ctx, x, y, 1, edge - y + 1, ink);
      fill(ctx, x, y, 1, 2, dx < 0 ? "#82a9b3" : "#54768e");
      fill(ctx, x, y + 2, 1, edge - y - 4, dx % 4 === 0 ? "#486881" : "#324c65");
      dot(ctx, x, edge - 1, brass);
    }
  }
  fill(ctx, 27, 17, 26, 12, "#872c27");
  fill(ctx, 30, 19, 20, 6, vermilion);
  roof(23, 9, 22);
  roof(35, 21, 37);
  fill(ctx, mid - 1, 3, 2, 8, C.goldDark);
  fill(ctx, mid - 2, 6, 4, 2, brass);
  ctx.restore();
}

// Draw each face in horizontal pixel runs, keeping the snow line broken along gullies.
function paintRidge(ctx: Ctx): void {
  function peak(cx: number, top: number, left: number, right: number, distant: boolean) {
    for (let y = top; y < 132; y++) {
      const h = y - top;
      const spine = cx + Math.round(0.09*h + 0.09*h*Math.sin(h/9));
      const rough = Math.round(2*Math.sin(h/3) + hash(cx,y,7)*3);
      const lo = Math.max(left, cx - Math.floor(h*0.86) - rough);
      const hi = Math.min(right, cx + Math.floor(h*0.72) + rough);
      for (let x = lo; x <= hi; x++) {
        const slope = (x-spine)/(h+1);
        const rib = Math.sin(slope*17 + Math.sin(y/6)*0.45) + hash(x,y,32)*0.6;
        const sun = slope < 0;
        const snow = h < (distant ? 16 : 28) + rib*7 - slope*11;
        const light = rib > 0.55;
        const rock = sun ? (light ? "#91b4ae" : "#70999c") : (light ? "#527784" : "#39576b");
        const ice = sun ? (light ? "#fff1ce" : "#e2e8d8") : (light ? "#b8d4d3" : "#88abba");
        dot(ctx,x,y, snow ? ice : distant && !sun ? "#608594" : rock);
      }
    }
  }
  peak(54,54,6,126,true);
  peak(161,59,94,198,true);
  peak(116,35,14,191,false);
  for (let layer=0;layer<2;layer++) {
    for (let x=5;x<199;x++) {
      const y = Math.floor(86+layer*15+10*Math.cos(x/14+layer*3)+Math.abs(x-102)*0.18+hash(x,layer,8)*4);
      const c = layer ? "#294b50" : "#41686a";
      fill(ctx,x,y,1,132-y,c);
      if (x%5===0) {
        const height = 6+Math.floor(hash(x,layer,13)*13);
        for(let j=0;j<height;j++){
          const r=Math.floor(j/5);
          fill(ctx,x-r,y-height+j,1+2*r,1,c);
        }
      }
    }
  }
}

function paintCherry(ctx: Ctx): void {
  shadow(ctx,34,63,17,4);
  for (const [x,y,u,v,r] of [[34,61,27,44,4],[27,44,37,27,3],[28,47,13,31,2],[31,42,55,35,2],[34,32,24,19,2]]) {
    for(let t=0;t<=30;t++){
      const a=Math.round(x+(u-x)*t/30), b=Math.round(y+(v-y)*t/30);
      fillCircle(ctx,a,b,r,"#382337");
      fill(ctx,a-r+1,b,2,2,"#975044");
    }
  }
  for(const [cx,cy,w] of [[15,31,13],[47,32,16],[32,23,17],[52,19,11],[24,14,16],[37,9,10]]){
    for(let k=0;k<3;k++){
      for(let x=-w+k;x<=w-k;x+=2){
        const y=cy+Math.round(5*(x/w)**2+hash(x,cy,12)*4)-k*3;
        fillCircle(ctx,cx+x,y,3,["#792238","#c73545","#ee5652"][k]);
        if(k===2 && hash(x,cy,9)>.35) fill(ctx,cx+x,y-2,2,2,"#ffab85");
      }
    }
  }
  for(let j=0;j<16;j++) fill(ctx,5+Math.floor(hash(j,1,6)*56),60+Math.floor(hash(j,2,1)*7),2,1,"#ff8e87");
}

function paintStairs(ctx: Ctx): void {
  for(let i=0;i<16;i++){
    const r=16+Math.floor(i/2), y=i*5;
    fill(ctx,27-r,y,2*r+6,5,"#384651");
    fill(ctx,28-r,y,2*r+4,4,"#687882");
    fill(ctx,30-r,y,2*r,3,"#a2acad");
    fill(ctx,30-r,y,2*r,1,"#d3d1bc");
    fill(ctx,24+i%3*6,y,1,3,"#66737a");
    if(i%3===1) fill(ctx,14+Math.floor(hash(i,3,7)*32),y+1,2,1,"#f58982");
  }
}

function paintGate(ctx: Ctx): void {
  const dark="#292034";
  for(const x of [16,64]){
    fill(ctx,x-4,6,8,49,dark);
    fill(ctx,x-3,8,6,39,"#a02932");
    fill(ctx,x-3,9,4,38,"#e64732");
    fill(ctx,x-3,10,1,36,"#ff8951");
    fill(ctx,x-5,46,10,10,dark);
    fill(ctx,x-4,47,3,7,"#594154");
    fill(ctx,x-4,45,8,1,"#edac51");
  }
  fill(ctx,7,15,66,5,dark);
  fill(ctx,8,16,64,2,"#d73a2c");
  for(let x=1;x<79;x++){
    const y=5-Math.round(4*(Math.abs(x-40)/39)**6);
    fill(ctx,x,y,1,5,dark);
    dot(ctx,x,y,"#526079");
    if(x>5&&x<74) fill(ctx,x,y+5,1,3,"#cd392b");
  }
  fill(ctx,36,10,8,11,dark);
  fill(ctx,37,11,6,9,"#edb355");
  fill(ctx,38,12,4,7,"#5e2830");
  fill(ctx,39,14,2,3,"#ffda81");
}
