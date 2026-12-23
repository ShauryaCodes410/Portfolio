import type { PlaceId } from "@/game/state/session";

/**
 * Pixel art for the Royal Archive, drawn as crisp SVG from character maps
 * (one character per pixel, "." is transparent). Each colour becomes a
 * single path of horizontal runs, so icons stay sharp at any integer scale
 * and need no image files. Render at whole-number scales only.
 */

type Palette = Record<string, string>;

interface Sprite {
  w: number;
  h: number;
  layers: { fill: string; d: string }[];
}

function sprite(rows: readonly string[], palette: Palette): Sprite {
  const w = rows[0].length;
  const paths = new Map<string, string>();
  rows.forEach((row, y) => {
    if (row.length !== w) throw new Error(`Pixel row ${y} is ${row.length} wide, expected ${w}.`);
    let x = 0;
    while (x < w) {
      const key = row[x];
      let run = 1;
      while (x + run < w && row[x + run] === key) run += 1;
      if (key !== ".") {
        const fill = palette[key];
        if (!fill) throw new Error(`No colour for pixel "${key}".`);
        paths.set(fill, `${paths.get(fill) ?? ""}M${x} ${y}h${run}v1h-${run}z`);
      }
      x += run;
    }
  });
  return { w, h: rows.length, layers: Array.from(paths, ([fill, d]) => ({ fill, d })) };
}

/** Shared palette: walnut outline, antique gold, navy, parchment, plus a few local hues. */
const P: Palette = {
  k: "#2b1d14",
  g: "#c9a14a",
  G: "#ecd28a",
  d: "#93722b",
  n: "#1f3550",
  N: "#35577d",
  p: "#f4e7cb",
  w: "#7c4f2b",
  W: "#a8723f",
  r: "#9c3b2b",
  R: "#c65c40",
  s: "#8c9097",
  S: "#c9cdd2",
  e: "#4f7a43",
  E: "#83ab5f",
  f: "#33552f",
  b: "#2f6f9f",
  B: "#86bede",
};

const ICONS: Record<PlaceId, Sprite> = {
  home: sprite(
    [
      ".......k........",
      "......kRk.......",
      ".....kRRRk..kk..",
      "....kRRRRRkkRRk.",
      "...kRRRRRRRkRRk.",
      "..kRRRRRRRRkkkk.",
      ".kkkkkkkkkkkkkk.",
      "..kppppppppppk..",
      "..kpkBkppBkBpk..",
      "..kpkkkppkkkpk..",
      "..kpppwkwppppk..",
      "..kpppwWwppppk..",
      "..kpppwkwppppk..",
      "..kkkkkkkkkkkk..",
      "....kkkkkk......",
      "................",
    ],
    P,
  ),
  castle: sprite(
    [
      "................",
      "................",
      ".kkkkkk.........",
      "kGGGGGgkkkkkkk..",
      "kgggggggggggggk.",
      "kgkpppppppppkgk.",
      "kgkpppppppppkgk.",
      "kkkkkkkkkkkkkkkk",
      "kGGGGGGGGGGGGGgk",
      "kGggggggggggggdk",
      "kGgggkppppkgggdk",
      "kGggggkkkkggggdk",
      "kGggggggggggggdk",
      ".kddddddddddddk.",
      "..kkkkkkkkkkkk..",
      "................",
    ],
    P,
  ),
  workshop: sprite(
    [
      "................",
      "........kkkkkk..",
      "........kSSSSk..",
      "........kkkkkk..",
      "..........kwk...",
      "..........kwk...",
      "..........kWk...",
      "..........kkk...",
      "......g.G.......",
      ".kkkkkkkkkkkkk..",
      "kssSSSSSSSSssk..",
      ".kkkssssssssk...",
      "....kssssssk....",
      "...ksssssssk....",
      "..kkkkkkkkkkk...",
      "................",
    ],
    P,
  ),
  forest: sprite(
    [
      "................",
      "......kkkk......",
      "....kkeEEekk....",
      "...keEEEeeeek...",
      "..keEEeeeeeeek..",
      "..keEeeeeeeefk..",
      ".keeeeeeeeeefk..",
      ".keeeeeeeeeffk..",
      "..keeeeeeeffk...",
      "...kfeeeffffk...",
      "....kkkwwkkk....",
      "......kwwk......",
      "......kwwk......",
      "......kwWk......",
      "....kkkkkkkk....",
      "................",
    ],
    P,
  ),
  mountain: sprite(
    [
      "................",
      "................",
      ".........kgg....",
      ".........kGgg...",
      ".........k......",
      "........kSk.....",
      ".......kSSSk....",
      "......kSSsSSk...",
      ".....ksSsssssk..",
      "....ksssssssssk.",
      "...ksssssssssssk",
      "..kssssssssssssk",
      ".keessssssseeeek",
      "keeeeeeeeeeeeeek",
      "kkkkkkkkkkkkkkkk",
      "................",
    ],
    P,
  ),
  harbor: sprite(
    [
      "................",
      ".......kk.......",
      "......kGGk......",
      ".....kg..gk.....",
      "......kggk......",
      "....kkkggkkk....",
      "....kggggggk....",
      "....kkkggkkk....",
      "......kggk......",
      "......kggk......",
      "..k...kggk...k..",
      ".kgk..kggk..kgk.",
      ".kggk.kggk.kggk.",
      "..kggggggggggk..",
      "...kkggggggkk...",
      ".....kkkkkk.....",
    ],
    P,
  ),
};

