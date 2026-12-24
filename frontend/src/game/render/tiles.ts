export const TILESET_COLUMNS = 16;

/**
 * Padding baked around every tile in the sheet (its edge pixels replicated
 * outward). Without it, GPU sampling at tile borders bleeds the neighbouring
 * tile's colours and draws grid lines between blocks, which is very visible
 * on high-DPI phones. Phaser is told about the layout in addTilesetImage.
 *
 * Spacing must be >= 2× margin so each tile owns an exclusive extrusion
 * gutter — shared gutters (margin==spacing) let the next atlas tile overwrite
 * the previous tile's edge and show up as hairline seams on iPhone DPR 3.
 */
export const TILE_MARGIN = 2;
export const TILE_SPACING = 4;

/** Tile indexes in the generated terrain sheet. Each water animation occupies one row. */
export const Tile = {
  deep: 176,
  shallow: 192,
  sandA: 5,
  sandB: 6,
  sandC: 7,
  grassA: 8,
  grassB: 9,
  grassC: 10,
  grassForest: 11,
  grassFlower: 12,
  dirtA: 13,
  dirtB: 14,
  stoneA: 15,
  stoneB: 16,
  pond: 208,
  rockLowA: 19,
  rockLowB: 20,
  rockCliff: 21,
  rockMidA: 22,
  rockMidB: 23,
  bridgeV: 24,
  bridgeH: 25,
  foam: 32,
  step: 54,
  rockHighA: 59,
  rockHighB: 60,
  ledgeMid: 61,
  ledgeHigh: 62,
  stoneC: 63,
  summitA: 64,
  summitB: 65,
  dockC: 66,
  dockL: 67,
  dockR: 68,
  dockLR: 69,
  dockPosts: 70,
  forestA: 71,
  forestB: 72,
  forestRoot: 73,
  /** Bridge pieces: H runs east-west, V north-south. N/S/W/E mark which side carries a rail. */
  bridgeHN: 74,
  bridgeHS: 75,
  bridgeHM: 76,
  bridgeVW: 77,
  bridgeVE: 78,
  bridgeVM: 79,
  pondBank: 80,
  // Two sets of sixteen grass-edge masks per path material.
  dirtEdge: 96,
  stoneEdge: 128,
  seaEdge: 160,
  wash: 224,
} as const;

export const WATER_FRAMES = 16;
export const BEACH_GRASS = Tile.wash + WATER_FRAMES * 16;
export const BEACH_SURF = BEACH_GRASS + 16;
export const BEACH_DIRT = BEACH_SURF + 16;
// A junction stores each quadrant in two bits (NW, NE, SW, SE).
export const BEACH_MIXED = BEACH_DIRT + 16;
export const beachMaterials = ["sand", "grass", "dirt", "shallow"] as const;
export const mixedJunctions = Array.from({ length: 256 }, (_, code) =>
  [0, 2, 4, 6].map(shift => beachMaterials[(code >> shift) & 3])
).filter(cells => cells.includes("sand") && new Set(cells).size >= 3);
export const SEA_BEND = BEACH_MIXED + mixedJunctions.length;
export const ESTUARY = SEA_BEND + 16;
export const TILE_COUNT = ESTUARY + 2 * WATER_FRAMES;
