import { TILE_SIZE } from "../constants";

export interface Offset {
  dx: number;
  dy: number;
}

/** Collision rectangle in sprite-local pixels, measured from the sprite's top-left corner. */
export interface LocalRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface BuildingSpec {
  key: string;
  w: number;
  h: number;
  smoke: Offset | null;
  flag: Offset | null;
  /** Defaults to the whole footprint, inset by two pixels. */
  blocks?: readonly LocalRect[];
}

export const BUILDINGS = {
  cottage: {
    key: "cottage",
    // ~25% wider than the previous 4-tile cottage; door center stays at the same map tile.
    w: 5 * TILE_SIZE,
    h: 5 * TILE_SIZE,
    // Chimney on the right roof slope (relative to sprite bottom-center).
    smoke: { dx: 18, dy: -74 },
    flag: null,
  },
  castle: {
    key: "castle",
    w: 9 * TILE_SIZE,
    h: 8 * TILE_SIZE,
    smoke: null,
    // Pennant on the left watchtower (relative to the sprite bottom-center).
    flag: { dx: -65, dy: -72 },
    // Use the solid building footprint, including the gate and stairs.
  },
  workshop: {
    key: "workshop",
    // Broader Engineer's Guild footprint; door center stays on the same map tile.
    w: 7 * TILE_SIZE,
    h: 6 * TILE_SIZE,
    // Smoke from the tall forge chimney on the right wing.
    smoke: { dx: 30, dy: -90 },
    flag: null,
  },
  forestGate: {
    key: "forest-gate",
    w: 5 * TILE_SIZE,
    h: 4 * TILE_SIZE,
    smoke: null,
    flag: null,
    // Only the two trunks collide; the 32 px passage between them stays open.
    blocks: [
      { x: 2, y: 4, w: 20, h: 58 },
      { x: 58, y: 4, w: 20, h: 58 },
    ],
  },
  shrine: {
    key: "shrine",
    w: 5 * TILE_SIZE,
    h: 5 * TILE_SIZE,
    smoke: null,
    flag: null,
    blocks: [
      { x: 4, y: 8, w: 72, h: 50 },
      { x: 10, y: 58, w: 60, h: 18 },
    ],
  },
} as const satisfies Record<string, BuildingSpec>;

export type BuildingKey = keyof typeof BUILDINGS;
