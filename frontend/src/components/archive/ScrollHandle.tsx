import type { PlaceId } from "@/game/state/session";

function Vine() {
  return (
    <svg className="sc-vine" viewBox="0 0 112 36" fill="none" stroke="#38452a" strokeLinejoin="round">
      <path d="M1 9C19 36 34 31 55 15S88 3 110 19M27 27Q41 24 42 5M74 7Q87 13 91 28" strokeWidth="1.8" />
      {[[13, 20, -60], [24, 27, 49], [40, 16, -114], [43, 22, 26], [57, 14, -95], [77, 8, 8], [88, 19, 61], [98, 11, -50]].map(([x,y,a]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${a})`}>
          <path d="M0 0Q1-7 6-7L12-9 11-4 13-2Q7 2 0 0Z" fill="#748543"/>
          <path d="M1-1L10-6" stroke="#b7bc71"/>
        </g>
      ))}
    </svg>
  );
}

function Engraving({ place }: { place: PlaceId }) {
  return (
    <svg className="sc-engraving" viewBox="0 0 120 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      {place === "mountain" && <path d="M12 19L30 8L36 12M26 19L44 5L51 11M39 19L60 2L81 19M69 10L77 6L96 19M87 12L93 9L108 19M51 10L56 9L59 12L62 8L69 10"/>}
      {place === "harbor" && <path d="M4 12Q15 4 27 12T50 12T73 12T96 12T116 12M16 17Q24 14 32 18T53 17T73 17T96 17M44 7Q51 7 56 4T72 5T82 7"/>}
      {place === "castle" && <>
        <path d="M54 12L60 4L66 12L60 20Z" fill="currentColor"/>
        {[false,true].map(flip => <path key={String(flip)} transform={flip ? "translate(120 0) scale(-1 1)" : undefined} d="M2 12H13C26 12 30 2 41 3C53 4 54 18 44 18C36 18 37 9 43 11M55 12C46 26 30 20 25 14C17 3 11 5 12 9M25 15Q18 22 14 17"/> )}
      </>}
      {place === "workshop" && <>
        <circle cx="60" cy="12" r="8" strokeWidth="3" strokeDasharray="3 2"/>
        <circle cx="60" cy="12" r="6"/><circle cx="60" cy="12" r="2.5"/>
        <path d="M26 12H45M75 12H94M33 9L37 12L33 15M87 9L83 12L87 15"/>
      </>}
    </svg>
  );
}

export default function ScrollHandle({ place, bottom = false }: { place: PlaceId; bottom?: boolean }) {
  return (
    <div className={`sc-roller sc-roller-${bottom ? "bottom" : "top"}`} aria-hidden="true">
      {["left", "right"].map(side => (
        <span key={side} className={`sc-end sc-end-${side}`}>
          <span className="sc-collar" />
          <span className="sc-band" />
          {place === "forest" && <Vine />}
        </span>
      ))}
      {place !== "forest" && place !== "home" && <Engraving place={place} />}
    </div>
  );
}
