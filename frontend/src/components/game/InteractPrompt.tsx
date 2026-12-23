"use client";

import "./InteractPrompt.css";

import { worldEvents } from "@/game/world/worldEvents";
import { useEffect, useLayoutEffect, useRef } from "react";
import type { Nearby } from "@/game/state/session";
import { session } from "@/game/state/session";

// Keep the last input across map and panel visits on hybrid devices.
let touchInput: boolean | undefined;

export default function InteractPrompt({ nearby }: { nearby: Nearby | null }) {
  const ref = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const button = ref.current;
    if (!button) return;
    const updateInput = (touch: boolean) => {
      touchInput = touch;
      button.toggleAttribute("data-touch", touch);
    };
    const onPointer = (event: PointerEvent) => updateInput(event.pointerType !== "mouse");
    const onKeyboard = (event: KeyboardEvent) => {
      if (!event.repeat && !event.metaKey && !event.ctrlKey && !event.altKey) updateInput(false);
    };
    const desktopPointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    updateInput(touchInput ?? (navigator.maxTouchPoints > 0 && !desktopPointer));
    window.addEventListener("pointerdown", onPointer, true);
    window.addEventListener("keydown", onKeyboard, true);
    let lastX: number | undefined;
    let lastY: number | undefined;
    const stopTracking = worldEvents.trackHero((x, y) => {
      if (x === lastX && y === lastY) return;
      lastX = x;
      lastY = y;
      button.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -100%)`;
    });
    return () => {
      stopTracking();
      window.removeEventListener("pointerdown", onPointer, true);
      window.removeEventListener("keydown", onKeyboard, true);
    };
  }, []);

  useEffect(() => {
    if (!nearby) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "Enter" && event.target instanceof Element &&
          event.target.closest("button, a[href]")) return;
      if (event.key === "e" || event.key === "E" || event.key === "Enter") {
        event.preventDefault();
        session.interact();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [nearby]);

  return (
    <button
      ref={ref}
      type="button"
      className="interact-prompt"
      disabled={!nearby}
      aria-label={nearby ? "Interact with " + nearby.name + ", " + nearby.verb : undefined}
      aria-keyshortcuts="E Enter"
      onClick={() => session.interact()}
    >
      <span className="interact-bubble">
        <span className="interact-key">E</span>
        <span className="interact-place">{nearby?.name}</span>
      </span>
    </button>
  );
}
