import { dot, fill, fillCircle, makeCanvas, outline, shadow, type Ctx } from "./canvas";
import { palette as C } from "./palette";

type Sheet = { key: string; canvas: HTMLCanvasElement };

export function createNatureCanvases(): Sheet[] {
  return [
    sheet("tree-oak", 40, 52, (ctx) => paintOak(ctx, 40, 52, C.leaf, C.leafLite, C.leafDark), true),
    sheet("tree-oak-dark", 40, 52, (ctx) => paintOak(ctx, 40, 52, C.pine, C.pineLite, C.pineDark), true),
    sheet("tree-small", 28, 40, (ctx) => paintOak(ctx, 28, 40, C.leaf, C.leafLite, C.leafDark), true),
    sheet("tree-forest", 44, 56, (ctx) => paintForestTree(ctx, 44, 56, false), true),
    sheet("tree-forest-tall", 44, 64, (ctx) => paintForestTree(ctx, 44, 64, true), true),
    sheet("pine", 32, 56, (ctx) => paintPine(ctx, 32, 56), true),
    sheet("palm", 36, 52, paintPalm, true),
    sheet("shrub", 18, 16, paintShrub, true),
    sheet("bush-forest", 22, 18, paintForestBush, true),
    sheet("fern", 16, 18, paintFern, false),
    sheet("rock-small", 16, 14, (ctx) => paintRockSprite(ctx, 16, 14), true),
    sheet("rock-medium", 22, 16, (ctx) => paintRockSprite(ctx, 22, 16), true),
    sheet("rock-large", 28, 20, (ctx) => paintRockSprite(ctx, 28, 20), true),
    sheet("flower-red", 12, 16, (ctx) => paintFlower(ctx, C.flowerRed), false),
    sheet("flower-yellow", 12, 16, (ctx) => paintFlower(ctx, C.flowerYellow), false),
    sheet("flower-blue", 12, 16, (ctx) => paintFlower(ctx, C.flowerBlue), false),
    sheet("flower-white", 12, 16, (ctx) => paintFlower(ctx, C.flowerWhite), false),
    sheet("mushroom", 14, 16, paintMushroom, false),
    sheet("lily", 16, 12, paintLily, false),
    sheet("reed", 12, 18, paintReed, false),
    sheet("sailboat", 154, 104, paintSailboat, true),
    sheet("crate", 16, 16, paintCrate, true),
    sheet("crate-stack", 18, 20, paintCrateStack, true),
    sheet("barrel", 14, 16, paintBarrel, true),
    sheet("rope", 16, 12, paintRope, true),
    sheet("bollard", 10, 14, paintBollard, true),
    sheet("workbench", 28, 18, paintWorkbench, true),
    sheet("lectern", 56, 64, paintLectern, true),
    sheet("bench", 28, 14, paintBench, true),
    sheet("lantern", 12, 18, paintLantern, true),
    sheet("stone-lantern", 24, 34, paintStoneLantern, false),
    sheet("log-stack", 24, 16, paintLogs, true),
    sheet("wildflowers", 16, 12, paintWildflowers, false),
    sheet("pebbles", 16, 8, paintPebbles, false),
    sheet("mailbox", 12, 18, paintMailbox, true),
    sheet("garden", 30, 18, paintGarden, true),
    ...Array.from({ length: 8 }, (_, frame) =>
      sheet(`fountain-${frame}`, 40, 40, ctx => paintFountain(ctx, frame), false),
    ),
    sheet("sea-crest", 22, 6, (ctx) => {
      fill(ctx, 0, 2, 4, 1, "#84cfe6");
      fill(ctx, 4, 1, 4, 1, "#b5eaff");
      fill(ctx, 8, 0, 7, 1, "#e6ffff");
      fill(ctx, 7, 1, 6, 1, "#90d9ee");
      fill(ctx, 15, 1, 4, 1, "#b5eaff");
      fill(ctx, 20, 2, 2, 1, "#84cfe6");
      fill(ctx, 5, 4, 6, 1, "rgba(182,232,255,0.55)");
      fill(ctx, 13, 5, 3, 1, "rgba(182,232,255,0.4)");
    }, false),
    sheet("ripple", 10, 4, (ctx) => {
      fill(ctx, 0, 1, 3, 1, "#caefff");
      fill(ctx, 3, 0, 4, 1, "#e6ffff");
      fill(ctx, 7, 1, 3, 1, "#caefff");
      fill(ctx, 2, 3, 4, 1, "rgba(182,232,255,0.55)");
    }, false),
    sheet("flag-0", 14, 12, (ctx) => paintFlag(ctx, 0), false),
    sheet("flag-1", 14, 12, (ctx) => paintFlag(ctx, 1), false),
    sheet("smoke-0", 10, 10, (ctx) => paintSmoke(ctx, 0), false),
    sheet("smoke-1", 10, 10, (ctx) => paintSmoke(ctx, 1), false),
  ];
}

