import type { TechId } from "./tech";

/**
 * Portfolio content for every destination except Projects (see projects.ts).
 *
 * Source of truth: Shaurya's resume (July 2026) and his public GitHub. Only
 * contact channels he approved for public display are listed (no phone).
 * Leave a field out rather than guess; the UI hides anything missing.
 */

export const PROFILE = {
  name: "Shaurya Agarwal",
  shortName: "Shaurya",
  role: "Software Engineering student at DTU",
  education: {
    degree: "B.Tech in Software Engineering",
    school: "Delhi Technological University, New Delhi",
    cgpa: 8.67,
    years: "2024 – 2028",
  },
  links: {
    email: "shaurya55525@gmail.com",
    github: "https://github.com/ShauryaCodes410",
    linkedin: "https://www.linkedin.com/in/shaurya-agarwal-512184323/",
    x: "https://x.com/shaurya_sqrd",
  },
};

export const INTRO = "Hi, I’m Shaurya! I study at Delhi Technological University. Come explore my portfolio with me.";

/* ---------------- About Me (Home) ---------------- */

export const ABOUT = {
  intro:
    "Hi, I’m Shaurya. I love working through complex problems, especially when the fix makes someone’s day a little easier. Outside of coding, I’m into photography and aviation.",
};

export const PHOTOS = [
  { src: "/photography/2222.webp", location: "South Goa, India", alt: "Palm trees silhouetted against a moonlit sky above beach huts" },
  { src: "/photography/0562.webp", location: "Xiamen, China", alt: "A white van with a drinks counter beside the beach" },
  { src: "/photography/0543.webp", location: "Above Hong Kong", alt: "An engine and wingtip above clouds lit by the setting sun" },
  { src: "/photography/4055.webp", location: "Hanoi, Vietnam", alt: "A train passing lantern-lit cafes" },
  { src: "/photography/0672.webp", location: "Macau", alt: "A sports car passing a brightly lit glass facade" },
  { src: "/photography/2192.webp", location: "Panaji, Goa", alt: "Pink flowers framing a blue courtyard" },
  { src: "/photography/0681.webp", location: "Quanzhou, China", alt: "An illuminated bridge against storm clouds" },
  { src: "/photography/1354.webp", location: "Hong Kong", alt: "An orange car on a narrow city street" },
  { src: "/photography/3312.webp", location: "Hội An, Vietnam", alt: "Glowing lanterns and red flags above shop doors" },
  { src: "/photography/4710.webp", location: "Mussoorie, India", alt: "A sunset over a hillside dotted with lights" },
  { src: "/photography/1673.webp", location: "Jodhpur, India", alt: "Stone walls rising against scattered clouds" },
  { src: "/photography/0351.webp", location: "Quanzhou, China", alt: "A white kitten yawning" },
  { src: "/photography/0848.webp", location: "Hong Kong", alt: "A skyline reflected in the harbour at night" },
  { src: "/photography/0408.webp", location: "Quanzhou, China", alt: "Dresses for sale outside brick shops" },
  { src: "/photography/0925.webp", location: "Hong Kong", alt: "A parked sports car in black and white" },
  { src: "/photography/1300.webp", location: "Hong Kong", alt: "A castle illuminated in red against a dark blue sky" },
  { src: "/photography/0281.webp", location: "Quanzhou, China", alt: "Small boats on the beach beyond a wooden railing" },
  { src: "/photography/0820.webp", location: "Quanzhou, China", alt: "Vinyl records and posters beside a warm lamp" },
  { src: "/photography/2878.webp", location: "Ahmedabad, India", alt: "A colourful arch bridge reflected in dark water" },
  { src: "/photography/0810.webp", location: "Quanzhou, China", alt: "Golden light on shop balconies at dusk" },
  { src: "/photography/0574.webp", location: "Xiamen, China", alt: "Blurred neon towers above evening traffic" },
  { src: "/photography/4709.webp", location: "Mussoorie, India", alt: "A tree silhouetted above a layer of mist at sunset" },
];

