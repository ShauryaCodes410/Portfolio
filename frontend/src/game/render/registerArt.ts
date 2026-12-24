import * as Phaser from "phaser";
import { TILE_SIZE } from "../constants";
import { makeCanvas } from "./canvas";
import { createBuildingCanvases } from "./buildings";
import { createHeroCanvases } from "./hero";
import { createIslandDetails } from "./islandDetails";
import { createNatureCanvases } from "./nature";
import { Tile } from "./tiles";
import { createTilesetCanvas, tileOrigin } from "./tileset";

export function registerArt(scene: Phaser.Scene): void {
  const terrain = createTilesetCanvas();
  addCanvas(scene, "terrain", terrain);
  // Seamless deep-water tiles used to fill any screen area outside the island
  // map, so leftover viewport is ocean — never a flat blue backdrop.
  addCanvas(scene, "ocean-0", createOceanCanvas(terrain, 0));
  addCanvas(scene, "ocean-1", createOceanCanvas(terrain, 1));
  for (const art of [
    ...createIslandDetails(),
    ...createNatureCanvases(),
    ...createBuildingCanvases(),
    ...createHeroCanvases(),
  ]) {
    addCanvas(scene, art.key, art.canvas);
  }
}

/** A 2x2 repeat of the animated deep-water tile, cropped from the terrain sheet. */
function createOceanCanvas(terrain: HTMLCanvasElement, phase: number): HTMLCanvasElement {
  const size = TILE_SIZE * 2;
  const { canvas, ctx } = makeCanvas(size, size);
  const tile = Tile.deep + phase;
  const { x: sx, y: sy } = tileOrigin(tile);
  for (let y = 0; y < 2; y += 1) {
    for (let x = 0; x < 2; x += 1) {
      ctx.drawImage(terrain, sx, sy, TILE_SIZE, TILE_SIZE, x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
    }
  }
  return canvas;
}

function addCanvas(scene: Phaser.Scene, key: string, canvas: HTMLCanvasElement): void {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const texture = scene.textures.addCanvas(key, canvas);
  texture?.setFilter(Phaser.Textures.FilterMode.NEAREST);
}