function sheet(key: string, width: number, height: number, paint: (ctx: Ctx) => void, rim: boolean): Sheet {
  const { canvas, ctx } = makeCanvas(width, height);
  paint(ctx);
  if (rim) outline(ctx, C.outline);
  return { key, canvas };
}

function paintOak(ctx: Ctx, w: number, h: number, leaf: string, lite: string, dark: string): void {
  shadow(ctx, w / 2, h - 3, w * 0.28, 3);
  fill(ctx, w / 2 - 3, h - 16, 6, 14, C.trunk);
  fill(ctx, w / 2 + 1, h - 16, 2, 14, C.trunkDark);
  canopy(ctx, w, h, leaf, lite, dark);
  fill(ctx, w / 2 - 2, h - 10, 1, 7, "#bf884a");
  fill(ctx, w / 2 - 1, h - 7, 2, 4, C.wood);
}

function canopy(ctx: Ctx, w: number, h: number, leaf: string, lite: string, dark: string): void {
  const mid = w / 2;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      fill(ctx, mid + side * i - 1, h - 10 - i, 3, 4, C.trunkDark);
      fill(ctx, mid + side * i, h - 5 + Math.floor(i / 3), 2, 2, C.trunkDark);
    }
  }
  // Layer irregular fans of leaves from the shaded back branches to the crown.
  const sun = leaf === C.leaf ? "#59a447" : leaf === C.pine ? "#318354" : "#337849";
  const tip = leaf === C.leaf ? lite : "#73b65d";
  const clusters = [
    [.5, .54, .25], [.72, .52, .2], [.27, .53, .21],
    [.8, .39, .16], [.56, .37, .25], [.23, .35, .18],
    [.43, .46, .18], [.68, .25, .18], [.37, .24, .21], [.51, .16, .17],
  ];
  for (const [i, [cx, cy, size]] of clusters.entries()) {
    const x = Math.round(cx * w);
    const y = Math.round(cy * h);
    const r = Math.round(size * w);
    const lit = i > 2;
    fillCircle(ctx, x, y, r, dark);
    fillCircle(ctx, x - 1, y - 1, r - 1, leaf);
    for (let j = -1; j <= 1; j++) {
      const px = x + Math.round(j * r * .58);
      const py = y - Math.floor(r * .5) + (j === 0 ? -1 : (i + j) % 3);
      const radius = Math.max(2, Math.floor(r * .46));
      fillCircle(ctx, px, py, radius, lit ? sun : leaf);
      if (lit && j <= 0) fill(ctx, px - 1, py - radius + 1, 2 + i % 2, 1, tip);
      fill(ctx, px, y + Math.floor(r * .5) + (i + j) % 2, 2, 2, dark);
    }
    if (lit) fill(ctx, x - 2, y, 3, 2, sun);
  }
}

function paintForestTree(ctx: Ctx, w: number, h: number, tall: boolean): void {
  shadow(ctx, w / 2, h - 3, w * 0.3, 3);
  fill(ctx, w / 2 - 4, h - 23, 8, 21, C.trunkDark);
  fill(ctx, w / 2 - 2, h - 21, 2, 17, C.trunk);
  canopy(ctx, w, h, tall ? C.forestMid : C.leafDark, C.forestLite, C.forestDeep);
}

