// Draws every piece of pixel art on the site from code: `node scripts/make-art.mjs`
// Scenes come in moods (five seasons by day and night, dusk, and a snowy set) and two shapes (wide, tall for
// phones). "day" and "night" are summer. It also writes app/scenes.css, which picks the drawing for each mood.
import sharp from "sharp";
import { mkdirSync, writeFileSync } from "node:fs";

const OUT = "public/pixel";
mkdirSync(OUT, { recursive: true });

/* ───────── tiny pixel canvas ───────── */
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
const hash = (x, y = 0, s = 0) => {
  let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const noise = (x, y, s = 0) => {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};

class Pix {
  constructor(w, h) {
    this.w = w; this.h = h;
    this.d = new Uint8ClampedArray(w * h * 4);
  }
  set(x, y, c, a = 255) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const rgb = typeof c === "string" ? hex(c) : c, i = (y * this.w + x) * 4;
    this.d[i] = rgb[0]; this.d[i + 1] = rgb[1]; this.d[i + 2] = rgb[2]; this.d[i + 3] = a;
  }
  get(x, y) {
    const i = (Math.min(this.h - 1, Math.max(0, y)) * this.w + Math.min(this.w - 1, Math.max(0, x))) * 4;
    return [this.d[i], this.d[i + 1], this.d[i + 2]];
  }
  alpha(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : this.d[(y * this.w + x) * 4 + 3]; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); }
  line(x0, y0, x1, y1, c, t = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) this.rect(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), t, t, c);
  }
  disc(cx, cy, r, c) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) this.set(cx + x, cy + y, c);
  }
  outline(c) {
    const add = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++)
      if (!this.alpha(x, y) && (this.alpha(x - 1, y) || this.alpha(x + 1, y) || this.alpha(x, y - 1) || this.alpha(x, y + 1))) add.push([x, y]);
    add.forEach(([x, y]) => this.set(x, y, c));
    return this;
  }
  blit(src, ox, oy) {
    for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) if (src.alpha(x, y)) this.set(ox + x, oy + y, src.get(x, y));
  }
  save(name) {
    return sharp(Buffer.from(this.d.buffer), { raw: { width: this.w, height: this.h, channels: 4 } })
      .png({ compressionLevel: 9 }).toFile(`${OUT}/${name}.png`);
  }
}

/* ───────── moods ───────── */
const MOODS = {
  day: {
    sky: ["#58b6ee", "#7ccbf3", "#a6dff5", "#d9f2ee"],
    cloud: ["#ffffff", "#e6f3f8", "#c2dded"],
    sun: null, city: ["#a9cfdc", "#8fbdcf"], win: null,
    steel: ["#5d7c94", "#42607a", "#8fb0c2"], water: ["#4fa6bd", "#3c8fab", "#7cc6cf"], glint: "#dff6ee",
    stone: ["#d9b98f", "#c19b70", "#9d7a57"], road: ["#6b7286", "#5c6277", "#e9e4c9"],
    grass: ["#4f9a3c", "#63b043", "#7fc64c", "#a2d85c"], leaf: ["#1f5a3b", "#2d7a42", "#48994a", "#74ba53"],
    bloom: ["#b92f1c", "#e14a22", "#fb7432", "#ffa648"], trunk: ["#5a3b2e", "#7c5540"], lamp: "#f4ecd0", light: 0,
  },
  night: {
    sky: ["#0c1433", "#14224c", "#203465", "#37507f"],
    cloud: ["#3b5284", "#2c4274", "#223663"],
    sun: { c: "#f6f0cf", r: 11, x: 0.78, y: 0.15 }, stars: true, city: ["#1c2c57", "#15224a"], win: "#ffd166",
    steel: ["#5a78ad", "#39548a", "#7c9ccb"], water: ["#16305c", "#11264d", "#264b7a"], glint: "#ffd98a",
    stone: ["#5d6188", "#4a4d74", "#383a5d"], road: ["#2c3154", "#252a4a", "#8d8fae"],
    grass: ["#163f48", "#1c4f50", "#256259", "#347864"], leaf: ["#0c2537", "#123545", "#1a4a50", "#2a635a"],
    bloom: ["#5c1f3d", "#82304a", "#a84655", "#c9665e"], trunk: ["#231f38", "#352c48"], lamp: "#ffe08a", light: 1,
  },
  dusk: {
    sky: ["#51418c", "#a14f93", "#ee7a72", "#ffc46d"],
    cloud: ["#ffb08a", "#e07c8c", "#a95c95"],
    sun: { c: "#fff0b0", r: 15, x: 0.5, y: 0.575 }, city: ["#a7557f", "#874a7d"], win: "#ffe08a",
    steel: ["#55396f", "#412c5e", "#7d4f82"], water: ["#b65c7e", "#8f4b7c", "#f09a72"], glint: "#ffe2a0",
    stone: ["#b97868", "#96605f", "#714a57"], road: ["#5a4468", "#4e3b5f", "#d8a98e"],
    grass: ["#4d5a3a", "#66703c", "#858243", "#ab984c"], leaf: ["#2c2b45", "#3d4147", "#58583f", "#7f7540"],
    bloom: ["#8e2531", "#c23b2d", "#ef6532", "#ffa04a"], trunk: ["#3a2537", "#573440"], lamp: "#ffe08a", light: 0.7,
  },
  snow: {
    snow: "#ffffff",
    sky: ["#7c9dc2", "#a0bbd6", "#c3d6e6", "#e4edf3"],
    cloud: ["#eef4f9", "#d3e0ec", "#b3c8dc"],
    sun: null, city: ["#b4c8da", "#9cb4cb"], win: "#ffe3a0",
    steel: ["#566f8c", "#3f5775", "#8aa3bd"], water: ["#6f9ab8", "#5a86a8", "#9dbfd2"], glint: "#f4fafd",
    stone: ["#f7fbff", "#b9a79a", "#94857f"], road: ["#7c879c", "#8f9bb0", "#f3f7fb"],
    grass: ["#c0d3e6", "#d6e4f0", "#e8f1f8", "#ffffff"], leaf: ["#23504a", "#3a7062", "#9fc6c4", "#ffffff"],
    bloom: ["#a8352b", "#d04a32", "#f2e6ec", "#ffffff"], trunk: ["#4f3a36", "#735650"], lamp: "#ffe08a", light: 0.6,
  },
  snownight: {
    snow: "#c3d0ec",
    sky: ["#0c1433", "#16224c", "#25356a", "#3d5088"],
    cloud: ["#4a5c92", "#3a4a7e", "#2b396a"],
    sun: { c: "#f6f0cf", r: 11, x: 0.78, y: 0.15 }, stars: true, city: ["#26376a", "#1b2a58"], win: "#ffd166",
    steel: ["#33477e", "#25376a", "#5468a0"], water: ["#1b2c5c", "#14234c", "#30487e"], glint: "#ffd98a",
    stone: ["#b4c2e2", "#5d6890", "#434e78"], road: ["#313d66", "#3d4a76", "#a9b7d8"],
    grass: ["#5a6da4", "#7184b8", "#8d9eca", "#b0bfe0"], leaf: ["#122d42", "#1f4355", "#66799f", "#b4c2e2"],
    bloom: ["#511f38", "#7c2f40", "#9a8fb4", "#c3d0ec"], trunk: ["#1f1d38", "#332d4c"], lamp: "#ffe08a", light: 1,
  },
  snowdusk: {
    snow: "#f3e6f2",
    sky: ["#2f3a6b", "#5f5f98", "#b088b2", "#f6c4b4"],
    cloud: ["#e3bccb", "#b18db4", "#7f73a6"],
    sun: { c: "#fff0cf", r: 13, x: 0.5, y: 0.575 }, city: ["#8474a3", "#65609a"], win: "#ffe08a",
    steel: ["#4a4c80", "#383c6e", "#7c76a8"], water: ["#8a7dac", "#6a6a9e", "#d3a3b4"], glint: "#ffe6cf",
    stone: ["#eadcec", "#8f7f9c", "#6d638a"], road: ["#595a85", "#6a6a94", "#e2d3e4"],
    grass: ["#8f92c0", "#aaa8cd", "#c8bdd8", "#ecdcea"], leaf: ["#26355a", "#3b4a6e", "#8f95ba", "#ecdcea"],
    bloom: ["#70284a", "#a33d4d", "#d9c3dc", "#f3e6f2"], trunk: ["#30294c", "#4b3d60"], lamp: "#ffe08a", light: 1,
  },
};

