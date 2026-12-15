import * as THREE from "three";

/*
 * What the big TV shows when no project is on: a phosphor-amber terminal, drawn on a 2D canvas and
 * used as a texture. It types itself out once, then the cursor keeps blinking. Redraws only when
 * something changed, so it costs nothing once the typing is done.
 */

const W = 1024;
const H = 768; // a 4:3 tube

const C = {
  bg: "#0b0703",
  text: "#ffb23e",
  dim: "#8a5a1c",
  hot: "#ffe0a6",
};

// [text, colour] runs, one array per line
const LINES = [
  [["RS-BIOS 2.0", C.hot], ["            (c) 2026 KOLKATA", C.dim]],
  [["MEMORY TEST ......... 640K OK", C.dim]],
  [],
  [["> ", C.dim], ["whoami", C.hot]],
  [["rahul sourv, full-stack developer", C.text]],
  [["> ", C.dim], ["cat stack.txt", C.hot]],
  [["react  next  node  express", C.text]],
  [["mongodb  mysql  tailwind", C.text]],
  [["> ", C.dim], ["status", C.hot]],
  [["OPEN: internships / work / freelance", C.text]],
  [["> ", C.dim]],
];

const TOTAL = LINES.reduce((n, l) => n + l.reduce((m, [s]) => m + s.length, 0) + 1, 0);

export function createEditorTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  const font = "700 38px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
  const lineH = 56;
  const top = 118;
  const left = 92;
  let lastTyped = -1;
  let lastBlink = -1;

  function draw(typed, blinkOn) {
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, H);
    ctx.font = font;
    ctx.shadowColor = "rgba(255,150,40,0.55)";
    ctx.shadowBlur = 14;

    let budget = typed;
    let cursor = null;
    LINES.forEach((line, i) => {
      const y = top + i * lineH;
      let x = left;
      for (const [text, colour] of line) {
        if (budget <= 0) break;
        const shown = text.slice(0, budget);
        budget -= shown.length;
        ctx.fillStyle = colour;
        ctx.fillText(shown, x, y);
        x += ctx.measureText(shown).width;
      }
      if (budget > 0) budget -= 1; // the newline
      if (cursor === null && (budget <= 0 || i === LINES.length - 1)) cursor = { x, y };
    });

    if (blinkOn && cursor) {
      ctx.fillStyle = C.text;
      ctx.fillRect(cursor.x + 4, cursor.y - 32, 22, 40);
    }
    ctx.shadowBlur = 0;
    texture.needsUpdate = true;
  }

  draw(0, true);

  /** start: seconds when typing began (null = not yet). now: current time in seconds. */
  function update(start, now) {
    const typed = start === null ? 0 : Math.min(TOTAL, Math.floor((now - start) * 34));
    const blink = Math.floor(now * 2) % 2 === 0;
    if (typed === lastTyped && blink === lastBlink) return;
    lastTyped = typed;
    lastBlink = blink;
    draw(typed, blink);
  }

  return { texture, update, aspect: W / H };
}

/*
 * The small TV on top: an on-screen channel display over colour bars, redrawn when the channel
 * (the page section) changes.
 */
const BARS = ["#c9c9c9", "#c9c13a", "#3ac2c2", "#3ac23a", "#c23ac2", "#c23a3a", "#3a3ac2"];

export function createChannelTexture() {
  const w = 512;
  const h = 400;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  let last = null;

  function draw(index, label) {
    if (last === index) return;
    last = index;
    const bw = w / BARS.length;
    BARS.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(i * bw, 0, bw + 1, h * 0.68);
    });
    ctx.fillStyle = "#101010";
    ctx.fillRect(0, h * 0.68, w, h * 0.32);
    ["#1f2a7a", "#f2f2f2", "#3a0f5c", "#101010"].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect((i * w) / 4, h * 0.7, w / 4, h * 0.1);
    });
    // OSD
    ctx.font = "700 64px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillStyle = "#7dff8a";
    ctx.shadowColor = "#000";
    ctx.shadowBlur = 0;
    ctx.lineWidth = 8;
    ctx.strokeStyle = "#062b0b";
    const ch = `CH ${String(index + 1).padStart(2, "0")}`;
    ctx.strokeText(ch, 34, 84);
    ctx.fillText(ch, 34, 84);
    ctx.font = "700 40px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillStyle = "#f2f2f2";
    ctx.fillText(label.toUpperCase(), 34, h - 34);
    texture.needsUpdate = true;
  }

  return { texture, draw, aspect: w / h };
}
