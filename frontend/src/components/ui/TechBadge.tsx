import Image from "next/image";
import { TECH, type TechInfo, type TechId } from "@/content/tech";

/** Very light brand colours (e.g. DuckDB yellow) need a dark tile to stay visible. */
function isLight(hex: string): boolean {
  const n = Number.parseInt(hex, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.72;
}

/** Near-black marks (Next.js, Ollama, …) follow the text colour instead. */
function isDark(hex: string): boolean {
  const n = Number.parseInt(hex, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.12;
}

export function BrandIcon({ mark, label, size = 18 }: { mark: TechInfo["mark"]; label: string; size?: number }) {
  if (!mark) {
    const initials = label
      .replace(/[^A-Za-z0-9+ ]/g, "")
      .split(" ")
      .map((word) => word[0])
      .join("")
      .slice(0, 2);
    return (
      <span className="brand-icon is-monogram" style={{ width: size + 8, height: size + 8 }} aria-hidden="true">
        {initials}
      </span>
    );
  }
  if ("src" in mark) {
    return (
      <span className="brand-icon" style={{ width: size + 8, height: size + 8 }} aria-hidden="true">
        <Image src={mark.src} alt="" width={size} height={size} unoptimized style={{ width: "100%", height: "100%", maxWidth: size, maxHeight: size, objectFit: "contain" }} />
      </span>
    );
  }
  const light = isLight(mark.hex);
  const fill = isDark(mark.hex) ? "currentColor" : `#${mark.hex}`;
  return (
    <span
      className={`brand-icon${light ? " is-inverse" : ""}`}
      style={{ width: size + 8, height: size + 8 }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" width={size} height={size} focusable="false">
        <path d={mark.path} fill={fill} />
      </svg>
    </span>
  );
}

export default function TechBadge({ id, size = 16, note }: { id: TechId; size?: number; note?: string }) {
  const tech = TECH[id];
  return (
    <li className="tech-badge">
      <BrandIcon mark={tech.mark} label={tech.label} size={size} />
      <span>{tech.label}</span>
      {note ? <span className="tech-badge-note">{note}</span> : null}
    </li>
  );
}