MOODS.day.bright = MOODS.snow.bright = true;
MOODS.night.night = true;
// Seasons. Flags: kash (white autumn grass), puddles, mist, bare (share of the tree's leaves that fell),
// green (the tree is mostly leaves), flowers (colours scattered in the grass).
Object.assign(MOODS, {
  spring: {
    ...MOODS.day,
    sky: ["#79b8ee", "#a4cff2", "#cfe3f1", "#fbe6e4"], cloud: ["#ffffff", "#fbeaf0", "#e6cfe0"],
    grass: ["#57a544", "#74bd4d", "#93d15c", "#bce674"], leaf: ["#2a6b3c", "#3f8a45", "#66ab4e", "#9bcf62"],
    bloom: ["#a52c66", "#d64d8a", "#f283ae", "#ffc3d8"], flowers: [["#d64d8a", "#ffc3d8"], ["#f0b429", "#fff0a8"], ["#8f6ad8", "#d5c2ff"]],
  },
  monsoon: {
    ...MOODS.day,
    sky: ["#7d95a5", "#93a9b4", "#adbfc4", "#cad8d4"], cloud: ["#a9bac3", "#8c9fac", "#728594"],
    city: ["#93a9b0", "#7f979f"], win: "#ffe3a0", steel: ["#4c6577", "#384f61", "#758c99"], water: ["#5f8a8c", "#4b777b", "#86aaa7"], glint: "#dcebe6",
    stone: ["#b39c80", "#978064", "#75624f"], road: ["#4d5669", "#434b5e", "#c9cbbd"],
    grass: ["#2f7a3a", "#3f9241", "#57aa49", "#7cc25a"], leaf: ["#123f30", "#1c5a3a", "#2f7a43", "#55a052"],
    bloom: ["#9c3326", "#c04a2c", "#d9663a", "#e88d55"], trunk: ["#422d28", "#5e4238"], lamp: "#ffe08a", light: 0.55, green: true, puddles: true, flowers: [["#f4f1e6", "#ffffff"]],
  },
  autumn: {
    ...MOODS.day,
    sky: ["#4ba7e6", "#7cc2ef", "#aedcf5", "#f0f1e0"], cloud: ["#ffffff", "#eef6fb", "#cbdff0"],
    grass: ["#7d9438", "#9fae42", "#c0c254", "#dfd873"], leaf: ["#5a6a2c", "#7d8a34", "#a8a83f", "#cfc659"],
    bloom: ["#96501a", "#cb7a22", "#eaa93a", "#f9d674"], kash: true,
  },
  winter: {
    ...MOODS.day,
    sky: ["#a3b8c9", "#bfccd4", "#dadcd5", "#f5e4c8"], cloud: ["#f3f1ea", "#dfe1e0", "#c3ccd1"],
    sun: { c: "#fff3d6", r: 10, x: 0.83, y: 0.2 }, city: ["#c3cbcd", "#b0bcc2"], steel: ["#76899a", "#5f7385", "#a3b1bb"], water: ["#8fa9b2", "#7d99a5", "#b9c9ca"], glint: "#fbf3e0",
    stone: ["#d3bfa1", "#b7a187", "#938070"], road: ["#7d8290", "#6f7483", "#e6e0cc"],
    grass: ["#7c8f4c", "#98a55a", "#b3b76c", "#cfcb8a"], leaf: ["#46603f", "#5e774a", "#839457", "#aab06d"],
    bloom: ["#7a5a34", "#9c7540", "#bd9650", "#d9bb77"], trunk: ["#54443c", "#756153"], bare: 0.72, mist: "#eef0ea",
  },
});
const nightOf = (over) => ({ ...MOODS.night, ...over });
Object.assign(MOODS, {
  "spring-night": nightOf({ bloom: ["#5a1f4d", "#8a3568", "#b45685", "#d987ab"], grass: ["#1a4746", "#23594d", "#30705a", "#468a63"], flowers: [["#a34a7c", "#d987ab"], ["#b98a3c", "#e6c36a"]] }),
  "monsoon-night": nightOf({
    sky: ["#101a2e", "#1a2740", "#283952", "#3d5066"], cloud: ["#34465c", "#28384d", "#1e2c40"], sun: null, stars: false,
    grass: ["#103630", "#164638", "#1f5843", "#2d6e4e"], bloom: ["#4a1d30", "#6b2b38", "#8a3f40", "#a85d50"], green: true, puddles: true, flowers: [["#a9b2c8", "#d8deea"]],
  }),
  "autumn-night": nightOf({ grass: ["#2f3f3d", "#435142", "#5a6448", "#78794f"], leaf: ["#1a2a36", "#29393c", "#3f4c42", "#5d6549"], bloom: ["#4d2c2c", "#7a4a2e", "#a37035", "#c99a4c"], kash: true }),
  "winter-night": nightOf({ sky: ["#121a38", "#1f2a50", "#33416a", "#54628a"], grass: ["#2b3d45", "#38494b", "#4a5a54", "#636f5e"], bloom: ["#2e2a3a", "#443a44", "#5e4e4e", "#7b675a"], bare: 0.72, mist: "#5b6a92" }),
});

const ramp = (stops, t) => {
  const p = Math.min(0.9999, Math.max(0, t)) * (stops.length - 1), i = Math.floor(p);
  return [stops[i], stops[i + 1], p - i];
};

