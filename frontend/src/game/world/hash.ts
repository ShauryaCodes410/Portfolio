/** Deterministic 0..1 hash so the island stays the same on every load. */
export function hash(x: number, y: number, salt = 0): number {
  let n =
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(salt | 0, 1440672139);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function fade(t: number): number {
  return t * t * (3 - 2 * t);
}

export function valueNoise(x: number, y: number): number {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const tx = fade(x - x0);
  const ty = fade(y - y0);
  const v00 = hash(x0, y0, 99);
  const v10 = hash(x0 + 1, y0, 99);
  const v01 = hash(x0, y0 + 1, 99);
  const v11 = hash(x0 + 1, y0 + 1, 99);
  const ix0 = v00 + (v10 - v00) * tx;
  const ix1 = v01 + (v11 - v01) * tx;
  return ix0 + (ix1 - ix0) * ty;
}