const CREST = sprite(
  [
    "..k....kk....k..",
    "..kgk.kGGk.kgk..",
    "..kgGkgGGgkGgk..",
    "..kggggggggggk..",
    "..kkkkkkkkkkkk..",
    ".kkkkkkkkkkkkkk.",
    ".kggggggggggggk.",
    ".kgNnnnnnnnnngk.",
    ".kgNnnpppppnngk.",
    ".kgNnppnnnnnngk.",
    ".kgNnppnnnnnngk.",
    ".kgNnnppppnnngk.",
    ".kgNnnnnnppnngk.",
    ".kgNnnnnnppnngk.",
    ".kgNnpppppnnngk.",
    "..kgNnnnnnnngk..",
    "...kgnnnnnngk...",
    "....kggnnggk....",
    ".....kggggk.....",
    "......kggk......",
    ".......kk.......",
  ],
  P,
);

/** Bust of the in-game hero: spiky dark hair, glasses, light grey shirt. */
const PORTRAIT = sprite(
  [
    "....h.h..h.h....",
    "...hhhhhhhhhh...",
    "..hhhHhhhhHhhh..",
    "..hhhhhhhhhhhh..",
    "..hhssssssshhh..",
    "..hsssssssssSh..",
    "..hllllllllllh..",
    "..slwllsslwlls..",
    "..sllllssllllS..",
    "..ssssssssssSS..",
    "...ssssssssSs...",
    "....ssskksSs....",
    ".....SsssSS.....",
    "...tttTSStttt...",
    "..tttttttttTTt..",
    ".ttttttttttttTt.",
  ],
  {
    h: "#1a1420",
    H: "#3b2f4a",
    s: "#f0c0a0",
    S: "#d9a484",
    l: "#1c1c22",
    w: "#9fb4c8",
    k: "#9a4a38",
    t: "#d5d5da",
    T: "#a8a8b0",
  },
);

const MEDAL = sprite(
  [
    "................",
    "..kkkk....kkkk..",
    "..knnk....krrk..",
    "...knnk..krrk...",
    "....knnkkrrk....",
    ".....knnrrk.....",
    "......kkkk......",
    ".....kgGGgk.....",
    "....kgGggggk....",
    "...kgGgggggdk...",
    "...kgggggggdk...",
    "...kggggggddk...",
    "....kgggdddk....",
    ".....kddddk.....",
    "......kkkk......",
    "................",
  ],
  P,
);

const CLOSE = sprite(
  [
    "kkkkkkkkkkkk",
    "kgNNNNNNNNgk",
    "kNgk....kgNk",
    "kN.gk..kg.Nk",
    "kN..gkkg..Nk",
    "kN...kk...Nk",
    "kN..gkkg..Nk",
    "kN.kg..gk.Nk",
    "kNgk....kgNk",
    "kgNNNNNNNNgk",
    "kkkkkkkkkkkk",
  ],
  P,
);