function paintPine(ctx: Ctx, w: number, h: number): void {
  shadow(ctx, w / 2, h - 3, 8, 3);
  const mid = w / 2;
  fill(ctx, mid - 3, h - 18, 6, 16, C.trunkDark);
  fill(ctx, mid - 2, h - 14, 2, 10, C.trunk);
  for (const [top, radius] of [[27, 13], [17, 10], [8, 7], [2, 4]]) {
    for (let row = 0; row < 17; row++) {
      const half = 1 + Math.floor(radius * row / 17);
      const y = top + row;
      fill(ctx, mid - half, y, half * 2, 1, C.pineDark);
      if (row < 14) fill(ctx, mid - half, y, half + Math.floor(row / 5), 1, C.pine);
      if (row % 4 < 2) fill(ctx, mid - half, y, 2, 1, C.pineLite);
    }
  }
}

function paintPalm(ctx: Ctx): void {
  shadow(ctx, 15, 49, 9, 3);
  // A tapered, ringed trunk curves toward the crown.
  for (let y = 17; y <= 49; y++) {
    const t = (y - 17) / 32;
    const x = Math.round(16 - 4 * t + 3 * Math.sin(Math.PI * t));
    const width = y > 46 ? 6 : y > 32 ? 5 : 4;
    fill(ctx, x, y, width, 1, C.trunkDark);
    fill(ctx, x, y, width - 1, 1, y % 5 ? "#b3763e" : C.trunk);
    if (y % 5) dot(ctx, x, y, "#edb968");
  }
  // Each frond follows a bowed spine, with small breaks between leaflets.
  const fronds = [
    [-10, -11, 5], [11, -9, 6],
    [-16, 2, 7], [16, 4, 8],
    [-11, 12, 6], [9, 13, 6],
  ];
  for (const [dx, dy, arch] of fronds) {
    for (let i = 0; i <= Math.abs(dx); i++) {
      const t = i / Math.abs(dx);
      const x = 18 + i * Math.sign(dx);
      const y = 17 + Math.round(dy * t - arch * 4 * t * (1 - t));
      const length = Math.round(Math.sin(Math.PI * t) * 5);
      fill(ctx, x, y, 1, 2 + length - (i % 4 === 2 ? 2 : 0), C.pineDark);
      fill(ctx, x, y, 1, 1 + Math.floor(length * .7), i % 4 ? C.leaf : C.pine);
      if (t < .86) dot(ctx, x, y, dy < 5 ? "#96c64e" : "#65a343");
    }
  }
  for (const x of [16, 20]) {
    fillCircle(ctx, x, 20, 2, C.trunkDark);
    dot(ctx, x - 1, 19, "#dc9849");
  }
}

function paintShrub(ctx: Ctx): void {
  shadow(ctx, 9, 14, 6, 2);
  fillCircle(ctx, 9, 8, 6, C.leafDark);
  fillCircle(ctx, 7, 7, 4, C.leaf);
  dot(ctx, 5, 5, C.leafLite);
}

function paintForestBush(ctx: Ctx): void {
  shadow(ctx, 11, 16, 8, 2);
  fillCircle(ctx, 11, 10, 8, C.forestDeep);
  fillCircle(ctx, 8, 9, 5, C.forestMid);
  fillCircle(ctx, 14, 11, 4, C.forestLite);
  fill(ctx, 4, 14, 14, 2, C.moss);
}

function paintFern(ctx: Ctx): void {
  for (let i = 0; i < 5; i += 1) {
    const x = 4 + i * 2;
    fill(ctx, x, 6 + (i % 2), 1, 10 - i, C.leafDark);
    dot(ctx, x - 1, 8 + i, C.leaf);
    dot(ctx, x + 1, 10 + i, C.leafLite);
  }
}

function paintRockSprite(ctx: Ctx, w: number, h: number): void {
  shadow(ctx, w / 2, h - 2, w * 0.32, 2);
  fillCircle(ctx, w / 2, h * 0.48, Math.min(w, h) * 0.42, C.rockDark);
  fillCircle(ctx, w / 2 - 1, h * 0.42, Math.min(w, h) * 0.32, C.rock);
  dot(ctx, w * 0.35, h * 0.35, C.rockLite);
  dot(ctx, w * 0.62, h * 0.55, C.rockDark);
}

