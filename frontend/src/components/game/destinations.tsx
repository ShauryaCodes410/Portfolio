"use client";

import Image from "next/image";
import photoSizes from "@/content/photoSizes.json";
import { useCallback, useEffect, useRef, useState } from "react";
import ArchiveScroll, { useArchiveScroll } from "@/components/archive/ArchiveScroll";
import { prefersReducedMotion } from "@/components/ui/usePanelControls";
import { siX } from "simple-icons";
import { CompassRose, Leaf, Medal } from "@/components/archive/pixelArt";
import { ABOUT, ACHIEVEMENTS, CONTACT, EXPERIENCE, LEARNINGS, PHOTOS, PROFILE, SKILL_GROUPS, type ContactChannel } from "@/content/profile";
import { TECH } from "@/content/tech";
import { BrandIcon } from "@/components/ui/TechBadge";
import { openProject } from "@/components/game/RoyalArchive";

const photoMeta: Record<string, {width: number; height: number; placeholder: string}> = photoSizes;
const thumbnail = (src: string) => src.replace("/photography/", "/photography/thumbs/");
const pad = (value: number) => String(value).padStart(2, "0");

/* ---------------- Home: adventurer's profile ---------------- */

export function AboutContent() {
  const frames = PHOTOS;
  const [selected, setSelected] = useState<number | null>(null);
  const swipe = useRef<{ x: number; y: number; id: number } | null>(null);
  const swiped = useRef(false);
  const viewer = useRef<HTMLDialogElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const drag = useRef({ start: 0, left: 0, moved: false });
  const resumeAt = useRef(0);

  useEffect(() => {
    const row = strip.current;
    if (!row) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const hover = window.matchMedia("(hover: hover)");
    let cycle = 0;

    // Keep a full set on either side so manual scrolling can wrap both ways.
    const measure = () => {
      const width = row.children[frames.length].getBoundingClientRect().left
        - row.children[0].getBoundingClientRect().left;
      if (!width || width === cycle) return;
      row.scrollLeft = cycle ? row.scrollLeft * width / cycle : width;
      cycle = width;
    };
    const wrap = () => {
      if (!cycle || !row.clientWidth) return;
      let shift = 0;
      if (row.scrollLeft < cycle / 2) shift = cycle;
      if (row.scrollLeft >= cycle * 1.5) shift = -cycle;
      if (shift) {
        row.scrollLeft += shift;
        drag.current.left += shift;
      }
    };
    // One pixel per tick avoids polling the DOM at the screen refresh rate.
    const tick = () => {
      if (!cycle || document.hidden || viewer.current?.open || motion.matches ||
          performance.now() < resumeAt.current || row.matches(":active") ||
          (hover.matches && row.matches(":hover")) || row.querySelector(":focus-visible")) return;
      row.scrollLeft += 1;
    };
    const resize = new ResizeObserver(measure);
    resize.observe(row);
    measure();
    row.addEventListener("scroll", wrap);
    const timer = window.setInterval(tick, 1000 / 18);
    function wheel(event: WheelEvent) {
      if (!row || event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      const before = row.scrollLeft;
      row.scrollLeft += event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? row.clientWidth : 1);
      if (before !== row.scrollLeft) event.preventDefault();
    }
    row.addEventListener("wheel", wheel, { passive: false });
    return () => {
      window.clearInterval(timer);
      resize.disconnect();
      row.removeEventListener("scroll", wrap);
      row.removeEventListener("wheel", wheel);
    };
  }, [frames]);

  function browse(delta: number) {
    setSelected(index => index === null ? null : (index + delta + frames.length) % frames.length);
  }

  const { degree, school, years, cgpa } = PROFILE.education;
  return (
    <div className="profile">
      <aside className="profile-card">
        <div className="profile-portrait">
          <Image src="/portrait.webp" alt="Shaurya Agarwal" width={420} height={560} unoptimized loading="eager" />
          <span className="portrait-note">Hey, that’s me!</span>
        </div>
        <h3 className="profile-name">{PROFILE.name}</h3>
        <p className="profile-role">B.Tech SE · DTU</p>
        <a className="profile-resume" href="/Shaurya-Agarwal.pdf" target="_blank" rel="noopener noreferrer">
          <svg width="15" height="16" viewBox="0 0 16 18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M2 1h8l4 4v12H2z M9 1v5h5 M5 9h6 M5 12h6" />
          </svg>
          Resume
        </a>
      </aside>
      <div className="profile-main">
        <p className="profile-intro">{ABOUT.intro}</p>
        <section>
          <h4 className="label">Education</h4>
          <p className="profile-degree">{degree}</p>
          <p>{school}</p>
          <p className="profile-years">Currently pursuing · {years}</p>
          <p className="profile-cgpa">CGPA <strong>{cgpa}</strong> / 10</p>
        </section>
      </div>
      <section className="photo-journal" aria-label="Photography">
        <div className="photo-heading">
          <h4>Through my lens</h4>
        </div>
        <dialog ref={viewer} className="photo-viewer" aria-label="Photo viewer"
          onPointerDown={e => {
            swiped.current = false;
            swipe.current = null;
            if (!e.isPrimary || e.button !== 0 || (e.target as Element).closest("button")) return;
            (e.target as Element).setPointerCapture(e.pointerId);
            swipe.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
          }}
          onPointerCancel={() => { swipe.current = null; }}
          onPointerUp={e => {
            const start = swipe.current;
            swipe.current = null;
            if (!start || start.id !== e.pointerId) return;
            const dx = e.clientX - start.x;
            const dy = e.clientY - start.y;
            if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.4) {
              swiped.current = true;
              browse(dx < 0 ? 1 : -1);
            }
          }}
          onClose={() => { setSelected(null); resumeAt.current = performance.now() + 1000; }}
          onClick={e => { if (!swiped.current && e.target === e.currentTarget) viewer.current?.close(); }}
          onKeyDown={e => {
            e.stopPropagation();
            if (e.key === "ArrowLeft") browse(-1);
            if (e.key === "ArrowRight") browse(1);
          }}>
          <button type="button" className="sc-close photo-close" aria-label="Close photo" onClick={() => viewer.current?.close()} />
          <button type="button" className="photo-prev" aria-label="Previous frame" onClick={() => browse(-1)}><span className="rec-nav-arrow is-prev" aria-hidden="true" /></button>
          {/* Keep adjacent photos decoded for a continuous transition across either end. */}
          {selected !== null && [-1, 0, 1].map(offset => {
            const current = frames[(selected + offset + frames.length) % frames.length];
            return (
            <figure key={current.src} aria-hidden={offset !== 0} data-offset={offset}>
              <Image draggable={false} src={current.src} alt={current.alt} width={photoMeta[current.src].width} height={photoMeta[current.src].height}
                style={{ backgroundImage: `url("${thumbnail(current.src)}")`, backgroundSize: "cover" }}
                onLoad={event => { event.currentTarget.style.backgroundImage = "none"; }}
                loading="eager" fetchPriority={offset === 0 ? "high" : "low"} sizes="(max-width: 700px) 95vw, 75vh" />
              <figcaption aria-live="polite">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
                  <circle cx="12" cy="10" r="2.5" />
                </svg>
                {current.location}
              </figcaption>
            </figure>
            );
          })}
          <button type="button" className="photo-next" aria-label="Next frame" onClick={() => browse(1)}><span className="rec-nav-arrow" aria-hidden="true" /></button>
        </dialog>
        <div className="film-slot">
          <div className="photo-strip" ref={strip}
            onClick={e => {
              if (e.detail && drag.current.moved) return;
              const frame = (e.target as Element).closest<HTMLElement>("[data-frame]");
              if (!frame) return;
              const index = Number(frame.dataset.frame);
              // Give the dialog a real button to restore focus to, even for a loop copy.
              const button = e.currentTarget.children[frames.length + index] as HTMLButtonElement;
              button.focus({ preventScroll: true });
              setSelected(index);
              viewer.current?.showModal();
            }}
            onPointerUp={() => { resumeAt.current = performance.now() + 1200; }}
            onPointerDown={(e) => {
              drag.current = { start: e.clientX, left: e.currentTarget.scrollLeft, moved: false };
            }}
            onPointerMove={(e) => {
              if (e.pointerType !== "mouse" || e.buttons !== 1) return;
              const delta = e.clientX - drag.current.start;
              if (!drag.current.moved && Math.abs(delta) < 5) return;
              drag.current.moved = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              e.currentTarget.scrollLeft = drag.current.left - delta;
            }}
          >
            {[-1, 0, 1].map(copy => frames.map((photo, i) => {
              const content = (
                <>
                  <Image src={thumbnail(photo.src)} alt={photo.alt} fill draggable={false} unoptimized
                    loading="eager" fetchPriority={i < 5 ? "high" : "auto"}
                    style={{ backgroundImage: `url(${photoMeta[photo.src].placeholder})`, backgroundSize: "cover" }} />
                  <span>{pad(i + 1)}A</span>
                </>
              );
              return copy === 0 ? (
                <button type="button" className="photo-frame" key={photo.src} data-frame={i}>
                  {content}
                </button>
              ) : (
                <div className="photo-frame" key={copy + photo.src} data-frame={i} aria-hidden="true">
                  {content}
                </div>
              );
            }))}
          </div>
        </div>
      </section>
    </div>
  );
}