function cloud(p, cx, cy, s, pal, seed) {
  // flat-bottomed pile of puffs, lit from the top left
  const puffs = [];
  const n = 7;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1) - 0.5;
    puffs.push([cx + t * s * 4.2, cy - (0.25 - t * t) * s * 3 * (0.6 + hash(i, seed) * 0.6), s * (0.55 + (0.25 - t * t) * 1.9)]);
  }
  for (let y = Math.floor(cy - s * 3); y <= cy; y++)
    for (let x = Math.floor(cx - s * 4); x <= cx + s * 4; x++) {
      let best = -1;
      for (const [px, py, r] of puffs) {
        const dx = x - px, dy = y - py;
        if (dx * dx + dy * dy <= r * r) best = Math.max(best, (-dx * 0.35 - dy) / r);
      }
      if (best === -1) continue;
      const shade = best * 0.6 + (cy - y) / (s * 3) * 0.7 + (bayer(x, y) - 0.5) * 0.25;
      p.set(x, y, shade > 0.48 ? pal[0] : shade > 0.14 ? pal[1] : pal[2]);
    }
}

function clump(p, cx, cy, r, pal, seed) {
  for (let y = -r - 1; y <= r + 1; y++)
    for (let x = -r - 1; x <= r + 1; x++) {
      const d = Math.hypot(x, y * 1.15) / r + (hash(cx + x, cy + y, seed) - 0.5) * 0.35;
      if (d > 1) continue;
      const l = (-x * 0.5 - y) / r + (hash(cx + x, cy + y, seed + 9) - 0.5) * 0.9;
      p.set(cx + x, cy + y, pal[l > 0.75 ? 3 : l > 0.15 ? 2 : l > -0.45 ? 1 : 0]);
    }
}

function palm(p, x, base, h, lean, m, s = 1) {
  const tx = (t) => x + lean * t * t;
  for (let i = 0; i <= h; i++) {
    const t = i / h, w = t < 0.08 ? 5 : t < 0.5 ? 4 : 3;
    p.rect(Math.round(tx(t)) - 1, base - i, w, 1, i % 5 === 0 ? m.trunk[0] : m.trunk[1]);
    p.set(Math.round(tx(t)) - 1, base - i, m.trunk[0]);
  }
  const cx = tx(1) + 1, cy = base - h;
  const fronds = [[-30, 13], [-26, -2], [-15, -13], [2, -17], [17, -12], [28, -1], [30, 14], [-18, 22], [19, 23]];
  fronds.forEach(([fx, fy], k) => {
    const L = 30;
    for (let i = 0; i <= L; i++) {
      const t = i / L;
      const px = cx + fx * s * t, py = cy + fy * s * t - Math.sin(t * Math.PI) * 9 * s + t * t * 5 * s;
      const len = Math.round((1 - Math.abs(t - 0.35)) * 8 * s);
      for (let j = 0; j < len; j++) if ((i + j) % 3) p.set(px + Math.sign(fx) * j * 0.25, py + j, m.leaf[j < 2 ? 3 - (k % 2) : j < 5 ? 1 + (k % 2) : 0]);
      p.set(px, py, m.leaf[3]);
    }
  });
  [[-2, 2], [2, 3], [0, 5]].forEach(([a, b]) => p.disc(cx + a, cy + b, 2, m.trunk[0]));
}

function gulmohar(p, x, base, m, s = 1) {
  const b = (x0, y0, x1, y1, t) => { p.line(x0, y0, x1, y1, m.trunk[1], t); p.line(x0, y0, x1, y1, m.trunk[0], Math.max(1, t - 2)); };
  const S = (v) => v * s;
  b(x, base, x - S(4), base - S(44), 7); b(x - S(4), base - S(42), x - S(40), base - S(78), 4);
  b(x - S(3), base - S(44), x + S(26), base - S(84), 5); b(x - S(4), base - S(44), x - S(8), base - S(92), 4);
  const pts = [];
  for (let i = 0; i < 74; i++) {
    const a = hash(i, 3, 5) * Math.PI * 2, r = Math.sqrt(hash(i, 4, 5));
    pts.push([x - S(4) + Math.cos(a) * r * S(66), base - S(92) + Math.sin(a) * r * S(27) + Math.abs(Math.cos(a) * r) * S(9), S(6 + hash(i, 5) * 8)]);
  }
  pts.sort((a, c) => c[1] - a[1]);
  if (m.bare) for (let i = 0; i < 26; i++) {
    const [px, py] = pts[i * 2 + 9], from = [[-40, 78], [26, 84], [-8, 92]][i % 3];
    p.line(x + S(from[0]), base - S(from[1]), px, py - S(8), m.trunk[i % 2], 1 + (i % 4 === 0));
  }
  pts.forEach(([px, py, r], i) => {
    if (m.bare && hash(i, 77) < m.bare) return;
    clump(p, Math.round(px), Math.round(py), Math.round(m.bare ? r * 0.7 : r), (m.green ? i % 6 !== 0 : i % 4 === 0) ? m.leaf : m.bloom, i);
  });
  for (let i = 0; i < 90; i++) p.set(x + (hash(i, 21) - 0.5) * S(130), base - 2 + hash(i, 22) * 16, m.bloom[2 + (i % 2)]);
}

function lampPost(p, x, base, m) {
  p.rect(x, base - 46, 2, 46, "#23283a"); p.rect(x - 2, base - 3, 6, 3, "#23283a"); p.rect(x - 1, base - 34, 4, 1, "#23283a");
  p.rect(x - 3, base - 55, 8, 8, m.lamp); p.rect(x - 4, base - 47, 10, 1, "#23283a"); p.rect(x - 4, base - 56, 10, 1, "#23283a");
  p.rect(x - 1, base - 58, 4, 2, "#23283a"); p.rect(x - 4, base - 55, 1, 8, "#23283a"); p.rect(x + 5, base - 55, 1, 8, "#23283a");
  if (!m.light) return;
  for (let Y = -26; Y <= 26; Y++) for (let X = -26; X <= 26; X++) {
    const d = Math.hypot(X, Y) / 26, gx = x + 1 + X, gy = base - 51 + Y;
    const q = d < 1 ? Math.floor((1 - d) * 4 + bayer(gx, gy)) / 5 : 0;
    if (q > 0 && !p.alpha(gx, gy)) p.set(gx, gy, "#ffd166", Math.round(q * 140 * m.light));
  }
}
function glow(p, cx, cy, r, c, k) {
  const rgb = hex(c);
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    const d = Math.hypot(x, y) / r, X = cx + x, Y = cy + y;
    if (d >= 1 || X < 0 || Y < 0 || X >= p.w || Y >= p.h || !p.alpha(X, Y)) continue;
    const q = Math.floor((1 - d) * 4 + bayer(X, Y)) / 5;
    p.set(X, Y, mix(p.get(X, Y), rgb, q * k));
  }
}

