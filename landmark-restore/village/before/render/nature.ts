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
    sheet("sailboat", 128, 96, paintSailboat, true),
    sheet("crate", 16, 16, paintCrate, true),
    sheet("crate-stack", 18, 20, paintCrateStack, true),
    sheet("barrel", 14, 16, paintBarrel, true),
    sheet("rope", 16, 12, paintRope, true),
    sheet("bollard", 10, 14, paintBollard, true),
    sheet("workbench", 28, 18, paintWorkbench, true),
    sheet("lectern", 56, 56, paintLectern, true),
    sheet("bench", 28, 14, paintBench, true),
    sheet("lantern", 12, 18, paintLantern, true),
    sheet("lamp", 12, 22, paintLamp, true),
    sheet("mailbox", 12, 18, paintMailbox, true),
    sheet("garden", 30, 18, paintGarden, true),
    sheet("fountain", 32, 28, paintFountain, true),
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
  const hullY = 54;
  const ink = "#3a2a28";
  const hull = "#8b5a3c";
  const hullMid = "#6e4530";
  const hullDark = "#4a2f22";
  const hullLite = "#c49a6c";
  const sailLite = "#f4efe4";
  const sailMid = "#e2c89a";
  const sailDeep = "#c9a574";
  // Hull sits on the map water — no baked-in blue platform under the ship.
  fill(ctx, 16, hullY + 6, 94, 18, hull);
  fill(ctx, 14, hullY + 10, 98, 12, hullMid);
  fill(ctx, 18, hullY + 3, 90, 5, hullLite);
  fill(ctx, 22, hullY + 22, 82, 4, hullDark);
  fill(ctx, 28, hullY + 25, 70, 2, ink);
  fill(ctx, 36, hullY + 26, 54, 1, ink);

  // Horizontal planking.
  for (let row = 0; row < 7; row += 1) {
    fill(ctx, 18, hullY + 5 + row * 2, 90, 1, row % 2 === 0 ? hullMid : hull);
  }
  fill(ctx, 18, hullY + 4, 90, 1, hullLite);

  // Gunports / portholes.
  for (const px of [34, 50, 66, 82]) {
    fill(ctx, px, hullY + 12, 5, 5, ink);
    fill(ctx, px + 1, hullY + 13, 2, 2, hullDark);
  }

  // Forecastle (bow, left).
  fill(ctx, 14, hullY - 8, 26, 16, hull);
  fill(ctx, 14, hullY - 8, 26, 3, hullLite);
  fill(ctx, 14, hullY - 8, 3, 16, hullLite);
  fill(ctx, 37, hullY - 8, 3, 16, hullDark);
  fill(ctx, 18, hullY - 4, 5, 4, ink);
  // Bow tip.
  fill(ctx, 6, hullY + 2, 10, 14, hullMid);
  fill(ctx, 3, hullY + 6, 6, 8, hullDark);
  fill(ctx, 6, hullY + 1, 7, 3, hullLite);

  // Sterncastle (aft, right) — taller with a window row.
  fill(ctx, 90, hullY - 16, 28, 28, hull);
  fill(ctx, 90, hullY - 16, 28, 3, hullLite);
  fill(ctx, 90, hullY - 16, 3, 28, hullLite);
  fill(ctx, 115, hullY - 16, 3, 28, hullDark);
  fill(ctx, 96, hullY - 9, 5, 5, ink);
  fill(ctx, 106, hullY - 9, 5, 5, ink);
  fill(ctx, 112, hullY - 2, 3, 3, ink);
  fill(ctx, 90, hullY - 18, 28, 3, hullLite);
  for (let i = 0; i < 7; i += 1) fill(ctx, 93 + i * 3, hullY - 19, 2, 2, hull);

  // Deck rail between castles.
  fill(ctx, 40, hullY - 2, 50, 5, hullLite);
  for (let i = 0; i < 11; i += 1) fill(ctx, 42 + i * 4, hullY - 4, 3, 3, hull);

  // Rudder / tiller boom from the stern.
  fill(ctx, 116, hullY - 2, 8, 3, hullDark);
  for (let i = 0; i < 14; i += 1) {
    fill(ctx, 118 + Math.floor(i * 0.45), hullY - 5 - i, 4, 2, i < 4 ? hull : hullDark);
  }
  fill(ctx, 122, hullY - 20, 3, 2, ink);

  // Mast + yardarms.
  const mastX = 60;
  fill(ctx, mastX, 4, 4, hullY - 2, hullDark);
  fill(ctx, mastX + 1, 4, 2, hullY - 2, ink);
  fill(ctx, mastX - 16, 14, 36, 3, hullDark);
  fill(ctx, mastX - 14, 34, 32, 3, hullDark);
  for (let i = 0; i < 18; i += 1) {
    dot(ctx, mastX - 14 + i, 16 + Math.floor(i * 0.9), ink);
    dot(ctx, mastX + 16 - i, 16 + Math.floor(i * 0.9), ink);
  }

  // Twin square sails (billow left), cream → tan bands.
  paintSquareSail(ctx, mastX - 22, 16, 30, 20, sailLite, sailMid, sailDeep, ink);
  paintSquareSail(ctx, mastX - 20, 36, 32, 18, sailLite, sailMid, sailDeep, ink);

  // Red masthead flag.
  fill(ctx, mastX + 1, 2, 3, 5, ink);
  fill(ctx, mastX + 4, 2, 14, 6, C.flowerRed);
  fill(ctx, mastX + 4, 2, 14, 2, "#f07878");
  fill(ctx, mastX + 15, 4, 3, 3, C.flowerRed);
}

