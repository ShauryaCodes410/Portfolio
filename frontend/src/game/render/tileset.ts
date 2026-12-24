import { hash } from "../world/hash";
import { TILE_SIZE } from "../constants";
import { dot, fill, makeCanvas, type Ctx } from "./canvas";
import { palette as C } from "./palette";
import { SEA_BEND, ESTUARY, BEACH_MIXED, mixedJunctions, BEACH_DIRT, BEACH_GRASS, BEACH_SURF, TILE_COUNT, TILE_MARGIN, TILE_SPACING, TILESET_COLUMNS, Tile, WATER_FRAMES } from "./tiles";

type Painter = (ctx: Ctx, x: number, y: number) => void;

interface RockColors {
  base: string;
  dark: string;
  lite: string;
  accent: string;
}

const ROCK_LOW: RockColors = { base: C.rockLow, dark: C.rockLowDark, lite: C.rockLowLite, accent: C.moss };
const ROCK_MID: RockColors = { base: C.rockMid, dark: C.rockMidDark, lite: C.rockMidLite, accent: C.rockLowDark };
const ROCK_HIGH: RockColors = { base: C.rockHigh, dark: C.rockMidDark, lite: C.rockHighLite, accent: C.snow };

export function createTilesetCanvas(): HTMLCanvasElement {
  const rows = Math.ceil(TILE_COUNT / TILESET_COLUMNS);
  // Tiles are painted tightly packed first, then composited into a padded
  // sheet with their edge pixels extruded (see extrudeTile). Sampling a tile
  // can then only ever hit its own colours, so no grid lines appear.
  const inner = makeCanvas(TILESET_COLUMNS * TILE_SIZE, rows * TILE_SIZE);
  const ctx = inner.ctx;
  const at = (index: number, painter: Painter) => {
    const { x, y } = tightOrigin(index);
    painter(ctx, x, y);
  };

  for (let f = 0; f < WATER_FRAMES; f++) {
    at(Tile.deep + f, water(f, { base: "#194e87", dark: C.seaDark, lite: C.seaLite }));
    at(Tile.shallow + f, water(f, { base: C.shallow, dark: C.shallowDark, lite: C.shallowLite }));
    for (let row = 0; row < 2; row++) {
      at(ESTUARY + row * WATER_FRAMES + f, (c, x, y) => {
        const base = c.createLinearGradient(x, y - row * 16, x, y + (2 - row) * 16);
        base.addColorStop(0, "#287f81");
        base.addColorStop(1, C.shallow);
        water(f, { base, dark: C.shallowDark, lite: C.shallowLite })(c, x, y);
      });
    }
    at(Tile.pond + f, water(f, { base: "#287f81", dark: "#216d74", lite: "#89d9cd" }));
    for (let mask = 1; mask < 16; mask++) {
      at(Tile.wash + mask + f * 16, wash(mask, f));
    }
  }

  at(Tile.sandA, sand(0));
  at(Tile.sandB, sand(1));
  at(Tile.sandC, sand(2));

  at(Tile.grassA, grass(C.grass, 1));
  at(Tile.grassB, grass(C.grassLite, 2));
  at(Tile.grassC, grass(C.grassDark, 3));
  at(Tile.grassForest, grass(C.grassTuft, 4));
  at(Tile.grassFlower, grass(C.grass, 5, true));
  at(Tile.step, steps);
  at(Tile.forestA, forestFloor(0));
  at(Tile.forestB, forestFloor(1));
  at(Tile.forestRoot, forestFloor(2));

  at(Tile.dirtA, dirt(0));
  at(Tile.dirtB, dirt(1));
  at(Tile.stoneA, cobble(0));
  at(Tile.stoneB, cobble(1));
  at(Tile.stoneC, cobble(2));
  for (const variant of [0, 1]) {
    for (let mask = 1; mask < 16; mask++) {
      const index = mask + variant * 16;
      at(Tile.dirtEdge + index, blend(dirt(variant), mask, index));
      at(Tile.stoneEdge + index, blend(cobble(variant), mask, index));
    }
  }

  at(Tile.rockLowA, rock(ROCK_LOW, 0));
  at(Tile.rockLowB, rock(ROCK_LOW, 1));
  at(Tile.rockMidA, rock(ROCK_MID, 0));
  at(Tile.rockMidB, rock(ROCK_MID, 1));
  at(Tile.rockHighA, rock(ROCK_HIGH, 0));
  at(Tile.rockHighB, rock(ROCK_HIGH, 1));
  at(Tile.rockCliff, ledge(ROCK_LOW));
  at(Tile.ledgeMid, ledge(ROCK_MID));
  at(Tile.ledgeHigh, ledge(ROCK_HIGH));
  at(Tile.summitA, granite(0));
  at(Tile.summitB, granite(1));

  at(Tile.bridgeV, bridge(false, true, true));
  at(Tile.bridgeVW, bridge(false, true, false));
  at(Tile.bridgeVE, bridge(false, false, true));
  at(Tile.bridgeVM, bridge(false, false, false));
  at(Tile.bridgeH, bridge(true, true, true));
  at(Tile.bridgeHN, bridge(true, true, false));
  at(Tile.bridgeHS, bridge(true, false, true));
  at(Tile.bridgeHM, bridge(true, false, false));
  at(Tile.dockC, dock(false, false));
  at(Tile.dockL, dock(true, false));
  at(Tile.dockR, dock(false, true));
  at(Tile.dockLR, dock(true, true));
  at(Tile.dockPosts, dockPosts);
  mixedJunctions.forEach((cells, index) => {
    const maskFor = (material: string) => cells.reduce((m, cell, i) =>
      cell === material ? m | (1 << i) : m, 0);
    const water = maskFor("shallow");
    const sandMask = maskFor("sand");
    const land = 15 ^ (water | sandMask);
    const tile = BEACH_MIXED + index;
    // Round the inland and ocean bends independently on narrow strips of sand.
    // Extend a path ending at a straight shore right to the waterline.
    let inland = land;
    if (water === 3 || water === 12) inland = land & 5 ? 5 : 10;
    if (water === 5 || water === 10) inland = land & 3 ? 3 : 12;
    if (inland !== 6 && inland !== 9) at(tile, beachBlend(15 ^ inland, "grass", cells));
    if (water && !(water & (water - 1))) at(tile, beachBlend(15 ^ water, "surf"));
  });

  for (let mask = 1; mask <= 15; mask += 1) {
    at(SEA_BEND + mask, beachBlend(mask, "sea"));
    at(BEACH_GRASS + mask, beachBlend(mask, "grass"));
    at(BEACH_DIRT + mask, beachBlend(mask, "dirt"));
    at(BEACH_SURF + mask, beachBlend(mask, "surf"));
    at(Tile.foam + mask, (c, x, y) => waterEdge(c, x, y, mask, true));
    at(Tile.seaEdge + mask, (c, x, y) => waterEdge(c, x, y, mask, false));
    at(Tile.pondBank + mask, (c, x, y) => pondBank(c, x, y, mask));
  }

  const sheet = makeCanvas(
    TILE_MARGIN * 2 + TILESET_COLUMNS * TILE_SIZE + (TILESET_COLUMNS - 1) * TILE_SPACING,
    TILE_MARGIN * 2 + rows * TILE_SIZE + (rows - 1) * TILE_SPACING,
  );
  for (let index = 0; index < TILE_COUNT; index += 1) {
    const src = tightOrigin(index);
    const dst = tileOrigin(index);
    extrudeTile(sheet.ctx, inner.canvas, src.x, src.y, dst.x, dst.y);
  }
  return sheet.canvas;
}

