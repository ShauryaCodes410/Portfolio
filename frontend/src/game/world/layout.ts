import type { PlaceId } from "../state/session";
import { TILE_SIZE } from "../constants";
import { BUILDINGS, type BuildingKey } from "../render/artMetrics";

export interface Point {
  x: number;
  y: number;
}

export type PathKind = "dirt" | "stone";
export type GroundKind = "grass" | "sand" | "stone" | "summit";

export interface Landmark {
  id: PlaceId;
  name: string;
  detail: string;
  promptName: string;
  /** Shown in the interaction prompt, e.g. "Explore Projects". */
  verb: string;
  x: number;
  y: number;
  w: number;
  h: number;
  sprite: BuildingKey | null;
  ground: GroundKind;
}

export interface Route {
  kind: PathKind;
  points: Point[];
}

export const PLAZA: Point = { x: 36, y: 22 };
export const PLAZA_RADIUS = 4.1;
export const POND = { x: 22, y: 24, rx: 3.7, ry: 2.65 };
export const STREAM: Point[] = [
  { x: 24, y: 26 },
  { x: 28, y: 27 },
  { x: 31, y: 27 },
  { x: 31, y: 30 },
  { x: 31, y: 33 },
  { x: 29, y: 36 },
  { x: 27, y: 40 },
];

/** Rocky massif in the north-east. Bands rise toward PEAK. */
export const MOUNTAIN = { x: 58, y: 11, rx: 7.4, ry: 6.4 };
export const PEAK: Point = { x: 58, y: 9 };
export const SUMMIT_RADIUS = 2.9;

/** Knowledge Forest: a compact dense wood around a clearing, entered through a root arch. */
export const FOREST = { x: 14, y: 12.4, rx: 6.5, ry: 5.6 };
export const CLEARING = { x: 14, y: 11.6, r: 2.3 };

export const PIER = { x: 40, w: 2, startY: 37, endY: 42, headFrom: 38, headTo: 43 };

export const LANDMARKS: Landmark[] = [
  mark("home", "Home", "About Me", "Home", "Read about me", 15, 28, "cottage", "grass"),
  mark("castle", "Royal Archive", "Projects", "Castle", "Enter Royal Archive", 31, 5, "castle", "grass"),
  mark(
    "workshop",
    "Workshop",
    "Work Experience",
    "Workshop",
    "View work experience",
    52,
    19,
    "workshop",
    "grass",
  ),
  mark(
    "forest",
    "Knowledge Forest",
    "Skills & Learnings",
    "Forest",
    "Explore skills",
    12,
    15,
    "forestGate",
    "grass",
  ),
  mark("mountain", "Summit", "Achievements", "Summit", "View achievements", 56, 5, "shrine", "summit"),
  mark("harbor", "Harbour", "Contact", "Harbour", "Get in touch", PIER.x, PIER.startY, null, "sand"),
];

export const SPAWN_TILE: Point = { x: 17, y: 34 };

export const CHEST_TILE: Point = { x: 27, y: 17 };
/** The interaction spot is inside the forest clearing, beyond the gate. */
export const FOREST_SPOT: Point = { x: 14, y: 10 };

// Half-tile centers keep the shared approach two tiles wide.
const southFork = { x: 36.5, y: 29 };
export const ROUTES: Route[] = [
  { kind: "dirt", points: [{ x: southFork.x, y: 25 }, southFork] },
  link("stone", [{ x: 36, y: 18 }, { x: 36, y: 15 }], "castle"),
  {
    kind: "stone",
    points: [doorOf(landmark("castle")), { x: 41, y: 13 }, { x: 45, y: 13.5 }, { x: 48, y: 14 }],
  },
  link(
    "dirt",
    [
      { x: 48, y: 14 },
      { x: 51, y: 16 },
      { x: 54, y: 16 },
      { x: 58, y: 15 },
      { x: 58, y: 13 },
    ],
    "mountain",
  ),
  { kind: "dirt", points: [{ x: 51, y: 16 }, { x: 49, y: 19 }, { x: 47, y: 23 }] },
  link("dirt", [{ x: 40, y: 22 }, { x: 46, y: 23 }, { x: 51, y: 24 }], "workshop"),
  link("dirt", [{ x: 32, y: 20 }, { x: 26, y: 19.5 }, { x: 19, y: 19.5 }, { x: 16, y: 20 }], "forest"),
  link(
    "dirt",
    [
      southFork,
      { x: 34, y: 30.5 },
      { x: 29, y: 30.5 },
      { x: 26, y: 31 },
      { x: 21, y: 33 },
      { x: 19, y: 34 },
    ],
    "home",
  ),
  link(
    "dirt",
    [
      southFork,
      { x: 37.5, y: 32 },
      { x: 39.5, y: 35.5 },
    ],
    "harbor",
  ),
  link(
    "dirt",
    [
      { x: 12, y: 20 },
      { x: 10.5, y: 24 },
      { x: 10.5, y: 30 },
      { x: 13, y: 33 },
      { x: 15, y: 34 },
    ],
    "home",
  ),
  link(
    "dirt",
    [
      { x: 56, y: 25 },
      { x: 52, y: 29 },
      { x: 48, y: 33 },
      { x: 43, y: 35 },
      { x: 41, y: 35.5 },
    ],
    "harbor",
  ),
];

export function landmark(id: string): Landmark {
  const found = LANDMARKS.find((entry) => entry.id === id);
  if (!found) throw new Error(`Missing landmark ${id}`);
  return found;
}

export function doorOf(entry: Landmark): Point {
  return {
    x: entry.x + Math.floor(entry.w / 2),
    y: entry.y + entry.h,
  };
}

/** Open meadow woods in the west, outside the dense Knowledge Forest. */
export function inWoods(x: number, y: number): boolean {
  return x >= 6 && x <= 30 && y >= 9 && y <= 27;
}

export function inForestMass(x: number, y: number): boolean {
  const dx = (x - FOREST.x) / FOREST.rx;
  const dy = (y - FOREST.y) / FOREST.ry;
  return dx * dx + dy * dy <= 1;
}

export function inClearing(x: number, y: number): boolean {
  return Math.hypot(x - CLEARING.x, (y - CLEARING.y) * 1.15) <= CLEARING.r;
}

function mark(
  id: PlaceId,
  name: string,
  detail: string,
  promptName: string,
  verb: string,
  x: number,
  y: number,
  sprite: BuildingKey | null,
  ground: GroundKind,
): Landmark {
  // The harbour is an open landing at the pier.
  const spec = sprite ? BUILDINGS[sprite] : { w: 0, h: 0 };
  return {
    id,
    name,
    detail,
    promptName,
    verb,
    x,
    y,
    w: spec.w / TILE_SIZE,
    h: spec.h / TILE_SIZE,
    sprite,
    ground,
  };
}

function link(kind: PathKind, points: Point[], id: string): Route {
  return { kind, points: [...points, doorOf(landmark(id))] };
}
