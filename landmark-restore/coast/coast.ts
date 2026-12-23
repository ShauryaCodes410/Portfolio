import Phaser from "phaser";
import { TILE_SIZE as S, WORLD_HEIGHT, WORLD_WIDTH } from "../constants";
import { hash, valueNoise } from "../world/hash";
import { makeCanvas } from "./canvas";
import { Tile } from "./tiles";

const FRAMES = 24;
const PERIOD = 4200;
const STRIDE = S + 2;
const COLUMNS = 96;

function sea(tile: number) {
  return tile >= Tile.deep && tile <= Tile.shallow + 1;
}

function dock(tile: number) {
  return tile >= Tile.dockC && tile <= Tile.dockLR;
}

// Sample signed distance at tile centres, treating the pier as open water.
// Interpolating these samples rounds corners without changing the walkable map.
function distances(ground: number[][]) {
  // Continue the beach underneath the landward end of the pier.
  const ocean = ground.map(row => {
    const pierOverWater = row.some((tile, x) => dock(tile) && (sea(row[x - 1]) || sea(row[x + 1])));
    return row.map(tile => sea(tile) || (pierOverWater && dock(tile)));
  });
  return ocean.map((row, y) => row.map((wet, x) => {
    let nearest = 5;
    for (let j = -4; j <= 4; j++) {
      for (let i = -4; i <= 4; i++) {
        const other = ocean[y + j]?.[x + i];
        if (other === undefined || other === wet) continue;
        nearest = Math.min(nearest, Math.hypot(i, j));
      }
    }
    return (wet ? -1 : 1) * (nearest - 0.5) * S;
  }));
}

function sample(field: number[][], x: number, y: number) {
  const u = (x + 0.5) / S - 0.5;
  const v = (y + 0.5) / S - 0.5;
  const i = Math.floor(u), j = Math.floor(v);
  const row = (k: number) => {
    const left = field[k]?.[i] ?? -72;
    return left + ((field[k]?.[i + 1] ?? -72) - left) * (u - i);
  };
  return row(j) * (1 - v + j) + row(j + 1) * (v - j);
}

function texture(scene: Phaser.Scene, key: string, canvas: HTMLCanvasElement) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const result = scene.textures.addCanvas(key, canvas);
  if (!result) throw Error("Could not create " + key);
  result.setFilter(Phaser.Textures.FilterMode.NEAREST);
  return result;
}

export function drawCoast(scene: Phaser.Scene, ground: number[][], still: boolean) {
  const field = distances(ground);
  const shelf = makeCanvas(WORLD_WIDTH, WORLD_HEIGHT);
  const pixels = shelf.ctx.createImageData(WORLD_WIDTH, WORLD_HEIGHT);
  const beach: { x: number; y: number }[] = [];
  for (const [ty, row] of ground.entries()) {
    for (const [tx, tile] of row.entries()) {
      if (dock(tile) || Math.abs(field[ty][tx]) > 56) continue;
      const wet = sea(tile);
      if (Math.abs(field[ty][tx]) < 18) beach.push({ x: tx * S, y: ty * S });
      if (!wet) continue;
      for (let y = ty * S; y < (ty + 1) * S; y++) {
        for (let x = tx * S; x < (tx + 1) * S; x++) {
          const distance = -sample(field, x, y);
          const noise = valueNoise(x / 31, y / 25) - 0.5;
          const depth = Math.min(1, Math.max(0, (distance + noise * 10) / 52));
          const shimmer = hash(Math.floor(x / 5), y, 8) > 0.988 ? 26 : 0;
          const p = (y * WORLD_WIDTH + x) * 4;
          pixels.data[p] = 63 - depth * 41 + shimmer;
          pixels.data[p + 1] = 173 - depth * 104 + shimmer;
          pixels.data[p + 2] = 190 - depth * 68 + shimmer;
          pixels.data[p + 3] = 255 * Math.min(1, (1 - depth) * 4);
        }
      }
    }
  }
  shelf.ctx.putImageData(pixels, 0, 0);
  texture(scene, "shelf", shelf.canvas);
  scene.add.image(0, 0, "shelf").setOrigin(0).setDepth(1);

  // Pack only shoreline tiles. At runtime the tide just selects a frame.
  const count = still ? 1 : FRAMES;
  const sheet = makeCanvas(COLUMNS * STRIDE, Math.ceil(beach.length * count / COLUMNS) * STRIDE);
  const data = sheet.ctx.createImageData(sheet.canvas.width, sheet.canvas.height);
  const offsets = beach.map((_, index) => Array.from({ length: count }, (_, f) => {
    const id = index * count + f;
    return { x: (id % COLUMNS) * STRIDE + 1, y: Math.floor(id / COLUMNS) * STRIDE + 1 };
  }));
  beach.forEach(({ x, y }, index) => {
    const wet = sea(ground[y / S][x / S]);
    for (let j = 0; j < S; j++) {
      for (let i = 0; i < S; i++) {
        const u = x + i, v = y + j;
        const d = sample(field, u, v) + (valueNoise(u / 12, v / 12) - 0.5) * 4;
        if (d < -7 || d > 7) continue;
        const phase = u * 0.034 + v * 0.046 + valueNoise(u / 46, v / 46) * 4;
        const grain = hash(u, v, 3);
        for (let f = 0; f < count; f++) {
          const wave = Math.sin(phase + Math.PI * 2 * f / count);
          const edge = d - 1 - 2.3 * wave + (grain - 0.5) * 0.85;
          let color = 0;
          if (Math.abs(edge) < 0.78) color = grain > 0.16 ? 0xf2fff3 : 0xb1e8dc;
          else if (edge < 0) {
            if (edge < -5 && wet) continue;
            color = edge > -2.4 ? 0x88d0cb : 0x4bb1bd;
            if (grain > 0.96 && edge > -4) color = 0xdaf6e7;
          } else if (edge < 2.2 && d < 4.4) color = 0xdcb781;
          else if (wet) color = 0xefd3a0;
          else continue;
          const origin = offsets[index][f];
          const p = ((origin.y + j) * sheet.canvas.width + origin.x + i) * 4;
          data.data[p] = color >> 16;
          data.data[p + 1] = (color >> 8) & 255;
          data.data[p + 2] = color & 255;
          data.data[p + 3] = 255;
        }
      }
    }
  });
  sheet.ctx.putImageData(data, 0, 0);
  const atlas = texture(scene, "surf", sheet.canvas);
  const strips = beach.map(({ x, y }, index) => {
    offsets[index].forEach((origin, f) => atlas.add(index * count + f, 0, origin.x, origin.y, S, S));
    return scene.add.image(x, y, "surf", index * count).setOrigin(0).setDepth(1.5);
  });
  let previous = 0;
  return (time: number) => {
    const frame = Math.floor((time % PERIOD) * count / PERIOD);
    if (frame === previous) return;
    previous = frame;
    strips.forEach((strip, index) => strip.setFrame(index * count + frame));
  };
}

