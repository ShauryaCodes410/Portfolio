import { TILE_SIZE } from "../constants";

/**
 * How many device pixels back each CSS pixel of the game canvas.
 *
 * Phaser's RESIZE mode sizes the canvas backing store in CSS pixels, so on a
 * phone the browser must upscale it ~2.6x to fill the physical screen. That
 * non-integer upscale makes pixel rows uneven and draws banding lines across
 * tiles. Rendering the game at device resolution instead lets the browser
 * display the canvas 1:1. Capped at 3 for fill rate.
 */
export function renderScale(): number {
  if (typeof window === "undefined") return 1;
  return Math.min(Math.max(window.devicePixelRatio || 1, 1), 3);
}

/**
 * Final Phaser camera.zoom so every world tile covers an integer number of
 * device pixels. Fractional tile widths (common on iPhone DPR 3 with overview
 * zooms like 0.4 → 1.2) draw hairline seams between tiles worldwide.
 */
export function deviceZoom(planZoom: number, dpr: number): number {
  const raw = Math.max(0.05, planZoom) * Math.max(1, dpr);
  const tilePx = Math.max(1, Math.round(raw * TILE_SIZE));
  return tilePx / TILE_SIZE;
}

/** CSS safe-area top inset in pixels (Dynamic Island / notch). */
export function safeAreaTop(): number {
  if (typeof document === "undefined") return 0;
  const raw = getComputedStyle(document.documentElement).getPropertyValue("--safe-top").trim();
  const value = Number.parseFloat(raw);
  return Number.isFinite(value) ? value : 0;
}