const LEAF = sprite(
  [
    "....kkk.",
    "..kkEEk.",
    ".kEEeek.",
    ".kEeefk.",
    "kEeefk..",
    "keefk...",
    ".kkk....",
    "k.......",
  ],
  P,
);

function PixelSprite({ art, scale, className }: { art: Sprite; scale: number; className?: string }) {
  return (
    <svg
      className={className}
      width={art.w * scale}
      height={art.h * scale}
      viewBox={`0 0 ${art.w} ${art.h}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      {art.layers.map((layer) => (
        <path key={layer.fill} fill={layer.fill} d={layer.d} />
      ))}
    </svg>
  );
}

export function PlaceIcon({ place, scale = 2, className }: { place: PlaceId; scale?: number; className?: string }) {
  return <PixelSprite art={ICONS[place]} scale={scale} className={className} />;
}

/** The portfolio crest: a navy shield with a pixel "S" under a gold crown. */
export function Crest({ scale = 2, className }: { scale?: number; className?: string }) {
  return <PixelSprite art={CREST} scale={scale} className={className} />;
}

export function Portrait({ scale = 5, className }: { scale?: number; className?: string }) {
  return <PixelSprite art={PORTRAIT} scale={scale} className={className} />;
}

export function Medal({ scale = 3, className }: { scale?: number; className?: string }) {
  return <PixelSprite art={MEDAL} scale={scale} className={className} />;
}

export function Leaf({ scale = 2, className }: { scale?: number; className?: string }) {
  return <PixelSprite art={LEAF} scale={scale} className={className} />;
}

/** Square navy tile with a gold X — used as the archive Close control. */
export function CloseIcon({ scale = 2, className }: { scale?: number; className?: string }) {
  return <PixelSprite art={CLOSE} scale={scale} className={className} />;
}

/** Brass compass with a two-tone north needle. */
export function CompassRose({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="-2 -4 88 112" aria-hidden="true" focusable="false">
      <g stroke="#493523" strokeWidth="2">
        <circle cx="42" cy="12" r="10" fill="none" strokeWidth="6" />
        <circle cx="42" cy="12" r="10" fill="none" stroke="#bd965b" strokeWidth="2.5" />
        <rect x="37" y="17" width="10" height="10" rx="2" fill="#a17b47" />
        <circle cx="42" cy="63" r="40" fill="#8b653d" />
        <path d="M4 63A38 38 0 0 1 80 63" stroke="#dcb77a" fill="none" strokeWidth="3" />
        <circle cx="42" cy="63" r="35" fill="#568479" />
        <circle cx="42" cy="63" r="32" fill="#f2e2bd" stroke="#926a3d" />
      </g>
      <circle cx="42" cy="63" r="29" fill="none" stroke="#a38557" strokeWidth="2" pathLength="120" strokeDasharray="1 2" />
      <g fill="#503921" fontFamily="Georgia, serif" fontSize="9" fontWeight="bold" textAnchor="middle">
        <text x="42" y="43">N</text><text x="42" y="89">S</text>
        <text x="19" y="66">W</text><text x="65" y="66">E</text>
      </g>
      <g transform="translate(42 63)">
        {[0, 45, 90, 135, 180, 225, 270, 315].map(angle => (
          <g key={angle} transform={"rotate(" + angle + ")"} opacity={angle % 90 ? .55 : 1}>
            <path d="M-4 0 0-18 4 0Z" fill="#795c39" />
            <path d="M0-15 3 0H0Z" fill="#c7a773" />
          </g>
        ))}
        <g transform="rotate(41)">
          <path d="M0-27 5 0 0 27-5 0Z" fill="#29323b" stroke="#36291e" strokeWidth="1.5" />
          <path d="M0-24V0H-4ZM0 24V0H4Z" fill="#788086" />
        </g>
        <circle r="4" fill="#bd8c45" stroke="#463320" strokeWidth="1.5" />
        <circle cx="-1" cy="-1" r="1.4" fill="#ffe2a2" />
      </g>
    </svg>
  );
}
