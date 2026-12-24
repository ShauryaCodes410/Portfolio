import * as Phaser from "phaser";
import { isNarrowView, planCamera } from "../camera/planCamera";
import { viewMode } from "../camera/viewMode";
import { MAP_COLS, MAP_ROWS, SEA, SEA_DEEP, TILE_SIZE, WORLD_HEIGHT, WORLD_WIDTH } from "../constants";
import { inputBus } from "../input/inputBus";
import { registerArt } from "../render/registerArt";
import { deviceZoom, renderScale } from "../render/renderScale";
import { TILE_MARGIN, TILE_SPACING, Tile, WATER_FRAMES } from "../render/tiles";
import { type Facing } from "../render/hero";
import { session, type Phase } from "../state/session";
import type { Block, IslandData } from "../types";
import { buildIsland, nearbyAnchor } from "../world/islandMap";
import { hash } from "../world/hash";
import { PEAK, PIER, STREAM } from "../world/layout";
import { createWildlife } from "./wildlife";
import { worldEvents } from "../world/worldEvents";

const SPEED = 112;
const WATER_FRAME_MS = 320;
const FEET_W = 10;
const FEET_H = 6;
const FOLLOW_OFFSET_Y = 14;

function cameraPose(camera: Phaser.Cameras.Scene2D.Camera) {
  const { x, y, width, height, zoom, scrollX, scrollY } = camera;
  return { x, y, width, height, zoom, cx: scrollX + width / 2, cy: scrollY + height / 2 };
}

type CameraPose = ReturnType<typeof cameraPose>;

