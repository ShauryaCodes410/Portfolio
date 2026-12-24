import { MAP_COLS, MAP_ROWS, TILE_SIZE } from "../constants";
import { BUILDINGS } from "../render/artMetrics";
import type { Anchor, Block, Effect, IslandData, Prop, Terrain, WaterCell, WorldFrame } from "../types";
import { SEA_BEND, ESTUARY, BEACH_MIXED, mixedJunctions, BEACH_DIRT, BEACH_GRASS, BEACH_SURF, Tile, WATER_FRAMES } from "../render/tiles";
import { hash, valueNoise } from "./hash";
import {
  CHEST_TILE,
  CLEARING,
  FOREST,
  LANDMARKS,
  FOREST_SPOT,
  MOUNTAIN,
  PEAK,
  PIER,
  PLAZA,
  PLAZA_RADIUS,
  POND,
  ROUTES,
  SPAWN_TILE,
  STREAM,
  SUMMIT_RADIUS,
  doorOf,
  inClearing,
  inForestMass,
  inWoods,
  landmark,
  type PathKind,
  type Point,
} from "./layout";

const PATH_RADIUS = 1.05;
const STREAM_RADIUS = 1.12;
const ANCHOR_RADIUS = 26;
// The entire 154 × 104 sprite must clear the walkable beach, including the sails.
const BERTH = { x: (PIER.headTo + 1) * TILE_SIZE + 77 + 5, y: (PIER.endY + 2) * TILE_SIZE - 10 };

const RIVER_MOUTH = 36;
const WALKABLE = new Set<Terrain>(["sand", "grass", "dirt", "stone", "summit", "bridge", "dock"]);

interface Rect {
  dx: number;
  dy: number;
  w: number;
  h: number;
}

export function buildIsland(): IslandData {
  const land = buildLandMask();
  const terrain = classifyTerrain(land);
  stampPond(terrain);
  stampStream(terrain);
  stampRoutes(terrain);
  stampPlaza(terrain);
  stampForecourt(terrain);
  stampSummit(terrain);
  stampFootprints(terrain);
  stampDoors(terrain);
  stampForestPassage(terrain);
  stampPier(terrain);
  // Close isolated gaps between the coastal trail and beach.
  const coast = terrain.map(row => row.slice());
  for (let y = 1; y < MAP_ROWS - 1; y++) {
    for (let x = 1; x < MAP_COLS - 1; x++) {
      const cell = coast[y][x];
      if (cell !== "grass" && cell !== "sand") continue;
      const sides = [coast[y - 1][x], coast[y + 1][x], coast[y][x - 1], coast[y][x + 1]];
      if (!sides.includes("dirt") && !sides.includes("pond")) continue;
      if (cell === "grass" && sides.includes("sand") && (!sides.includes("grass") || sides.includes("pond"))) {
        terrain[y][x] = "sand";
      } else if (cell === "sand" && sides.includes("dirt") && !touches(coast, x, y, t => t === "shallow") && sides.includes("grass")) {
        terrain[y][x] = "grass";
      }
    }
  }
  // Keep sand on the waterline and the full ramp approach on dirt.
  const shoreY = PIER.startY - 2;
  terrain[shoreY + 1][PIER.headTo] = "sand";
  for (let x = PIER.x + 1; x <= PIER.headTo + 2; x++) {
    const bend = x > PIER.headTo;
    if (bend) terrain[shoreY][x] = "sand";
    terrain[shoreY - (bend ? 2 : 1)][x] = "dirt";
  }
  // Sand wraps around the east bank where the stream widens.
  terrain[RIVER_MOUTH][31] = "sand";
  // The mouth shares the ocean's foam and water.
  for (let y = RIVER_MOUTH; y < MAP_ROWS; y++) {
    for (let x = 0; x < MAP_COLS; x++) {
      if (terrain[y][x] === "pond") terrain[y][x] = "shallow";
    }
  }
  // Keep the shoreline behind the ridge below the gaps between peaks.
  for (let y = 4; y <= 6; y++) {
    for (let x = PEAK.x - 6; x <= PEAK.x + 6; x++) terrain[y][x] = 'shallow';
  }
  const thicket = buildThicket(terrain);

  const ground: number[][] = [];
  const foam: number[][] = [];
  const walkable: boolean[][] = [];
  const water: WaterCell[] = [];

  for (let y = 0; y < MAP_ROWS; y += 1) {
    const groundRow: number[] = [];
    const foamRow: number[] = [];
    const walkRow: boolean[] = [];
    for (let x = 0; x < MAP_COLS; x += 1) {
      const cell = terrain[y][x];
      const painted = paintCell(cell, x, y, terrain, thicket);
      groundRow.push(painted.index);
      foamRow.push(overlayIndex(cell, x, y, terrain));
      walkRow.push(WALKABLE.has(cell) && !thicket[y][x]);
      if (painted.water) {
        water.push({ x, y, base: painted.water.base, offset: painted.water.offset });
      }
    }
    ground.push(groundRow);
    foam.push(foamRow);
    walkable.push(walkRow);
  }

  const blocks: Block[] = [];
  // The two-row river crossing has six-pixel rails along its outer edges.
  const crossing = STREAM[3];
  for (let x = crossing.x - 2; x <= crossing.x + 2; x++) {
    for (const row of [0, 1]) {
      const y = crossing.y + row;
      if (terrain[y][x] !== "bridge") continue;
      blocks.push({ x: x * TILE_SIZE, y: y * TILE_SIZE + (row ? TILE_SIZE - 6 : 0), w: TILE_SIZE, h: 6 });
    }
  }
  const props: Prop[] = [];
  const effects: Effect[] = [];
  placeSummit(props, blocks, walkable);
  placeLandmarks(props, blocks, effects);
  placeFountain(props, blocks);
  placeForest(terrain, thicket, props, blocks);
  placeHome(terrain, props, blocks);
  placeCastle(terrain, props, blocks);
  placeWorkshop(terrain, props, blocks);
  placeHarbor(terrain, props, blocks);
  tryProp(terrain, props, blocks, "bench", 22, 21, { dx: -12, dy: -5, w: 24, h: 5 });
  tryDecor(terrain, props, "reed", 24, 21);
  tryDecor(terrain, props, "reed", 18, 24);
  for (const [x, y] of [[40, 28], [42, 30], [32, 24], [34, 26]]) {
    tryDecor(terrain, props, "wildflowers", x, y);
  }
  scatterNature(terrain, thicket, props, blocks);
  // Leave the path to Home clear and keep the shells above the surf.
  for (const [x, y, key] of [
    [9, 29, "shell"], [10, 31, "starfish"], [11, 33, "shell"],
    [13, 35, "starfish"], [16, 35, "shell"], [18, 36, "shell"], [21, 36, "starfish"],
  ] as const) {
    if (terrain[y][x] === "sand") props.push({ ...propAt(key, x, y, false), y: y * TILE_SIZE + 11 });
  }

  const anchors = buildAnchors();
  const spawn = {
    x: (SPAWN_TILE.x + 0.5) * TILE_SIZE,
    y: (SPAWN_TILE.y + 1) * TILE_SIZE - 1,
  };
  const frame = landFrame(terrain);

  assertReachable(walkable, blocks, anchors);

  return { ground, beach: beachEdges(terrain), foam, walkable, blocks, props, anchors, water, effects, spawn, frame };
}