function paintFlower(ctx: Ctx, color: string): void {
  fill(ctx, 6, 8, 1, 7, C.leafDark);
  dot(ctx, 5, 10, C.leaf);
  dot(ctx, 7, 12, C.leaf);
  dot(ctx, 5, 4, color);
  dot(ctx, 6, 3, color);
  dot(ctx, 7, 4, color);
  dot(ctx, 6, 4, C.flowerYellow);
  dot(ctx, 6, 5, color);
}

function paintMushroom(ctx: Ctx): void {
  fill(ctx, 6, 8, 3, 7, C.wall);
  fill(ctx, 7, 8, 1, 7, C.wallShade);
  fillCircle(ctx, 7, 7, 5, C.flowerRed);
  dot(ctx, 5, 6, C.flowerWhite);
  dot(ctx, 8, 5, C.flowerWhite);
}

function paintLily(ctx: Ctx): void {
  fillCircle(ctx, 8, 7, 5, C.leafDark);
  fillCircle(ctx, 6, 6, 3, C.leaf);
  dot(ctx, 10, 5, C.flowerWhite);
  dot(ctx, 11, 5, C.flowerWhite);
  dot(ctx, 10, 6, C.flowerYellow);
}

function paintReed(ctx: Ctx): void {
  for (const x of [3, 6, 9]) {
    fill(ctx, x, 4, 1, 13, C.leafDark);
    dot(ctx, x, 3, C.dirtLite);
    dot(ctx, x - 1, 6, C.leaf);
  }
}

/**
 * Side-view medieval caravel: forecastle, sterncastle, twin square sails,
 * red masthead pennant, and a scalloped waterline — matches the harbor reference.
 */
function paintSailboat(ctx: Ctx): void {
  const ink = "#392538";
  const gold = "#efb654";
  const timber = "#874226";
  function rope(x: number, y: number, u: number, v: number) {
    const length = Math.max(Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= length; i++) {
      dot(ctx, Math.round(x + (u - x) * i / length), Math.round(y + (v - y) * i / length), ink);
    }
  }
  shadow(ctx, 74, 99, 56, 3);
  rope(9, 65, 57, 11);
  rope(57, 11, 99, 23);
  rope(99, 23, 149, 53);
  for (const [x, y, r] of [[57, 3, 20], [99, 15, 16]]) {
    fill(ctx, x - 2, y, 4, 72 - y, timber);
    fill(ctx, x - 1, y, 1, 71 - y, gold);
    for (let j = 0; j < 18; j++) {
      const offset = Math.round(Math.sin(j / 4));
      fill(ctx, x - 19 + j, y + offset + 1, 1, 1, "#952937");
      fill(ctx, x - 19 + j, y + offset + 2, 1, Math.ceil(j / 3), "#ed4344");
    }
    for (const [top, bottom, radius] of [[y + 11, y + 28, r - 4], [y + 31, 65, r]]) {
      fill(ctx, x - radius - 3, top - 2, 2 * radius + 6, 2, timber);
      for (let i = top; i < bottom; i++) {
        const bow = Math.round(Math.sin(Math.PI * (i - top) / (bottom - top)) * 4);
        const left = x - radius + bow;
        fill(ctx, left, i, radius * 2, 1, "#c79561");
        fill(ctx, left + 2, i, radius * 2 - 3, 1, "#f1d59e");
        fill(ctx, left + 5, i, radius * 2 - 7, 1, "#fff4d6");
        for (let j = 8; j < radius * 2 - 3; j += 8) dot(ctx, left + j, i, "#efdbad");
      }
    }
  }
  // Triangular jib over the bowsprit.
  for (let i = 0; i < 25; i++) {
    fill(ctx, 121 + Math.floor(i / 5), 37 + i, i + 1, 1, i < 21 ? "#ffefc5" : "#deb577");
  }
  for (let j = 0; j < 3; j++) rope(116, 71 + j, 151, 56 + j);
  // Raised stern cabin, brass windows and oak planking.
  fill(ctx, 9, 54, 25, 20, timber);
  fill(ctx, 6, 52, 30, 4, ink);
  fill(ctx, 8, 53, 27, 1, gold);
  for (let x = 12; x <= 28; x += 7) {
    fill(ctx, x, 58, 5, 7, ink);
    fill(ctx, x + 1, 59, 3, 5, "#ffcf63");
  }
  for (let x = 7; x < 141; x++) {
    const edge = Math.max(0, 36 - x, x - 110);
    const top = 71 - Math.floor(edge / 5);
    const bottom = 98 - Math.floor(edge ** 2 / 30);
    for (let y = top; y <= bottom; y++) {
      const d = y - top;
      const color = d === 1 || d === 9 ? gold : d < 9 ? "#2b4052" : y > 93 ? ink : y % 4 ? timber : "#542c29";
      dot(ctx, x, y, color);
    }
  }
  for (let x = 25; x < 124; x += 12) {
    const y = x < 36 || x > 110 ? 74 : 76;
    fillCircle(ctx, x, y, 3, gold);
    fillCircle(ctx, x, y, 2, ink);
  }
  for (const x of [24, 45, 87, 112]) fill(ctx, x, 99, 12, 1, "#98e7ef");
}