function paintSquareSail(
  ctx: Ctx,
  x: number,
  y: number,
  width: number,
  height: number,
  lite: string,
  mid: string,
  deep: string,
  ink: string,
): void {
  // Gentle leftward billow via stepped rows.
  for (let row = 0; row < height; row += 1) {
    const bulge = row < height / 2 ? Math.floor(row / 3) : Math.floor((height - row) / 3);
    const tone = row < 3 ? lite : row > height - 4 ? deep : mid;
    fill(ctx, x - bulge, y + row, width + bulge, 1, tone);
  }
  fill(ctx, x - 1, y, width + 1, 1, ink);
  fill(ctx, x - 2, y + height - 1, width + 2, 1, deep);
  // Seam lines.
  for (let s = 1; s < 3; s += 1) {
    fill(ctx, x, y + Math.floor((height * s) / 3), width - 1, 1, deep);
  }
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
    for (let j = 0; j <= 46; j++) {
      const angle = Math.min(1, j / 28) * Math.PI / 2;
      const x = 28 + side * Math.round(22 * Math.sin(angle) + Math.sin(j / 3));
      const y = 6 + Math.round(21 * (1 - Math.cos(angle))) + Math.max(0, j - 28);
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
    for (const j of [8, 14]) {
      const x = 28 + side * j;
      fill(ctx, x, 10, 1, j - 4, "#36552b");
      fill(ctx, x - 1, j + 4, 3, 3, "#ffcf6b");
    }
  }
  ctx.save();
  ctx.translate(10, 20);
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

function paintFountain(ctx: Ctx): void {
  shadow(ctx, 16, 25, 10, 3);
  fill(ctx, 6, 14, 20, 10, C.stone);
  fill(ctx, 8, 16, 16, 6, C.shallow);
  fill(ctx, 4, 12, 24, 4, C.stoneDark);
  fill(ctx, 10, 8, 12, 6, C.stone);
  fill(ctx, 12, 6, 8, 4, C.stoneLite);
  dot(ctx, 15, 18, C.shallowLite);
  dot(ctx, 17, 17, C.foam);
  fill(ctx, 14, 4, 4, 4, C.gold);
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
