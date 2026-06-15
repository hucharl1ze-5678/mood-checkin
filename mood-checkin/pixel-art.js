const PALETTE = {
  ".": null,
  W: "#FFFCF7",
  C: "#F0E6D8",
  T: "#D4C4B0",
  B: "#A08060",
  D: "#8B6F47",
  K: "#5C4033",
  E: "#3D2E24",
  P: "#E8C4B8",
  R: "#C07070",
  Y: "#E8C878",
  G: "#B8C8A0",
};

function pixelSvg(rows, px = 5) {
  const h = rows.length;
  const w = Math.max(...rows.map((r) => r.length));
  let rects = "";
  rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      const fill = PALETTE[ch];
      if (fill) {
        rects += `<rect x="${x * px}" y="${y * px}" width="${px}" height="${px}" fill="${fill}"/>`;
      }
    });
  });
  return `<svg class="pixel-sprite" width="${w * px}" height="${h * px}" viewBox="0 0 ${w * px} ${h * px}" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">${rects}</svg>`;
}

const SPRITES = {
  bear: [
    "....DDDD....",
    "...DDDDDD...",
    "..DDBBBBD...",
    ".DDBBBBBBDD.",
    ".DDBBEEBBDD.",
    ".DDBBBBBBDD.",
    "..DDPPPPDD..",
    "...DDDDDD...",
    "....DDDD....",
  ],
  bunny: [
    "..DD..DD..",
    "..DD..DD..",
    "...DDDD...",
    "..DBBBBD..",
    ".DBBBBBBD.",
    ".DBBEEBBD.",
    ".DBBBBBBD.",
    "..DPPPPD..",
    "...DDDD...",
  ],
  cat: [
    "D......D..",
    "DD....DD..",
    ".DDDDDD...",
    ".DBBBBDD..",
    "DDBBEEBBDD",
    ".DBBBBBDD.",
    "..DPPPPD..",
    "...DDDD...",
  ],
  star: [
    "...D...",
    "..DDD..",
    "DDEDD..",
    ".DDDDD.",
    "..D.D..",
  ],
  heart: [
    ".RR..RR.",
    "RRRRRRRR",
    "RRRRRRRR",
    ".RRRRRR.",
    "..RRRR..",
    "...RR...",
  ],
};

const MOOD_HEARTS = {
  broken: [
    "..RR..RR..",
    ".RRR..RRR.",
    ".RRR..RRR.",
    ".RR....RR.",
    ".RR....RR.",
    "..R....R..",
  ],
  empty: [
    "..DD..DD..",
    ".DD....DD.",
    ".DD....DD.",
    "..DD..DD..",
    "...DDDD...",
    "....DD....",
  ],
  full: [
    "..RR..RR..",
    ".RRRRRRRR.",
    ".RRRRRRRR.",
    "..RRRRRR..",
    "...RRRR...",
    "....RR....",
  ],
};

const MOOD_LABELS = {
  broken: "心碎",
  empty: "一般",
  full: "开心",
};

function injectSprite(el, name) {
  if (!el || !SPRITES[name]) return;
  el.innerHTML = pixelSvg(SPRITES[name]);
}

function injectMoodFace(el, value) {
  if (!el) return;
  const v = Number(value);
  const key = v <= 3 ? "broken" : v <= 6 ? "empty" : "full";
  el.innerHTML = pixelSvg(MOOD_HEARTS[key], 7);
  return MOOD_LABELS[key];
}

function moodColor(score) {
  if (score <= 3) return "#C07070";
  if (score <= 6) return "#A08060";
  return "#8B6F47";
}
