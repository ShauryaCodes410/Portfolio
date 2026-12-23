"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { INTRO } from "@/content/profile";
import { session } from "@/game/state/session";

export default function IntroDialogue() {
  const dialogue = useRef<HTMLDivElement>(null);
  const [closing, setClosing] = useState(false);

  useLayoutEffect(() => {
    if (!closing) return;
    const element = dialogue.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      session.finishIntro();
      return;
    }
    const opacity = getComputedStyle(element).opacity;
    const fade = element.animate([{ opacity }, { opacity: 0 }], {
      duration: 240,
      easing: "ease-in",
      fill: "forwards",
    });
    fade.onfinish = session.finishIntro;
    return () => {
      fade.onfinish = null;
      fade.cancel();
    };
  }, [closing]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
      if (["Escape", "Enter", " ", "e", "E"].includes(event.key)) {
        event.preventDefault();
        setClosing(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div
      ref={dialogue}
      className="intro-dialogue"
      role="dialog"
      aria-label="Introduction"
      aria-describedby="intro-message"
    >
      <div className="intro-body">
        <p className="intro-name">Welcome</p>
        <p id="intro-message" className="intro-text">{INTRO}</p>
        <div className="intro-actions">
          <button type="button" disabled={closing} onClick={() => setClosing(true)}>
            Explore Island
          </button>
        </div>
      </div>
    </div>
  );
}