function bridge(p, cx, deck, half, H, m) {
  // a Howrah-style cantilever: anchor arm, tower, long dip to the middle, mirrored
  const tower = half * 0.56;
  const top = (u) => {
    const a = Math.abs(u);
    if (a > tower) return deck - 2 - (H - 2) * Math.pow(1 - (a - tower) / (half - tower), 1.15);
    return deck - H * (0.3 + 0.7 * Math.pow(a / tower, 2.1));
  };
  const plane = (ox, oy, c) => {
    const step = 9;
    for (let u = -half; u < half; u += step) {
      const v = Math.min(half, u + step), x0 = cx + u + ox, x1 = cx + v + ox, d = deck + oy;
      p.line(x0, top(u) + oy, x1, top(v) + oy, c, 3);
      p.line(x0, top(u) + oy, x0, d, c);
      const mid = (top(u) + deck) / 2 + oy;
      if (deck - top(u) > 14) { p.line(x0, mid, x1, top(v) + oy, c); p.line(x0, mid, x1, d, c); }
      else p.line(x0, u < 0 ? d : top(u) + oy, x1, u < 0 ? top(v) + oy : d, c);
    }
  };
  plane(4, -2, m.steel[2]);
  plane(0, 0, m.steel[0]);
  if (m.snow) for (let u = -half; u <= half; u++) p.set(cx + u, Math.round(top(u)) - 1, m.snow);
  for (const s of [-1, 1]) {
    const x = Math.round(cx + s * tower);
    p.rect(x - 2, deck - H - 4, 5, H + 4, m.steel[1]); p.rect(x - 3, deck - H - 5, 7, 2, m.steel[1]);
    p.rect(x - 1, deck - H - 9, 1, 4, m.steel[1]);
    p.rect(x - 7, deck + 4, 15, 9, m.stone[1]); p.rect(x - 7, deck + 4, 15, 1, m.stone[0]); p.rect(x + 4, deck + 5, 4, 8, m.stone[2]);
  }
  p.rect(0, deck, p.w, 2, m.steel[1]); p.rect(0, deck + 2, p.w, 1, m.steel[0]);
  for (let x = 2; x < p.w; x += 6) p.set(x, deck - 1, m.steel[1]);
  if (m.light) for (let u = -half; u <= half; u += 9) { p.set(cx + u, Math.round(top(u)) - 1, "#ffe9a8"); p.set(cx + u, deck - 2, "#ffd166"); }
}

// settles snow on every edge that faces the sky
function snowCap(p, c, keep = 0.8, under = 0) {
  const top = [];
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++)
    if (p.alpha(x, y) === 255 && p.alpha(x, y - 1) < 255 && hash(x, y, 61) < keep) top.push([x, y + under]);
  top.forEach(([x, y]) => p.alpha(x, y) && p.set(x, y, c));
  return p;
}

function snowman(p, x, base, m) {
  const dark = m.grass[0], ink = "#23283a";
  for (const [dy, r] of [[-7, 8], [-19, 6]]) { p.disc(x, base + dy, r, ink); p.disc(x, base + dy, r - 1, dark); p.disc(x - 1, base + dy - 1, r - 2, m.snow); }
  p.rect(x - 3, base - 21, 1, 2, ink); p.rect(x + 2, base - 21, 1, 2, ink); p.rect(x, base - 19, 4, 1, "#f7871f");
  for (let i = -5; i <= 5; i++) p.rect(x + i, base - 14 + Math.round((1 - (i * i) / 25) * 4), 2, 2, i % 2 ? "#ffc933" : "#f7871f"); // a marigold mala
  p.line(x - 8, base - 9, x - 14, base - 14, "#573a30"); p.line(x + 8, base - 9, x + 14, base - 15, "#573a30");
}

