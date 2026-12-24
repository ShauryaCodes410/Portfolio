import type { Nearby } from "./state/session";

export type Terrain =
  | "deep"
  | "shallow"
  | "sand"
  | "grass"
  | "dirt"
  | "stone"
  | "pond"
  | "mountain"
  | "summit"
  | "bridge"
  | "dock";

export interface Block {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Prop {
  key: string;
  x: number;
  y: number;
  flip: boolean;
}

/** Interaction and banner share one destination. */
export interface Anchor extends Nearby {
  x: number;
  y: number;
  radius: number;
}

export interface WaterCell {
  x: number;
  y: number;
  base: number;
  offset: number;
}

export interface Effect {
  kind: "flag" | "smoke";
  x: number;
  y: number;
  depth: number;
}

export interface WorldFrame {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface IslandData {
  ground: number[][];
  beach: { x: number; y: number; index: number }[];
  /** Overlay layer: shore foam, pond banks, and pier posts. */
  foam: number[][];
  walkable: boolean[][];
  blocks: Block[];
  props: Prop[];
  anchors: Anchor[];
  water: WaterCell[];
  effects: Effect[];
  spawn: { x: number; y: number };
  /** Land, buildings, and a thin ring of water. Overview zoom fits this, not the whole ocean. */
  frame: WorldFrame;
}
