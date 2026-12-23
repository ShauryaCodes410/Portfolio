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

/** Tile indexes in the generated terrain sheet. Water frames use index and index + 1. */
export const Tile = {
  deep: 1,
  shallow: 3,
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
  pond: 17,
  rockLowA: 19,
  rockLowB: 20,
  rockCliff: 21,
  rockMidA: 22,
  rockMidB: 23,
  bridgeV: 24,
  bridgeH: 25,
  dirtN: 26,
  dirtE: 27,
  dirtS: 28,
  dirtW: 29,
  dirtNE: 30,
  dirtSE: 31,
  foam: 32,
  dirtSW: 48,
  dirtNW: 49,
  stoneN: 50,
  stoneE: 51,
  stoneS: 52,
  stoneW: 53,
  step: 54,
  stoneNE: 55,
  stoneSE: 56,
  stoneSW: 57,
  stoneNW: 58,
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
} as const;

export const TILE_COUNT = 96;