function paintCrate(ctx: Ctx): void {
  shadow(ctx, 8, 14, 6, 2);
  fill(ctx, 2, 4, 12, 10, C.wood);
  fill(ctx, 2, 4, 12, 2, C.woodDark);
  fill(ctx, 2, 8, 12, 1, C.woodDark);
  fill(ctx, 7, 4, 1, 10, C.woodDark);
  dot(ctx, 4, 6, C.ink);
  dot(ctx, 11, 6, C.ink);
}

function paintCrateStack(ctx: Ctx): void {
  shadow(ctx, 9, 18, 7, 2);
  fill(ctx, 1, 8, 12, 10, C.wood);
  fill(ctx, 1, 8, 12, 2, C.woodDark);
  fill(ctx, 1, 12, 12, 1, C.woodDark);
  fill(ctx, 5, 2, 12, 10, C.plank);
  fill(ctx, 5, 2, 12, 2, C.woodDark);
  fill(ctx, 5, 6, 12, 1, C.woodDark);
  fill(ctx, 10, 2, 1, 10, C.woodDark);
}

function paintBarrel(ctx: Ctx): void {
  shadow(ctx, 7, 14, 5, 2);
  fill(ctx, 3, 3, 8, 11, C.wood);
  fill(ctx, 3, 6, 8, 2, C.ink);
  fill(ctx, 3, 10, 8, 2, C.ink);
  fill(ctx, 3, 3, 8, 2, C.woodDark);
}

function paintRope(ctx: Ctx): void {
  shadow(ctx, 8, 10, 6, 2);
  for (let i = 0; i < 5; i += 1) {
    fill(ctx, 2 + i * 2, 4 + (i % 2), 4, 3, C.dirt);
    fill(ctx, 2 + i * 2, 5 + (i % 2), 4, 1, C.dirtDark);
  }
}

function paintBollard(ctx: Ctx): void {
  shadow(ctx, 5, 12, 4, 2);
  fill(ctx, 3, 4, 4, 8, C.woodDark);
  fill(ctx, 2, 2, 6, 4, C.plank);
  fill(ctx, 3, 1, 4, 2, C.plankLite);
  fill(ctx, 4, 6, 2, 2, C.rope);
}

function paintWorkbench(ctx: Ctx): void {
  shadow(ctx, 14, 16, 12, 2);
  fill(ctx, 2, 8, 24, 4, C.plank);
  fill(ctx, 2, 8, 24, 1, C.plankLite);
  fill(ctx, 4, 12, 3, 4, C.woodDark);
  fill(ctx, 21, 12, 3, 4, C.woodDark);
  fill(ctx, 6, 4, 8, 4, C.iron);
  fill(ctx, 16, 5, 6, 3, C.goldDark);
  fill(ctx, 18, 3, 2, 4, C.iron);
}

