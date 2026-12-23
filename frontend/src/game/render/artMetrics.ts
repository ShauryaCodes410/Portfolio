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
  /** Solid areas in sprite-local pixels, excluding passable overhangs. */
  blocks: readonly LocalRect[];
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
    // Follow the gable and chimney, leaving the lawn beside the walls open.
    blocks: [
      { x: 8, y: 34, w: 64, h: 44 },
      { x: 15, y: 22, w: 50, h: 12 },
      { x: 26, y: 12, w: 39, h: 10 },
      { x: 34, y: 4, w: 12, h: 8 },
      { x: 53, y: 6, w: 12, h: 6 },
    ],
  },
  castle: {
    key: "castle",
    w: 11 * TILE_SIZE,
    h: 8 * TILE_SIZE,
    smoke: null,
    flag: { dx: -74, dy: -81 },
    // The outer towers begin much lower than the central keep.
    blocks: [
      { x: 6, y: 68, w: 164, h: 57 },
      { x: 40, y: 43, w: 96, h: 25 },
      { x: 52, y: 16, w: 72, h: 27 },
      { x: 58, y: 6, w: 10, h: 10 },
      { x: 108, y: 6, w: 10, h: 10 },
      { x: 11, y: 54, w: 10, h: 14 },
      { x: 155, y: 54, w: 10, h: 14 },
    ],
  },
  workshop: {
    key: "workshop",
    // Broader Engineer's Guild footprint; door center stays on the same map tile.
    w: 7 * TILE_SIZE,
    h: 6 * TILE_SIZE,
    // Smoke from the tall forge chimney on the right wing.
    smoke: { dx: 30, dy: -90 },
    flag: null,
    // Leave the ground behind the sloping roof and forge accessible.
    blocks: [
      { x: 6, y: 32, w: 104, h: 62 },
      { x: 17, y: 20, w: 45, h: 12 },
      { x: 26, y: 12, w: 24, h: 8 },
      { x: 76, y: 12, w: 20, h: 20 },
    ],
  },
  forestGate: {
    key: "forest-gate",
    w: 5 * TILE_SIZE,
    h: 4 * TILE_SIZE,
    smoke: null,
    flag: null,
    // The canopy overhangs the approach. Only the trunks and roots are solid.
    blocks: [
      { x: 4, y: 24, w: 18, h: 38 },
      { x: 58, y: 24, w: 18, h: 38 },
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