/** Tight bounds around land and buildings, plus a little water so the shore is not flush with the view. */
function landFrame(terrain: Terrain[][]): WorldFrame {
  let minX = MAP_COLS;
  let minY = MAP_ROWS;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < MAP_ROWS; y += 1) {
    for (let x = 0; x < MAP_COLS; x += 1) {
      const cell = terrain[y][x];
      if (cell === "deep" || cell === "shallow") continue;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
  const x0 = Math.max(0, minX - 1);
  const y0 = Math.max(0, minY - 1);
  const x1 = Math.min(MAP_COLS, maxX + 2);
  const y1 = Math.min(MAP_ROWS, Math.max(maxY + 2, Math.ceil((BERTH.y + 4) / TILE_SIZE)));
  return {
    x: x0 * TILE_SIZE,
    y: y0 * TILE_SIZE,
    w: (x1 - x0) * TILE_SIZE,
    h: (y1 - y0) * TILE_SIZE,
  };
}

function buildLandMask(): boolean[][] {
  const mask = grid(false);
  for (let y = 0; y < MAP_ROWS; y += 1) {
    for (let x = 0; x < MAP_COLS; x += 1) {
      mask[y][x] = ellipseLand(x, y);
    }
  }

  for (const entry of LANDMARKS) {
    if (entry.id === "harbor") continue;
    // The tall northern roofs need less shore padding than ground-level props.
    const padding = entry.sprite === "castle" || entry.sprite === "shrine" ? 1 : 2;
    forceRect(mask, entry.x, entry.y, entry.w, entry.h, padding);
  }
  forceDisc(mask, PLAZA.x, PLAZA.y, 6);
  forceDisc(mask, POND.x, POND.y, 5);
  forceDisc(mask, SPAWN_TILE.x, SPAWN_TILE.y, 2);
  forceDisc(mask, FOREST.x, FOREST.y, 6.2);
  forceDisc(mask, MOUNTAIN.x, MOUNTAIN.y, 6.6);
  for (const route of ROUTES) {
    for (let i = 0; i < route.points.length - 1; i += 1) {
      forceSegment(mask, route.points[i], route.points[i + 1], 2.2);
    }
  }
  // Reserve water under the full sail span, including the crest of the bob.
  const top = Math.floor((BERTH.y - 104 - 1) / TILE_SIZE);
  for (let y = top; y < MAP_ROWS; y++) {
    for (let x = Math.floor((BERTH.x - 77) / TILE_SIZE); x < (BERTH.x + 77) / TILE_SIZE; x++) {
      mask[y][x] = false;
    }
  }
  return mask;
}

function ellipseLand(x: number, y: number): boolean {
  const nx = (x - 36) / 28.4;
  const ny = (y - 22.4) / 16.6;
  const n = valueNoise(x * 0.16, y * 0.16);
  const n2 = valueNoise(x * 0.31 + 12, y * 0.31 + 5);
  let d = nx * nx + ny * ny;
  d += (n - 0.5) * 0.32 + (n2 - 0.5) * 0.14;
  return d < 1;
}

const RIDGE_ROWS = [
  [-2, 2], [-4, 3], [-5, 5], [-6, 5], [-6, 6], [-5, 6],
  [-6, 5], [-5, 5], [-4, 4], [-2, 4], [1, 3],
] as const;

function classifyTerrain(land: boolean[][]): Terrain[][] {
  const terrain = grid<Terrain>("deep");
  for (let y = 0; y < MAP_ROWS; y += 1) {
    for (let x = 0; x < MAP_COLS; x += 1) {
      if (!land[y][x]) {
        terrain[y][x] = nearLand(land, x, y, 2) ? "shallow" : "deep";
        continue;
      }
      if (adjacentToWater(land, x, y) || (y > 31 && nearWater(land, x, y, 1))) {
        terrain[y][x] = "sand";
      } else {
        terrain[y][x] = "grass";
      }
    }
  }

  for (let y = 0; y < MAP_ROWS; y += 1) {
    for (let x = 0; x < MAP_COLS; x += 1) {
      const cell = terrain[y][x];
      if (cell !== "grass" && cell !== "sand") continue;
      // Narrow crown, offset shoulders and a tapering eastern spur.
      const edge = RIDGE_ROWS[y - 6];
      if (!edge || x < PEAK.x + edge[0] || x > PEAK.x + edge[1]) continue;
      if (cell === "sand" && y >= 17) continue;
      terrain[y][x] = "mountain";
    }
  }

  return terrain;
}

function nearWater(land: boolean[][], x: number, y: number, radius: number): boolean {
  for (let dy = -radius; dy <= radius; dy += 1) {
    for (let dx = -radius; dx <= radius; dx += 1) {
      if (!landAt(land, x + dx, y + dy)) return true;
    }
  }
  return false;
}

function stampPond(terrain: Terrain[][]): void {
  for (let y = 0; y < MAP_ROWS; y += 1) {
    for (let x = 0; x < MAP_COLS; x += 1) {
      const dx = (x - POND.x) / POND.rx;
      const dy = (y - POND.y) / POND.ry;
      if (dx * dx + dy * dy > 1) continue;
      if (isSolidLand(terrain[y][x])) terrain[y][x] = "pond";
    }
  }
}

function stampStream(terrain: Terrain[][]): void {
  for (let i = 0; i < STREAM.length - 1; i += 1) {
    const a = STREAM[i];
    const b = STREAM[i + 1];
    visitNear(a, b, STREAM_RADIUS + 1, (x, y) => {
      if (distToSegment(x, y, a.x, a.y, b.x, b.y) > STREAM_RADIUS) return;
      if (isSolidLand(terrain[y][x])) terrain[y][x] = "pond";
    });
  }
}

function stampRoutes(terrain: Terrain[][]): void {
  const base = terrain.map(row => row.slice());
  for (const route of ROUTES) {
    for (let i = 0; i < route.points.length - 1; i += 1) {
      stampSegment(terrain, route.points[i], route.points[i + 1], route.kind);
    }
  }
  tidyPaths(terrain, base);

  // Keep the deck rectangular even where the path edges vary in width.
  const crossing = STREAM[3];
  for (let y = crossing.y; y <= crossing.y + 1; y++) {
    for (let x = crossing.x - 2; x <= crossing.x + 2; x++) {
      terrain[y][x] = base[y][x] === "pond" ? "bridge" : "dirt";
    }
  }
}

/** Drops single path cells left by the jittered path width so edges do not end in stray specks. */
function tidyPaths(terrain: Terrain[][], base: Terrain[][]): void {
  const stray: Point[] = [];
  for (let y = 1; y < MAP_ROWS - 1; y += 1) {
    for (let x = 1; x < MAP_COLS - 1; x += 1) {
      const cell = terrain[y][x];
      if (cell !== "dirt" && cell !== "stone") continue;
      const linked = [
        at(terrain, x, y - 1),
        at(terrain, x + 1, y),
        at(terrain, x, y + 1),
        at(terrain, x - 1, y),
      ].filter((t) => t === cell || t === "bridge").length;
      if (linked <= 1 && distToRoutes(x, y) > 0.75) stray.push({ x, y });
    }
  }
  for (const cell of stray) terrain[cell.y][cell.x] = base[cell.y][cell.x];
}

function distToRoutes(x: number, y: number): number {
  let best = Infinity;
  for (const route of ROUTES) {
    for (let i = 0; i < route.points.length - 1; i += 1) {
      const a = route.points[i];
      const b = route.points[i + 1];
      best = Math.min(best, distToSegment(x, y, a.x, a.y, b.x, b.y));
    }
  }
  return best;
}

function stampSegment(terrain: Terrain[][], a: Point, b: Point, kind: PathKind): void {
  visitNear(a, b, PATH_RADIUS + 1, (x, y) => {
    const radius = 0.82 + hash(x, y, 9) * 0.46;
    if (distToSegment(x, y, a.x, a.y, b.x, b.y) > radius) return;
    const cell = terrain[y][x];
    if (cell === "bridge" || cell === "deep" || cell === "shallow" || cell === "dock") return;
    if (cell !== "pond") terrain[y][x] = kind;
  });
}

function stampPlaza(terrain: Terrain[][]): void {
  for (let y = 0; y < MAP_ROWS; y += 1) {
    for (let x = 0; x < MAP_COLS; x += 1) {
      const radius = PLAZA_RADIUS + (hash(x, y, 41) - 0.5) * 0.7;
      if (Math.hypot(x - PLAZA.x, y - PLAZA.y) > radius) continue;
      const cell = terrain[y][x];
      if (isSolidLand(cell)) terrain[y][x] = "stone";
    }
  }
}

function stampForecourt(terrain: Terrain[][]): void {
  const door = doorOf(landmark("castle"));
  // Full paving under both lanterns, narrowing on the last step to the plaza.
  for (let dy = -1; dy <= 5; dy++) {
    const y = door.y + dy;
    const width = dy === 5 ? 1 : 2;
    for (let x = door.x - width; x <= door.x + width; x++) {
      if (!inside(x, y) || inAnyFootprint(x, y)) continue;
      if (isSolidLand(terrain[y][x])) terrain[y][x] = "stone";
    }
  }
}

/** Irregular granite platform at the top of the massif. */
function stampSummit(terrain: Terrain[][]): void {
  for (let y = 0; y < MAP_ROWS; y += 1) {
    for (let x = 0; x < MAP_COLS; x += 1) {
      const radius = SUMMIT_RADIUS + (hash(x, y, 42) - 0.5) * 0.7;
      if (Math.hypot(x - PEAK.x, (y - PEAK.y) * 1.1) > radius) continue;
      if (isSolidLand(terrain[y][x])) terrain[y][x] = "summit";
    }
  }
}

function stampFootprints(terrain: Terrain[][]): void {
  for (const entry of LANDMARKS) {
    for (let y = entry.y; y < entry.y + entry.h; y += 1) {
      for (let x = entry.x; x < entry.x + entry.w; x += 1) {
        if (!inside(x, y)) continue;
        terrain[y][x] = entry.ground;
      }
    }
  }
}

function stampDoors(terrain: Terrain[][]): void {
  for (const entry of LANDMARKS) {
    if (!entry.sprite) continue;
    const door = doorOf(entry);
    const kind: PathKind = entry.id === "castle" ? "stone" : "dirt";
    for (const dx of [-1, 0, 1]) {
      const x = door.x + dx;
      const y = door.y;
      if (!inside(x, y) || inAnyFootprint(x, y)) continue;
      const cell = terrain[y][x];
      if (cell === "deep" || cell === "shallow" || cell === "pond" || cell === "dock" || cell === "summit") continue;
      if (cell === "stone" && kind === "dirt") continue;
      terrain[y][x] = kind;
    }
  }
}

/** Dirt trail under the arch into the clearing; the clearing itself is open, sunlit grass. */
function stampForestPassage(terrain: Terrain[][]): void {
  const gate = landmark("forest");
  const door = doorOf(gate);
  for (let y = 0; y < MAP_ROWS; y += 1) {
    for (let x = 0; x < MAP_COLS; x += 1) {
      if (!inClearing(x, y)) continue;
      if (isSolidLand(terrain[y][x])) terrain[y][x] = "grass";
    }
  }
  for (let y = FOREST_SPOT.y + 1; y <= door.y; y += 1) {
    const cell = terrain[y][door.x];
    if (cell === "grass" || cell === "sand") terrain[y][door.x] = "dirt";
  }
}

function stampPier(terrain: Terrain[][]): void {
  for (let y = PIER.startY; y <= PIER.endY; y += 1) {
    for (let x = PIER.x; x < PIER.x + PIER.w; x += 1) {
      if (inside(x, y) && !inAnyFootprint(x, y)) terrain[y][x] = "dock";
    }
  }
  for (let x = PIER.headFrom; x <= PIER.headTo; x += 1) {
    if (inside(x, PIER.endY)) terrain[PIER.endY][x] = "dock";
  }
}

/** Grass inside the Knowledge Forest that is filled with trees and undergrowth. */
function buildThicket(terrain: Terrain[][]): boolean[][] {
  const thicket = grid(false);
  const gate = landmark("forest");
  const door = doorOf(gate);
  for (let y = 0; y < MAP_ROWS; y += 1) {
    for (let x = 0; x < MAP_COLS; x += 1) {
      if (terrain[y][x] !== "grass" || !inForestMass(x, y)) continue;
      if (inClearing(x, y) || inAnyFootprint(x, y) || y >= door.y) continue;
      // Thicket tiles are unwalkable. Keep a one-tile shoulder beside the
      // dirt lane so the path is not an invisible one-tile corridor.
      if (Math.abs(x - door.x) <= 1 && y < gate.y) continue;
      const nearGate = x >= gate.x - 1 && x <= gate.x + gate.w;
      if (!nearGate && touchesPath(terrain, x, y)) continue;
      thicket[y][x] = true;
    }
  }
  return thicket;
}

interface PaintedCell {
  index: number;
  water: { base: number; offset: number } | null;
}

function paintCell(cell: Terrain, x: number, y: number, terrain: Terrain[][], thicket: boolean[][]): PaintedCell {
  switch (cell) {
    case "deep":
      return animated(Tile.deep, x, y);
    case "shallow":
      return animated(Tile.shallow, x, y);
    case "pond":
      if (y >= RIVER_MOUTH - 2) return animated(ESTUARY + (y - RIVER_MOUTH + 2) * WATER_FRAMES, x, y);
      return animated(Tile.pond, x, y);
    case "sand": {
      const roll = hash(x, y, 4);
      const index = roll < 0.55 ? Tile.sandA : roll < 0.82 ? Tile.sandB : Tile.sandC;
      return { index, water: null };
    }
    case "grass":
      return { index: grassTile(x, y, terrain, thicket), water: null };
    case "dirt":
      return { index: pathTile(terrain, x, y, "dirt"), water: null };
    case "stone":
      return { index: pathTile(terrain, x, y, "stone"), water: null };
    case "mountain":
      return { index: mountainTile(terrain, x, y), water: null };
    case "summit":
      return { index: hash(x, y, 43) < 0.5 ? Tile.summitA : Tile.summitB, water: null };
    case "bridge":
      return { index: bridgeTile(terrain, x, y), water: null };
    case "dock":
      return { index: dockTile(terrain, x, y), water: null };
    default:
      return { index: Tile.deep, water: null };
  }
}

function animated(base: number, x: number, y: number): PaintedCell {
  const offset = Math.floor(hash(x, y, 8) * WATER_FRAMES) % WATER_FRAMES;
  return { index: base + offset, water: { base, offset } };
}

function grassTile(x: number, y: number, terrain: Terrain[][], thicket: boolean[][]): number {
  const roll = hash(x, y, 2);
  const deep = (tx: number, ty: number) => inside(tx, ty) && thicket[ty][tx];
  if (thicket[y][x]) {
    const edge = !deep(x, y - 1) || !deep(x + 1, y) || !deep(x, y + 1) || !deep(x - 1, y);
    if (edge) return Tile.grassForest;
    return roll < 0.45 ? Tile.forestA : roll < 0.85 ? Tile.forestB : Tile.forestRoot;
  }
  if (deep(x, y - 1) || deep(x + 1, y) || deep(x, y + 1) || deep(x - 1, y)) return Tile.grassForest;

  const besidePath =
    touches(terrain, x, y, (cell) => cell === "dirt" || cell === "stone") && !inAnyFootprint(x, y);
  if (besidePath && hash(x, y, 33) < 0.10) return Tile.step;
  if (inWoods(x, y)) return roll < 0.5 ? Tile.grassA : roll < 0.85 ? Tile.grassC : Tile.grassForest;
  if (roll < 0.06) return Tile.grassFlower;
  if (roll < 0.8) return Tile.grassA;
  if (roll < 0.92) return Tile.grassB;
  return Tile.grassC;
}

function pathTile(terrain: Terrain[][], x: number, y: number, kind: "dirt" | "stone"): number {
  const sides = sideMask(terrain, x, y, cell => cell === "grass");
  if (sides) {
    const base = kind === "dirt" ? Tile.dirtEdge : Tile.stoneEdge;
    return base + sides + (hash(x, y, 71) < 0.5 ? 0 : 16);
  }
  const roll = hash(x, y, 5);
  if (kind === "stone") return roll < 0.4 ? Tile.stoneA : roll < 0.75 ? Tile.stoneB : Tile.stoneC;
  return roll < 0.72 ? Tile.dirtA : Tile.dirtB;
}

/** 0 = low slopes, 1 = mid, 2 = high rock around the summit. */
function mountainBand(x: number, y: number): number {
  const d =
    Math.hypot((x - PEAK.x) / MOUNTAIN.rx, (y - PEAK.y) / MOUNTAIN.ry) + (valueNoise(x * 0.5, y * 0.5) - 0.5) * 0.2;
  if (d < 0.45) return 2;
  if (d < 0.74) return 1;
  return 0;
}

function mountainTile(terrain: Terrain[][], x: number, y: number): number {
  const band = mountainBand(x, y);
  const south = at(terrain, x, y + 1);
  const face = [Tile.rockCliff, Tile.ledgeMid, Tile.ledgeHigh][band];
  if (south === "summit") return surfaceTile(band, x, y);
  if (south !== "mountain") return face;
  if (mountainBand(x, y + 1) < band) return face;
  return surfaceTile(band, x, y);
}

function surfaceTile(band: number, x: number, y: number): number {
  const a = hash(x, y, 6) < 0.6;
  if (band === 2) return a ? Tile.rockHighA : Tile.rockHighB;
  if (band === 1) return a ? Tile.rockMidA : Tile.rockMidB;
  return a ? Tile.rockLowA : Tile.rockLowB;
}

/** Adjacent bridge cells share one deck; rails appear only on the outer sides. */
function bridgeTile(terrain: Terrain[][], x: number, y: number): number {
  const bridged = (tx: number, ty: number) => at(terrain, tx, ty) === "bridge";
  const across = isLandish(at(terrain, x - 1, y)) || isLandish(at(terrain, x + 1, y));
  if (across) {
    const north = !bridged(x, y - 1);
    const south = !bridged(x, y + 1);
    if (north && south) return Tile.bridgeH;
    if (north) return Tile.bridgeHN;
    if (south) return Tile.bridgeHS;
    return Tile.bridgeHM;
  }
  const west = !bridged(x - 1, y);
  const east = !bridged(x + 1, y);
  if (west && east) return Tile.bridgeV;
  if (west) return Tile.bridgeVW;
  if (east) return Tile.bridgeVE;
  return Tile.bridgeVM;
}

function dockTile(terrain: Terrain[][], x: number, y: number): number {
  const left = at(terrain, x - 1, y) !== "dock";
  const right = at(terrain, x + 1, y) !== "dock";
  if (left && right) return Tile.dockLR;
  if (left) return Tile.dockL;
  if (right) return Tile.dockR;
  return Tile.dockC;
}

// Bits in reading order mark the four sand quadrants around each vertex.
function beachEdges(terrain: Terrain[][]): IslandData["beach"] {
  const edges: IslandData["beach"] = [];
  for (let y = 1; y < MAP_ROWS; y++) {
    for (let x = 1; x < MAP_COLS; x++) {
      const cells = [terrain[y-1][x-1], terrain[y-1][x], terrain[y][x-1], terrain[y][x]];
      if (cells.every(t => t === "shallow" || t === "deep")) {
        const sea = cells.reduce((bits, t, i) => t === "shallow" ? bits | (1 << i) : bits, 0);
        if ([1, 2, 4, 8, 7, 11, 13, 14].includes(sea)) edges.push({ x, y, index: SEA_BEND + sea });
        continue;
      }
      const mask = cells.reduce((bits, cell, i) => cell === "sand" ? bits | (1 << i) : bits, 0);
      if (!mask || mask === 15) continue;
      const neighbor = cells.find(cell => cell !== "sand");
      if (neighbor !== "shallow" && neighbor !== "grass" && neighbor !== "dirt") continue;
      if (!cells.every(cell => cell === "sand" || cell === neighbor)) {
        const variant = mixedJunctions.findIndex(pattern => pattern.every((cell, i) => cell === cells[i]));
        if (variant >= 0) edges.push({ x, y, index: BEACH_MIXED + variant });
        continue;
      }
      if (mask === 6 || mask === 9) continue;
      const surf = neighbor === "shallow";
      // Leave straight runs of moving foam unobstructed.
      if (surf && [3, 5, 10, 12].includes(mask)) continue;
      edges.push({ x, y, index: (surf ? BEACH_SURF : neighbor === "dirt" ? BEACH_DIRT : BEACH_GRASS) + mask });
    }
  }
  return edges;
}

/** Shore foam on shallows, grassy banks on the pond, and posts under the pier end. */
function overlayIndex(cell: Terrain, x: number, y: number, terrain: Terrain[][]): number {
  if (cell === "sand") {
    const mask = sideMask(terrain, x, y, t => t === "shallow");
    return mask ? Tile.wash + mask : 0;
  }
  const isWater = cell === "shallow" || cell === "deep";
  if (isWater && at(terrain, x, y - 1) === "dock") return Tile.dockPosts;
  if (cell === "deep") {
    const mask = sideMask(terrain, x, y, t => t === "shallow");
    return mask ? Tile.seaEdge + mask : 0;
  }
  if (cell === "shallow") {
    // Pier dock tiles already have wood edge beams — skip foam against them so
    // a white fringe does not appear along the ramp/pier border.
    const mask = sideMask(terrain, x, y, (t) => isLandish(t) && t !== "dock");
    return mask === 0 ? 0 : Tile.foam + mask;
  }
  if (cell === "pond") {
    const mask = sideMask(terrain, x, y, (t) => isLandish(t) && t !== "bridge");
    return mask === 0 ? 0 : Tile.pondBank + mask;
  }
  return 0;
}

function sideMask(terrain: Terrain[][], x: number, y: number, pred: (cell: Terrain | null) => boolean): number {
  let mask = 0;
  if (pred(at(terrain, x, y - 1))) mask |= 1;
  if (pred(at(terrain, x + 1, y))) mask |= 2;
  if (pred(at(terrain, x, y + 1))) mask |= 4;
  if (pred(at(terrain, x - 1, y))) mask |= 8;
  return mask;
}

function placeLandmarks(props: Prop[], blocks: Block[], effects: Effect[]): void {
  for (const entry of LANDMARKS) {
    if (!entry.sprite) continue;
    const spec = BUILDINGS[entry.sprite];
    const left = entry.x * TILE_SIZE;
    const top = entry.y * TILE_SIZE;
    const x = left + spec.w / 2;
    const y = top + spec.h;
    props.push({ key: spec.key, x, y, flip: false });
    for (const rect of spec.blocks) blocks.push({ x: left + rect.x, y: top + rect.y, w: rect.w, h: rect.h });
    if (spec.smoke) effects.push({ kind: "smoke", x: x + spec.smoke.dx, y: y + spec.smoke.dy, depth: y + 4 });
    if (spec.flag) {
      // Mirror the pole centres (two pixels into each flag sprite).
      const offsets = entry.sprite === "castle" ? [spec.flag.dx, -spec.flag.dx - 4] : [spec.flag.dx];
      for (const dx of offsets) effects.push({ kind: "flag", x: x + dx, y: y + spec.flag.dy, depth: y + 4 });
    }
  }
}

function placeSummit(props: Prop[], blocks: Block[], walkable: boolean[][]): void {
  const door = doorOf(landmark("mountain"));
  const x = (door.x + 0.5) * TILE_SIZE;
  const y = door.y * TILE_SIZE;
  // The stair sprite spans three terrain columns. Let the inner post edges
  // define one straight corridor, without tile-sized ledges on the descent.
  for (let row = door.y; row <= door.y + 5; row++) {
    for (let col = door.x - 1; col <= door.x + 1; col++) walkable[row][col] = true;
  }
  props.push({ key: "summit-ridge", x, y: y - 1, flip: false });
  props.push({ key: "summit-stairs", x, y: y + 80, flip: false });
  for (const side of [-1, 1]) {
    const treeX = x + side * 60;
    const treeY = y + (side < 0 ? 31 : 44);
    props.push({ key: "summit-cherry", x: treeX, y: treeY, flip: side > 0 });
    blocks.push({ x: treeX - 6, y: treeY - 13, w: 12, h: 11 });
    const inner = 24 - 5; // Post centre minus half the stone foot.
    blocks.push({ x: side < 0 ? x - 40 : x + inner, y: y - 4, w: 40 - inner, h: 83 });
  }
  props.push({ key: "summit-gate", x, y: y + 79, flip: false });
}

function placeFountain(props: Prop[], blocks: Block[]): void {
  const x = (PLAZA.x + 0.5) * TILE_SIZE;
  const y = (PLAZA.y + 1) * TILE_SIZE - 1;
  props.push({ key: "fountain-0", x, y, flip: false });
  blocks.push({ x: x - 16, y: y - 18, w: 32, h: 16 });
}

/** Layered trees on a staggered grid, undergrowth between them, and a small reading spot. */
function placeForest(terrain: Terrain[][], thicket: boolean[][], props: Prop[], blocks: Block[]): void {
  const gate = landmark("forest");
  const door = doorOf(gate);
  for (let y = 0; y < MAP_ROWS; y += 1) {
    for (let x = 0; x < MAP_COLS; x += 1) {
      if (!thicket[y][x]) continue;
      if (Math.abs(x - FOREST_SPOT.x) <= 2 && Math.abs(y - FOREST_SPOT.y) <= 1) continue;
      const besidePassage = Math.abs(x - door.x) <= 2 && y < gate.y;
      // Keep the dirt lane clear: bushes on the tiles next to the path
      // overhang into the walkway and block the player at the gate.
      const choke = Math.abs(x - door.x) <= 1 && y < gate.y;
      const slot = (x + y * 2) % 3 === 0;
      if (slot && !besidePassage && hash(x, y, 50) < 0.92) {
        const roll = hash(x, y, 51);
        const key = roll < 0.45 ? "tree-forest" : roll < 0.75 ? "tree-forest-tall" : "pine";
        props.push(propAt(key, x, y, hash(x, y, 52) < 0.5));
      } else if (!choke && hash(x, y, 53) < (besidePassage ? 0.9 : 0.35)) {
        props.push(propAt("bush-forest", x, y, hash(x, y, 54) < 0.5));
      }
    }
  }

  // Frame the book with a back row of pines and two broadleaf trees.
  for (const side of [-1, 1]) {
    pushProp(props, blocks, "pine", FOREST_SPOT.x + side, FOREST_SPOT.y - 1, PINE_TRUNK);
    pushProp(props, blocks, "tree-forest", FOREST_SPOT.x + side * 2, FOREST_SPOT.y, TREE_TRUNK, side < 0);
  }
  pushProp(props, blocks, "lectern", FOREST_SPOT.x, FOREST_SPOT.y, { dx: -13, dy: -9, w: 26, h: 9 });
  tryProp(terrain, props, blocks, "bench", FOREST_SPOT.x - 2, FOREST_SPOT.y + 3, { dx: -12, dy: -6, w: 24, h: 6 });
  tryProp(terrain, props, blocks, "lantern", FOREST_SPOT.x + 2, FOREST_SPOT.y + 3, { dx: -3, dy: -4, w: 6, h: 4 });
  for (const [key, x, y] of [
    ["mushroom", CLEARING.x + 2, CLEARING.y + 2],
    ["fern", CLEARING.x - 2, CLEARING.y - 1],
    ["flower-white", CLEARING.x + 2, CLEARING.y - 1],
    ["mushroom", door.x - 2, door.y + 1],
    ["fern", door.x + 3, door.y + 1],
    ["rock-small", door.x - 3, door.y + 2],
  ] as const) {
    tryDecor(terrain, props, key, Math.round(x), Math.round(y));
  }
}

function placeHome(terrain: Terrain[][], props: Prop[], blocks: Block[]): void {
  const home = landmark("home");
  const door = doorOf(home);
  tryProp(terrain, props, blocks, "mailbox", door.x + 2, door.y - 1, { dx: -3, dy: -4, w: 6, h: 4 });
  tryProp(terrain, props, blocks, "garden", home.x + home.w + 1, home.y + 2, { dx: -15, dy: -12, w: 30, h: 12 });

  // Soft greenery around the cottage so it sits in the lawn (door path stays clear).
  tryProp(terrain, props, blocks, "shrub", home.x - 1, home.y + 1, { dx: -6, dy: -6, w: 12, h: 6 });
  tryProp(terrain, props, blocks, "shrub", home.x - 1, home.y + home.h - 2, { dx: -6, dy: -6, w: 12, h: 6 });
  tryProp(terrain, props, blocks, "shrub", home.x + home.w, home.y + 1, { dx: -6, dy: -6, w: 12, h: 6 });
  tryProp(terrain, props, blocks, "fern", home.x - 2, home.y + 2, { dx: -4, dy: -4, w: 8, h: 4 });
  tryProp(terrain, props, blocks, "fern", home.x + home.w + 1, home.y + 3, { dx: -4, dy: -4, w: 8, h: 4 });

  for (const [key, x, y] of [
    ["flower-red", home.x - 1, home.y + 2],
    ["flower-white", home.x - 1, home.y + 3],
    ["flower-yellow", home.x - 2, home.y + home.h - 1],
    ["flower-blue", home.x - 1, door.y],
    ["flower-white", home.x + home.w, home.y + 2],
    ["flower-red", home.x + home.w, home.y + 3],
    ["flower-yellow", home.x + home.w, door.y],
    ["flower-blue", home.x + home.w - 1, door.y],
    ["flower-white", door.x - 2, door.y],
    ["flower-red", door.x + 2, door.y],
  ] as const) {
    tryDecor(terrain, props, key, x, y);
  }
}

function placeCastle(terrain: Terrain[][], props: Prop[], blocks: Block[]): void {
  const door = doorOf(landmark("castle"));
  // Lamps flank the stair approach; foliage is painted onto the castle sprite.
  for (const dx of [-2, 2]) {
    pushProp(props, blocks, "stone-lantern", door.x + dx, door.y + 4, { dx: -5, dy: -5, w: 10, h: 5 });
  }
  tryDecor(terrain, props, "flower-yellow", door.x - 4, door.y + 1);
  tryDecor(terrain, props, "flower-white", door.x + 4, door.y + 1);
}

function placeWorkshop(terrain: Terrain[][], props: Prop[], blocks: Block[]): void {
  const shop = landmark("workshop");
  const door = doorOf(shop);
  tryProp(terrain, props, blocks, "log-stack", shop.x + shop.w, shop.y + shop.h - 1, { dx: -10, dy: -7, w: 20, h: 7 });
  tryProp(terrain, props, blocks, "crate", shop.x + shop.w + 1, shop.y + shop.h - 2, { dx: -7, dy: -7, w: 14, h: 7 });
  tryProp(terrain, props, blocks, "barrel", shop.x - 1, shop.y + shop.h - 2, { dx: -5, dy: -7, w: 10, h: 7 });
  tryProp(terrain, props, blocks, "crate-stack", shop.x + shop.w, shop.y + shop.h - 2, { dx: -8, dy: -8, w: 16, h: 8 });
  tryDecor(terrain, props, "flower-yellow", door.x - 3, door.y);
  tryDecor(terrain, props, "flower-white", door.x + 3, door.y);
}

function placeHarbor(terrain: Terrain[][], props: Prop[], blocks: Block[]): void {
  const end = PIER.endY;
  // Moored clear of the pier head so the hull never covers walkers on the dock.
  props.push({
    key: "sailboat",
    ...BERTH,
    flip: false,
  });
  for (const x of [PIER.headFrom, PIER.headTo]) {
    pushProp(props, blocks, "bollard", x, end, { dx: -3, dy: -4, w: 6, h: 4 });
  }
  const side = PIER.x + PIER.w;
  tryProp(terrain, props, blocks, "crate-stack", side + 1, PIER.startY, { dx: -8, dy: -8, w: 16, h: 8 });
  tryProp(terrain, props, blocks, "barrel", side + 2, PIER.startY + 1, { dx: -5, dy: -7, w: 10, h: 7 });
  tryProp(terrain, props, blocks, "rope", PIER.x - 1, PIER.startY + 1, { dx: -5, dy: -4, w: 10, h: 4 });
  tryProp(terrain, props, blocks, "barrel", PIER.x - 2, PIER.startY, { dx: -5, dy: -7, w: 10, h: 7 });
}

// Only the wood at ground level is solid. Leave the foliage passable behind it.
const TREE_TRUNK: Rect = { dx: -5, dy: -12, w: 10, h: 11 };
const PINE_TRUNK: Rect = { dx: -4, dy: -13, w: 8, h: 11 };

function scatterNature(terrain: Terrain[][], thicket: boolean[][], props: Prop[], blocks: Block[]): void {
  const used = grid(false);
  used[CHEST_TILE.y][CHEST_TILE.x] = true;
  for (const prop of props) {
    const tx = Math.floor(prop.x / TILE_SIZE);
    const ty = Math.floor((prop.y - 1) / TILE_SIZE);
    if (inside(tx, ty)) used[ty][tx] = true;
  }
  for (const entry of LANDMARKS) {
    const rearClearance = entry.id === "workshop" ? 3 : 1;
    for (let y = entry.y - rearClearance; y < entry.y + entry.h + 2; y += 1) {
      for (let x = entry.x - 1; x < entry.x + entry.w + 1; x += 1) {
        if (inside(x, y)) used[y][x] = true;
      }
    }
  }

  for (let y = 1; y < MAP_ROWS - 1; y += 1) {
    for (let x = 1; x < MAP_COLS - 1; x += 1) {
      if (used[y][x] || thicket[y][x] || inClearing(x, y)) continue;
      const cell = terrain[y][x];
      if (cell === "pond" && y < RIVER_MOUTH - 2 && hash(x, y, 11) < 0.26 && !touches(terrain, x, y, (t) => t === "bridge")) {
        props.push(propAt("lily", x, y, hash(x, y, 12) < 0.5));
        continue;
      }

      if (cell === "shallow" && hash(x, y, 13) < 0.035 && touches(terrain, x, y, (t) => t === "sand") && !nearPier(x, y)) {
        props.push(propAt("rock-small", x, y, false));
        continue;
      }

      if (cell === "grass" && touches(terrain, x, y, (t) => t === "pond") && hash(x, y, 14) < 0.4) {
        props.push(propAt("reed", x, y, hash(x, y, 15) < 0.5));
        continue;
      }

      // Keep the inland palm at the grassy edge of the south beach.
      if (cell === "sand" || (cell === "grass" && x === 25 && y === 35)) {
        const westPalm = x === 9 && y === 30;
        if (x === 24 && y === 36) continue;
        if (!westPalm && (nearPier(x, y) || touchesPath(terrain, x, y))) continue;
        const eastCoastPalm = (x === 63 && y === 24) || (x === 62 && y === 31);
        if (westPalm || eastCoastPalm || hash(x, y, 16) < 0.06) {
          const flip = hash(x, y, 17) < 0.5;
          // The curved palm trunk is offset from the sprite centre.
          pushProp(props, blocks, "palm", x, y, { dx: flip ? -1 : -6, dy: -13, w: 7, h: 11 }, flip);
        } else if (hash(x, y, 18) < 0.04) {
          pushProp(props, blocks, "rock-small", x, y, rockBlock(0));
        }
        continue;
      }

      if (cell === "mountain") {
        if (mountainBand(x, y) === 0 && hash(x, y, 20) < 0.1 && !touchesPath(terrain, x, y)) {
          props.push(propAt(hash(x, y, 21) < 0.6 ? "rock-medium" : "rock-large", x, y, false));
        }
        continue;
      }

      if (cell !== "grass") continue;
      if (touchesPath(terrain, x, y)) continue;

      const detail = hash(x, y, 91);
      if (detail < 0.035) {
        props.push(propAt(detail < 0.016 ? "wildflowers" : "pebbles", x, y, hash(x, y, 92) < 0.5));
        continue;
      }

      const flowerChance = valueNoise(x * 0.33, y * 0.33) > 0.72 ? 0.08 : 0.015;
      if (hash(x, y, 23) < flowerChance) {
        props.push(propAt(flowerKey(x, y), x, y, false));
        continue;
      }
      if (hash(x, y, 24) < 0.03) {
        props.push(propAt("shrub", x, y, hash(x, y, 25) < 0.5));
        continue;
      }

      if (nearPond(x, y) || nearBuilding(x, y) || nearForest(x, y)) continue;

      const grove = valueNoise(x * 0.2, y * 0.2);
      const woods = inWoods(x, y) && grove > 0.34 && hash(x, y, 26) < 0.36;
      const pine = nearPeak(x, y) && hash(x, y, 27) < 0.24;
      const meadow = !inWoods(x, y) && grove > 0.74 && hash(x, y, 28) < 0.36;
      const lone = hash(x, y, 29) < 0.01;
      if (!woods && !pine && !meadow && !lone) continue;

      pushProp(props, blocks, treeKey(x, y, pine), x, y, pine ? PINE_TRUNK : TREE_TRUNK, hash(x, y, 30) < 0.5);
    }
  }
}

function flowerKey(x: number, y: number): string {
  const roll = hash(x, y, 31);
  if (roll < 0.28) return "flower-red";
  if (roll < 0.52) return "flower-yellow";
  if (roll < 0.76) return "flower-blue";
  return "flower-white";
}

function treeKey(x: number, y: number, pine: boolean): string {
  if (pine) return "pine";
  const roll = hash(x, y, 33);
  if (roll < 0.2) return "tree-small";
  if (roll < 0.62) return "tree-oak";
  return "tree-oak-dark";
}

/** Use the actual planks under the player's feet, including the wide pier head. */
export function nearbyAnchor(island: IslandData, x: number, y: number): Anchor | null {
  const tile = island.ground[Math.floor(y / TILE_SIZE)]?.[Math.floor(x / TILE_SIZE)];
  let nearest: Anchor | null = null;
  let best = Infinity;
  for (const anchor of island.anchors) {
    if (anchor.id === "harbor") {
      if (tile === Tile.dockL || tile === Tile.dockR || tile === Tile.dockC || tile === Tile.dockLR) return anchor;
      continue;
    }
    const distanceSquared = (x - anchor.x) ** 2 + (y - anchor.y) ** 2;
    if (distanceSquared <= anchor.radius ** 2 && distanceSquared < best) {
      nearest = anchor;
      best = distanceSquared;
    }
  }
  return nearest;
}

function buildAnchors(): Anchor[] {
  return LANDMARKS.map((entry) => {
    const spot = entry.id === "forest" ? { x: FOREST_SPOT.x, y: FOREST_SPOT.y + 1 } : doorOf(entry);
    return {
      id: entry.id,
      name: entry.promptName,
      banner: entry.name + " · " + entry.detail,
      verb: entry.verb,
      x: (spot.x + 0.5) * TILE_SIZE,
      y: (spot.y + 0.5) * TILE_SIZE,
      radius: ANCHOR_RADIUS,
    };
  });
}

function assertReachable(walkable: boolean[][], blocks: Block[], anchors: Anchor[]): void {
  if (!walkable[SPAWN_TILE.y]?.[SPAWN_TILE.x] || tileObstructed(SPAWN_TILE.x, SPAWN_TILE.y, blocks)) {
    throw new Error("Player spawn is blocked.");
  }

  const seen = grid(false);
  const queue: Point[] = [SPAWN_TILE];
  seen[SPAWN_TILE.y][SPAWN_TILE.x] = true;
  let head = 0;
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  while (head < queue.length) {
    const current = queue[head];
    head += 1;
    for (const [dx, dy] of dirs) {
      const x = current.x + dx;
      const y = current.y + dy;
      if (!inside(x, y) || seen[y][x] || !walkable[y][x]) continue;
      if (tileObstructed(x, y, blocks)) continue;
      seen[y][x] = true;
      queue.push({ x, y });
    }
  }

  const targets = [
    ...anchors.map((anchor) => ({ id: anchor.name, x: Math.floor(anchor.x / TILE_SIZE), y: Math.floor(anchor.y / TILE_SIZE) })),
    { id: "pier end", x: PIER.x, y: PIER.endY },
  ];
  const missing = targets.filter((target) => !seen[target.y]?.[target.x]).map((target) => target.id);
  if (missing.length > 0) {
    throw new Error(`Island paths do not reach: ${missing.join(", ")}`);
  }
}

function tileObstructed(x: number, y: number, blocks: Block[]): boolean {
  const cx = x * TILE_SIZE + TILE_SIZE / 2;
  const cy = y * TILE_SIZE + TILE_SIZE / 2;
  return blocks.some((block) => cx >= block.x && cx < block.x + block.w && cy >= block.y && cy < block.y + block.h);
}

/** Places a collidable prop on an open walkable tile that is not part of a path. */
function tryProp(terrain: Terrain[][], props: Prop[], blocks: Block[], key: string, x: number, y: number, block: Rect): void {
  if (!inside(x, y) || inAnyFootprint(x, y)) return;
  const cell = terrain[y][x];
  if (cell !== "grass" && cell !== "sand" && cell !== "summit") return;
  pushProp(props, blocks, key, x, y, block);
}

function tryDecor(terrain: Terrain[][], props: Prop[], key: string, x: number, y: number): void {
  if (!inside(x, y) || inAnyFootprint(x, y)) return;
  if (terrain[y][x] !== "grass") return;
  props.push(propAt(key, x, y, hash(x, y, 55) < 0.5));
}

function pushProp(props: Prop[], blocks: Block[], key: string, tx: number, ty: number, block: Rect, flip = false): void {
  const prop = propAt(key, tx, ty, flip);
  props.push(prop);
  blocks.push({
    x: prop.x + block.dx,
    y: prop.y + block.dy,
    w: block.w,
    h: block.h,
  });
}

function propAt(key: string, tx: number, ty: number, flip: boolean): Prop {
  return {
    key,
    x: tx * TILE_SIZE + TILE_SIZE / 2,
    y: ty * TILE_SIZE + TILE_SIZE - 1,
    flip,
  };
}

function rockBlock(roll: number): Rect {
  if (roll < 0.5) return { dx: -5, dy: -6, w: 10, h: 6 };
  return { dx: -7, dy: -8, w: 14, h: 8 };
}

function nearPier(x: number, y: number): boolean {
  // Include the moored sailboat berth so stray water/sand rocks do not sit on the hull.
  return x >= PIER.headFrom - 3 && x <= PIER.headTo + 12 && y >= PIER.startY - 3 && y <= PIER.endY + 4;
}

function nearPond(x: number, y: number): boolean {
  const dx = (x - POND.x) / (POND.rx + 1.8);
  const dy = (y - POND.y) / (POND.ry + 1.8);
  return dx * dx + dy * dy <= 1;
}

function nearForest(x: number, y: number): boolean {
  return insideEllipse(x, y, { x: FOREST.x, y: FOREST.y, rx: FOREST.rx + 1.5, ry: FOREST.ry + 1.5 });
}

function nearPeak(x: number, y: number): boolean {
  return insideEllipse(x, y, { x: MOUNTAIN.x, y: MOUNTAIN.y, rx: MOUNTAIN.rx + 1.6, ry: MOUNTAIN.ry + 1.4 });
}

function nearBuilding(x: number, y: number): boolean {
  return LANDMARKS.some(
    (entry) => x >= entry.x - 1 && x < entry.x + entry.w + 1 && y >= entry.y - 1 && y < entry.y + entry.h + 2,
  );
}

function inAnyFootprint(x: number, y: number): boolean {
  return LANDMARKS.some((entry) => x >= entry.x && x < entry.x + entry.w && y >= entry.y && y < entry.y + entry.h);
}

function touchesPath(terrain: Terrain[][], x: number, y: number): boolean {
  return touches(terrain, x, y, isPath);
}

function touches(terrain: Terrain[][], x: number, y: number, pred: (cell: Terrain) => boolean): boolean {
  for (let dy = -1; dy <= 1; dy += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      const cell = at(terrain, x + dx, y + dy);
      if (cell && pred(cell)) return true;
    }
  }
  return false;
}