function tightOrigin(index: number): { x: number; y: number } {
  return {
    x: (index % TILESET_COLUMNS) * TILE_SIZE,
    y: Math.floor(index / TILESET_COLUMNS) * TILE_SIZE,
  };
}

/** Top-left of a tile in the padded sheet (margin + spacing layout). */
export function tileOrigin(index: number): { x: number; y: number } {
  const stride = TILE_SIZE + TILE_SPACING;
  return {
    x: TILE_MARGIN + (index % TILESET_COLUMNS) * stride,
    y: TILE_MARGIN + Math.floor(index / TILESET_COLUMNS) * stride,
  };
}

/** Draws one tile plus a TILE_MARGIN-wide copy of its own edge pixels around it. */
function extrudeTile(
  ctx: Ctx,
  source: HTMLCanvasElement,
  sx: number,
  sy: number,
  dx: number,
  dy: number,
): void {
  const s = TILE_SIZE;
  const p = TILE_MARGIN;
  ctx.drawImage(source, sx, sy, s, s, dx, dy, s, s);
  // Edge strips.
  ctx.drawImage(source, sx, sy, s, 1, dx, dy - p, s, p);
  ctx.drawImage(source, sx, sy + s - 1, s, 1, dx, dy + s, s, p);
  ctx.drawImage(source, sx, sy, 1, s, dx - p, dy, p, s);
  ctx.drawImage(source, sx + s - 1, sy, 1, s, dx + s, dy, p, s);
  // Corners.
  ctx.drawImage(source, sx, sy, 1, 1, dx - p, dy - p, p, p);
  ctx.drawImage(source, sx + s - 1, sy, 1, 1, dx + s, dy - p, p, p);
  ctx.drawImage(source, sx, sy + s - 1, 1, 1, dx - p, dy + s, p, p);
  ctx.drawImage(source, sx + s - 1, sy + s - 1, 1, 1, dx + s, dy + s, p, p);
}

