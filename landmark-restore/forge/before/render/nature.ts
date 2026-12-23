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
    sheet("lamp", 12, 22, paintLamp, true),
    sheet("mailbox", 12, 18, paintMailbox, true),
    sheet("garden", 30, 18, paintGarden, true),
    sheet("well", 42, 46, paintWell, true),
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
  fill(ctx, w / 2 - 2, h - 16, 2, 14, C.trunkDark);
  fillCircle(ctx, w / 2, h * 0.42, w * 0.36, dark);
  fillCircle(ctx, w / 2 - 2, h * 0.36, w * 0.28, leaf);
  fillCircle(ctx, w / 2 - w * 0.12, h * 0.28, w * 0.14, lite);
  dot(ctx, w / 2 - 4, h * 0.34, lite);
  dot(ctx, w / 2 + 6, h * 0.48, dark);
}

function paintForestTree(ctx: Ctx, w: number, h: number, tall: boolean): void {
  shadow(ctx, w / 2, h - 3, w * 0.3, 3);
  const trunkH = tall ? 20 : 16;
  fill(ctx, w / 2 - 4, h - trunkH, 8, trunkH, C.trunkDark);
  fill(ctx, w / 2 - 2, h - trunkH, 2, trunkH, C.trunk);
  fillCircle(ctx, w / 2, h * 0.38, w * 0.38, C.forestDeep);
  fillCircle(ctx, w / 2 - 4, h * 0.3, w * 0.28, C.forestMid);
  fillCircle(ctx, w / 2 + 5, h * 0.42, w * 0.22, C.forestLite);
  if (tall) fillCircle(ctx, w / 2, h * 0.22, w * 0.2, C.forestMid);
  for (let i = 0; i < 5; i += 1) {
    dot(ctx, w / 2 - 8 + i * 4, h * 0.48, C.moss);
  }
}

function paintPine(ctx: Ctx, w: number, h: number): void {
  shadow(ctx, w / 2, h - 3, 8, 3);
  fill(ctx, w / 2 - 2, h - 14, 4, 12, C.trunkDark);
  for (const layer of [
    { y: 6, half: 4 },
    { y: 16, half: 8 },
    { y: 28, half: 12 },
  ]) {
    for (let row = 0; row < 14; row += 1) {
      const half = Math.max(1, Math.floor((layer.half * row) / 14));
      fill(ctx, w / 2 - half, layer.y + row, half * 2, 1, row < 3 ? C.pineLite : C.pine);
      dot(ctx, w / 2 + half - 1, layer.y + row, C.pineDark);
    }
  }
}

function paintPalm(ctx: Ctx): void {
  shadow(ctx, 18, 49, 8, 3);
  for (let i = 0; i < 28; i += 1) {
    const x = 16 + Math.floor(Math.sin(i / 7) * 3);
    dot(ctx, x, 22 + i, C.trunk);
    dot(ctx, x + 1, 22 + i, C.trunkDark);
  }
  for (const [dx, dy] of [
    [-1, -1],
    [1, -1],
    [-1, 0],
    [1, 0],
  ] as const) {
    for (let i = 1; i <= 8; i += 1) {
      dot(ctx, 18 + dx * i, 22 + dy * i - Math.floor(i / 3), C.leaf);
      if (i % 2 === 0) dot(ctx, 18 + dx * i, 22 + dy * i + 1, C.leafLite);
    }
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
  // A compass star on the mainsail and a triangular jib over the bowsprit.
  for (let i = -10; i <= 10; i++) {
    const r = Math.floor(8 / (1 + Math.abs(i)));
    fill(ctx, 61 - r, 49 + i, 2 * r + 1, 1, "#b33537");
  }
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

function paintLamp(ctx: Ctx): void {
  shadow(ctx, 6, 20, 4, 2);
  fill(ctx, 5, 8, 2, 12, C.iron);
  fill(ctx, 3, 4, 6, 6, C.iron);
  fill(ctx, 4, 5, 4, 4, C.glow);
  fill(ctx, 2, 18, 8, 2, C.stoneDark);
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

function paintWell(ctx: Ctx): void {
  shadow(ctx, 21, 42, 18, 4);
  // Curved masonry with staggered joints and a recessed water surface.
  for (let y = 24; y <= 43; y++) {
    const inset = Math.max(0, 28 - y, y - 39);
    fill(ctx, 6 + inset, y, 30 - 2 * inset, 1, "#494451");
    if (y % 4 === 0) continue;
    for (let x = 7 + inset; x < 35 - inset; x++) {
      if ((x + Math.floor(y / 4) * 4) % 8) dot(ctx, x, y, x < 25 ? "#aca496" : "#817a78");
    }
  }
  fill(ctx, 7, 25, 28, 7, "#e0cda2");
  fill(ctx, 10, 26, 22, 5, "#243449");
  fill(ctx, 12, 29, 18, 2, "#4694a0");
  for (const x of [7, 31]) {
    fill(ctx, x, 13, 4, 17, "#61341f");
    fill(ctx, x, 14, 2, 15, "#c58443");
  }
  fill(ctx, 4, 19, 34, 3, "#653621");
  fill(ctx, 37, 20, 2, 6, "#bc7d37");
  fill(ctx, 17, 18, 8, 5, "#d49749");
  for (let x = 18; x < 25; x += 2) fill(ctx, x, 18, 1, 5, "#ffe298");
  fill(ctx, 21, 22, 1, 8, "#f3c377");
  for (let i = 0; i < 14; i++) {
    const r = 7 + i;
    fill(ctx, 21 - r, 2 + i, 2 * r, 1, ["#8b3332","#ef7951","#c14933"][i % 3]);
  }
  fill(ctx, 2, 16, 38, 2, "#582f2a");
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
