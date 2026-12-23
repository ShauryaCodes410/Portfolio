import {
  siIntellijidea,
  siRedis,
  siCplusplus,
  siCss,
  siDocker,
  siDuckdb,
  siExpress,
  siFastapi,
  siFigma,
  siGit,
  siGithub,
  siGooglegemini,
  siGoogle,
  siGooglemaps,
  siHtml5,
  siJavascript,
  siJsonwebtokens,
  siKaggle,
  siMysql,
  siNextdotjs,
  siOllama,
  siSpringboot,
  siPython,
  siReact,
  siSqlite,
  siTailwindcss,
  siTypescript,
} from "simple-icons";

/** Brand mark with a single 24x24 SVG path + brand hex. */
export interface BrandMark {
  path: string;
  hex: string;
}

export interface TechInfo {
  label: string;
  /** Null when no official mark is available; the UI shows a monogram instead. */
  mark: BrandMark | { src: string } | null;
}

const m = (icon: { path: string; hex: string }): BrandMark => ({ path: icon.path, hex: icon.hex });

/**
 * Every technology the site can show. Projects, skills, and experience refer
 * to these ids, so a logo/label is defined once and stays consistent.
 */
export const TECH = {
  java: {
    label: "Java",
    mark: {
      hex: "BB4925",
      path: "M13 0c2 5-9 5-3 11C8 6 18 5 13 0Zm4 4c-7 3-6 5-3 7-1-3 1-5 3-7ZM4 12h13c0 6-2 8-6.5 8S4 18 4 12Zm13 1h2c5 0 3 6-3 6l1-2c3 0 4-3 1-3h-1ZM1 20q10 3 21 0-6 6-21 0Z",
    },
  },
  springboot: { label: "Spring Boot", mark: m(siSpringboot) },
  python: { label: "Python", mark: m(siPython) },
  fastapi: { label: "FastAPI", mark: m(siFastapi) },
  nextjs: { label: "Next.js", mark: m(siNextdotjs) },
  react: { label: "React", mark: m(siReact) },
  typescript: { label: "TypeScript", mark: m(siTypescript) },
  javascript: { label: "JavaScript", mark: m(siJavascript) },
  tailwind: { label: "Tailwind CSS", mark: m(siTailwindcss) },
  sqlite: { label: "SQLite", mark: m(siSqlite) },
  duckdb: { label: "DuckDB", mark: m(siDuckdb) },
  mysql: { label: "MySQL", mark: m(siMysql) },
  gemini: { label: "Google Gemini", mark: m(siGooglegemini) },
  ollama: { label: "Ollama", mark: m(siOllama) },
  googlemaps: { label: "Google Maps API", mark: m(siGooglemaps) },
  ortools: { label: "Google OR-Tools", mark: m(siGoogle) },
  jwt: { label: "JWT auth", mark: m(siJsonwebtokens) },
  docker: { label: "Docker", mark: m(siDocker) },
  c: { label: "C", mark: { src: "/c-language.png" } },
  redis: { label: "Redis", mark: m(siRedis) },
  intellij: { label: "IntelliJ IDEA", mark: m(siIntellijidea) },
  cpp: { label: "C++", mark: m(siCplusplus) },
  sql: {
    label: "SQL",
    mark: {
      hex: "356A91",
      path: "M3 6a9 4 0 1 0 18 0 9 4 0 1 0-18 0Zm0 3v4c0 5 18 5 18 0V9c-3 4-15 4-18 0Zm0 7v3c0 5 18 5 18 0v-3c-3 4-15 4-18 0Z",
    },
  },
  html: { label: "HTML", mark: m(siHtml5) },
  css: { label: "CSS", mark: m(siCss) },
  express: { label: "Express.js", mark: m(siExpress) },
  git: { label: "Git", mark: m(siGit) },
  github: { label: "GitHub", mark: m(siGithub) },
  figma: { label: "Figma", mark: m(siFigma) },
  vscode: {
    label: "VS Code",
    mark: {
      hex: "007ACC",
      path: "M17 0 7.5 9 3 5.5 0 7.2 5 12 0 16.8 3 18.5 7.5 15 17 24 23 21V3ZM17 7v10l-6.5-5Z",
    },
  },
  kaggle: { label: "Kaggle", mark: m(siKaggle) },
} satisfies Record<string, TechInfo>;

export type TechId = keyof typeof TECH;