function scene(w, h, mood, tall) {
  const m = MOODS[mood], p = new Pix(w, h);
  const horizon = Math.round(h * (tall ? 0.64 : 0.625)), deck = horizon - (tall ? 8 : 7);
  const bank = horizon + (tall ? 34 : 31), road = bank + 7, grass = road + (tall ? 17 : 16);

  for (let y = 0; y < horizon; y++) for (let x = 0; x < w; x++) {
    const [a, b, t] = ramp(m.sky, Math.pow(y / horizon, 1.15));
    p.set(x, y, Math.floor(t * 5 + bayer(x, y)) / 5 > 0 ? mix(hex(a), hex(b), Math.min(1, Math.floor(t * 5 + bayer(x, y)) / 5)) : a);
  }
  if (m.stars) for (let i = 0; i < w * 0.45; i++) {
    const x = Math.floor(hash(i, 1) * w), y = Math.floor(hash(i, 2) * horizon * 0.8);
    // keep the sky clean where the headline and intro sit
    if (Math.abs(x - w / 2) < (tall ? 78 : 112) && y > 48 && y < (tall ? 178 : 152)) continue;
    p.set(x, y, mix(p.get(x, y), [255, 250, 220], 0.35 + hash(i, 3) * 0.6));
  }
  if (m.sun) {
    const sx = Math.round(m.sun.x * w), sy = Math.round(m.sun.y * h);
    glow(p, sx, sy, m.sun.r * 4, m.sun.c, 0.55);
    p.disc(sx, sy, m.sun.r, m.sun.c);
    if (m.night) { p.disc(sx - 3, sy - 2, 2, "#ded7b2"); p.disc(sx + 4, sy + 4, 3, "#ded7b2"); p.disc(sx + 3, sy - 5, 1, "#ded7b2"); }
  }
  const cl = tall ? [[18, 0.44, 8], [w - 14, 0.5, 7]] : [[w * 0.14, 0.3, 9], [w * 0.9, 0.26, 10], [w * 0.29, 0.5, 6], [w * 0.72, 0.47, 5]];
  cl.forEach(([x, y, s], i) => cloud(p, Math.round(x), Math.round(h * y), s, m.cloud, i + 4));

  // far bank: hazy city
  for (let layer = 0; layer < 2; layer++) {
    let x = -4, i = 0;
    while (x < w) {
      const bw = 7 + Math.floor(hash(i, layer, 7) * 13), bh = (layer ? 5 : 10) + Math.floor(hash(i, layer, 8) * (layer ? 10 : 17));
      p.rect(x, horizon - bh, bw, bh, m.city[layer]);
      if (hash(i, layer, 9) > 0.6) p.rect(x + 2, horizon - bh - 2, 3, 2, m.city[layer]);
      for (let a = x + 2; a < x + bw - 1; a += 3) for (let b = horizon - bh + 2; b < horizon - 1; b += 3)
        if (m.win) { if (hash(a, b, 4) > 0.6) p.set(a, b, m.win); } else if (layer) p.set(a, b, m.city[0]);
      x += bw + Math.floor(hash(i, layer, 10) * 3); i++;
    }
  }
  for (let x = 0; x < w; x++) { const t = Math.round(noise(x / 5, 1, 3) * 5); p.rect(x, horizon - t, 1, t + 1, m.leaf[m.bright && !m.snow ? 2 : 1]); }
  bridge(p, Math.round(w / 2), deck, tall ? 150 : 218, tall ? 62 : 62, m);

  // river: mirrored sky and bridge, broken up by ripples
  for (let y = horizon; y < bank; y++) for (let x = 0; x < w; x++) {
    const d = y - horizon, sway = Math.round(Math.sin(y * 1.7) * (0.6 + d * 0.09) + (hash(y, 3) - 0.5) * 2);
    const ref = p.get(x + sway, horizon - 1 - Math.round(d * 1.9));
    const n = noise(x / (7 + d * 0.5), y / 1.3, 11);
    let c = mix(ref, hex(m.water[n > 0.62 ? 2 : n > 0.35 ? 0 : 1]), 0.62);
    if (n > 0.86 && hash(x >> 1, y, 5) > 0.45) c = hex(m.glint);
    p.set(x, y, c);
  }

  // winter mist lying on the river
  if (m.mist) for (let y = horizon - 26; y < bank - 6; y++) for (let x = 0; x < w; x++) {
    const d = 1 - Math.abs(y - horizon - 2) / 30, q = Math.floor((d * (0.45 + noise(x / 38, y / 5, 71) * 0.75)) * 4 + bayer(x, y)) / 5;
    if (q > 0) p.set(x, y, mix(p.get(x, y), hex(m.mist), Math.min(0.85, q)));
  }

  // ghat: stone steps, then the road
  for (let y = bank; y < road; y++) for (let x = 0; x < w; x++) {
    const s = y - bank;
    p.set(x, y, s % 3 === 0 ? m.stone[0] : (x + (Math.floor(s / 3) % 2) * 6) % 13 === 0 ? m.stone[2] : m.stone[s % 3 === 2 ? 2 : 1]);
  }
  for (let x = 4; x < w; x += 15) { p.rect(x, bank - 6, 3, 7, m.stone[1]); p.rect(x - 1, bank - 7, 5, 1, m.stone[0]); p.rect(x + 2, bank - 5, 1, 6, m.stone[2]); }
  p.rect(0, bank - 4, w, 1, "#2a3146");
  for (let y = road; y < grass; y++) for (let x = 0; x < w; x++) p.set(x, y, m.road[hash(x, y, 2) > 0.82 ? 1 : 0]);
  for (let x = 6; x < w; x += 22) p.rect(x, road + 8, 11, 1, m.road[2]);
  for (let x = 0; x < w; x++) p.rect(x, grass - 2, 1, 2, x % 10 < 5 ? "#f2cf3f" : "#23283a");
  if (!m.bright) for (let x = 0; x < w; x++) for (let y = grass - 2; y < grass; y++) p.set(x, y, mix(p.get(x, y), hex(m.road[1]), 0.45));

  // the maidan
  for (let y = grass; y < h; y++) for (let x = 0; x < w; x++) {
    const d = (y - grass) / (h - grass);
    const n = noise(x / (12 + d * 30), y / (2 + d * 3), 21) * 0.7 + noise(x / 4, y / 1.6, 22) * 0.45 + (bayer(x, y) - 0.5) * 0.16;
    p.set(x, y, m.grass[n > 0.78 ? 3 : n > 0.56 ? 2 : n > 0.34 ? 1 : 0]);
  }
  for (let i = 0; i < w * 1.3; i++) {
    const x = Math.floor(hash(i, 31) * w), y = grass + 2 + Math.floor(hash(i, 32) * (h - grass - 3)), t = 2 + Math.floor(((y - grass) / (h - grass)) * 3);
    p.rect(x, y - t, 1, t, m.grass[hash(i, 33) > 0.5 ? 0 : 3]);
  }
  // rain water standing on the road and the grass
  if (m.puddles) for (let i = 0; i < (tall ? 9 : 22); i++) {
    const onRoad = i % 2, cx = Math.floor(hash(i, 81) * w), rx = (onRoad ? 9 : 12) + Math.floor(hash(i, 82) * 12), ry = onRoad ? 2 : 3;
    const cy = onRoad ? road + 4 + Math.floor(hash(i, 83) * 8) : grass + 8 + Math.floor(hash(i, 83) * (h - grass - 26));
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
      const d = (x * x) / (rx * rx) + (y * y) / (ry * ry);
      if (d <= 1) p.set(cx + x, cy + y, d > 0.7 ? m.water[1] : y < 0 && (x + i) % 7 < 3 ? m.glint : m.sky[y < 0 ? 3 : 2]);
    }
  }
  const mari = m.flowers ?? [m.night ? ["#a7743a", "#c99546"] : ["#f59a1b", "#ffc933"]];
  for (let i = 0; i < (m.snow ? 0 : tall ? 46 : 170); i++) {
    const side = hash(i, 41) > 0.5, off = Math.pow(hash(i, 42), tall ? 1.6 : 0.9) * w * 0.38, x = Math.round(side ? w - off : off);
    const y = grass + 14 + Math.floor(hash(i, 43) * (h - grass - 16));
    p.rect(x, y, 1, 4, m.leaf[2]); 
    const [petal, heart] = mari[i % mari.length];
    p.rect(x - 1, y - 2, 3, 3, petal); p.set(x, y - 1, heart); p.set(x - 1, y - 2, heart);
  }

  // foreground in two pieces pinned to the left and right edges, so any window width keeps its
  // trees and the boat and the taxi pass behind them
  const side = tall ? 92 : 172, L = new Pix(side, h), R = new Pix(side, h);
  if (m.snow) snowman(R, tall ? side - 24 : side - 92, grass + (tall ? 42 : 34), m);
  if (tall) {
    palm(L, 12, grass + 14, 104, 6, m, 0.9); lampPost(R, side - 46, grass + 5, m); gulmohar(R, side + 2, grass + 18, m, 0.82);
  } else {
    palm(L, 58, grass + 8, 88, 10, m, 0.85); palm(L, 20, grass + 18, 116, 12, m, 1.1);
    for (let i = 0; i < 12; i++) clump(L, i * 8 - 8, grass + 14 + Math.round(hash(i, 51) * 8), 8 + Math.round(hash(i, 52) * 4), m.leaf, i);
    lampPost(L, 112, grass + 4, m); lampPost(R, side - 128, grass + 4, m);
    gulmohar(R, side - 38, grass + 18, m, 1);
  }

  // kash phool: the white plumes that mean Durga Puja is near
  if (m.kash) for (const [P, dir] of [[L, 1], [R, -1]]) for (let i = 0; i < (tall ? 16 : 40); i++) {
    const off = Math.pow(hash(i, 91, dir + 2), 1.5) * (tall ? 52 : 120), x = Math.round(dir > 0 ? off : side - 1 - off);
    const y = grass + 12 + Math.floor(hash(i, 92, dir + 2) * (h - grass - 22)), t = 16 + Math.floor(hash(i, 93) * 12), lean = dir * (2 + (i % 4));
    P.line(x, y, x + lean, y - t, m.leaf[2]); P.line(x, y, x - lean, y - t * 0.55, m.leaf[1]);
    for (let j = 0; j < 11; j++) {
      const v = Math.round((1 - Math.abs(j - 6) / 7) * 2), px = x + lean + Math.round((dir * j) / 4), py = y - t - j + 3;
      P.rect(px - (v >> 1), py, v + 1, 1, m.night ? "#9aa6c6" : "#fffdf4"); if (v) P.set(px + (v >> 1), py, m.night ? "#7c88ad" : "#e3dcc6");
    }
  }

  if (m.snow) { snowCap(L, m.snow); snowCap(R, m.snow); }

  // dissolve the last rows into the page
  for (let y = h - 12; y < h; y++) for (let x = 0; x < w; x++) if ((y - (h - 12)) / 11.5 > bayer(x, y)) p.set(x, y, [0, 0, 0], 0);
  return { p, L, R, road, grass, bank };
}