function water(frame: number, colors: { base: string | CanvasGradient; dark: string; lite: string }): Painter {
  return (ctx, x, y) => {
    ctx.fillStyle = colors.base;
    ctx.fillRect(x, y, 16, 16);
    // The colour of the water stays constant. Only the little glints drift.
    const angle = frame * Math.PI * 2 / WATER_FRAMES;
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const phase = angle + i * 2.1;
      const px = x + 2 + (i * 7) % 11 + Math.round(Math.sin(phase));
      const py = y + 3 + i * 5;
      ctx.globalAlpha = 0.32 + 0.18 * Math.cos(phase);
      fill(ctx, px, py, 2, 1, colors.lite);
      dot(ctx, px + 2, py + 1, colors.dark);
    }
    ctx.restore();
  };
}

function sand(variant: number): Painter {
  return (ctx, x, y) => {
    fill(ctx, x, y, 16, 16, C.sand);
    for (let i = 0; i < 10; i += 1) {
      const px = x + ((i * 5 + variant * 3) % 16);
      const py = y + ((i * 7 + 2) % 16);
      dot(ctx, px, py, i % 2 === 0 ? C.sandDark : C.sandLite);
    }
    if (variant === 2) {
      dot(ctx, x + 8, y + 8, C.shell);
      dot(ctx, x + 9, y + 8, C.shell);
      dot(ctx, x + 9, y + 9, C.sandDark);
    }
  };
}

function grass(accent: string, salt: number, flowers = false): Painter {
  return (ctx, x, y) => {
    fill(ctx, x, y, 16, 16, C.grass);
    // The outer pixel stays a shared green so neighboring tiles never draw a grid.
    for (let i = 0; i < 8; i += 1) {
      const px = 2 + ((i * 3 + salt * 2) % 12);
      const py = 2 + ((i * 5 + salt) % 12);
      dot(ctx, x + px, y + py, i % 3 === 0 ? C.grassLite : accent);
      if (i % 2 === 0) dot(ctx, x + px, y + py - 1, C.grassLite);
    }
    if (!flowers) return;
    blossom(ctx, x + 4, y + 6, C.flowerRed);
    blossom(ctx, x + 11, y + 9, C.flowerYellow);
    blossom(ctx, x + 7, y + 4, C.flowerWhite);
  };
}

function blossom(ctx: Ctx, x: number, y: number, color: string): void {
  dot(ctx, x, y, color);
  dot(ctx, x + 1, y, color);
  dot(ctx, x, y + 1, C.grassDark);
}

