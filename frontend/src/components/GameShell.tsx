"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";
import InteractPrompt from "@/components/game/InteractPrompt";
import IntroDialogue from "@/components/game/IntroDialogue";
import TouchJoystick from "@/components/game/TouchJoystick";
import { viewMode } from "@/game/camera/viewMode";
import { session } from "@/game/state/session";

const loadPanel = () => import("@/components/game/DestinationPanel");
const DestinationPanel = dynamic(loadPanel, { ssr: false });

const GameCanvas = dynamic(() => import("@/components/game/GameCanvas"), {
  ssr: false,
  loading: () => (
    <div className="game-loading">
      <div className="island-loader" role="progressbar" aria-label="Loading island" />
    </div>
  ),
});

export default function GameShell() {
  const state = useSyncExternalStore(session.subscribe, session.getSnapshot, session.getServerSnapshot);
  const [mapOpen, setMapOpen] = useState(false);
  const playing = state.phase === "play";
  const locked = !playing || state.panel !== null;

  const walking = !locked && !mapOpen;
  const readingTreasure = state.treasure && state.nearby?.id === "chest";

  // Load the scrolls during the intro, after the game has painted.
  useEffect(() => {
    if (state.introReady) void loadPanel().catch(() => undefined);
  }, [state.introReady]);

  useEffect(() => {
    // The Walk toggle disappears on desktop, so leave map mode on rotation.
    const wide = window.matchMedia("(min-width: 860px) and (min-height: 540px)");
    const exitMap = () => {
      if (wide.matches) viewMode.setMapOpen(false);
    };
    exitMap();
    wide.addEventListener("change", exitMap);
    const unsubscribe = viewMode.subscribe(setMapOpen);
    return () => {
      wide.removeEventListener("change", exitMap);
      unsubscribe();
    };
  }, []);

  return (
    <div className="app-shell">
      <main className={`stage${locked ? " has-overlay" : ""}`}>
        <GameCanvas />
        {walking && readingTreasure ? (
          <p className="place-banner treasure-note" role="status">
            <strong>Treasure found!</strong>
            I’ll be joining Expedia Group as an intern!
          </p>
        ) : walking && state.nearby ? (
          <p className="place-banner" role="status">
            {state.nearby.banner}
          </p>
        ) : null}
        {walking && !readingTreasure ? <InteractPrompt nearby={state.nearby} /> : null}
        {walking ? <TouchJoystick /> : null}
        {playing && !state.panel ? (
          <button
            type="button"
            className="map-toggle"
            aria-pressed={mapOpen}
            onClick={() => viewMode.setMapOpen(!mapOpen)}
          >
            {mapOpen ? "Walk" : "Map"}
          </button>
        ) : null}
        {state.phase === "intro" && state.introReady ? <IntroDialogue /> : null}
        {state.panel ? (
          <DestinationPanel key={state.panel} id={state.panel} />
        ) : null}
      </main>
    </div>
  );
}
