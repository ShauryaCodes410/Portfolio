"use client";

import { useRef, type ReactNode, type RefObject } from "react";
import { usePanelControls } from "@/components/ui/usePanelControls";
import type { PlaceId } from "@/game/state/session";
import { landmark } from "@/game/world/layout";

/** Matches the roll-up in archive.css (.sc.is-closing). */
export const SCROLL_CLOSE_MS = 340;

const HEADINGS: Record<PlaceId, { title: string; subtitle: string; label: string; meta?: string }> = {
  home:     { title: "About Me",        subtitle: "The adventurer behind the island",             label: "Home" },
  castle:   { title: "Projects",        subtitle: "Engineering records, one project at a time",   label: "Royal Archive", meta: "32° N · 06° E" },
  workshop: { title: "Work Experience", subtitle: "Roles, responsibilities, and contributions",   label: "Engineering Workshop" },
  forest:   { title: "Skills", subtitle: "Languages, frameworks, databases and tools I use", label: "Knowledge Forest" },
  mountain: { title: "Achievements",    subtitle: "Milestones along the climb",                   label: "Summit" },
  harbor:   { title: "Get in Touch",    subtitle: "The quickest ways to reach me",                label: "Harbor" },
};

/** Format tile coordinates as intentional archive coordinates, e.g. "32° N · 06° E". */
function formatCoords(x: number, y: number): string {
  return `${String(x).padStart(2, "0")}° N · ${String(y).padStart(2, "0")}° E`;
}

export interface ArchiveScrollState {
  dialogRef: RefObject<HTMLElement | null>;
  closeRef: RefObject<HTMLButtonElement | null>;
  closing: boolean;
  requestClose: () => void;
}

/** Escape / close animation / focus trap for one open scroll (see usePanelControls). */
export function useArchiveScroll(): ArchiveScrollState {
  const dialogRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const { closing, requestClose } = usePanelControls(dialogRef, closeRef, SCROLL_CLOSE_MS);
  return { dialogRef, closeRef, closing, requestClose };
}

/**
 * The Royal Archive scroll shared by every destination: dimmed island
 * backdrop, wooden rollers, a parchment sheet that unrolls from the top
 * roller, a compact header (crest, title, archive metadata, Close), a scrolling body,
 * and an optional footer that stays outside the scrolling content.
 */
export default function ArchiveScroll({
  scroll,
  place,
  bodyRef,
  page,
  footer,
  tall = false,
  children,
}: {
  scroll: ArchiveScrollState;
  place: PlaceId;
  bodyRef?: RefObject<HTMLDivElement | null>;
  page?: { title: string; subtitle: string; action: ReactNode };
  footer?: ReactNode;
  /** Fill the available height instead of fitting the content (multi-page views). */
  tall?: boolean;
  children: ReactNode;
}) {
  const { dialogRef, closeRef, closing, requestClose } = scroll;
  const spot = landmark(place);
  const heading = { ...HEADINGS[place], ...page };
  const titleId = `sc-title-${place}`;
  const subtitleId = `sc-subtitle-${place}`;

  return (
    <div className={`sc-root${closing ? " is-closing" : ""}`}>
      <button type="button" className="sc-backdrop" aria-label={`Close ${heading.title}`} onClick={requestClose} tabIndex={-1} />
      <section
        ref={dialogRef}
        className={`sc place-${place}${tall ? " is-tall" : ""}${closing ? " is-closing" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={subtitleId}
      >
        <div className="sc-roller sc-roller-top" aria-hidden="true">
          <span className="sc-band" />
          <span className="sc-band is-end" />
        </div>
        <div className="sc-sheet">
          <header className="sc-head">
            <div className="sc-head-text">
              <h2 id={titleId} className="sc-title">
                {heading.title}
              </h2>
              <p className="sc-subtitle" aria-hidden="true">
                <span className="sc-subtitle-label">{heading.label}</span>
                <span className="sc-coords">{heading.meta || formatCoords(spot.x, spot.y)}</span>
              </p>
              <p id={subtitleId} className="sr-only">
                {heading.subtitle}
              </p>
            </div>
            {page?.action}
            <button
              ref={closeRef}
              type="button"
              className="sc-close"
              onClick={requestClose}
              aria-label="Close"
              title="Close (Esc)"
            />
          </header>
          <div ref={bodyRef} className="sc-body" tabIndex={-1}>
            {children}
          </div>
          {footer ? <div className="sc-foot">{footer}</div> : null}
        </div>
        <div className="sc-track" aria-hidden="true">
          <div className="sc-roller sc-roller-bottom">
            <span className="sc-band" />
            <span className="sc-band is-end" />
          </div>
        </div>
      </section>
    </div>
  );
}