/** Shaded woodland floor: dark grass, leaf litter, and the occasional root. */
function forestFloor(variant: number): Painter {
  return (ctx, x, y) => {
    fill(ctx, x, y, 16, 16, C.forestFloor);
    for (let i = 0; i < 9; i += 1) {
      const px = (i * 7 + variant * 5) % 16;
      const py = (i * 5 + variant * 3 + 1) % 16;
      dot(ctx, x + px, y + py, i % 3 === 0 ? C.forestLite : C.forestMid);
      if (i % 4 === 1) dot(ctx, x + px, y + ((py + 1) % 16), C.trunkDark);
    }
    if (variant === 2) {
      for (let i = 0; i < 9; i += 1) dot(ctx, x + 3 + i, y + 9 + Math.round(Math.sin(i * 0.8)), C.trunk);
      dot(ctx, x + 4, y + 8, C.trunkDark);
      dot(ctx, x + 11, y + 11, C.trunkDark);
    }
  };
}

function steps(ctx: Ctx, x: number, y: number): void {
  fill(ctx, x, y, 16, 16, C.grass);
  for (const [dx, dy, width] of [[4, 9, 4], [9, 6, 3]]) {
    fill(ctx, x + dx, y + dy, width, 2, "#706955");
    fill(ctx, x + dx, y + dy, width - 1, 1, "#c2b797");
  }
}

function dirt(variant: number): Painter {
  return (ctx, x, y) => {
    fill(ctx, x, y, 16, 16, C.dirt);
    for (let i = 0; i < 6; i += 1) {
      const px = 2 + ((i * 4 + variant * 3) % 12);
      const py = 2 + ((i * 5 + 1) % 12);
      dot(ctx, x + px, y + py, i % 2 === 0 ? C.dirtDark : C.dirtLite);
    }
    if (variant === 1) {
      fill(ctx, x + 6, y + 8, 3, 2, "#987858");
      fill(ctx, x + 6, y + 8, 2, 1, "#dfc59a");
    }
  };
}

/**
 * Staggered cobbles. Rows repeat every tile so neighbouring tiles join without seams;
 * joints differ per variant so the courses do not line up into a grid.
 */
function cobble(variant: number): Painter {
  const courses = [
    { top: 0, height: 4, joints: [3, 9, 14] },
    { top: 5, height: 4, joints: [1, 6, 12] },
    { top: 10, height: 5, joints: [4, 10] },
  ];
  return (ctx, x, y) => {
    fill(ctx, x, y, 16, 16, C.stone);
    for (const course of courses) {
      fill(ctx, x, y + course.top + course.height, 16, 1, C.stoneDark);
      const joints = course.joints.map((j) => (j + variant * 5) % 16).sort((a, b) => a - b);
      let start = 0;
      for (const joint of [...joints, 16]) {
        if (joint < 16) fill(ctx, x + joint, y + course.top, 1, course.height, C.stoneDark);
        if (joint - start > 2) fill(ctx, x + start + 1, y + course.top, joint - start - 2, 1, C.stoneLite);
        start = joint + 1;
      }
    }
    dot(ctx, x + ((variant * 7 + 5) % 14) + 1, y + 7, C.dirtDark);
  };
}

/** Ground creeping irregularly over a path edge. `sides` is N=1 E=2 S=4 W=8. */
function blend(base: Painter, sides: number, salt: number): Painter {
  return (ctx, x, y) => {
    base(ctx, x, y);
    for (let side = 0; side < 4; side++) {
      if (!(sides & (1 << side))) continue;
      const narrow = sides & (1 << ((side + 2) % 4));
      // Clip exposed corners and taper the grass into uneven clumps.
      for (let i = 0; i < 16; i++) {
        const adjacent = side % 2 === 0 ? (i < 8 ? 8 : 2) : (i < 8 ? 1 : 4);
        const corner = sides & adjacent ? Math.max(0, 6 - Math.min(i, 15 - i)) : 0;
        const wave = Math.sin(i * 0.48 + salt + side);
        const depth = Math.floor((narrow ? 1.5 : 2.2) + wave * 0.85 + corner + hash(i, side, salt) * 1.5);
        for (let k = 0; k < depth; k++) {
          const [px, py] = edgePixel(x, y, side, i, k);
          const tip = k === depth - 1;
          dot(ctx, px, py, tip ? (i % 3 ? "#749344" : "#91a952") : C.grass);
        }
      }
    }
  };
}

