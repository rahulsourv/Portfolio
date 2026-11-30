"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform, useVelocity, AnimatePresence } from "framer-motion";

/*
 * Liquid-glass cursor — a rounded rectangle that acts like a real lens.
 * Chromium: the backdrop is refracted through an SVG displacement map. The map magnifies the
 * centre (like looking through a thick pane) and bends harder at the rim, and each colour channel
 * is displaced by a slightly different amount, so edges pick up a faint rainbow fringe.
 * Other browsers: a clear, lightly frosted glass pane.
 * The pane wobbles like jelly with movement (stretches along the direction of travel).
 */

const SIZES = {
  idle: { w: 76, h: 50 },
  hover: { w: 108, h: 66 },
  label: { w: 116, h: 54 },
};
const RADIUS = 16;

// Displacement map. R encodes x, G encodes y. Values fall from 1 at the left/top edge to 0 at the
// right/bottom, so every pixel samples from closer to the centre => magnification. A second,
// steeper layer near the rim adds the "thick edge" bend.
const lensMap = (w, h) => {
  const r = RADIUS;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'>
<defs>
<linearGradient id='x' x1='0' y1='0' x2='1' y2='0'><stop offset='0' stop-color='#f00'/><stop offset='0.18' stop-color='#b00'/><stop offset='0.82' stop-color='#400'/><stop offset='1' stop-color='#000'/></linearGradient>
<linearGradient id='y' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#0f0'/><stop offset='0.22' stop-color='#0b0'/><stop offset='0.78' stop-color='#040'/><stop offset='1' stop-color='#000'/></linearGradient>
</defs>
<rect width='${w}' height='${h}' rx='${r}' fill='url(#x)'/>
<rect width='${w}' height='${h}' rx='${r}' fill='url(#y)' style='mix-blend-mode:screen'/>
</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};

function GlassFilter({ w, h }) {
  const href = useMemo(() => lensMap(w, h), [w, h]);
  const s = Math.min(w, h);
  return (
    <svg aria-hidden width="0" height="0" style={{ position: "absolute" }}>
      <filter
        id="liquid-glass"
        x="0"
        y="0"
        width={w}
        height={h}
        filterUnits="userSpaceOnUse"
        primitiveUnits="userSpaceOnUse"
        colorInterpolationFilters="sRGB"
      >
        <feImage href={href} x="0" y="0" width={w} height={h} preserveAspectRatio="none" result="map" />
        {/* chromatic dispersion: red bends most, blue least */}
        <feDisplacementMap in="SourceGraphic" in2="map" scale={s * 0.56} xChannelSelector="R" yChannelSelector="G" result="dR" />
        <feColorMatrix in="dR" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="red" />
        <feDisplacementMap in="SourceGraphic" in2="map" scale={s * 0.51} xChannelSelector="R" yChannelSelector="G" result="dG" />
        <feColorMatrix in="dG" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="green" />
        <feDisplacementMap in="SourceGraphic" in2="map" scale={s * 0.46} xChannelSelector="R" yChannelSelector="G" result="dB" />
        <feColorMatrix in="dB" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="blue" />
        <feBlend in="red" in2="green" mode="screen" result="rg" />
        <feBlend in="rg" in2="blue" mode="screen" />
      </filter>
    </svg>
  );
}

export default function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const [refract, setRefract] = useState(false);
  const [hover, setHover] = useState(false);
  const [label, setLabel] = useState("");
  const [hidden, setHidden] = useState(true);

  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const rx = useSpring(x, { stiffness: 320, damping: 30, mass: 0.5 });
  const ry = useSpring(y, { stiffness: 320, damping: 30, mass: 0.5 });

  // Jelly wobble: stretch along the axis of travel, squeeze the other one
  const vx = useVelocity(rx);
  const vy = useVelocity(ry);
  const ax = useSpring(useTransform(vx, (v) => Math.min(Math.abs(v) / 3200, 0.22)), { stiffness: 380, damping: 26 });
  const ay = useSpring(useTransform(vy, (v) => Math.min(Math.abs(v) / 3200, 0.22)), { stiffness: 380, damping: 26 });
  const scaleX = useTransform([ax, ay], ([a, b]) => 1 + a - b * 0.5);
  const scaleY = useTransform([ax, ay], ([a, b]) => 1 + b - a * 0.5);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    setEnabled(true);
    // backdrop-filter: url(#svg) only renders in Chromium (Chrome, Edge, Brave, Opera, Arc)
    const chromium =
      !!navigator.userAgentData?.brands?.some((b) => /Chromium/i.test(b.brand)) || /Chrome\//.test(navigator.userAgent);
    setRefract(chromium);
    document.documentElement.classList.add("has-cursor");

    const move = (e) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setHidden(false);
    };
    const over = (e) => {
      const t = e.target.closest?.("a, button, [data-cursor]");
      setHover(!!t);
      setLabel(t?.getAttribute("data-cursor") || "");
    };
    const leave = () => setHidden(true);

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerover", over);
    document.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
      document.removeEventListener("pointerleave", leave);
      document.documentElement.classList.remove("has-cursor");
    };
  }, [x, y]);

  if (!enabled) return null;

  const { w, h } = label ? SIZES.label : hover ? SIZES.hover : SIZES.idle;
  const backdrop = refract
    ? "url(#liquid-glass) blur(0.4px) saturate(165%) brightness(1.12)"
    : "blur(3px) saturate(180%) brightness(1.15)";

  return (
    <>
      {refract && <GlassFilter w={w} h={h} />}

      {/* Precise pointer dot */}
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[121] h-1.5 w-1.5 rounded-full bg-white mix-blend-difference"
        style={{ x, y, translateX: "-50%", translateY: "-50%", opacity: hidden || label ? 0 : 1 }}
      />

      {/* Glass pane */}
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[120]"
        style={{ x: rx, y: ry, translateX: "-50%", translateY: "-50%", opacity: hidden ? 0 : 1 }}
      >
        <motion.div
          className="relative"
          animate={{ width: w, height: h }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
          style={{ scaleX, scaleY }}
        >
          {/* refracting body */}
          <div
            className="absolute inset-0"
            style={{
              borderRadius: RADIUS,
              backdropFilter: backdrop,
              WebkitBackdropFilter: backdrop,
              background: label
                ? "linear-gradient(160deg, rgb(56 189 248 / 0.22), rgb(30 63 216 / 0.12))"
                : "linear-gradient(160deg, rgb(255 255 255 / 0.10), rgb(255 255 255 / 0.02) 45%, rgb(255 255 255 / 0.07))",
              // Borderless: no rim lines or outline, just a soft inner glow and a drop shadow.
              // NOTE: never add mix-blend-mode inside this pane — a blend mode turns the parent into an
              // isolated group, which cuts the backdrop-filter off from the page and kills the glass.
              boxShadow: ["inset 0 0 18px rgb(255 255 255 / 0.12)", "0 12px 30px -10px rgb(0 0 0 / 0.6)"].join(", "),
            }}
          />
          {/* specular highlights */}
          <span className="pointer-events-none absolute left-[10%] top-[8%] h-[22%] w-[45%] rounded-full bg-white/50 blur-[4px]" />
          <span className="pointer-events-none absolute bottom-[12%] right-[10%] h-[10%] w-[22%] rounded-full bg-white/25 blur-[2px]" />

          <AnimatePresence>
            {label && (
              <motion.span
                key={label}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                className="absolute inset-0 flex items-center justify-center font-mono text-[11px] font-medium uppercase tracking-widest text-bone [text-shadow:0_1px_6px_rgb(0_0_0/0.6)]"
              >
                {label}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </>
  );
}