export class IslandScene extends Phaser.Scene {
  private island!: IslandData;
  private wildlife!: ReturnType<typeof createWildlife>;
  private oceans: Phaser.GameObjects.TileSprite[] = [];
  private follow: { x: number; y: number } | null = null;
  private velocity = { x: 0, y: 0 };
  private stride = 0;
  private panelPaused = false;
  private mapFrame!: Phaser.GameObjects.Graphics;
  /** Device pixels per CSS pixel; the game is sized in device pixels. */
  private viewScale = 1;
  private ground!: Phaser.Tilemaps.TilemapLayer;
  private player!: Phaser.GameObjects.Sprite;
  private facing: Facing = "down";
  private faceLeft = false;
  private moving = false;
  private waving = false;
  private waterFrame = 0;
  private waterPhase = 0;
  private washTiles: { tile: Phaser.Tilemaps.Tile; base: number; offset: number }[] = [];
  private petals: { leaf: Phaser.GameObjects.Rectangle; x: number; y: number; period: number }[] = [];
  private effectTime = 0;
  private boat?: { sprite: Phaser.GameObjects.Sprite; waterline: number };
  private ripples: {
    crest: Phaser.GameObjects.Image;
    x: number; y: number; dx: number; dy: number;
    phase: number; period: number; lake: boolean;
  }[] = [];
  private waterClock = 0;
  private reduceMotion = false;
  private effects: Phaser.GameObjects.Sprite[] = [];
  private unsubscribeView: (() => void) | null = null;
  private unsubscribeSession: (() => void) | null = null;
  private lastPhase: Phase | null = null;
  private transition: { from: CameraPose; to: CameraPose; elapsed: number; duration: number } | null = null;
  private keys: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
    w: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
  } | null = null;

  constructor() {
    super("island");
  }

  create(): void {
    this.viewScale = renderScale();
    this.reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.cameras.main.setBackgroundColor(SEA);
    registerArt(this);
    // Endless ocean behind the map: any viewport area not covered by the
    // island (ultrawide, tall phones, camera edges) is water, not flat blue.
    // Cache both phases. TileSprite.setTexture reallocates its backing canvas.
    this.oceans = [0, 1].map(phase => this.add
      .tileSprite(0, 0, 16, 16, "ocean-" + phase)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setVisible(phase === 0)
      .setDepth(-10));
    this.island = buildIsland();
    // Wooden border drawn around the overview camera viewport (map mode);
    // hidden while following the player. Scroll-factor 0 pins it to the
    // viewport's own top-left corner.
    this.mapFrame = this.add.graphics().setScrollFactor(0).setDepth(999).setVisible(false);
    this.drawTerrain();
    this.spawnProps();
    this.spawnPlayer();
    this.wildlife = createWildlife(this, this.reduceMotion);
    this.bindInput();
    // Begin the automatic intro zoom from the island overview.
    this.lastPhase = null;
    this.configureCamera();
    this.unsubscribeView = viewMode.subscribe((open) => {
      this.player.setVisible(!open);
      if (open) {
        inputBus.clear();
        this.velocity.x = this.velocity.y = this.stride = 0;
        session.setNearby(null);
      }
      this.applyCamera();
    });
    this.unsubscribeSession = session.subscribe(() => this.onSession());
    this.onSession();
    this.scale.on("resize", this.applyCamera, this);
    // Game.destroy() can destroy a scene without first shutting it down.
    // Remove both hooks on the first event so a restart cannot leak listeners.
    const { SHUTDOWN, DESTROY, RENDER } = Phaser.Scenes.Events;
    this.events.on(RENDER, this.positionPrompt, this);
    const cleanup = () => {
      this.events.off(RENDER, this.positionPrompt, this);
      this.events.off(SHUTDOWN, cleanup);
      this.events.off(DESTROY, cleanup);
      this.scale.off("resize", this.applyCamera, this);
      this.unsubscribeView?.();
      this.unsubscribeSession?.();
      this.unsubscribeView = null;
      this.unsubscribeSession = null;
      inputBus.clear();
      session.setNearby(null);
    };
    this.events.once(SHUTDOWN, cleanup);
    this.events.once(DESTROY, cleanup);
  }

  update(time: number, delta: number): void {
    const step = Math.min(delta, 48);
    this.movePlayer(step);
    this.updateCamera(step);
    if (this.player.depth !== this.player.y) this.player.setDepth(this.player.y);
    this.syncHero(time);
    this.animateWater(step);
    this.effectTime += step;
    this.animateEffects(this.effectTime);
    this.wildlife.update(this.effectTime, step, this.player);
    const { x, y } = this.player;
    const canInteract = !viewMode.isMapOpen() && !this.transition && session.canMove();
    session.setNearby(canInteract ? this.wildlife.nearby(x, y) ?? nearbyAnchor(this.island, x, y) : null);
    // Keep the last rendered island behind the parchment. A resize wakes
    // one frame so the canvas still covers the viewport after rotation.
    if (session.getSnapshot().panel && !this.game.isPaused) {
      this.panelPaused = true;
      this.game.pause();
    }
  }

  private resumeIsland(): void {
    if (!this.panelPaused) return;
    this.panelPaused = false;
    this.game.resume();
  }

  private updateCamera(delta: number): void {
    const camera = this.cameras.main;
    if (this.transition) {
      this.advanceTransition(delta);
    } else if (this.follow) {
      // Keep fractional motion in the simulation. Rounding the feedback
      // position each frame makes slow follow stall at high refresh rates.
      const amount = this.reduceMotion ? 1 : -Math.expm1(-delta / 58);
      this.follow.x += (this.player.x - this.follow.x) * amount;
      this.follow.y += (this.player.y - this.follow.y) * amount;
      // Ease the view up on the summit steps, keeping the player above the lower edge.
      const halfHeight = camera.height / (2 * camera.zoom);
      const distance = Math.abs(this.follow.x - (PEAK.x + 0.5) * TILE_SIZE);
      const approach = Phaser.Math.SmoothStep(this.follow.y, 15 * TILE_SIZE, 21 * TILE_SIZE);
      const weight = (1 - approach) * (1 - Phaser.Math.SmoothStep(distance, 32, 128));
      const lift = Math.max(0, Math.min(halfHeight - 32, this.follow.y - halfHeight - 44) - FOLLOW_OFFSET_Y);
      camera.centerOn(this.follow.x, this.follow.y - FOLLOW_OFFSET_Y - lift * weight);
      const zoom = camera.zoom;
      camera.setScroll(Math.round(camera.scrollX * zoom) / zoom, Math.round(camera.scrollY * zoom) / zoom);
    }
    const ocean = this.oceans[this.waterPhase];
    if (ocean.tilePositionX !== camera.scrollX || ocean.tilePositionY !== camera.scrollY) {
      ocean.setTilePosition(camera.scrollX, camera.scrollY);
    }
  }

  /** Desktop keeps plan.zoom × DPR; phones snap so each tile is whole device pixels. */
  private cameraZoom(planZoom: number, overview = false): number {
    const view = this.viewSize();
    if (isNarrowView(view.w, view.h)) {
      // Round down for the framed chart so tile snapping cannot crop its edges.
      if (overview) return Math.max(1, Math.floor(planZoom * this.viewScale * TILE_SIZE)) / TILE_SIZE;
      return deviceZoom(planZoom, this.viewScale);
    }
    return planZoom * this.viewScale;
  };

  private onSession(): void {
    const state = session.getSnapshot();
    if (!state.panel) this.resumeIsland();
    if (state.phase !== this.lastPhase) {
      if (state.phase === "intro") {
        this.player.setPosition(this.island.spawn.x, this.island.spawn.y);
        this.facing = "down";
        this.faceLeft = false;
        this.moving = false;
        inputBus.clear();
        this.resetKeys();
      }
      if (state.phase === "intro") this.waving = true;
      if (state.phase === "play") this.waving = false;
      const animate = !state.introReady && (state.phase === "intro" || this.lastPhase === "intro");
      this.lastPhase = state.phase;
      if (animate && !this.reduceMotion) this.startTransition();
      else this.applyCamera();
    }
    if (!session.canMove()) {
      this.moving = false;
      this.velocity.x = this.velocity.y = this.stride = 0;
      this.resetKeys();
      inputBus.clear();
    }
    // While an overlay is open the game must not swallow keys: Phaser's
    // global capture would preventDefault arrows/WASD, breaking scrolling
    // and Previous/Next in the panels. Restored when the panel closes.
    const keyboard = this.input.keyboard;
    if (keyboard?.manager) {
      const panelOpen = state.panel !== null;
      keyboard.enabled = !panelOpen;
      if (panelOpen) keyboard.disableGlobalCapture();
      else keyboard.enableGlobalCapture();
    }
  }

  private resetKeys(): void {
    if (!this.keys) return;
    for (const key of Object.values(this.keys)) key.reset();
  }

  private drawTerrain(): void {
    const map = this.make.tilemap({
      tileWidth: TILE_SIZE,
      tileHeight: TILE_SIZE,
      width: MAP_COLS,
      height: MAP_ROWS,
    });
    const tileset = map.addTilesetImage("terrain", "terrain", TILE_SIZE, TILE_SIZE, TILE_MARGIN, TILE_SPACING, 0);
    if (!tileset) throw new Error("Terrain tileset failed to register");

    const ground = map.createBlankLayer("ground", tileset, 0, 0, MAP_COLS, MAP_ROWS, TILE_SIZE, TILE_SIZE);
    const shore = map.createBlankLayer("shore", tileset, 0, 0, MAP_COLS, MAP_ROWS, TILE_SIZE, TILE_SIZE);
    if (!ground || !shore) throw new Error("Terrain layers failed to allocate");

    this.washTiles = [];
    for (let y = 0; y < MAP_ROWS; y += 1) {
      for (let x = 0; x < MAP_COLS; x += 1) {
        ground.putTileAt(this.island.ground[y][x], x, y);
        const foam = this.island.foam[y][x];
        if (foam > 0) {
          const tile = shore.putTileAt(foam, x, y);
          if (foam >= Tile.wash && tile) {
            const offset = (x + y) % WATER_FRAMES;
            this.washTiles.push({ tile, base: foam, offset });
            if (!this.reduceMotion) tile.index = foam + offset * 16;
          }
        }
      }
    }

    // Leave the shoreline foam and pond banks clear.
    this.ripples = [];
    if (!this.reduceMotion) {
      for (const { x, y, base } of this.island.water) {
        const lake = base === Tile.pond;
        const river = lake && y >= STREAM[0].y && x >= STREAM[0].x;
        const density = river ? 0.55 : lake ? 0.4 : base === Tile.deep ? 0.18 : 0.115;
        if ((!river && this.island.foam[y][x]) || hash(x, y, 76) > density) continue;
        const cx = (x + 0.5) * TILE_SIZE;
        const cy = y * TILE_SIZE + (river ? 8 : base === Tile.deep ? 6 + Math.floor(hash(x, y, 77) * 5) : 3 + Math.floor(hash(x, y, 77) * 10));
        // Keep the long crests offshore so their tips never cross the beach.
        const wide = base === Tile.deep && hash(x, y, 81) < 0.55;
        const crest = this.add.image(cx, cy, wide ? "sea-crest" : "ripple").setDepth(1).setAlpha(0);
        crest.setScale(lake ? 0.65 : 1, 1).setFlipX(hash(x, y, 80) > 0.5);
        const period = (lake ? 6200 : 4600) + hash(x, y, 79) * 2100;
        let dx = lake ? 6 : wide ? 16 : 6;
        let dy = wide ? -6 : 0;
        if (river) {
          // Follow the local channel, keeping the short glints inside the banks.
          const downstream = STREAM.findIndex((p, i) => i > 0 && (p.y > y || (p.y === y && p.x > x)));
          const next = downstream < 0 ? STREAM.length - 1 : downstream;
          const a = STREAM[next - 1], b = STREAM[next];
          const scale = 6 / Math.hypot(b.x - a.x, b.y - a.y);
          dx = (b.x - a.x) * scale;
          dy = (b.y - a.y) * scale;
        }
        this.ripples.push({ crest, x: cx, y: cy, dx, dy, phase: hash(x, y, 78), period, lake });
      }
    }
    ground.setDepth(0);
    shore.setDepth(2);
    // Half a tile offset puts each transition over a four-tile junction.
    const beach = map.createBlankLayer("beach", tileset, -TILE_SIZE / 2, -TILE_SIZE / 2, MAP_COLS, MAP_ROWS);
    if (beach) {
      for (const { x, y, index } of this.island.beach) beach.putTileAt(index, x, y);
      beach.setDepth(2.5);
    }
    this.ground = ground;
  }

  private spawnProps(): void {
    this.boat = undefined;
    this.petals = [];
    for (const prop of this.island.props) {
      if (prop.key === "castle" || prop.key === "cottage" || prop.key === "workshop") {
        this.add.image(prop.x, prop.y + 10, prop.key + "-footing").setOrigin(0.5, 1).setDepth(3);
      }
      const sprite = this.add.sprite(prop.x, prop.y, prop.key);
      sprite.setOrigin(0.5, 1);
      sprite.setDepth(prop.key === "summit-stairs" ? 3 : prop.y);
      sprite.setFlipX(prop.flip);
      if (prop.key === "fountain-0" && !this.reduceMotion) {
        sprite.anims.create({
          key: "cascade",
          frames: Array.from({ length: 8 }, (_, i) => ({ key: "fountain-" + i })),
          frameRate: 9,
          repeat: -1,
        });
        sprite.play("cascade");
      }
      if (prop.key === "summit-cherry" && !this.reduceMotion) {
        for (let i = 0; i < 4; i++) {
          const leaf = this.add.rectangle(0, 0, 3, 1.6, i % 2 ? 0xffb1a3 : 0xff7583)
            .setDepth(prop.y + 1).setAlpha(0);
          this.petals.push({
            leaf, x: prop.x + (i - 1.5) * 12, y: prop.y - 40 - (i % 3) * 5,
            period: 4300 + i * 410 + (prop.flip ? 320 : 0),
          });
        }
      }
      // Moored ship sits in the water behind anyone on the pier (y-sort would
      // otherwise draw its tall hull over the player).
      if (prop.key === "sailboat") {
        sprite.setDepth(3);
        this.boat = { sprite, waterline: prop.y };
        // One slack line from the right bollard to the stern, behind walkers.
        const postX = (PIER.headTo + 0.5) * TILE_SIZE;
        const postY = (PIER.endY + 1) * TILE_SIZE - 9;
        const span = prop.x - 62 - postX;
        const rope = this.add.graphics().setDepth(postY + 9);
        for (let i = 0; i <= span; i++) {
          const t = i / span;
          const y = Math.round(postY + (prop.y - 28 - postY) * t + 29 * t * (1 - t));
          rope.fillStyle(0x482f25).fillRect(postX + i, y, 1, 3);
          rope.fillStyle(0xdcb574).fillRect(postX + i, y + 1, 1, 1);
        }
      }
    }

    for (const effect of this.island.effects) {
      const key = effect.kind === "flag" ? "flag-0" : "smoke-0";
      const sprite = this.add.sprite(effect.x, effect.y, key);
      sprite.setOrigin(effect.kind === "flag" ? 0 : 0.5, effect.kind === "flag" ? 0 : 0.5);
      sprite.setDepth(effect.depth);
      sprite.setData("kind", effect.kind);
      sprite.setData("baseY", effect.y);
      this.effects.push(sprite);
    }
  }

  private spawnPlayer(): void {
    this.player = this.add.sprite(this.island.spawn.x, this.island.spawn.y, "hero-down-0");
    this.player.setOrigin(0.5, 1);
    this.player.setDepth(this.island.spawn.y);
  }

  private bindInput(): void {
    // Touch-only Safari / some iPhones may omit the keyboard plugin — never
    // crash the scene; the on-screen joystick still drives movement.
    const keyboard = this.input.keyboard;
    if (!keyboard) return;
    const codes = Phaser.Input.Keyboard.KeyCodes;
    this.keys = {
      up: keyboard.addKey(codes.UP),
      down: keyboard.addKey(codes.DOWN),
      left: keyboard.addKey(codes.LEFT),
      right: keyboard.addKey(codes.RIGHT),
      w: keyboard.addKey(codes.W),
      a: keyboard.addKey(codes.A),
      s: keyboard.addKey(codes.S),
      d: keyboard.addKey(codes.D),
    };
    keyboard.addCapture([
      codes.UP,
      codes.DOWN,
      codes.LEFT,
      codes.RIGHT,
      codes.W,
      codes.A,
      codes.S,
      codes.D,
    ]);
  }

  /** Viewport size in CSS pixels (camera plans are made in CSS units). */
  private viewSize(): { w: number; h: number } {
    return { w: this.scale.width / this.viewScale, h: this.scale.height / this.viewScale };
  }

  /** Converts a CSS-pixel viewport rect to device pixels for the camera. */
  private deviceViewport(viewport: { x: number; y: number; w: number; h: number }): {
    x: number;
    y: number;
    w: number;
    h: number;
  } {
    const s = this.viewScale;
    return {
      x: Math.round(viewport.x * s),
      y: Math.round(viewport.y * s),
      w: Math.round(viewport.w * s),
      h: Math.round(viewport.h * s),
    };
  }

  private applyCamera = (): void => {
    this.resumeIsland();
    this.transition = null;
    this.configureCamera();
    this.sizeOcean();
    if (this.lastPhase === "intro") session.showIntro();
  };

  private sizeOcean(from?: CameraPose): void {
    const camera = this.cameras.main;
    // Screen-fixed objects zoom about the viewport centre.
    const w = Math.ceil(Math.max(camera.width / camera.zoom, from ? from.width / from.zoom : 0)) + 4;
    const h = Math.ceil(Math.max(camera.height / camera.zoom, from ? from.height / from.zoom : 0)) + 4;
    const tileScale = isNarrowView(camera.width / this.viewScale, camera.height / this.viewScale) ? 1 : camera.zoom;
    for (const ocean of this.oceans) {
      ocean.setSize(w, h).setPosition((camera.width - w) / 2, (camera.height - h) / 2);
      ocean.setTileScale(tileScale, tileScale);
    }
  }

  private startTransition(): void {
    const camera = this.cameras.main;
    // Start from the current camera pose.
    const from = cameraPose(camera);
    this.transition = null;
    this.configureCamera();
    const to = cameraPose(camera);
    this.sizeOcean(from);
    this.transition = { from, to, elapsed: 0, duration: this.lastPhase === "intro" ? 1450 : 1100 };
    this.mapFrame.setVisible(false);
    this.advanceTransition(0);
  }

  private advanceTransition(delta: number): void {
    const motion = this.transition;
    if (!motion) return;
    motion.elapsed += delta;
    if (motion.elapsed >= motion.duration) {
      this.applyCamera();
      return;
    }

    const { from, to } = motion;
    const camera = this.cameras.main;
    // A player can start walking during the return to mobile follow mode.
    if (this.follow) {
      camera.setZoom(to.zoom);
      camera.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      camera.centerOn(this.player.x, this.player.y - FOLLOW_OFFSET_Y);
      to.cx = camera.scrollX + camera.width / 2;
      to.cy = camera.scrollY + camera.height / 2;
    }

    const progress = motion.elapsed / motion.duration;
    const t = progress * progress * (3 - 2 * progress);
    const mix = (a: number, b: number) => a + (b - a) * t;
    const zoom = mix(from.zoom, to.zoom);
    camera.removeBounds();
    camera.roundPixels = false;
    camera.setViewport(
      Math.round(mix(from.x, to.x)), Math.round(mix(from.y, to.y)),
      Math.round(mix(from.width, to.width)), Math.round(mix(from.height, to.height)),
    );
    // Interpolate in screen space so the hero travels directly to the focus
    // point without swinging out of frame as the zoom changes.
    camera.setZoom(zoom);
    camera.centerOn(mix(from.cx * from.zoom, to.cx * to.zoom) / zoom,
      mix(from.cy * from.zoom, to.cy * to.zoom) / zoom);

    // Keep the backing canvases allocated throughout the move.
    const view = this.viewSize();
    const scale = isNarrowView(view.w, view.h) ? 1 : zoom;
    for (const ocean of this.oceans) {
      ocean.setPosition((camera.width - ocean.width) / 2, (camera.height - ocean.height) / 2);
      if (ocean.tileScaleX !== scale) ocean.setTileScale(scale, scale);
    }
  }

  private configureCamera(): void {
    // Refresh DPR on resize/orientation so iPhone zoom snaps stay correct.
    this.viewScale = renderScale();
    const camera = this.cameras.main;
    const phase = this.lastPhase;
    const view = this.viewSize();
    this.follow = null;
    camera.roundPixels = true;
    if (phase === null) {
      const plan = planCamera(view.w, view.h, this.island.frame, true);
      camera.removeBounds();
      camera.setZoom(this.cameraZoom(plan.zoom, plan.mode === "overview"));
      this.frameViewport(this.deviceViewport(plan.viewport));
      camera.centerOn(plan.focusX, plan.focusY);
      return;
    }
    if (phase === "intro") {
      const playZoom = planCamera(view.w, view.h, this.island.frame, false).zoom;
      const zoom = Math.max(playZoom * 1.5, Math.min(4.5, view.h / 170));
      this.fullViewport();
      camera.removeBounds();
      camera.setZoom(this.cameraZoom(zoom));
      // Leave space for the greeting along the bottom of the viewport.
      camera.centerOn(this.player.x, this.player.y - FOLLOW_OFFSET_Y + Math.min(90, view.h * 0.14) / zoom);
      return;
    }
    const plan = planCamera(view.w, view.h, this.island.frame, viewMode.isMapOpen());
    camera.setZoom(this.cameraZoom(plan.zoom, plan.mode === "overview"));
    if (plan.mode === "overview") {
      camera.removeBounds();
      this.frameViewport(this.deviceViewport(plan.viewport));
      camera.centerOn(plan.focusX, plan.focusY);
      return;
    }
    this.fullViewport();
    camera.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    camera.roundPixels = false;
    this.follow = { x: this.player.x, y: this.player.y };
    this.updateCamera(0);
  }

  /**
   * Confines rendering to the island frame's aspect ratio with a wooden
   * border, on a deep-sea backdrop. Because the camera clips everything to
   * its viewport, the ocean ends at the frame instead of spilling across
   * the whole screen in map mode.
   *
   * The border graphics are scroll-factor 0, but camera zoom still scales
   * them around the viewport centre, so the rect is drawn in pre-zoom
   * coordinates (viewport size divided by zoom) to land exactly on the
   * viewport's edges, with line widths divided by zoom to stay ~constant.
   */
  private frameViewport(viewport: { x: number; y: number; w: number; h: number }): void {
    // Desktop plans hand back the full-screen viewport: render edge to edge
    // with the ocean covering the whole screen and no chart border.
    if (viewport.x <= 1 && viewport.y <= 1 && viewport.w >= this.scale.width - 2 && viewport.h >= this.scale.height - 2) {
      this.fullViewport();
      return;
    }
    const camera = this.cameras.main;
    camera.setViewport(viewport.x, viewport.y, viewport.w, viewport.h);
    camera.setBackgroundColor(SEA_DEEP);
    const zoom = Math.max(camera.zoom, 0.05);
    const w = viewport.w / zoom;
    const h = viewport.h / zoom;
    const x = (viewport.w - w) / 2;
    const y = (viewport.h - h) / 2;
    this.mapFrame.clear();
    this.mapFrame.lineStyle(4 / zoom, 0x6b3f22, 1);
    this.mapFrame.strokeRect(x + 2 / zoom, y + 2 / zoom, w - 4 / zoom, h - 4 / zoom);
    this.mapFrame.lineStyle(2 / zoom, 0xe6b84a, 0.85);
    this.mapFrame.strokeRect(x + 7 / zoom, y + 7 / zoom, w - 14 / zoom, h - 14 / zoom);
    this.mapFrame.setVisible(true);
  }

  private fullViewport(): void {
    this.cameras.main.setViewport(0, 0, this.scale.width, this.scale.height);
    this.cameras.main.setBackgroundColor(SEA);
    this.mapFrame.setVisible(false);
  }

  private movePlayer(delta: number): void {
    if (viewMode.isMapOpen() || !session.canMove()) {
      this.moving = false;
      return;
    }
    const direction = this.readDirection();
    const x = this.player.x;
    const y = this.player.y;
    // Integrate exponential acceleration exactly over the frame. Releasing
    // the controls brakes faster than starting, with under 3px of coast.
    const tau = direction.x || direction.y ? 34 : 18;
    const response = this.reduceMotion ? 1 : -Math.expm1(-delta / tau);
    for (const axis of ["x", "y"] as const) {
      const target = direction[axis] * SPEED;
      const change = (target - this.velocity[axis]) * response;
      const distance = (target * delta - (this.reduceMotion ? 0 : tau * change)) / 1000;
      this.velocity[axis] += change;
      if (!target && Math.abs(this.velocity[axis]) < 1) this.velocity[axis] = 0;
      if (!distance) continue;
      const before = this.player[axis];
      const other = axis === "x" ? "y" : "x";
      this.step(axis, distance, target !== 0 && !direction[other] && !this.velocity[other]);
      if (this.player[axis] === before) this.velocity[axis] = 0;
    }
    const travelled = Math.hypot(this.player.x - x, this.player.y - y);
    this.moving = travelled > 0;
    this.stride = this.moving ? (this.stride + travelled) % 48 : 0;

    if (Math.abs(direction.x) > Math.abs(direction.y)) {
      this.facing = "side";
      this.faceLeft = direction.x < 0;
    } else if (direction.y < 0) {
      this.facing = "up";
    } else if (direction.y > 0) {
      this.facing = "down";
    }
  }

  private step(axis: "x" | "y", distance: number, straight: boolean): void {
    const { x, y, w, h } = this.feet();
    const horizontal = axis === "x";
    const clear = (forward: number, side: number) =>
      !this.blocked(x + (horizontal ? forward : side), y + (horizontal ? side : forward), w, h);
    if (clear(distance, 0)) {
      this.player[axis] += distance;
      return;
    }

    // Obstacles have integer edges. Stop flush against the first edge instead
    // of losing an entire frame of travel when a step falls just past it.
    const start = this.player[axis];
    const sign = Math.sign(distance);
    let edge = sign > 0 ? Math.floor(start + distance) : Math.ceil(start + distance);
    while (sign * (edge - start) > 0) {
      if (clear(edge - start, 0)) {
        this.player[axis] = edge;
        return;
      }
      edge -= sign;
    }

    // A straight approach grazing a corner can slide up to two pixels.
    // Check both legs so the correction cannot cut through an adjacent trunk.
    if (!straight) return;
    for (const side of [-1, 1, -2, 2]) {
      if (clear(0, side) && clear(distance, side)) {
        const other = horizontal ? "y" : "x";
        this.player[other] += Math.sign(side) * Math.min(Math.abs(side), Math.abs(distance));
        return;
      }
    }
  }

  private readDirection(): { x: number; y: number } {
    const touch = inputBus.vector();
    let x = touch.x;
    let y = touch.y;
    const keys = this.keys;
    if (keys) {
      if (keys.left.isDown || keys.a.isDown) x -= 1;
      if (keys.right.isDown || keys.d.isDown) x += 1;
      if (keys.up.isDown || keys.w.isDown) y -= 1;
      if (keys.down.isDown || keys.s.isDown) y += 1;
    }
    const length = Math.max(1, Math.hypot(x, y));
    return { x: x / length, y: y / length };
  }

  private feet(): { x: number; y: number; w: number; h: number } {
    return { x: this.player.x - FEET_W / 2, y: this.player.y - FEET_H, w: FEET_W, h: FEET_H };
  }

  private blocked(x: number, y: number, w: number, h: number): boolean {
    if (x < 0 || y < 0 || x + w > WORLD_WIDTH || y + h > WORLD_HEIGHT) return true;
    const x0 = Math.floor(x / TILE_SIZE);
    const y0 = Math.floor(y / TILE_SIZE);
    const x1 = Math.floor((x + w - 0.01) / TILE_SIZE);
    const y1 = Math.floor((y + h - 0.01) / TILE_SIZE);
    for (let ty = y0; ty <= y1; ty += 1) {
      for (let tx = x0; tx <= x1; tx += 1) {
        if (!this.island.walkable[ty]?.[tx]) return true;
      }
    }
    return this.island.blocks.some((block) => overlaps(x, y, w, h, block));
  }

  private syncHero(time: number): void {
    if (this.waving && session.getSnapshot().phase === "intro") {
      const frame = Math.floor(time / 320) % 2;
      const key = `hero-wave-${frame}`;
      if (this.player.texture.key !== key) this.player.setTexture(key);
      this.player.setFlipX(false);
      return;
    }
    const frame = this.moving ? Math.floor(this.stride / (this.facing === "side" ? 12 : 6)) : 0;
    const key = `hero-${this.facing}-${frame}`;
    if (this.player.texture.key !== key) this.player.setTexture(key);
    this.player.setFlipX(this.facing === "side" && this.faceLeft);
  }

  private animateWater(delta: number): void {
    if (this.reduceMotion) return;
    this.waterClock += delta;

    if (this.waterClock < WATER_FRAME_MS) return;
    this.waterClock %= WATER_FRAME_MS;
    this.waterFrame = (this.waterFrame + 1) % WATER_FRAMES;
    for (const { tile, base, offset } of this.washTiles) {
      tile.index = base + ((this.waterFrame + offset) % WATER_FRAMES) * 16;
    }
    if (this.waterFrame % 8 === 0) {
      this.waterPhase ^= 1;
      this.oceans[0].setVisible(this.waterPhase === 0);
      this.oceans[1].setVisible(this.waterPhase === 1);
      this.oceans[this.waterPhase].setTilePosition(this.cameras.main.scrollX, this.cameras.main.scrollY);
    }
    for (const cell of this.island.water) {
      const frame = (cell.offset + this.waterFrame) % WATER_FRAMES;
      // Both water frames share collision and geometry. Only the art changes.
      this.ground.layer.data[cell.y][cell.x].index = cell.base + frame;
    }
  }

  private animateEffects(time: number): void {
    if (this.reduceMotion) return;
    if (this.boat) {
      // Translate the entire pixel sprite without rotating its fine rigging.
      this.boat.sprite.y = this.boat.waterline + Math.sin(time * Math.PI * 2 / 4800);
    }
    for (const { crest, x, y, dx, dy, phase, period, lake } of this.ripples) {
      const t = (time / period + phase) % 1;
      // Drift while visible and reset only when fully faded.
      const swell = Math.sin(Math.PI * t);
      crest.setAlpha(lake ? 0.35 * swell ** 4 : 0.48 * swell ** 3);
      crest.x = x + Math.round((t - 0.5) * dx);
      crest.y = y + Math.round((t - 0.5) * dy);
    }
    for (let i = 0; i < this.petals.length; i++) {
      const { leaf, x, y, period } = this.petals[i];
      const t = (time / period + i * 0.37) % 1;
      const sway = t * Math.PI * 3 + i * 2;
      leaf.setPosition(x + 9 * t + 5 * Math.sin(sway), y + 46 * t - 1.5 * Math.sin(sway));
      leaf.setRotation(0.8 * Math.cos(sway));
      leaf.setScale(0.7 + 0.3 * Math.cos(sway * 2), 1);
      leaf.setAlpha(Math.min(0.9, t * 6, (1 - t) * 5));
    }
    const flagFrame = Math.floor(time / 280) % 2;
    const puff = Math.floor(time / 180) % 5;
    const age = (time % 900) / 900;
    for (const sprite of this.effects) {
      const kind = sprite.getData("kind") as "flag" | "smoke";
      if (kind === "flag") {
        const key = `flag-${flagFrame}`;
        if (sprite.texture.key !== key) sprite.setTexture(key);
        continue;
      }
      const baseY = sprite.getData("baseY") as number;
      sprite.y = baseY - age * 10;
      sprite.alpha = Math.min(1, age * 10) * (1 - age);
      const key = puff % 2 === 0 ? "smoke-0" : "smoke-1";
      if (sprite.texture.key !== key) sprite.setTexture(key);
    }
  }

  // The render event runs after Phaser finalizes camera bounds and zoom.
  // Project the top of the sprite from world units to CSS pixels.
  private positionPrompt(): void {
    if (!session.getSnapshot().nearby) return;
    const camera = this.cameras.main;
    const x = this.player.x - camera.midPoint.x;
    const y = this.player.y - this.player.displayHeight - camera.midPoint.y;
    worldEvents.positionHero(
      (Math.round(camera.x + camera.width / 2) + x * camera.zoomX) / this.viewScale,
      (Math.round(camera.y + camera.height / 2) + y * camera.zoomY) / this.viewScale,
    );
  }
}

function overlaps(x: number, y: number, w: number, h: number, block: Block): boolean {
  return x < block.x + block.w && x + w > block.x && y < block.y + block.h && y + h > block.y;
}
