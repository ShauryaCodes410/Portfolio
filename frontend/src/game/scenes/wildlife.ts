import type Phaser from "phaser";
import { session } from "../state/session";
import { TILE_SIZE } from "../constants";
import { CHEST_TILE } from "../world/layout";
import type { Anchor } from "../types";

const catSpot: Anchor = {
  id: "cat", name: "Pet cat", verb: "Befriend the cat", banner: "A sleeping cat",
  x: 222, y: 522, radius: 22,
};
const chestSpot: Anchor = {
  id: "chest", name: "Open", verb: "Open treasure chest", banner: "A hidden chest",
  x: (CHEST_TILE.x + .5) * TILE_SIZE, y: (CHEST_TILE.y + 1) * TILE_SIZE - 1, radius: 24,
};

export function createWildlife(scene: Phaser.Scene, reduced: boolean) {
  const cat = scene.add.image(catSpot.x, catSpot.y, "sleeping").setOrigin(.5, 1).setDepth(catSpot.y);
  const chest = scene.add.image(chestSpot.x, chestSpot.y, "chest").setOrigin(.5, 1).setDepth(chestSpot.y).setScale(1.35);
  // Reuse the two sleep marks for a short burst of stars on waking.
  const marks = [0, 1, 2].map(i => scene.add.image(catSpot.x + 5 + i * 4, catSpot.y - 12 - i * 6, "sleepZ")
    .setDepth(catSpot.y + 1).setVisible(i < 2));
  let wakeTime: number | undefined;
  function wake(time: number) {
    wakeTime = time;
    cat.setTexture("cat");
    marks.forEach((mark, i) => {
      mark.setTexture("sparkle").setVisible(true).setAlpha(1)
        .setPosition(cat.x + (i - 1) * 8, cat.y - 14 - (i === 1 ? 5 : 0));
      scene.tweens.add({
        targets: mark, y: mark.y - (reduced ? 0 : 10), alpha: 0,
        duration: 650, delay: i * 65, ease: "Sine.easeIn",
        onComplete: () => mark.destroy(),
      });
    });
  }
  const ducks = [0, 1].map(i => scene.add.image(351 + i * 17, 383 + i * 10, "duck").setDepth(399));
  const butterflies = [
    { x: 520, y: 399, key: "gold" },
    { x: 648, y: 463, key: "lilac" },
  ].map(b => ({ ...b, sprite: scene.add.image(b.x, b.y - 12, b.key).setDepth(b.y + 1) }));

  // Keep a short trail in world pixels, independent of the device frame rate.
  const trail: { x: number; y: number }[] = [];
  let lastTick = -100;
  let step = 0;

  function follow(x: number, y: number, delta: number) {
    const last = trail[trail.length - 1];
    if (!last || (last.x - x) ** 2 + (last.y - y) ** 2 >= 9) trail.push({ x, y });
    const next = trail[0];
    const dx = next.x - cat.x;
    const dy = next.y - cat.y;
    const distance = Math.hypot(dx, dy);
    if (trail.length < 6 && distance < 24) {
      if (cat.texture.key !== "cat") cat.setTexture("cat");
      return;
    }
    const travel = Math.min(distance, delta * .13);
    if (distance > 0) {
      cat.setPosition(cat.x + travel * dx / distance, cat.y + travel * dy / distance);
      cat.setDepth(Math.round(cat.y));
      if (Math.abs(dx) > .5) cat.setFlipX(dx < 0);
      step = (step + travel) % 16;
      const key = !reduced && step > 8 ? "cat-step" : "cat";
      if (cat.texture.key !== key) cat.setTexture(key);
    }
    if (distance <= travel) trail.shift();
  }

  return {
    nearby(x: number, y: number) {
      if (!session.getSnapshot().companion && (x - catSpot.x) ** 2 + (y - catSpot.y) ** 2 <= catSpot.radius ** 2) return catSpot;
      if ((x - chestSpot.x) ** 2 + (y - chestSpot.y) ** 2 <= chestSpot.radius ** 2) return chestSpot;
      return null;
    },
    update(time: number, delta: number, player: Phaser.GameObjects.Sprite) {
      const state = session.getSnapshot();
      if (state.companion && wakeTime === undefined) wake(time);
      if (wakeTime !== undefined && time - wakeTime > 350 && player.visible && state.panel === null) {
        follow(player.x, player.y, delta);
      }
      if (state.treasure && chest.texture.key !== "chest-open") chest.setTexture("chest-open");
      if (reduced || time - lastTick < 83) return;
      lastTick = time;
      const t = time / 1000;
      if (wakeTime === undefined) {
        for (let i = 0; i < 2; i++) {
          const phase = (t * .55 + i * .5) % 1;
          marks[i].setPosition(cat.x + 4 + Math.round(phase * 6), cat.y - 10 - Math.round(phase * 15))
            .setAlpha(Math.sin(phase * Math.PI));
        }
      }
      for (let i = 0; i < ducks.length; i++) {
        const angle = t * .41 - i * .95;
        ducks[i].setPosition(358 + Math.round(24 * Math.sin(angle)), 390 + Math.round(12 * Math.cos(angle)))
          .setFlipX(Math.cos(angle) < 0);
      }
      for (const b of butterflies) {
        const phase = t + b.x;
        const u = .5 - .5 * Math.cos(phase * .87);
        b.sprite.setPosition(b.x + Math.round(32 * u), b.y - 8 + Math.round(32 * u - 10 * Math.sin(Math.PI * u) + 2 * Math.sin(phase * 4)));
        const key = Math.sin(phase * 19) > 0 ? b.key : b.key + "-fold";
        if (b.sprite.texture.key !== key) b.sprite.setTexture(key);
      }
    },
  };
}