/* ---------------- Work Experience (Workshop) ---------------- */

export interface Contribution {
  id: string;
  title: string;
  description: string;
}

export interface FieldExposure {
  location: string;
  description: string;
}

export interface Experience {
  id: string;
  organization: string;
  department?: string;
  role: string;
  type?: string;
  start: string;
  end: string;
  current?: boolean;
  location?: string;
  summary: string;
  contributions: Contribution[];
  fieldExposure?: FieldExposure[];
  links?: { label: string; projectId: string }[];
}

export const EXPERIENCE: Experience[] = [
  {
    id: "adani-green",
    organization: "Adani Green Energy Limited",
    department: "Digital Department",
    role: "Summer Intern",
    type: "Summer Internship",
    start: "June 2026",
    end: "July 2026",
    current: false,
    location: "Ahmedabad, Gujarat",
    summary:
      "I defined requirements with business and engineering teams, reviewed vendor integrations and verified fixes.",
    contributions: [
      {
        id: "akasha",
        title: "Akasha",
        description: "Defined feature logic and validated SAP, DPR, TC and P6 data before integration.",
      },
      {
        id: "alphabot",
        title: "AlphaBot",
        description: "Helped translate questions about plant data into SQL.",
      },
    ],
    fieldExposure: [
      {
        location: "Mandvi",
        description: "Demoed daily reporting to wind crews and logged feedback and bugs.",
      },
      {
        location: "Khavda",
        description: "Coordinated vendors and site teams rolling out digital workforce tracking.",
      },
    ],
    links: [{ label: "View AlphaBot project", projectId: "alphabot" }],
  },
];

/* ---------------- Skills (Knowledge Forest) ---------------- */

export interface SkillGroup {
  id: string;
  title: string;
  items: TechId[];
}

export const SKILL_GROUPS: SkillGroup[] = [
  { id: "languages", title: "Languages", items: ["python", "java", "c", "cpp", "javascript", "html"] },
  { id: "frameworks", title: "Frameworks & libraries", items: ["springboot", "express", "fastapi", "tailwind", "nextjs", "react"] },
  { id: "data", title: "Databases & data", items: ["mysql", "sqlite", "duckdb", "redis"] },
  { id: "tools", title: "Tools", items: ["kaggle", "git", "github", "vscode", "intellij", "figma", "ollama"] },
];

/** Newest first. An optional link opens the full article. */
export const LEARNINGS: { title: string; summary: string; href?: string }[] = [];

/* ---------------- Achievements (Summit) ---------------- */

export const ACHIEVEMENTS = {
  highlight: {
    title: "Top 50 of 11,000+ teams",
    event: "TBO Voyage 3.0 · National hackathon",
    description: "Led the team behind NextStep, a travel planner that uses AI to spot scheduling conflicts and suggest new routes.",
    href: "https://github.com/ShauryaCodes410/Voyage-Trip-Companion",
  },
  milestones: [
    { name: "JEE Main", value: "99.4", label: "Percentile" },
    { name: "LeetCode", value: "400+", label: "Problems solved" },
    { name: "GeeksforGeeks", value: "200+", label: "Problems solved" },
  ],
};

/* ---------------- Contact (Harbor) ---------------- */

export interface ContactChannel {
  id: "email" | "github" | "linkedin" | "x";
  label: string;
  value: string;
  href: string;
}

export const CONTACT: ContactChannel[] = [
  { id: "email", label: "Email", value: PROFILE.links.email, href: `mailto:${PROFILE.links.email}` },
  { id: "linkedin", label: "LinkedIn", value: "Shaurya Agarwal", href: PROFILE.links.linkedin },
  { id: "github", label: "GitHub", value: "ShauryaCodes410", href: PROFILE.links.github },
  { id: "x", label: "X (Twitter)", value: "@shaurya_sqrd", href: PROFILE.links.x },
];
