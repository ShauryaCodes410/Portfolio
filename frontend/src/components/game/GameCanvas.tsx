"use client";

import { useEffect, useRef } from "react";
import { createPortfolioGame } from "@/game/createGame";
import { renderScale } from "@/game/render/renderScale";
import { inputBus } from "@/game/input/inputBus";

export default function GameCanvas() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    let game: ReturnType<typeof createPortfolioGame> | null = null;
    let resizeRaf = 0;
    const resizeNow = () => {
      if (!game) return;
      // The game is sized in device pixels (see createGame); the parent is
      // measured in CSS pixels, so scale up by the same factor.
      const scale = renderScale();
      // Floor CSS size first so width/scale and height/scale stay exact integers
      // of CSS pixels — fractional CSS↔device ratios reintroduce tile seams.
      const cssW = Math.max(1, Math.floor(host.clientWidth));
      const cssH = Math.max(1, Math.floor(host.clientHeight));
      const width = Math.max(1, Math.floor(cssW * scale));
      const height = Math.max(1, Math.floor(cssH * scale));
      if (game.scale.width !== width || game.scale.height !== height) {
        // Scale mode is NONE, so resize the game (canvas backing store)
        // directly; CSS displays it at the host's CSS size.
        game.scale.resize(width, height);
      }
    };
    // Coalesce Safari visualViewport + URL-bar thrash into one resize per frame.
    const resize = () => {
      if (resizeRaf) return;
      resizeRaf = window.requestAnimationFrame(() => {
        resizeRaf = 0;
        resizeNow();
      });
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    window.addEventListener("resize", resize);
    window.addEventListener("orientationchange", resize);
    window.visualViewport?.addEventListener("resize", resize);
    const start = window.requestAnimationFrame(() => {
      game = createPortfolioGame(host);
      resizeNow();
    });

    return () => {
      window.cancelAnimationFrame(start);
      if (resizeRaf) window.cancelAnimationFrame(resizeRaf);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("orientationchange", resize);
      window.visualViewport?.removeEventListener("resize", resize);
      game?.destroy(true);
      inputBus.clear();
    };
  }, []);

  return (
    <div
      ref={hostRef}
      className="game-host"
      role="application"
      aria-label="Shaurya's island. Use WASD or the arrow keys to walk between places."
    />
  );
}