/* ───────── sprites ───────── */
const INK = "#16213a", SKIN = "#b9794f", SKIN2 = "#9a5f3c", HAIR = "#1d1a26", HAIR2 = "#39344a";
const RED = "#d8442c", RED2 = "#a82f22", JEAN = "#35508a", JEAN2 = "#273c6b", SHOE = "#f6f3e6", BAG = "#ffc72e", BAG2 = "#d99a12", BLUE = "#2a6fb0", GREEN = "#2d7a42";

// frames: 0 idle, 1 blink, 2-3 wave, 4-7 walk (facing right)
function hero(winter = false) {
  const W = 30, H = 44, sheet = new Pix(W * 8, H);
  const front = (blink, wave) => {
    const f = new Pix(W, H);
    f.rect(9, 30, 5, 9, JEAN); f.rect(16, 30, 5, 9, JEAN); f.rect(12, 30, 2, 9, JEAN2); f.rect(19, 30, 2, 9, JEAN2); f.rect(9, 29, 12, 2, JEAN);
    f.rect(8, 39, 6, 3, SHOE); f.rect(16, 39, 6, 3, SHOE); f.rect(8, 41, 6, 1, "#c9c4b4"); f.rect(16, 41, 6, 1, "#c9c4b4");
    f.rect(8, 18, 14, 12, RED); f.rect(19, 18, 3, 12, RED2); f.rect(8, 28, 14, 2, RED2); f.rect(11, 24, 8, 4, RED2); f.rect(11, 17, 8, 2, RED2);
    f.rect(13, 19, 1, 4, SHOE); f.rect(16, 19, 1, 4, SHOE); f.rect(9, 18, 2, 7, BAG); f.rect(19, 18, 2, 7, BAG2);
    f.rect(5, 19, 3, 9, RED); f.rect(5, 28, 3, 2, SKIN);
    if (wave) { f.rect(22, 17, 3, 4, RED2); f.rect(24, 12, 3, 8, RED2); f.rect(23 + wave, 8, 4, 4, SKIN); } else { f.rect(22, 19, 3, 9, RED2); f.rect(22, 28, 3, 2, SKIN2); }
    f.rect(7, 5, 16, 12, SKIN); f.rect(20, 7, 3, 10, SKIN2); f.rect(6, 10, 1, 3, SKIN); f.rect(23, 10, 1, 3, SKIN2);
    f.rect(7, 2, 16, 5, HAIR); f.rect(9, 1, 11, 1, HAIR); f.rect(6, 4, 2, 6, HAIR); f.rect(22, 4, 2, 6, HAIR); f.rect(8, 7, 6, 1, HAIR); f.rect(17, 7, 5, 1, HAIR);
    f.rect(10, 2, 5, 1, HAIR2); f.rect(9, 3, 2, 1, HAIR2);
    if (blink) { f.rect(10, 11, 3, 1, INK); f.rect(17, 11, 3, 1, INK); }
    else { f.rect(10, 10, 2, 3, INK); f.rect(18, 10, 2, 3, INK); f.set(10, 10, SHOE); f.set(18, 10, SHOE); }
    f.rect(10, 8, 3, 1, HAIR); f.rect(17, 8, 3, 1, HAIR); f.rect(13, 14, 4, 1, "#7a3b2a"); f.set(12, 13, "#7a3b2a"); f.set(17, 13, "#7a3b2a");
    if (winter) {
      f.rect(8, 1, 14, 5, BLUE); f.rect(6, 5, 18, 2, SHOE); f.rect(12, 0, 6, 2, SHOE);
      f.rect(9, 17, 12, 3, GREEN); f.rect(12, 17, 2, 3, SHOE); f.rect(17, 17, 2, 3, SHOE); f.rect(10, 20, 4, 6, GREEN); f.rect(10, 23, 4, 1, SHOE);
    }
    return f.outline(INK);
  };
  const side = (k) => {
    const f = new Pix(W, H), swing = [5, 0, -5, 0][k], up = k % 2 ? 0 : 1;
    const leg = (o, c) => {
      const lift = o === 0 ? 0 : 0;
      for (let y = 29; y < 39; y++) f.rect(Math.round(12 + (o * (y - 29)) / 10), y, 5, 1, c);
      f.rect(12 + o, 39 - lift, 7, 3, SHOE); f.rect(12 + o, 41 - lift, 7, 1, "#c9c4b4");
    };
    if (k % 2) { for (let y = 29; y < 36; y++) f.rect(Math.round(12 - (y - 29) * 0.5), y, 5, 1, JEAN2); f.rect(7, 35, 5, 4, SHOE); leg(0, JEAN); }
    else { leg(-swing, JEAN2); leg(swing, JEAN); }
    const b = up;
    f.rect(6, 18 + b, 5, 10, BAG); f.rect(6, 25 + b, 5, 3, BAG2); f.rect(6, 18 + b, 1, 10, BAG2);
    f.rect(10, 17 + b, 10, 13, RED); f.rect(10, 28 + b, 10, 2, RED2); f.rect(8, 16 + b, 7, 4, RED2);
    const ax = 13 - Math.round(swing * 0.7);
    for (let y = 0; y < 9; y++) f.rect(Math.round(13 + ((ax - 13) * y) / 8), 19 + b + y, 4, 1, RED2);
    f.rect(ax, 28 + b, 4, 2, SKIN);
    f.rect(9, 5 + b, 14, 12, SKIN); f.rect(23, 11 + b, 1, 2, SKIN); f.rect(9, 14 + b, 10, 3, SKIN2);
    f.rect(8, 2 + b, 15, 5, HAIR); f.rect(10, 1 + b, 11, 1, HAIR); f.rect(7, 4 + b, 5, 10, HAIR); f.rect(17, 7 + b, 6, 1, HAIR); f.rect(12, 2 + b, 5, 1, HAIR2);
    f.rect(12, 10 + b, 3, 4, SKIN2); f.rect(19, 10 + b, 2, 3, INK); f.set(20, 10 + b, SHOE); f.rect(20, 15 + b, 3, 1, "#7a3b2a");
    if (winter) {
      f.rect(8, 1 + b, 14, 5, BLUE); f.rect(7, 5 + b, 17, 2, SHOE); f.rect(11, b, 6, 2, SHOE);
      f.rect(9, 17 + b, 12, 3, GREEN); f.rect(12, 17 + b, 2, 3, SHOE); f.rect(17, 17 + b, 2, 3, SHOE); f.rect(6, 18 + b, 4, 2, GREEN);
    }
    return f.outline(INK);
  };
  [front(0, 0), front(1, 0), front(0, 1), front(0, 2), side(0), side(1), side(2), side(3)].forEach((f, i) => sheet.blit(f, i * W, 0));
  return sheet;
}

