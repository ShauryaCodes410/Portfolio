"use client";

import { useRef, useState } from "react";
import ArchiveScroll, { useArchiveScroll } from "@/components/archive/ArchiveScroll";
import type { PlaceId } from "@/game/state/session";
import RoyalArchive from "./RoyalArchive";
import { ExperiencePanel, AboutContent, AchievementsContent, ContactContent, LearningsContent, SkillsContent } from "./destinations";

type DestinationId = Exclude<PlaceId, "castle" | "workshop">;

const CONTENT: Record<DestinationId, () => React.JSX.Element> = {
  home: AboutContent,
  forest: SkillsContent,
  mountain: AchievementsContent,
  harbor: ContactContent,
};

/** Every non-project destination: the shared Royal Archive scroll with its own layout inside. */
export default function DestinationPanel({ id }: { id: PlaceId }) {
  if (id === "castle") return <RoyalArchive />;
  if (id === "workshop") return <ExperiencePanel />;
  return <DestinationScroll id={id} />;
}

function DestinationScroll({ id }: { id: DestinationId }) {
  const scroll = useArchiveScroll();
  const [learnings, setLearnings] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const Content = CONTENT[id];
  const page = id === "forest" ? {
    title: learnings ? "Learnings" : "Skills",
    subtitle: learnings ? "Articles and lessons from my work" : "Languages, frameworks, databases and tools I use",
    action: (
      <button
        type="button"
        className="forest-switch"
        onClick={() => {
          if (bodyRef.current) bodyRef.current.scrollTop = 0;
          setLearnings((current) => !current);
        }}
      >
        {learnings ? "Skills" : "Learnings"}
        <span aria-hidden="true" className={learnings ? "is-back" : undefined} />
      </button>
    ),
  } : undefined;
  return (
    <ArchiveScroll scroll={scroll} place={id} page={page} bodyRef={bodyRef}>
      {id === "forest" ? (
        <div className="forest-pages">
          <div inert={learnings}><SkillsContent /></div>
          <div inert={!learnings}><LearningsContent /></div>
        </div>
      ) : <Content />}
    </ArchiveScroll>
  );
}