function rock(colors: RockColors, variant: number): Painter {
  return (ctx, x, y) => {
    fill(ctx, x, y, 16, 16, colors.base);
    const crack = variant === 0 ? [2, 3, 4, 5, 6, 7] : [9, 10, 11, 12, 13];
    crack.forEach((px, i) => {
      const py = (variant === 0 ? 5 : 10) + (i % 2);
      dot(ctx, x + px, y + py, colors.dark);
      dot(ctx, x + px, y + py - 1, colors.lite);
    });
    for (let i = 0; i < 6; i += 1) {
      const px = (i * 5 + variant * 7 + 2) % 16;
      const py = (i * 7 + variant * 3 + 1) % 16;
      dot(ctx, x + px, y + py, i % 2 === 0 ? colors.lite : colors.dark);
    }
    const ax = variant === 0 ? 11 : 3;
    const ay = variant === 0 ? 11 : 3;
    fill(ctx, x + ax, y + ay, 2, 1, colors.accent);
    dot(ctx, x + ax + 1, y + ay + 1, colors.accent);
  };
}

/** Upper rock surface ending in a lit lip and a shaded vertical face. */
function ledge(top: RockColors): Painter {
  return (ctx, x, y) => {
    rock(top, 0)(ctx, x, y);
    fill(ctx, x, y + 8, 16, 1, top.lite);
    fill(ctx, x, y + 9, 16, 7, C.rockFace);
    for (let col = 0; col < 16; col += 1) {
      if (col % 4 === 1) fill(ctx, x + col, y + 10, 1, 5, C.rockFaceDark);
      if (col % 5 === 3) dot(ctx, x + col, y + 11, top.dark);
    }
    fill(ctx, x, y + 15, 16, 1, C.rockFaceDark);
  };
}

/** Flat granite slabs on the summit platform. */
function granite(variant: number): Painter {
  return (ctx, x, y) => {
    fill(ctx, x, y, 16, 16, C.granite);
    const row = variant === 0 ? 7 : 9;
    const col = variant === 0 ? 9 : 5;
    fill(ctx, x, y + row, 16, 1, C.graniteDark);
    fill(ctx, x + col, y, 1, row, C.graniteDark);
    fill(ctx, x + ((col + 6) % 16), y + row + 1, 1, 15 - row, C.graniteDark);
    fill(ctx, x + 1, y + 1, col - 2, 1, C.graniteLite);
    fill(ctx, x + 1, y + row + 1, 4, 1, C.graniteLite);
    dot(ctx, x + 13, y + 3, C.moss);
    dot(ctx, x + 3, y + 13, C.graniteDark);
  };
}

/** `first` / `second` add the rail on the north (or west) and south (or east) side. */
function bridge(horizontal: boolean, first: boolean, second: boolean): Painter {
  return (ctx, x, y) => {
    fill(ctx, x, y, 16, 16, C.plank);
    for (let i = 0; i < 16; i += 4) {
      if (horizontal) fill(ctx, x + i + 3, y, 1, 16, C.plankDark);
      else fill(ctx, x, y + i + 3, 16, 1, C.plankDark);
    }
    if (horizontal) {
      for (let i = 0; i < 16; i += 4) {
        fill(ctx, x + i, y, 1, 16, C.plankLite);
        fill(ctx, x + i + 1, y + (i * 3 + 5) % 12, 1, 3, C.wood);
      }
      // Raised handrail, lower beam and one capped post per span.
      for (const edge of [0, 10]) {
        if (edge === 0 ? !first : !second) continue;
        const rail = y + edge;
        fill(ctx, x, rail + 4, 16, 2, C.woodDark);
        fill(ctx, x, rail + 1, 16, 2, C.trunkDark);
        fill(ctx, x, rail + 1, 16, 1, "#e1ad70");
        fill(ctx, x + 6, rail, 4, 6, C.trunkDark);
        fill(ctx, x + 7, rail + 1, 2, 4, C.wood);
        fill(ctx, x + 7, rail + 1, 2, 2, C.plankLite);
        dot(ctx, x + 7, rail + 1, "#f4d195");
      }
    } else {
      if (first) {
        fill(ctx, x, y, 3, 16, C.woodDark);
        fill(ctx, x, y, 1, 16, C.plankLite);
        for (const py of [1, 9]) fill(ctx, x, y + py, 3, 2, C.trunkDark);
      }
      if (second) {
        fill(ctx, x + 13, y, 3, 16, C.woodDark);
        fill(ctx, x + 13, y, 1, 16, C.plankLite);
        for (const py of [1, 9]) fill(ctx, x + 13, y + py, 3, 2, C.trunkDark);
      }
    }
  };
}

