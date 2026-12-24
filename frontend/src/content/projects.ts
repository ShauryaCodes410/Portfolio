import type { TechId } from "./tech";

/**
 * Royal Archive data: the single source for the Projects scroll.
 *
 * Every statement here comes from Shaurya's resume (July 2026) or the
 * project's own public repository README. Leave a field out rather than
 * guess: the UI hides anything that is missing. To add a project, append an
 * entry (and drop its preview image in /public/projects); no UI changes.
 */
export interface ProjectLink {
  label: string;
  href: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  features: string[];
  tech: TechId[];
  preview?: { src: string; alt: string; width: number; height: number };
  links: {
    github?: string;
    demo?: string;
    whatsapp?: string;
    other?: ProjectLink[];
  };
}

export const PROJECTS: Project[] = [
  {
    id: "alphabot",
    title: "AlphaBot Analytics",
    description:
      "AlphaBot translates plain-English questions about power plant performance into SQL. It combines data from multiple sites into a single chart and shows the query behind each result.",
    features: [
      "Queries sites in parallel with asyncio.",
      "Uses an LLM for complex questions.",
      "Caches answers to similar questions.",
      "Detects spreadsheet columns.",
      "Selects a chart to fit the results.",
    ],
    tech: ["python", "fastapi", "nextjs", "typescript", "sqlite", "duckdb", "gemini", "ollama", "tailwind"],
    preview: {
      src: "/projects/alphabot.webp", width: 1004, height: 565,
      alt: "AlphaBot landing page: “Ask your databases in plain English.”",
    },
    links: {
      github: "https://github.com/ShauryaCodes410/AlphaBot.VS",
      demo: "https://alphabotvs.vercel.app",
    },
  },
  {
    id: "nextstep",
    title: "NextStep",
    preview: {
      src: "/projects/nextstep.webp", width: 1440, height: 778,
      alt: "NexStep itinerary management homepage with a Start Making Itinerary button beside a sandstone fort.",
    },
    description:
      "NextStep helps travel agents build itineraries around routes and arrival times. When a delay affects later stops, it flags conflicts and suggests a revised schedule for the trip.",
    features: [
      "Plots stops and routes on Google Maps.",
      "Uses Gemini to flag timing conflicts.",
      "Replans trips with OR-Tools.",
      "Shows changes on a trip dashboard.",
      "Manages access by role with JWTs.",
    ],
    tech: ["python", "fastapi", "nextjs", "gemini", "ortools", "googlemaps", "jwt", "docker"],
    links: {
      github: "https://github.com/ShauryaCodes410/Voyage-Trip-Companion",
    },
  },
];
