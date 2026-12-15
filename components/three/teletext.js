import * as THREE from "three";
import { journey, toolkit } from "@/lib/data";

/*
 * Teletext pages for the big TV: the journey (one page per role) and the stack (one page per
 * layer). Drawn on 2D canvases in the old broadcast text-service look: black page, blocky colour
 * bands, a header row with a page number and the clock, coloured "fastext" keys along the bottom.
 * Two canvases alternate, so the old page stays intact while the channel change runs.
 */

const W = 1024;
const H = 768;
const T = {
  black: "#000000",
  white: "#f4f4f4",
  yellow: "#ffeb3b",
  cyan: "#38f0ff",
  green: "#4cff6a",
  magenta: "#ff4cf0",
  red: "#ff3b3b",
  blue: "#2a3cff",
};
const ROTATE = [T.yellow, T.cyan, T.green, T.magenta, T.white];

// which object on the floor stands for which layer of the stack (same order as `toolkit`)
export const STACK_PROPS = ["console", "board", "cassette", "tvSmall", "meter", "boombox"];
export const PROP_NAMES = {
  console: "Game console",
  board: "Circuit board",
  cassette: "Cassette deck",
  tvSmall: "Small TV",
  meter: "Multimeter",
  boombox: "Boombox",
};

const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

function wrap(ctx, text, max) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > max && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function header(ctx, page, title) {
  ctx.fillStyle = T.black;
  ctx.fillRect(0, 0, W, H);
  ctx.font = `700 30px ${MONO}`;
  ctx.fillStyle = T.white;
  ctx.fillText(`P${page}`, 40, 52);
  ctx.fillStyle = T.yellow;
  ctx.fillText("RS-TEXT", 190, 52);
  ctx.fillStyle = T.white;
  const d = new Date();
  const time = d.toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" });
  ctx.fillText(`KOLKATA ${time}`, W - 330, 52);
  // title band
  ctx.fillStyle = T.blue;
  ctx.fillRect(0, 78, W, 96);
  ctx.fillStyle = T.yellow;
  ctx.font = `800 64px ${MONO}`;
  ctx.fillText(title, 40, 148);
}

function fastext(ctx, keys) {
  const colours = [T.red, T.green, T.yellow, T.cyan];
  ctx.font = `700 26px ${MONO}`;
  keys.slice(0, 4).forEach((k, i) => {
    ctx.fillStyle = colours[i];
    ctx.fillText(k, 40 + i * 248, H - 34);
  });
}

function journeyPage(ctx, i) {
  const j = journey[i];
  header(ctx, `40${i + 1}`, "JOURNEY");
  ctx.font = `700 34px ${MONO}`;
  ctx.fillStyle = T.cyan;
  ctx.fillText(j.period.toUpperCase(), 40, 236);
  ctx.fillStyle = T.white;
  ctx.fillText(`${i + 1}/${journey.length}`, W - 130, 236);

  ctx.font = `800 62px ${MONO}`;
  ctx.fillStyle = T.white;
  let y = 320;
  for (const line of wrap(ctx, j.role, W - 80)) {
    ctx.fillText(line, 40, y);
    y += 70;
  }
  ctx.font = `700 34px ${MONO}`;
  ctx.fillStyle = T.yellow;
  ctx.fillText(j.org, 40, y + 4);
  y += 70;
  ctx.font = `500 31px ${MONO}`;
  ctx.fillStyle = T.green;
  for (const line of wrap(ctx, j.note, W - 80).slice(0, 4)) {
    ctx.fillText(line, 40, y);
    y += 44;
  }
  const prev = journey[i - 1];
  const next = journey[i + 1];
  fastext(ctx, [prev ? "< NEWER" : "", next ? "OLDER >" : "", "SCROLL", "CH 04"]);
}

function stackPage(ctx, i) {
  const g = toolkit[i];
  header(ctx, `50${i + 1}`, g.title.toUpperCase());
  ctx.font = `700 30px ${MONO}`;
  ctx.fillStyle = T.cyan;
  ctx.fillText(`MY SKILLS  ${i + 1}/${toolkit.length}`, 40, 228);

  // big enough to read on the tube from across the room: one column up to 5 skills, else two
  const cols = g.items.length > 5 ? 2 : 1;
  const colW = (W - 80) / cols;
  const rows = Math.ceil(g.items.length / cols);
  const size = cols === 2 ? 40 : 54;
  const step = Math.min(cols === 2 ? 78 : 88, (H - 120 - 300) / Math.max(1, rows - 1));
  g.items.forEach((item, k) => {
    const col = Math.floor(k / rows);
    const row = k % rows;
    const x = 40 + col * colW;
    const y = 312 + row * step;
    ctx.fillStyle = ROTATE[k % ROTATE.length];
    ctx.fillRect(x, y - size * 0.62, size * 0.5, size * 0.5);
    ctx.font = `800 ${size}px ${MONO}`;
    let label = item.replace("Frontend ↔ Backend Integration", "Frontend ↔ Backend");
    while (ctx.measureText(label).width > colW - size - 24 && label.length > 4) label = label.slice(0, -2) + ".";
    ctx.fillStyle = T.white;
    ctx.fillText(label, x + size * 0.5 + 20, y);
  });
  fastext(ctx, ["", "PICK A", "LAYER", "CH 05"]);
}

export function createTeletext() {
  const pages = [0, 1].map(() => {
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return { ctx: canvas.getContext("2d"), texture };
  });
  let flip = 0;

  /** Draws a page ("j:2", "s:0") on the spare canvas and returns its texture. */
  function render(key) {
    const [kind, n] = key.split(":");
    flip = 1 - flip;
    const p = pages[flip];
    if (kind === "j") journeyPage(p.ctx, Number(n));
    else stackPage(p.ctx, Number(n));
    p.texture.needsUpdate = true;
    return p.texture;
  }

  return { render, aspect: W / H };
}