/** Pier boards run across the walkway; edge beams mark the sides open to water. */
function dock(left: boolean, right: boolean): Painter {
  return (ctx, x, y) => {
    for (let plank = 0; plank < 4; plank += 1) {
      const py = y + plank * 4;
      fill(ctx, x, py, 16, 3, plank % 2 === 0 ? C.plank : C.plankLite);
      fill(ctx, x, py + 3, 16, 1, C.plankDark);
      const seam = (plank * 7 + 5) % 16;
      fill(ctx, x + seam, py, 1, 3, C.plankDark);
      dot(ctx, x + 3, py + 1, C.woodDark);
      dot(ctx, x + 12, py + 1, C.woodDark);
    }
    if (left) {
      fill(ctx, x, y, 2, 16, C.woodDark);
      for (let py = 2; py < 16; py += 8) dot(ctx, x + 1, y + py, C.plankLite);
    }
    if (right) {
      fill(ctx, x + 14, y, 2, 16, C.woodDark);
      for (let py = 2; py < 16; py += 8) dot(ctx, x + 14, y + py, C.plankLite);
    }
  };
}

/** Overlay on the water just past the pier end: the deck shadow and two support posts. */
function dockPosts(ctx: Ctx, x: number, y: number): void {
  ctx.fillStyle = "rgba(8, 26, 48, 0.35)";
  ctx.fillRect(x, y, 16, 3);
  for (const px of [2, 11]) {
    fill(ctx, x + px, y, 3, 7, C.woodDark);
    fill(ctx, x + px, y, 1, 7, C.plank);
    fill(ctx, x + px - 1, y + 7, 5, 1, C.foamSoft);
  }
}

// Bake the curves once. Only the narrow strip along the join replaces the base art.
function beachBlend(mask: number, kind: "grass" | "dirt" | "surf" | "sea", cells?: readonly string[]): Painter {
  const surf = kind === "surf";
  const dirtCorner = cells?.indexOf("dirt") ?? -1;
  const grassCorner = cells?.indexOf("grass") ?? -1;
  const single = (mask & (mask - 1)) === 0;
  const corner = [1, 2, 4, 8].indexOf(single ? mask : 15 - mask);
  return (ctx, x, y) => {
    for (let j = 0; j < 16; j++) {
      for (let i = 0; i < 16; i++) {
        const u = i - 7.5;
        const v = j - 7.5;
        let d: number;
        if (corner >= 0) {
          const dx = 8 + (corner & 1 ? -u : u);
          const dy = 8 + (corner & 2 ? -v : v);
          d = (8 - Math.hypot(dx, dy)) * (single ? 1 : -1);
        } else {
          d = mask === 3 ? -v : mask === 12 ? v : mask === 5 ? -u : u;
        }
        const grain = hash(i, j, mask);
        if (kind === "sea") {
          if (Math.abs(d) < 5) dot(ctx, x + i, y + j, d >= 0 ? C.shallow :
            d > -1.5 ? "#3284b7" : d > -2.5 - grain ? "#2669a2" : "#194e87");
        } else if (surf) {
          if (Math.abs(d) > 4.5) continue;
          const color = d < -1.5 ? C.shallow : d < -.65 ? C.foamSoft :
            d < .55 ? C.foam : d < 1.5 && grain > .4 ? C.sandLite : C.sand;
          dot(ctx, x + i, y + j, color);
        } else if (Math.abs(d) < 4) {
          const quadrant = (u > 0 ? 1 : 0) + (v > 0 ? 2 : 0);
          if (cells?.[quadrant] === "shallow") continue;
          // Use the closest land colour, with a one-pixel textured transition.
          const dirt = kind === "dirt" || (dirtCorner >= 0 && (grassCorner < 0 ||
            cells?.[quadrant] === "dirt" || (cells?.[quadrant] === "sand" &&
              ((dirtCorner & 1) - (grassCorner & 1)) * u +
              ((dirtCorner >> 1) - (grassCorner >> 1)) * v > 0)));
          const base = dirt ? C.dirt : C.grass;
          const light = dirt ? C.dirtLite : C.grassLite;
          const blend = dirt ? "#eac189" : "#b9bd72";
          const edge = d + (grain - .5) * 1.7;
          dot(ctx, x + i, y + j, edge < -1 ? base : edge < 0 ? light :
            edge < 1 ? blend : edge < 1.6 ? C.sandDark : C.sand);
        }
      }
    }
  };
}

