import * as Phaser from "phaser";
import { SEA } from "./constants";
import { renderScale } from "./render/renderScale";
import { IslandScene } from "./scenes/IslandScene";

/** Creates the Phaser game on an existing DOM node. Call only from the browser. */
export function createPortfolioGame(parent: HTMLElement): Phaser.Game {
  // Game size is measured in device pixels; CSS sizes the canvas back down
  // to the stage (see .game-host canvas), so no fractional browser upscale.
  const scale = renderScale();
  const width = Math.max(320, Math.floor((parent.clientWidth || window.innerWidth) * scale));
  const height = Math.max(240, Math.floor((parent.clientHeight || window.innerHeight) * scale));

  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width,
    height,
    backgroundColor: SEA,
    pixelArt: true,
    roundPixels: true,
    antialias: false,
    antialiasGL: false,
    banner: false,
    audio: { noAudio: true },
    disableContextMenu: true,
    fps: { target: 60 },
    scale: {
      // NONE: the game size is managed manually in device pixels (GameCanvas
      // calls scale.resize); RESIZE would force the canvas back to CSS size.
      mode: Phaser.Scale.NONE,
      autoCenter: Phaser.Scale.NO_CENTER,
      width,
      height,
    },
    input: {
      keyboard: true,
    },
    scene: [IslandScene],
  });
}
