import { safeAreaTop } from "../render/renderScale";
import type { WorldFrame } from "../types";

export type CameraMode = "overview" | "follow";

export interface CameraViewport {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface CameraPlan {
  mode: CameraMode;
  /** Camera zoom. Half steps keep world tiles on whole screen pixels. */
  zoom: number;
  /** World point kept at the middle of the overview. Unused while following. */
  focusX: number;
  focusY: number;
  /**
   * Pixel rect the camera renders into. On mobile, overview gets a rect
   * fitted to the island frame's aspect ratio so the ocean stays inside a
   * framed chart in map mode; on desktop the viewport is the full screen
   * and the ocean covers it edge to edge. Follow always uses full screen.
   */
  viewport: CameraViewport;
}

const NARROW_WIDTH = 860;
const NARROW_HEIGHT = 540;

/** Phone / short viewports — iPhone seam fixes apply only here. */
export function isNarrowView(viewWidth: number, viewHeight: number): boolean {
  return viewWidth < NARROW_WIDTH || viewHeight < NARROW_HEIGHT;
}

/**
 * Desktop and tablet landscape: fit the island, not the surrounding ocean.
 * Narrow or short viewports follow the player until the map button is opened.
 */
export function planCamera(
  viewWidth: number,
  viewHeight: number,
  frame: WorldFrame,
  mapOpen: boolean,
): CameraPlan {
  const focusX = frame.x + frame.w / 2;
  const focusY = frame.y + frame.h / 2;
  const narrow = isNarrowView(viewWidth, viewHeight);
  const full: CameraViewport = { x: 0, y: 0, w: viewWidth, h: viewHeight };

  if (narrow && !mapOpen) {
    return { mode: "follow", zoom: followZoom(viewWidth, viewHeight), focusX, focusY, viewport: full };
  }

  if (!narrow) {
    // Desktop overview / map mode: full-screen camera, ocean covering the
    // whole screen edge to edge, island fitted inside it. (Unchanged desktop.)
    // Reserve the banner's extra height above the castle spires.
    const headroom = 34;
    const zoom = overviewZoom(viewWidth, viewHeight - headroom, frame, false);
    return {
      mode: "overview",
      zoom,
      focusX,
      focusY: focusY - headroom / (2 * zoom),
      viewport: full,
    };
  }

  // Mobile overview / map mode: size the camera viewport to the island
  // frame's own aspect ratio (with a margin for the notch).
  // The ocean is clipped to this rect by the camera, so on a tall phone the
  // map reads as a framed chart instead of an island floating in an endless
  // sea.
  const inset = Math.ceil(safeAreaTop());
  const margin = 18;
  // Leave a clear band for Walk on short screens without shifting tall maps.
  const safeBottom = typeof document === "undefined" ? 0 :
    parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--safe-bottom")) || 0;
  const bottom = 68 + safeBottom;
  const availW = Math.max(1, viewWidth - margin * 2);
  const availH = Math.max(1, viewHeight - inset - margin - bottom);
  const aspect = frame.w / frame.h;
  let viewportW = availW;
  let viewportH = viewportW / aspect;
  if (viewportH > availH) {
    viewportH = availH;
    viewportW = viewportH * aspect;
  }
  const viewport: CameraViewport = {
    x: Math.round((viewWidth - viewportW) / 2),
    y: Math.round(Math.min(inset + (viewHeight - inset - viewportH) / 2, viewHeight - bottom - viewportH)),
    w: Math.round(viewportW),
    h: Math.round(viewportH),
  };
  // Aspect-matched phone chart: never overscan — that crops shore/foam lines.
  return {
    mode: "overview",
    zoom: overviewZoom(viewport.w, viewport.h, frame, true),
    focusX,
    focusY,
    viewport,
  };
}

function overviewZoom(viewWidth: number, viewHeight: number, frame: WorldFrame, tight: boolean): number {
  const fit = Math.min(viewWidth / frame.w, viewHeight / frame.h);
  // Keep the full northern ridge inside the view, including on short screens.
  const scale = fit * (tight ? 0.97 : 1);
  return Math.max(0.05, Math.floor(scale * 20) / 20);
}

function followZoom(viewWidth: number, viewHeight: number): number {
  const span = Math.min(viewWidth, viewHeight);
  // Zoomed out on mobile: ~12 tiles across the short side on a phone,
  // ~15 on a small tablet. Half-step zooms still land world tiles on
  // whole screen pixels (16 * 2 = 32), so the art stays crisp.
  const tiles = span < 520 ? 12 : span < 900 ? 15 : 16;
  const fit = span / (tiles * 16);
  return Math.max(1.5, Math.min(4, Math.round(fit * 2) / 2));
}