// Transparent sand overlay. The tide advances at most three game pixels.
function wash(mask: number, frame: number): Painter {
  return (ctx, x, y) => {
    const angle = frame * Math.PI * 2 / WATER_FRAMES;
    ctx.save();
    for (let side = 0; side < 4; side++) {
      if (!(mask & (1 << side))) continue;
      for (let i = 0; i < 16; i++) {
        const tide = Math.max(0, Math.sin(angle + side + 0.42 * Math.sin(i * Math.PI / 8)));
        const reach = tide * (2.1 + hash(i >> 2, side, mask) * 0.9);
        for (let k = 0; k < reach; k++) {
          const [px, py] = edgePixel(x, y, side, i, k);
          const coverage = Math.min(1, reach - k);
          const crest = Math.max(0, 1 - Math.abs(reach - k - 1));
          ctx.globalAlpha = coverage * 0.6;
          dot(ctx, px, py, C.shallowLite);
          ctx.globalAlpha = crest * 0.82;
          dot(ctx, px, py, C.foam);
        }
      }
    }
    ctx.restore();
  };
}

// Small stepped clusters keep both transitions on the original pixel grid.
function waterEdge(ctx: Ctx, x: number, y: number, mask: number, beach: boolean): void {
  for (let side = 0; side < 4; side++) {
    if (!(mask & (1 << side))) continue;
    for (let i = 0; i < 16; i++) {
      const offset = Math.floor(hash(i >> 2, side, mask) * 3);
      const fleck = hash(i, mask, side);
      if (beach) {
        if (offset === 2) dot(ctx, ...edgePixel(x, y, side, i, 0), C.sand);
        if (fleck > 0.2) dot(ctx, ...edgePixel(x, y, side, i, offset >> 1), C.foam);
        if (fleck > 0.68) dot(ctx, ...edgePixel(x, y, side, i, (offset >> 1) + 1), C.foamSoft);
      } else {
        const depth = 2 + offset + (fleck > 0.75 ? 1 : 0);
        for (let k = 0; k < depth; k++) {
          dot(ctx, ...edgePixel(x, y, side, i, k), k < depth / 2 ? "#3284b7" : "#2669a2");
        }
      }
    }
  }
}

/** Grass overhang and a darker wet band where the pond meets its bank. */
function pondBank(ctx: Ctx, x: number, y: number, mask: number): void {
  for (let side = 0; side < 4; side += 1) {
    if (!(mask & (1 << side))) continue;
    for (let i = 0; i < 16; i += 1) {
      const lip = 1 + Math.floor(hash(Math.floor(i / 3), side, mask) * 2);
      const corner = (i < 4 && (mask & (side % 2 ? 1 : 8))) ||
        (i > 11 && (mask & (side % 2 ? 4 : 2)));
      const edge = corner ? Math.max(lip, 4 - Math.min(i, 15 - i)) : lip;
      for (let k = 0; k < edge + 4; k++) {
        const [px, py] = edgePixel(x, y, side, i, k);
        if (k < edge) dot(ctx, px, py, k === 0 && i % 5 < 3 ? C.grass : C.grassTuft);
        else if (k === edge) dot(ctx, px, py, "#205f58");
        else if (k === edge + 1) dot(ctx, px, py, "#419e91");
        else if (k === edge + 2 || i % 7 < 3) dot(ctx, px, py, "#328d87");
      }
    }
  }
}

function edgePixel(x: number, y: number, side: number, i: number, k: number): [number, number] {
  if (side === 1) return [x + 15 - k, y + i];
  if (side === 2) return [x + i, y + 15 - k];
  if (side === 3) return [x + k, y + i];
  return [x + i, y + k];
}
