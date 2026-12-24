"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import ArchiveScroll, { useArchiveScroll } from "@/components/archive/ArchiveScroll";
import { PROJECTS, type Project } from "@/content/projects";
import { TECH } from "@/content/tech";
import TechBadge, { BrandIcon } from "@/components/ui/TechBadge";
import { prefersReducedMotion } from "@/components/ui/usePanelControls";
import { session } from "@/game/state/session";

/** Content swap timings for Previous / Next (.rec-page.is-out / .is-in). */
const SWAP_OUT_MS = 150;
const SWAP_IN_MS = 240;

/** Survives closing the scroll, so reopening returns to the same project. */
let rememberedIndex = 0;

/** Open a specific project record by ID within the Royal Archive modal. */
export function openProject(projectId: string): void {
  const target = PROJECTS.findIndex((p) => p.id === projectId);
  if (target !== -1) {
    rememberedIndex = target;
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("portfolio:select-project", { detail: { index: target } }));
    }
  }
  session.openPanel("castle");
}


/**
 * The Royal Archive: one project record at a time. Previous / Next swap the
 * record while the parchment, rollers, and navigation stay put. All content
 * comes from content/projects.ts.
 */
export default function RoyalArchive() {
  const scroll = useArchiveScroll();
  const bodyRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const [index, setIndex] = useState(() => Math.min(rememberedIndex, PROJECTS.length - 1));
  const [swap, setSwap] = useState<"idle" | "out" | "in">("idle");
  const busy = useRef(false);
  const { closing } = scroll;

  const project = PROJECTS[index];
  const total = PROJECTS.length;

  useEffect(() => {
    // Warm only the adjacent previews while the archive is open.
    for (const neighbor of [PROJECTS[index - 1], PROJECTS[index + 1]]) {
      if (!neighbor?.preview) continue;
      const image = new Image();
      image.fetchPriority = "low";
      image.src = neighbor.preview.src;
    }
  }, [index]);

  useEffect(() => {
    rememberedIndex = index;
  }, [index]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((id) => window.clearTimeout(id));
  }, []);

  useEffect(() => {
    const onSelect = (e: Event) => {
      const detail = (e as CustomEvent<{ index: number }>).detail;
      if (typeof detail?.index === "number" && detail.index >= 0 && detail.index < total) {
        setIndex(detail.index);
        bodyRef.current?.scrollTo({ top: 0 });
      }
    };
    window.addEventListener("portfolio:select-project", onSelect);
    return () => window.removeEventListener("portfolio:select-project", onSelect);
  }, [total]);

  const go = useCallback(
    (delta: number) => {
      const next = index + delta;
      if (busy.current || closing || next < 0 || next >= total) return;
      if (prefersReducedMotion()) {
        setIndex(next);
        bodyRef.current?.scrollTo({ top: 0 });
        return;
      }
      busy.current = true;
      setSwap("out");
      timers.current.push(
        window.setTimeout(() => {
          setIndex(next);
          bodyRef.current?.scrollTo({ top: 0 });
          setSwap("in");
          timers.current.push(
            window.setTimeout(() => {
              setSwap("idle");
              busy.current = false;
            }, SWAP_IN_MS),
          );
        }, SWAP_OUT_MS),
      );
    },
    [closing, index, total],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof Element && target.closest("input, textarea, select")) return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        go(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        go(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  const footer = (
    <nav className="rec-nav" aria-label="Project navigation">
      <button type="button" className="rec-nav-btn" onClick={() => go(-1)} disabled={index === 0}>
        <span className="rec-nav-arrow is-prev" aria-hidden="true" />
        Previous
      </button>
      <div className="rec-pager">
        <ol className="rec-pips" aria-hidden="true">
          {PROJECTS.map((entry, i) => (
            <li key={entry.id} className={i === index ? "is-current" : undefined} />
          ))}
        </ol>
        <p className="rec-counter" aria-live="polite">
          <span className="sr-only">{project.title}, </span>
          <strong>{index + 1}</strong> of {total}
        </p>
      </div>
      <button type="button" className="rec-nav-btn is-next" onClick={() => go(1)} disabled={index === total - 1}>
        Next
        <span className="rec-nav-arrow" aria-hidden="true" />
      </button>
    </nav>
  );

  return (
    <ArchiveScroll scroll={scroll} place="castle" bodyRef={bodyRef} footer={footer} tall>
      <div className={`rec-page${swap === "out" ? " is-out" : swap === "in" ? " is-in" : ""}`}>
        <ProjectRecord project={project} />
      </div>
    </ArchiveScroll>
  );
}

function ProjectRecord({ project }: { project: Project }) {
  const { links } = project;
  const hasLinks = Boolean(links.github || links.demo || links.whatsapp || links.other?.length);

  return (
    <article className="rec sc-reveal">
      <header className="rec-head">
        <h3 className="rec-title">{project.title}</h3>
        {hasLinks ? (
          <div className="rec-actions">
            {links.demo ? (
              <a className="btn is-primary" href={links.demo} target="_blank" rel="noopener noreferrer">
                Live demo
                <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 13 13 3M4 3h9v9" />
                </svg>
              </a>
            ) : null}
            {links.github ? (
              <a className="btn" href={links.github} target="_blank" rel="noopener noreferrer">
                <BrandIcon mark={TECH.github.mark} label="GitHub" size={15} />
                View on GitHub
              </a>
            ) : null}
            {links.whatsapp ? (
              <a className="btn" href={links.whatsapp} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
            ) : null}
            {links.other?.map((link) => (
              <a key={link.href} className="btn" href={link.href} target="_blank" rel="noopener noreferrer">
                {link.label}
              </a>
            ))}
          </div>
        ) : null}
      </header>

      <div className={project.preview ? "rec-hero" : undefined}>
        {project.preview && (
          <figure className="rec-plate">
            {/* eslint-disable-next-line @next/next/no-img-element -- static local asset, sized by CSS */}
            <img key={project.id} src={project.preview.src} alt={project.preview.alt}
              width={project.preview.width} height={project.preview.height} />
          </figure>
        )}
        <p className="rec-summary">{project.description}</p>
        {project.features.length > 0 && (
          <section className="rec-features">
            <h4 className="label">Key features</h4>
            <ul className="gem-list">
              {project.features.map((feature) => <li key={feature}>{feature}</li>)}
            </ul>
          </section>
        )}

        {project.tech.length > 0 ? (
          <section className="rec-stack">
            <h4 className="label">Technology stack</h4>
            <ul className="tech-list">
              {project.tech.map((id) => (
                <TechBadge key={id} id={id} size={18} />
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </article>
  );
}