// frames: 0 sit, 1 sit (tail flicks), 2-5 trot, 6 asleep, 7 washing (facing right)
function cat() {
  const W = 28, H = 22, sheet = new Pix(W * 8, H), G = "#8f96ab", G2 = "#646b83", C = "#f6f2ea", P = "#ee9a9a", EYE = "#c8ec5a";
  const head = (f, x, y, shut) => {
    f.rect(x, y, 9, 7, G);
    [0, 1, 2].forEach((i) => { f.rect(x, y - 1 - i, 3 - i, 1, G); f.rect(x + 6 + i, y - 1 - i, 3 - i, 1, G); });
    f.set(x + 1, y - 1, P); f.set(x + 7, y - 1, P);
    f.rect(x + 3, y, 1, 2, G2); f.rect(x + 5, y, 1, 2, G2); f.rect(x, y + 3, 1, 1, G2); f.rect(x, y + 5, 2, 1, G2);
    f.rect(x + 3, y + 4, 6, 3, C); f.set(x + 6, y + 4, P);
    for (const ex of [x + 2, x + 7]) if (shut) f.rect(ex, y + 3, 2, 1, INK); else { f.rect(ex, y + 2, 2, 2, EYE); f.rect(ex + 1, y + 2, 1, 2, INK); }
  };
  const collar = (f, x, y) => { f.rect(x, y, 7, 1, RED); f.set(x + 5, y + 1, BAG); };
  const sit = (tail, wash) => {
    const f = new Pix(W, H);
    f.rect(9, 11, 8, 9, G); f.rect(6, 14, 8, 6, G); f.rect(7, 13, 4, 1, G); f.rect(14, 12, 3, 7, C); f.rect(12, 19, 6, 1, C);
    f.rect(8, 14, 1, 3, G2); f.rect(10, 13, 1, 3, G2); f.rect(6, 17, 2, 1, G2);
    if (tail) { f.rect(3, 18, 4, 2, G); f.rect(2, 11, 2, 8, G); f.rect(3, 9, 3, 2, G2); } else { f.rect(3, 18, 4, 2, G); f.rect(1, 13, 2, 6, G); f.rect(1, 11, 2, 2, G2); }
    head(f, 11, 4, wash); collar(f, 11, 11);
    if (wash) { f.rect(18, 9, 3, 5, G); f.rect(18, 8, 3, 3, C); }
    return f.outline(INK);
  };
  const trot = (k) => {
    const f = new Pix(W, H), o = [3, 0, -3, 0][k], up = k % 2;
    f.rect(6 - o, 14, 2, 6, G2); f.rect(15 + o, 14, 2, 6, G2); f.rect(7 + o, 14, 2, 6, G); f.rect(17 - o, 14, 2, 6, G); f.rect(7 + o, 19, 2, 1, C); f.rect(17 - o, 19, 2, 1, C);
    f.rect(5, 10 - up, 14, 5, G); f.rect(7, 14 - up, 10, 1, C); [8, 11, 14].forEach((x) => f.rect(x, 10 - up, 1, 2, G2));
    f.rect(4, 9 - up, 2, 3, G); f.rect(3, 4 - up, 2, 6, G); f.rect(4, 2 + (1 - up), 2, 2, G2);
    head(f, 17, 5 - up); collar(f, 16, 12 - up);
    return f.outline(INK);
  };
  const nap = () => {
    const f = new Pix(W, H);
    f.rect(5, 14, 16, 6, G); f.rect(7, 12, 12, 2, G); [9, 12, 15].forEach((x) => f.rect(x, 12, 1, 3, G2));
    head(f, 15, 13, true); f.rect(5, 19, 11, 1, G2); f.rect(4, 16, 2, 4, G);
    return f.outline(INK);
  };
  [sit(0), sit(1), trot(0), trot(1), trot(2), trot(3), nap(), sit(0, true)].forEach((f, i) => sheet.blit(f, i * W, 0));
  return sheet;
}

// the same Rahul under an umbrella; 14 rows taller
function umbrella(man) {
  const W = 30, H = 58, f = new Pix(man.w, H);
  f.blit(man, 0, 14);
  for (let k = 0; k < 8; k++) {
    const g = new Pix(W, H), pole = k < 4 ? 25 : 18, hand = 14 + (k < 4 ? 24 : 21), b = k >= 4 && k % 2 === 0 ? 1 : 0;
    for (let x = 0; x < 28; x++) {
      const t = (x - 13.5) / 14, y = 11 - Math.round(Math.sqrt(1 - t * t) * 9);
      g.rect(x + 1, y + b, 1, 12 - y - (x % 7 === 3 ? 1 : 0), Math.floor(x / 7) % 2 ? "#ffc72e" : "#c23a24");
    }
    g.rect(14, b, 2, 2, INK); g.outline(INK);
    g.rect(pole, 12 + b, 1, hand - 12, INK); g.rect(pole - 1, hand - 1 + b, 3, 3, SKIN);
    f.blit(g, k * W, 0);
  }
  return f;
}

function taxi() {
  const f = new Pix(64, 28), Y = "#ffc72e", Y2 = "#dd9a14", G = "#a9d8e8";
  f.rect(4, 12, 56, 9, Y); f.rect(2, 14, 60, 6, Y); f.rect(4, 19, 56, 3, Y2); f.rect(3, 16, 58, 1, "#2552a0");
  for (let i = 0; i < 9; i++) f.rect(17 - Math.round(i * 0.5) + 2, 11 - i + 3, 28 + (i < 4 ? 4 - i : 0), 1, Y);
  f.rect(17, 4, 26, 2, Y); f.rect(19, 3, 22, 1, Y);
  f.rect(18, 6, 11, 6, G); f.rect(32, 6, 11, 6, G); f.rect(18, 6, 3, 6, "#d8f1f5"); f.rect(32, 6, 3, 6, "#d8f1f5"); f.rect(30, 12, 1, 8, Y2);
  f.rect(26, 0, 10, 3, "#fff6d6"); f.rect(60, 14, 2, 3, "#fff6d6"); f.rect(2, 14, 2, 3, RED); f.rect(33, 13, 3, 1, Y2); f.rect(20, 13, 3, 1, Y2); f.rect(0, 20, 5, 1, "#c8cdd6"); f.rect(59, 20, 5, 1, "#c8cdd6");
  [14, 49].forEach((x) => { f.disc(x, 22, 5, "#20263a"); f.disc(x, 22, 2, "#c8cdd6"); });
  return f.outline(INK);
}

