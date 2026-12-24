import { dot, makeCanvas } from "./canvas";

const colors: Record<string, string> = {
  n: "#502b22", f: "#dd762d", u: "#ffb853",
  k: "#38232a", b: "#834422", o: "#dd762d", a: "#ffb853", w: "#fff4d1",
  s: "#cdb998", r: "#e7623c", p: "#ffb18b", t: "#88ddcf", y: "#ffe467",
  d: "#245f62", m: "#633527", g: "#c88b37", h: "#fff9af", v: "#a49afb",
};

const cat = [
  ".....n....n...", ".....nn..nn...", ".nn..nfnnfn...", ".nf.nnffffnn..",
  ".nf.nfknfkfn..", "..nnnfffpfnn..", "..nufffwwwn...", "..nfffuffn....",
  "...nffnffn....",
];
const box = [
  ".kkkkkkkkkkkkk.", ".kggboogbooggk.", ".kbbbooyboobbk.",
  ".kggbbgggbbggk.", ".kkkkkkkkkkkkk.",
];

const sprites: Record<string, string[]> = {
  cat: [...cat, "...nwnnnwn....", "...nn..nn....."],
  "cat-step": [...cat, "..nwn..nnwn...", "..nn.....nn..."],
  sleeping: [
    ".......n....n..", "...nnnnnn..nn..", "..nuufffnnnfn..", ".nuffffnfffffn.",
    ".nfffffnunnuun.", "nnfffffnffpffn.", "nfunnnffnnnnn..", ".nnnnnnnnnnn...",
  ],
  sleepZ: ["wwwww", "...w.", "..w..", ".w...", "wwwww"],
  sparkle: ["..h..", ".yhy.", "yhwhy", ".yhy.", "..h.."],
  duck: [
    "........kkk...", ".......kwwwk..", ".......kwkwkaa",
    ".kk....kwwwkoo", "..kwwwwwwwk...", "..kwswwsssk...",
    "...ksssssk....", ".ttdkkkkkdt...", "....tttt...tt.",
  ],
  chest: [
    "...kkkkkkkkk...", "..kgaggaagagk..", ".kgbooggoobbgk.",
    ".kggbbgggbbggk.", ".kkkkkyhykkkkk.", ...box,
  ],
  "chest-open": [
    ".......h.......", "......hyh......", "..kkkkkhkkkkk..",
    ".kggbgggggbggk.", ".kbmmmmmmmmmbk.", ".kmmmyhmmymmmk.",
    ".kmyyayhyahymk.", ...box,
  ],
  shell: ["..sss..", ".swwws.", "swpwpws", ".sppps.", "..bbb.."],
  starfish: ["...o...", "...r...", "oorrroo", ".rrarr.", "..ror..", ".or.ro.", ".r...r."],
};

export function createIslandDetails() {
  for (const [name, color] of [["gold", "y"], ["lilac", "v"]]) {
    sprites[name] = ["c...c", "ac.ca", ".ckc.", ".aka."].map(row => row.replaceAll("c", color));
    sprites[name + "-fold"] = ["..c..", "..ca.", "..ka.", "..k.."].map(row => row.replaceAll("c", color));
  }
  return Object.entries(sprites).map(([key, rows]) => {
    const { canvas, ctx } = makeCanvas(rows[0].length, rows.length);
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] !== ".") dot(ctx, x, y, colors[row[x]]);
      }
    });
    return { key, canvas };
  });
}
