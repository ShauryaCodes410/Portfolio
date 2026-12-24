export type Ctx = CanvasRenderingContext2D;

export function makeCanvas(width: number, height: number): {
  canvas: HTMLCanvasElement;
  ctx: Ctx;
} {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("2D canvas is unavailable");
  ctx.imageSmoothingEnabled = false;
  return { canvas, ctx };
}

export function fill(ctx: Ctx, x: number, y: number, w: number, h: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function dot(ctx: Ctx, x: number, y: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, 1, 1);
}

export function fillCircle(ctx: Ctx, cx: number, cy: number, radius: number, color: string): void {
  const r2 = radius * radius;
  const minX = Math.floor(cx - radius);
  const maxX = Math.ceil(cx + radius);
  const minY = Math.floor(cy - radius);
  const maxY = Math.ceil(cy + radius);
  ctx.fillStyle = color;
  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      if (dx * dx + dy * dy <= r2) ctx.fillRect(x, y, 1, 1);
    }
  }
}

/**
 * Adds a one-pixel outline around every opaque pixel. Semi-transparent shadow
 * pixels count as empty, so ground shadows stay soft while silhouettes stay crisp.
 */
export function outline(ctx: Ctx, color: string): void {
  const { width, height } = ctx.canvas;
  const image = ctx.getImageData(0, 0, width, height);
  const data = image.data;
  const solid = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < width && y < height && data[(y * width + x) * 4 + 3] >= 160;
  const edge: number[] = [];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (solid(x, y)) continue;
      if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)) edge.push(x, y);
    }
  }
  ctx.fillStyle = color;
  for (let i = 0; i < edge.length; i += 2) ctx.fillRect(edge[i], edge[i + 1], 1, 1);
}

export function shadow(ctx: Ctx, cx: number, cy: number, rx: number, ry: number): void {
  const minX = Math.floor(cx - rx);
  const maxX = Math.ceil(cx + rx);
  const minY = Math.floor(cy - ry);
  const maxY = Math.ceil(cy + ry);
  ctx.fillStyle = "rgba(18, 32, 24, 0.35)";
  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const dx = (x + 0.5 - cx) / rx;
      const dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) ctx.fillRect(x, y, 1, 1);
    }
  }
}

export function steppedRoof(
  ctx: Ctx,
  left: number,
  top: number,
  width: number,
  height: number,
  color: string,
  shade: string,
): void {
  for (let row = 0; row < height; row += 1) {
    const inset = Math.floor(((height - row) / height) * (width * 0.42));
    const y = top + row;
    const w = Math.max(2, width - inset * 2);
    fill(ctx, left + inset, y, w, 1, color);
    dot(ctx, left + inset + w - 1, y, shade);
    if (row % 4 === 3) dot(ctx, left + inset + 2, y, shade);
  }
}
