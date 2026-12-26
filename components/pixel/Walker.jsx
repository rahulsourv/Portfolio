"use client";

import { useEffect, useRef, useState } from "react";
import { reducedMotion } from "@/lib/motion";
import { useSeason } from "@/lib/season";
import { useSnow } from "@/lib/theme";

const LINES = [
  "Tap the grass, I'll walk there.",
  "Nomoshkar from Kolkata!",
  "The cat reviews my pull requests.",
  "I'm open to internships, jobs and freelance.",
];
const GREETING = {
  snow: "It's snowing in Kolkata!",
  spring: "Spring! The whole maidan is pink.",
  summer: "38 degrees. Mango season, though.",
  monsoon: "Kalboishakhi's over, now it just rains.",
  autumn: "Kash phool is out. Pujo is close!",
  winter: "Kolkata winter: 15 degrees, full jacket.",
};
const SPEED = 46; // art pixels per second
const GROUND = 60; // height of the grass, in art pixels
const FEET = { min: 14, max: 42 }; // how far up the grass he can stand

/*
 * Pixel Rahul and the cat, who naps when nobody moves for a while. Click the grass to send them there, click him (or press Enter) to talk,
 * use the arrow keys while he has focus. Positions are in art pixels and snap to the art's grid.
 */
export default function Walker() {
  const ground = useRef(null);
  const man = useRef(null);
  const cat = useRef(null);
  const flag = useRef(null);
  const bubble = useRef(null);
  const world = useRef(null);
  const [line, setLine] = useState(0);
  const snow = useSnow();
  const { id: season } = useSeason();
  const mood = snow ? "snow" : season;
  const lines = mood ? [LINES[0], GREETING[mood], ...LINES.slice(1)] : LINES;
  // a new season is worth a remark; the first one he keeps for when you talk to him
  const seen = useRef(null);
  useEffect(() => {
    if (!mood) return;
    setLine(seen.current && seen.current !== mood ? 1 : 0);
    seen.current = mood;
  }, [mood]);

  useEffect(() => {
    const scene = ground.current.closest(".scene");
    const still = reducedMotion();
    const px = () => ground.current.getBoundingClientRect().height / GROUND;
    const width = () => scene.clientWidth / px();
    const start = width() * (width() > 200 ? 0.57 : 0.5);
    const w = {
      man: { x: start, y: 24, dir: 1 },
      cat: { x: start - 34, y: 21, dir: 1 },
      to: null,
      wave: 1.6,
      t: 0,
      idle: 0, // seconds since the cat last moved
      visible: true,
    };
    world.current = w;

    const place = (el, o, size, frame) => {
      const k = px();
      el.style.transform = `translate3d(${Math.round(o.x - size / 2) * k}px, ${-Math.round(o.y) * k}px, 0) scaleX(${o.dir})`;
      el.style.backgroundPositionX = `${-frame * size * k}px`;
      el.style.zIndex = 100 - Math.round(o.y);
    };
    const draw = (manFrame = 0, catFrame = 0) => {
      place(man.current, w.man, 30, manFrame);
      place(cat.current, w.cat, 28, catFrame);
      // the bubble follows him but stays inside the screen
      const k = px();
      const half = bubble.current.offsetWidth / 2;
      const x = Math.min(scene.clientWidth - half - 14, Math.max(half + 14, w.man.x * k));
      bubble.current.style.transform = `translate3d(${Math.round(x - half)}px, ${-(Math.round(w.man.y + 5) * k + man.current.offsetHeight)}px, 0)`;
      flag.current.style.opacity = w.to ? 1 : 0;
      if (w.to) flag.current.style.transform = `translate3d(${Math.round(w.to.x - 2) * k}px, ${-Math.round(w.to.y) * k}px, 0)`;
    };
    // moves o towards (tx, ty); true while still on the way
    const step = (o, tx, ty, v) => {
      const dx = tx - o.x;
      const dy = ty - o.y;
      const d = Math.hypot(dx, dy);
      if (d <= v) {
        o.x = tx;
        o.y = ty;
        return false;
      }
      o.x += (dx / d) * v;
      o.y += (dy / d) * v;
      if (Math.abs(dx) > 1) o.dir = Math.sign(dx);
      return true;
    };
    w.send = (x, y) => {
      w.to = { x: Math.min(width() - 16, Math.max(16, x)), y: Math.min(FEET.max, Math.max(FEET.min, y)) };
      if (!still) return;
      Object.assign(w.man, w.to);
      Object.assign(w.cat, { x: w.to.x + (w.to.x > 60 ? -34 : 34), y: w.to.y - 3 });
      w.to = null;
      draw();
    };

    let raf;
    let last = performance.now();
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!w.visible) return;
      w.t += dt;
      let walking = false;
      if (w.to) {
        walking = step(w.man, w.to.x, w.to.y, SPEED * dt);
        if (!walking) {
          w.to = null;
          w.man.dir = 1;
        }
      }
      const gap = Math.hypot(w.cat.x - w.man.x, w.cat.y - w.man.y);
      const trot = gap > (walking ? 30 : 36) && step(w.cat, w.man.x, w.man.y - 3, SPEED * 1.12 * dt);
      if (!trot && !walking && Math.abs(w.man.x - w.cat.x) > 4) w.cat.dir = Math.sign(w.man.x - w.cat.x);
      w.idle = trot || walking ? 0 : w.idle + dt;
      if (w.wave > 0) w.wave -= dt;
      const f = Math.floor(w.t * 8);
      const manFrame = walking ? 4 + (f % 4) : w.wave > 0 ? 2 + (Math.floor(w.t * 5) % 2) : w.t % 3.4 < 0.14 ? 1 : 0;
      const wash = w.idle % 7 > 5 && w.idle < 14;
      const catFrame = trot ? 2 + (Math.floor(w.t * 10) % 4) : w.idle > 16 ? 6 : wash ? (Math.floor(w.t * 4) % 2) * 7 : Math.floor(w.t * 1.6) % 2;
      draw(manFrame, catFrame);
    };

    const refit = () => {
      w.man.x = Math.min(width() - 16, w.man.x);
      w.cat.x = Math.min(width() - 16, w.cat.x);
      draw();
    };
    const ro = new ResizeObserver(refit); // window size, or new words in the bubble
    ro.observe(scene);
    ro.observe(bubble.current);
    ro.observe(man.current); // taller under his umbrella
    draw();
    if (!still) raf = requestAnimationFrame(tick);
    // nothing moves while the scene is off screen
    const io = new IntersectionObserver(([e]) => {
      w.visible = e.isIntersecting;
      scene.dataset.asleep = String(!e.isIntersecting);
    });
    io.observe(scene);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  const walk = (e) => {
    const r = ground.current.getBoundingClientRect();
    const k = r.height / GROUND;
    world.current?.send((e.clientX - r.left) / k, (r.bottom - e.clientY) / k);
  };
  const talk = () => {
    setLine((l) => (l + 1) % lines.length);
    if (world.current) world.current.wave = 1.4;
  };
  const keys = (e) => {
    const d = { ArrowLeft: [-30, 0], ArrowRight: [30, 0], ArrowUp: [0, 8], ArrowDown: [0, -8] }[e.key];
    const w = world.current;
    if (!d || !w) return;
    e.preventDefault();
    w.send(w.man.x + d[0], w.man.y + d[1]);
  };

  return (
    <>
      <div ref={ground} onClick={walk} aria-hidden className="absolute inset-x-0 bottom-0 cursor-pointer" style={{ height: `calc(var(--px) * ${GROUND})` }} />
      <div ref={flag} aria-hidden className="pointer-events-none absolute bottom-0 left-0 bg-taxi opacity-0" style={{ width: "calc(var(--px) * 4)", height: "calc(var(--px) * 2)" }} />
      <div ref={cat} aria-hidden className="sprite cat-sheet pointer-events-none bottom-0 left-0" />
      <button ref={man} onClick={talk} onKeyDown={keys} aria-label="Talk to pixel Rahul. Arrow keys make him walk." className="sprite hero-sheet bottom-0 left-0" />
      <p ref={bubble} role="status" className="box pointer-events-none absolute bottom-0 left-0 z-[120] w-max max-w-[70vw] px-3 py-1.5 font-pixel text-[1.4rem] leading-tight md:text-2xl">
        {lines[line % lines.length]}
      </p>
    </>
  );
}