function paintLectern(ctx: Ctx): void {
  // Paired climbing vines meet above the open pages.
  for (const side of [-1, 1]) {
    for (let j = 0; j <= 54; j++) {
      // Flat lintel, clipped corners, then a winding stem down each side.
      const reach = j < 16 ? j : j < 24 ? 16 + Math.floor((j - 16) * 0.8) : 22 + Math.round(Math.sin(j / 3));
      const x = 28 + side * reach;
      const y = 6 + Math.max(0, j - 16) + Math.floor(Math.max(0, j - 24) / 4);
      fill(ctx, x - 1, y, 3, 4, "#483721");
      fill(ctx, x, y, 1, 3, "#a29542");
      if (j % 4 === 1) {
        const dx = side * (j % 8 === 1 ? 3 : -2);
        const dy = j < 20 ? -2 : 1;
        fillCircle(ctx, x + dx, y + dy, 3, "#215039");
        fillCircle(ctx, x + dx, y + dy - 1, 2, "#62a339");
        fill(ctx, x + dx - 1, y + dy - 2, 2, 1, "#c2df65");
      }
    }
    for (const j of [8, 13]) {
      const x = 28 + side * j;
      fill(ctx, x, 7, 1, j - 1, "#36552b");
      fill(ctx, x - 1, j + 4, 3, 3, "#ffcf6b");
    }
  }
  ctx.save();
  ctx.translate(10, 28);
  shadow(ctx, 18, 33, 14, 2);
  // Carved pedestal and brass-trimmed reading ledge.
  fill(ctx, 8, 30, 20, 4, "#62351f");
  fill(ctx, 10, 29, 16, 2, "#ce8a43");
  fill(ctx, 13, 18, 10, 11, "#774128");
  fill(ctx, 15, 20, 3, 9, "#b87439");
  fill(ctx, 12, 25, 12, 2, "#e7ad50");
  fill(ctx, 3, 12, 30, 9, "#69371e");
  fill(ctx, 2, 16, 32, 3, "#d58a40");
  fill(ctx, 4, 16, 28, 1, "#ffd27c");

  // Mirror the two page stacks around the spine, leaving a raised outer edge.
  for (const side of [0, 1]) {
    ctx.save();
    if (side) { ctx.translate(36, 0); ctx.scale(-1, 1); }
    fill(ctx, 3, 4, 15, 12, "#922f30");
    fill(ctx, 5, 3, 12, 12, "#d8ac68");
    fill(ctx, 6, 2, 8, 11, "#fff5cb");
    fill(ctx, 14, 3, 2, 11, "#ffe8ab");
    fill(ctx, 16, 4, 2, 11, "#d7ad68");
    fill(ctx, 7, 5, 7, 1, "#97592e");
    fill(ctx, 7, 8, 8, 1, "#bc8c58");
    fill(ctx, 7, 10, 5, 1, "#bc8c58");
    ctx.restore();
  }
  fill(ctx, 20, 12, 3, 10, "#ad2634");
  fill(ctx, 20, 12, 1, 9, "#f36a50");
  ctx.restore();
}

function paintBench(ctx: Ctx): void {
  shadow(ctx, 14, 12, 10, 2);
  fill(ctx, 2, 6, 24, 3, C.wood);
  fill(ctx, 2, 6, 24, 1, C.plankLite);
  fill(ctx, 4, 9, 3, 4, C.woodDark);
  fill(ctx, 21, 9, 3, 4, C.woodDark);
  fill(ctx, 2, 4, 24, 2, C.woodDark);
}

function paintLantern(ctx: Ctx): void {
  shadow(ctx, 6, 16, 4, 2);
  fill(ctx, 5, 8, 2, 8, C.iron);
  fill(ctx, 3, 4, 6, 6, C.iron);
  fill(ctx, 4, 5, 4, 4, C.glow);
  fill(ctx, 4, 3, 4, 2, C.goldDark);
  fill(ctx, 5, 2, 2, 2, C.iron);
}