function isPath(cell: Terrain): boolean {
  return cell === "dirt" || cell === "stone" || cell === "bridge" || cell === "dock" || cell === "summit";
}

function isLandish(cell: Terrain | null): boolean {
  return cell !== null && cell !== "deep" && cell !== "shallow" && cell !== "pond";
}

function isSolidLand(cell: Terrain): boolean {
  return cell === "grass" || cell === "sand" || cell === "dirt" || cell === "stone" || cell === "mountain";
}

function adjacentToWater(land: boolean[][], x: number, y: number): boolean {
  return !landAt(land, x, y - 1) || !landAt(land, x + 1, y) || !landAt(land, x, y + 1) || !landAt(land, x - 1, y);
}

function nearLand(land: boolean[][], x: number, y: number, radius: number): boolean {
  for (let dy = -radius; dy <= radius; dy += 1) {
    for (let dx = -radius; dx <= radius; dx += 1) {
      if (landAt(land, x + dx, y + dy)) return true;
    }
  }
  return false;
}

function landAt(land: boolean[][], x: number, y: number): boolean {
  if (!inside(x, y)) return false;
  return land[y][x];
}

function insideEllipse(x: number, y: number, ellipse: { x: number; y: number; rx: number; ry: number }): boolean {
  const dx = (x - ellipse.x) / ellipse.rx;
  const dy = (y - ellipse.y) / ellipse.ry;
  return dx * dx + dy * dy <= 1;
}