function boat() {
  const f = new Pix(54, 26), W1 = "#6f4630", W2 = "#4c2f24";
  for (let x = 2; x < 52; x++) { const t = (x - 27) / 25, y = 21 - Math.round(t * t * t * t * 9 + t * t * 2); f.rect(x, y - 1, 1, Math.max(2, 24 - y), x % 9 === 0 ? W2 : W1); f.set(x, y - 1, "#a56d45"); }
  for (let x = 14; x < 36; x++) { const t = (x - 25) / 11, y = 19 - Math.round(Math.sqrt(Math.max(0, 1 - t * t)) * 9); f.rect(x, y, 1, 20 - y, x % 4 === 0 ? "#b98b52" : "#dcb272"); }
  f.rect(41, 8, 3, 9, SHOE); f.rect(41, 5, 3, 3, SKIN); f.rect(40, 4, 5, 1, RED); f.line(45, 4, 50, 23, W2);
  return f.outline(INK);
}

function tram() {
  const f = new Pix(86, 44), A = "#f6efdc", B = "#2a6fb0", B2 = "#1d5288", G = "#a9d8e8";
  f.rect(4, 12, 78, 24, A); f.rect(4, 24, 78, 12, B); f.rect(4, 33, 78, 3, B2); f.rect(6, 9, 74, 3, "#d9cfb4"); f.rect(12, 7, 62, 2, "#b9ae94");
  f.rect(4, 23, 78, 1, "#ffc72e");
  for (let i = 0; i < 6; i++) { f.rect(18 + i * 9, 14, 7, 8, G); f.rect(18 + i * 9, 14, 2, 8, "#d8f1f5"); }
  [6, 73].forEach((x) => { f.rect(x, 13, 8, 21, B2); f.rect(x + 1, 14, 6, 9, G); f.rect(x + 1, 24, 6, 10, B); });
  f.rect(81, 27, 2, 3, "#fff3b0"); f.rect(30, 27, 26, 3, A); f.rect(32, 28, 22, 1, B2);
  [20, 30, 56, 66].forEach((x) => { f.disc(x, 38, 3, "#20263a"); f.set(x, 38, "#c8cdd6"); });
  f.rect(14, 36, 58, 2, "#20263a"); f.line(40, 7, 50, 1, "#20263a"); f.line(50, 1, 54, 1, "#20263a", 1);
  return f.outline(INK);
}
function tramFront() {
  const f = new Pix(26, 34), A = "#f6efdc", B = "#2a6fb0", B2 = "#1d5288", G = "#a9d8e8";
  f.rect(3, 5, 20, 24, A); f.rect(5, 3, 16, 2, "#d9cfb4"); f.rect(3, 17, 20, 12, B); f.rect(3, 26, 20, 3, B2); f.rect(3, 16, 20, 1, "#ffc72e");
  f.rect(5, 8, 7, 7, G); f.rect(14, 8, 7, 7, G); f.rect(5, 8, 2, 7, "#d8f1f5"); f.rect(14, 8, 2, 7, "#d8f1f5"); f.rect(8, 5, 10, 2, "#20263a");
  f.disc(13, 21, 2, "#fff3b0"); f.rect(5, 29, 4, 3, "#20263a"); f.rect(17, 29, 4, 3, "#20263a");
  return f.outline(INK);
}

// one swag of a marigold garland (toran) with mango leaves; tiles sideways
function garland() {
  const f = new Pix(48, 24);
  for (let i = 0; i < 13; i++) {
    const t = i / 12 - 0.5, x = Math.round(i * 4), y = Math.round(3 + (0.25 - t * t) * 44);
    if (i % 3 === 0) { f.rect(x - 1, y + 2, 3, 6, "#2d7a42"); f.rect(x, y + 8, 1, 2, "#1f5a3b"); }
    const c = i % 2 ? ["#ffc933", "#e89a12"] : ["#f7871f", "#cf5a14"];
    for (const X of [x, x - 48, x + 48]) { f.disc(X, y, 2, c[0]); f.set(X, y, c[1]); f.set(X + 1, y + 2, c[1]); f.set(X + 2, y + 1, c[1]); }
  }
  f.rect(0, 0, 48, 1, INK);
  return f;
}

const jobs = [];
for (const mood of Object.keys(MOODS)) for (const tall of [false, true]) {
  const s = tall ? scene(240, 390, mood, true) : scene(640, 300, mood, false);
  if (mood === "day") console.log(tall ? "tall" : "wide", { h: s.p.h, bank: s.bank, road: s.road, grass: s.grass });
  const n = `kolkata-${mood}${tall ? "-tall" : ""}`;
  jobs.push(s.p.save(n), s.L.save(`${n}-left`), s.R.save(`${n}-right`));
}
const H = hero();
const face = new Pix(20, 19);
for (let y = 0; y < 19; y++) for (let x = 0; x < 20; x++) if (H.alpha(x + 5, y)) face.set(x, y, H.get(x + 5, y));
for (const [n, s] of Object.entries({ rahul: H, face, cat: cat(), "rahul-monsoon": umbrella(H), taxi: taxi(), boat: boat(), tram: tram(), "tram-front": tramFront(), garland: garland(), "rahul-snow": hero(true), "taxi-snow": snowCap(taxi(), "#ffffff", 1, 1), "boat-snow": snowCap(boat(), "#ffffff", 0.9, 1) })) jobs.push(s.save(n));
for (const mood of ["day", "night", "snow", "monsoon"]) { const c = new Pix(64, 30); cloud(c, 32, 27, 8, MOODS[mood].cloud, 12); jobs.push(c.save(`cloud-${mood}`)); }
await Promise.all(jobs);

/* ───────── which drawing goes with which mood ───────── */
const vars = (mood, { cloud = "day", man = "rahul", tall = 44 } = {}) => {
  const front = (n) => `url("/pixel/${n}-left.png"), url("/pixel/${n}-right.png")`;
  return `  --sky: ${MOODS[mood].sky[0]};
  --back: url("/pixel/kolkata-${mood}.png");
  --front: ${front(`kolkata-${mood}`)};
  --back-tall: url("/pixel/kolkata-${mood}-tall.png");
  --front-tall: ${front(`kolkata-${mood}-tall`)};
  --cloud: url("/pixel/cloud-${cloud}.png");
  --man: url("/pixel/${man}.png");
  --man-h: ${tall};`;
};
const rain = { man: "rahul-monsoon", tall: 58 }, warm = { man: "rahul-snow" };
const rules = [
  [":root", "day"], ['[data-theme="dark"]', "night", { cloud: "night" }],
  ...[["spring"], ["monsoon", { cloud: "monsoon", ...rain }], ["autumn"], ["winter", warm]].flatMap(([id, o]) => [
    [`[data-season="${id}"]`, id, o], [`[data-season="${id}"][data-theme="dark"]`, `${id}-night`, { ...o, cloud: "night" }],
  ]),
  [":root[data-snow]", "snow", { cloud: "snow", ...warm }], [':root[data-snow][data-theme="dark"]', "snownight", { cloud: "night", ...warm }],
];
writeFileSync("app/scenes.css", `/* Written by scripts/make-art.mjs. Do not edit by hand. */\n${rules.map(([sel, mood, o]) => `${sel} {\n${vars(mood, o)}\n}`).join("\n")}\n`);