function paintStoneLantern(ctx: Ctx): void {
  // Keep the ground detail in the path palette beneath the darker slate.
  shadow(ctx, 12, 31, 11, 2);
  for (const x of [4, 19]) {
    const dir = x < 12 ? -1 : 1;
    fill(ctx, x, 27, 1, 4, C.grassTuft);
    fill(ctx, x + dir, 28, 1, 2, C.grassLite);
    dot(ctx, x + dir * 2, 27, C.grassLite);
    fill(ctx, x - 1, 31, 3, 1, C.stoneDark);
    dot(ctx, x, 30, C.stone);
  }

  const colors: Record<string, string> = {
    k: "#333239", d: "#514f54", m: "#706e72", s: "#99979a", l: "#c4bfb7",
    b: "#985b32", a: "#ffba59", w: "#fff2ae",
  };
  // Stone finial, swept eaves, two lattice panes and a carved pedestal.
  const rows = [
    ".......kk.......",
    "......klsk......",
    "......ksmk......",
    ".......dd.......",
    "......kssk......",
    ".....klssmk.....",
    ".kk.kllssmmk.kk.",
    "klsklsssmmdmksmk",
    "ksllssssmmmmmmdk",
    ".kdmmsssmmddddk.",
    "..kkkkkkkkkkkk..",
    "...kbwakkawbk...",
    "...kawakkwawk...",
    "...kwawkkawak...",
    "...kbawkkwabk...",
    "...kdbbbbbbdk...",
    "..kllllssssmmk..",
    ".klssssssmmmmdk.",
    ".kdmmmmmmdddddk.",
    "...kkkkkkkkkk...",
    "....ksmmmmdk....",
    "....ksdsdmdk....",
    "....kssmsmdk....",
    "....ksdsdmdk....",
    "....kssmsmdk....",
    "....ksmmmmdk....",
    "...kllssssmdk...",
    "...kmmmssmmdk...",
    "..kllssssmmmdk..",
    "..kssssmmmdddk..",
    "..kdmmmmmddddk..",
    "...dddddddddd...",
  ];
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] !== ".") dot(ctx, x + 4, y, colors[row[x]]);
    }
  });
}

function paintLogs(ctx: Ctx): void {
  shadow(ctx, 12, 14, 11, 2);
  for (const [x, y] of [[4, 10], [7, 5], [6, 12]]) {
    fill(ctx, x, y - 3, 16, 6, C.woodDark);
    fill(ctx, x, y - 3, 15, 3, C.wood);
    fill(ctx, x + 4, y - 3, 8, 1, C.plank);
    fillCircle(ctx, x, y, 3, C.trunkDark);
    fillCircle(ctx, x, y, 2, C.plankLite);
    dot(ctx, x, y, C.wood);
  }
}

function paintWildflowers(ctx: Ctx): void {
  const colors = [C.flowerWhite, C.flowerYellow, C.flowerRed, C.flowerWhite];
  [[2, 6], [6, 3], [9, 7], [13, 4]].forEach(([x, y], i) => {
    fill(ctx, x, y, 1, 5, C.leafDark);
    dot(ctx, x - 1, y + 3, C.leaf);
    fillCircle(ctx, x, y, 1, colors[i]);
    dot(ctx, x, y, C.flowerYellow);
  });
}

function paintPebbles(ctx: Ctx): void {
  for (const [x, y, w] of [[1, 4, 5], [8, 6, 3], [12, 2, 2]]) {
    fill(ctx, x, y, w, 2, C.rockDark);
    fill(ctx, x + 1, y - 1, w - 1, 2, C.rock);
    dot(ctx, x + 1, y - 1, C.rockLite);
  }
}

function paintMailbox(ctx: Ctx): void {
  shadow(ctx, 6, 16, 4, 2);
  fill(ctx, 5, 10, 2, 6, C.woodDark);
  fill(ctx, 2, 4, 8, 8, C.banner);
  fill(ctx, 2, 4, 8, 2, C.bannerDark);
  fill(ctx, 3, 7, 6, 3, C.ink);
  fill(ctx, 8, 6, 2, 2, C.gold);
}

function paintGarden(ctx: Ctx): void {
  shadow(ctx, 15, 16, 12, 2);
  fill(ctx, 1, 10, 28, 6, C.dirt);
  fill(ctx, 1, 10, 28, 1, C.dirtDark);
  for (let i = 0; i < 7; i += 1) {
    const x = 3 + i * 4;
    fill(ctx, x, 6, 1, 5, C.leafDark);
    dot(ctx, x - 1, 5, [C.flowerRed, C.flowerYellow, C.flowerBlue, C.flowerWhite][i % 4]);
    dot(ctx, x + 1, 6, C.leaf);
  }
  fill(ctx, 0, 12, 2, 4, C.woodDark);
  fill(ctx, 28, 12, 2, 4, C.woodDark);
  fill(ctx, 0, 11, 30, 2, C.wood);
}