function forceRect(mask: boolean[][], x: number, y: number, w: number, h: number, pad: number): void {
  for (let ty = y - pad; ty < y + h + pad; ty += 1) {
    for (let tx = x - pad; tx < x + w + pad; tx += 1) {
      if (inside(tx, ty) && !onOuterFrame(tx, ty)) mask[ty][tx] = true;
    }
  }
}

function forceDisc(mask: boolean[][], cx: number, cy: number, radius: number): void {
  const r2 = radius * radius;
  for (let y = Math.floor(cy - radius); y <= Math.ceil(cy + radius); y += 1) {
    for (let x = Math.floor(cx - radius); x <= Math.ceil(cx + radius); x += 1) {
      if (!inside(x, y) || onOuterFrame(x, y)) continue;
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy <= r2) mask[y][x] = true;
    }
  }
}

function forceSegment(mask: boolean[][], a: Point, b: Point, radius: number): void {
  const steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 2));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    forceDisc(mask, a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, radius);
  }
}

function onOuterFrame(x: number, y: number): boolean {
  return x < 2 || y < 2 || x >= MAP_COLS - 2 || y >= MAP_ROWS - 2;
}

function visitNear(a: Point, b: Point, pad: number, visit: (x: number, y: number) => void): void {
  const minX = Math.max(0, Math.floor(Math.min(a.x, b.x) - pad));
  const maxX = Math.min(MAP_COLS - 1, Math.ceil(Math.max(a.x, b.x) + pad));
  const minY = Math.max(0, Math.floor(Math.min(a.y, b.y) - pad));
  const maxY = Math.min(MAP_ROWS - 1, Math.ceil(Math.max(a.y, b.y) + pad));
  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) visit(x, y);
  }
}

function distToSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const abx = bx - ax;
  const aby = by - ay;
  const len2 = abx * abx + aby * aby;
  const t = len2 === 0 ? 0 : clamp(((px - ax) * abx + (py - ay) * aby) / len2, 0, 1);
  const dx = px - (ax + abx * t);
  const dy = py - (ay + aby * t);
  return Math.hypot(dx, dy);
}

function at(terrain: Terrain[][], x: number, y: number): Terrain | null {
  if (!inside(x, y)) return null;
  return terrain[y][x];
}

function inside(x: number, y: number): boolean {
  return x >= 0 && y >= 0 && x < MAP_COLS && y < MAP_ROWS;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function grid<T>(fill: T): T[][] {
  return Array.from({ length: MAP_ROWS }, () => Array.from({ length: MAP_COLS }, () => fill));
}