/* ---------------- Workshop: engineer's ledger ---------------- */

const SWAP_OUT_MS = 150;
const SWAP_IN_MS = 240;
const TOTAL_EXPERIENCE_PAGES = EXPERIENCE.length;

export function ExperiencePanel() {
  const scroll = useArchiveScroll();
  const bodyRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const [page, setPage] = useState(0);
  const [swap, setSwap] = useState<"idle" | "out" | "in">("idle");
  const busy = useRef(false);
  const { closing } = scroll;

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((id) => window.clearTimeout(id));
  }, []);

  const go = useCallback(
    (delta: number) => {
      const next = page + delta;
      if (busy.current || closing || next < 0 || next >= TOTAL_EXPERIENCE_PAGES) return;
      if (prefersReducedMotion()) {
        setPage(next);
        bodyRef.current?.scrollTo({ top: 0 });
        return;
      }
      busy.current = true;
      setSwap("out");
      timers.current.push(
        window.setTimeout(() => {
          setPage(next);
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
    [closing, page],
  );

  useEffect(() => {
    if (TOTAL_EXPERIENCE_PAGES < 2) return;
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
    <nav className="rec-nav" aria-label="Experience navigation">
      <button
        type="button"
        className="rec-nav-btn"
        onClick={() => go(-1)}
        disabled={page === 0}
        aria-label="Previous experience"
      >
        <span className="rec-nav-arrow is-prev" aria-hidden="true" />
        Previous
      </button>
      <div className="rec-pager">
        <ol className="rec-pips" aria-hidden="true">
          {Array.from({ length: TOTAL_EXPERIENCE_PAGES }).map((_, i) => (
            <li key={i} className={i === page ? "is-current" : undefined} />
          ))}
        </ol>
        <p className="rec-counter" aria-live="polite">
          <strong>{page + 1}</strong> of {TOTAL_EXPERIENCE_PAGES}
        </p>
      </div>
      <button
        type="button"
        className="rec-nav-btn is-next"
        onClick={() => go(1)}
        disabled={page === TOTAL_EXPERIENCE_PAGES - 1}
        aria-label="Next experience"
      >
        Next
        <span className="rec-nav-arrow" aria-hidden="true" />
      </button>
    </nav>
  );

  return (
    <ArchiveScroll scroll={scroll} place="workshop" tall bodyRef={bodyRef} footer={footer}>
      <div className={`rec-page${swap === "out" ? " is-out" : swap === "in" ? " is-in" : ""}`}>
        <ExperiencePage page={page} />
      </div>
    </ArchiveScroll>
  );
}

function ExperiencePage({ page }: { page: number }) {
  const job = EXPERIENCE[page];
  if (!job) return null;

  return (
    <article className="job" aria-live="polite">
      <aside className="job-meta">
        {job.id === "adani-green" && (
          <Image className="job-logo" src="/adani.svg" alt="Adani" width={113} height={40} unoptimized />
        )}
        <div className="job-dates" aria-label="Employment dates">
          <span>{job.start}</span>
          <span className="job-to"> to </span>
          <span>{job.current ? "Present" : job.end}</span>
        </div>
        <p>{job.location}</p>
      </aside>
      <div className="job-details">
        <header className="job-head">
          <h3>{job.organization}</h3>
          <p>{job.role}{job.department && ` · ${job.department}`}</p>
        </header>
        <p className="job-summary">{job.summary}</p>
        <div className="job-columns">
          <section>
            <h4>Platform work</h4>
            {job.contributions.map((item) => (
              <p key={item.id}><strong>{item.title}</strong> {item.description}</p>
            ))}
          </section>
          {job.fieldExposure?.length ? (
            <section>
              <h4>Field visits</h4>
              {job.fieldExposure.map((site) => (
                <p key={site.location}><strong>{site.location}</strong> {site.description}</p>
              ))}
            </section>
          ) : null}
        </div>
        {job.links?.map((link) => (
          <button type="button" className="job-link" key={link.projectId} onClick={() => openProject(link.projectId)}>
            {link.label} <span aria-hidden="true">→</span>
          </button>
        ))}
      </div>
    </article>
  );
}

/* ---------------- Knowledge Forest: field notes ---------------- */

export function SkillsContent() {
  return (
    <div className="notes sc-reveal">
      <div className="notes-grid">
        {SKILL_GROUPS.map((group) => (
          <section key={group.id} className="note">
            <header className="note-head">
              <Leaf scale={2} className="note-leaf" />
              <h3>{group.title}</h3>
            </header>
            <ul className="specimens">
              {group.items.map((item) => {
                const tech = TECH[item];
                return (
                  <li key={item}>
                    <BrandIcon mark={tech.mark} label={tech.label} size={19} />
                    <span>{tech.label}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

export function LearningsContent() {
  if (!LEARNINGS.length) {
    return (
      <div className="learning-empty">
        <Leaf scale={4} />
        <h3>Field notes</h3>
        <p>I’ll share articles and lessons from my projects and work here.</p>
      </div>
    );
  }

  return (
    <div className="learning-list">
      {LEARNINGS.map(({ title, summary, href }) => (
        <article key={title}>
          <h3>{href ? <a href={href} target="_blank" rel="noreferrer">{title} ↗</a> : title}</h3>
          <p>{summary}</p>
        </article>
      ))}
    </div>
  );
}

/* ---------------- Summit: plaques and seals ---------------- */

export function AchievementsContent() {
  const { highlight, milestones } = ACHIEVEMENTS;
  return (
    <div className="summit sc-reveal">
      <article className="summit-highlight">
        <Medal scale={3} className="summit-medal" />
        <div>
          <p className="summit-event">{highlight.event}</p>
          <h3>{highlight.title}</h3>
        </div>
        <p>{highlight.description}</p>
        <a className="text-link" href={highlight.href} target="_blank" rel="noopener noreferrer">
          View NextStep <span aria-hidden="true">↗</span>
        </a>
      </article>
      <section>
        <h3 className="label">Milestones</h3>
        <dl className="summit-stats">
          {milestones.map(({ name, value, label }) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd><strong>{value}</strong> {label}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}

/* ---------------- Harbor: contact ---------------- */

function ContactIcon({ id }: { id: ContactChannel["id"] }) {
  if (id === "email") {
    return (
      <svg viewBox="52 42 88 66" width="25" height="19" focusable="false" aria-hidden="true">
        <path fill="#4285f4" d="M58 108h14V74L52 59v43c0 3.32 2.69 6 6 6" />
        <path fill="#34a853" d="M120 108h14c3.32 0 6-2.69 6-6V59l-20 15" />
        <path fill="#fbbc04" d="M120 48v26l20-15v-8c0-7.42-8.47-11.65-14.4-7.2" />
        <path fill="#ea4335" d="M72 74V48l24 18 24-18v26L96 92" />
        <path fill="#c5221f" d="M52 51v8l20 15V48l-5.6-4.2c-5.94-4.45-14.4-.22-14.4 7.2" />
      </svg>
    );
  }
  if (id === "x") {
    return (
      <svg viewBox="0 0 24 24" width="21" height="21" focusable="false" aria-hidden="true">
        <path d={siX.path} fill="#000000" />
      </svg>
    );
  }
  if (id === "github") {
    return (
      <svg viewBox="0 0 24 24" width="23" height="23" focusable="false" aria-hidden="true">
        <path d={TECH.github.mark.path} fill="#181717" />
      </svg>
    );
  }
  if (id === "linkedin") {
    return (
      <svg viewBox="0 0 24 24" width="22" height="22" focusable="false" aria-hidden="true">
        <rect width="24" height="24" rx="4" fill="#0A66C2" />
        <circle cx="7" cy="7" r="1.8" fill="#fff" />
        <rect x="5.4" y="9.6" width="3.2" height="9" fill="#fff" />
        <path
          d="M11 9.6h3v1.4c.5-.9 1.6-1.6 3.1-1.6 2.6 0 3.4 1.6 3.4 4.2v5h-3.2v-4.4c0-1.2-.3-2.1-1.5-2.1s-1.6.9-1.6 2.1v4.4H11z"
          fill="#fff"
        />
      </svg>
    );
  }
  return null;
}

export function ContactContent() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  const copyEmail = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(PROFILE.links.email);
      setCopied(true);
      if (timer.current !== null) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable: the mailto link still works */
    }
  };

  return (
    <div className="harbor sc-reveal">
      <aside className="harbor-chart">
        <CompassRose className="harbor-compass" />
        <p className="harbor-lead">
          Email is the fastest way to reach me. You can also find me on LinkedIn and X, and my code lives on GitHub.
        </p>
      </aside>

      <ul className="moorings">
        {CONTACT.map((channel) => {
          const external = channel.id !== "email";
          return (
            <li key={channel.id} className="mooring">
              <div className="mooring-item">
                <a
                  className="mooring-link"
                  href={channel.href}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  <div className="mooring-icon" aria-hidden="true">
                    <ContactIcon id={channel.id} />
                  </div>
                  <div className="mooring-text">
                    <span className="mooring-label">{channel.label}</span>
                    <span className="mooring-value">{channel.value}</span>
                  </div>
                </a>
                <div className="mooring-actions">
                  {channel.id === "email" ? (
                    <button
                      type="button"
                      className={`mooring-copy-icon${copied ? " is-copied" : ""}`}
                      onClick={copyEmail}
                      title={copied ? "Copied!" : "Copy email address"}
                      aria-label={copied ? "Copied email address" : "Copy email address"}
                    >
                      {copied ? (
                        <svg
                          viewBox="0 0 24 24"
                          width="16"
                          height="16"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      ) : (
                        <svg
                          viewBox="0 0 24 24"
                          width="16"
                          height="16"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                        </svg>
                      )}
                      {copied ? <span className="mooring-copied-pop">Copied!</span> : null}
                    </button>
                  ) : null}
                  <a
                    className="mooring-arrow"
                    href={channel.href}
                    title={external ? `Open ${channel.label}` : "Send email"}
                    aria-label={external ? `Open ${channel.label}` : "Send email"}
                    tabIndex={-1}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  >
                    <span className="mooring-go" aria-hidden="true">
                      ↗
                    </span>
                  </a>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