function paintFountain(ctx: Ctx, frame: number): void {
  // Horizontal pixel runs keep the two elliptical rims crisp at island scale.
  function oval(y: number, rx: number, ry: number, color: string) {
    for (let dy = -ry; dy <= ry; dy++) {
      const span = Math.round(rx * Math.sqrt(1 - (dy / (ry + 0.4)) ** 2));
      fill(ctx, 20 - span, y + dy, span * 2, 1, color);
    }
  }
  shadow(ctx, 20, 32, 19, 7);
  oval(30, 18, 7, C.rockFace);
  oval(29, 18, 7, C.stoneDark);
  oval(27, 18, 7, C.stoneLite);
  oval(27, 16, 6, C.stone);
  oval(27, 15, 5, C.shallowDark);
  oval(28, 14, 4, C.shallow);
  fill(ctx, 6, 32, 4, 2, C.moss);
  fill(ctx, 9, 34, 2, 1, C.moss);
  fill(ctx, 29, 33, 3, 2, C.moss);
  oval(27, 6, 2, C.rockDark);
  oval(26, 6, 2, C.stone);
  fill(ctx, 17, 15, 6, 11, C.stoneDark);
  fill(ctx, 18, 17, 3, 9, C.stoneLite);
  oval(17, 7, 3, C.rockDark);
  oval(16, 10, 3, C.stoneDark);
  oval(15, 11, 3, C.stone);
  oval(14, 11, 3, C.stoneLite);
  oval(14, 9, 2, C.shallowDark);
  oval(14, 8, 1, C.shallow);
  // Outline the masonry only, keeping the spray light against the paving.
  outline(ctx, C.outline);
  oval(14, 4, 1, C.foamSoft);
  const crest = frame < 4 ? 2 : 3;
  fill(ctx, 18, crest + 1, 4, 11 - crest, C.shallow);
  fill(ctx, 19, crest, 2, 14 - crest, C.shallowLite);
  fill(ctx, 19, crest, 2, 2, C.foam);
  fill(ctx, 19, 11 - frame, 1, 2, C.foam);
  for (const side of [-1, 1]) {
    // Two small arcs fan out from the central jet into the upper bowl.
    for (const [distance, y] of [[2, 8], [3, 7], [4, 7], [5, 8], [6, 10]]) {
      const px = (side < 0 ? 19 : 20) + side * distance;
      fill(ctx, px, y, 1, 3, C.shallow);
      dot(ctx, px, y, C.foamSoft);
    }
    const drop = (frame + (side < 0 ? 0 : 4)) % 8;
    dot(ctx, 20 + side * 6, 12 + Math.floor(drop / 3), C.foam);
    const x = side < 0 ? 9 : 29;
    fill(ctx, x - side, 15, 2, 3, C.foamSoft);
    fill(ctx, x, 17, 2, 11, C.shallowLite);
    const phase = (frame + (side < 0 ? 0 : 4)) % 8;
    fill(ctx, x, 17 + phase, 1, 3, C.foam);
    fill(ctx, x - 1, 28, 4, 1, C.foam);
    const spread = 2 + Math.floor(phase / 2);
    dot(ctx, x - spread, 29, C.foamSoft);
    dot(ctx, x + spread, 29, C.foamSoft);
  }
}

function paintFlag(ctx: Ctx, frame: number): void {
  fill(ctx, 1, 1, 2, 10, C.trunkDark);
  const wave = frame === 0 ? 0 : 1;
  fill(ctx, 3, 1 + wave, 8, 5, C.gold);
  fill(ctx, 3, 1 + wave, 8, 2, C.goldDark);
  dot(ctx, 10, 3 + wave, C.flowerWhite);
}

function paintSmoke(ctx: Ctx, frame: number): void {
  const color = frame === 0 ? "rgba(232, 236, 240, 0.85)" : "rgba(198, 206, 214, 0.7)";
  fillCircle(ctx, 5, 5, frame === 0 ? 3 : 2.4, color);
}
