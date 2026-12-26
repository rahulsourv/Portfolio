"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const COLS = 12;
const ROWS = 8;

/* Covers a screenshot in blocks, ready to be knocked out one by one. */
function cover(el) {
  el.style.gridTemplate = `repeat(${ROWS}, 1fr) / repeat(${COLS}, 1fr)`;
  el.replaceChildren(
    ...Array.from({ length: COLS * ROWS }, (_, i) => {
      const block = document.createElement("i");
      block.style.cssText = `margin:0 -1px -1px 0;background:var(${(i + Math.floor(i / COLS)) % 2 ? "--color-bar" : "--color-edge"})`;
      return block;
    })
  );
  return el.children;
}

/* Runs a number up to its value. The width is held so nothing beside it moves. */
function count(el, delay = 0) {
  const end = Number(el.textContent);
  const n = { v: 0 };
  el.style.cssText = `display:inline-block;min-width:${el.offsetWidth}px`;
  return gsap.to(n, {
    v: end, duration: 1.1, delay, ease: "power2.out", snap: "v",
    onStart: () => (el.textContent = 0),
    onUpdate: () => (el.textContent = n.v),
    onComplete: () => el.removeAttribute("style"),
  });
}

/*
 * Scroll motion for everything below the hero, driven by data attributes in the section markup. Each
 * piece plays once as it comes into view. Without JavaScript or with reduced motion the page is simply
 * there. The tram has its own timeline in Journey.
 */
export function useSectionMotion(scope) {
  useGSAP(
    () => {
      const all = (sel, el = scope.current) => [...el.querySelectorAll(sel)];
      const enter = (trigger, start = "top 82%") => ({ trigger, start, once: true });
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // headings print from left to right
        all("section:not(#top) h2").forEach((h) =>
          gsap.fromTo(
            h,
            { clipPath: "inset(-15% 100% -25% 0%)" },
            { clipPath: "inset(-15% 0% -25% 0%)", duration: 0.7, ease: "steps(14)", clearProps: "clipPath", scrollTrigger: enter(h, "top 88%") }
          )
        );

        // projects: the frame lands, the screen loads in blocks, the facts drop in under it
        all("[data-project]").forEach((card) => {
          const [frame] = all("[data-window]", card);
          const [lid] = all("[data-lid]", card);
          const blocks = cover(all("[data-pixels]", card)[0]);
          const tl = gsap.timeline({ scrollTrigger: enter(card, "top 78%") });
          if (frame) tl.from(frame, { y: 70, opacity: 0, duration: 0.55, ease: "back.out(1.5)" });
          if (lid) {
            tl.from(all("[data-base]", card), { opacity: 0, y: 24, duration: 0.25, ease: "power2.out" })
              .from(lid, { rotationX: -92, transformOrigin: "50% 100%", duration: 0.75, ease: "back.out(1.3)" });
          }
          tl.to(blocks, { scale: 0, duration: 0.22, ease: "steps(3)", stagger: { amount: 0.65, from: "random" } }, "-=0.2")
            .add(() => all("[data-pixels]", card)[0]?.replaceChildren())
            .from(all(".chip", card), { y: -26, opacity: 0, duration: 0.5, ease: "bounce.out", stagger: 0.09 }, "-=0.55")
            .from(all("h3, p, .key, .link", card), { y: 22, opacity: 0, duration: 0.4, ease: "power3.out", stagger: 0.06, clearProps: "all" }, "<0.1");
          all("[data-count]", card).forEach((el) => tl.add(count(el), "<"));
        });
        all("[data-rise]").forEach((el) =>
          gsap.from(all(":scope > :not(h2)", el), { y: 26, opacity: 0, duration: 0.45, ease: "power3.out", stagger: 0.09, clearProps: "all", scrollTrigger: enter(el) })
        );

        // stack: each row is unpacked, chips tumbling out and bouncing to rest
        all("[data-shelf]").forEach((row) => {
          gsap
            .timeline({ scrollTrigger: enter(row, "top 95%") })
            .from(all("[data-rule]", row), { scaleX: 0, transformOrigin: "0% 50%", duration: 0.5, ease: "steps(12)" })
            .from(all("dt", row), { x: -30, opacity: 0, duration: 0.4, ease: "power3.out" }, 0.1)
            .from(all(".chip", row), { y: -80, rotation: "random(-35, 35)", duration: 0.75, ease: "bounce.out", stagger: 0.06 }, 0.15)
            .from(all(".chip", row), { opacity: 0, duration: 0.12, stagger: 0.06 }, 0.15);
        });
        // ...and now and then one of them hops, while the section is on screen
        const chips = all("#stack .chip");
        let hop;
        const jump = () => {
          const chip = gsap.utils.random(chips);
          if (!gsap.isTweening(chip)) {
            gsap
              .timeline()
              .add(() => chip.setAttribute("data-lit", ""))
              .to(chip, { y: -14, duration: 0.18, ease: "power2.out" })
              .to(chip, { y: 0, duration: 0.45, ease: "bounce.out" })
              .add(() => chip.removeAttribute("data-lit"), "+=0.25");
          }
          hop = gsap.delayedCall(gsap.utils.random(0.5, 1.2), jump);
        };
        ScrollTrigger.create({
          trigger: "#stack", start: "top 40%", end: "bottom 20%",
          onToggle: ({ isActive }) => {
            hop?.kill();
            if (isActive) hop = gsap.delayedCall(1.6, jump);
          },
        });

        // about: the card slides in, then its lines and numbers fill up
        all("[data-panel]").forEach((box) => {
          const tl = gsap.timeline({ scrollTrigger: enter(box, "top 80%") });
          tl.from(box, { y: 80, rotation: 2.5, opacity: 0, duration: 0.6, ease: "back.out(1.6)" })
            .from(all("h3, li", box), { x: -24, opacity: 0, duration: 0.35, ease: "power3.out", stagger: 0.1 }, "-=0.25")
            .from(all("li > i", box), { scale: 0, duration: 0.4, ease: "back.out(4)", stagger: 0.1 }, "<0.1")
            .from(all("dl > div", box), { y: 24, opacity: 0, duration: 0.35, ease: "back.out(2)", stagger: 0.08 }, "-=0.2");
          all("[data-count]", box).forEach((el) => tl.add(count(el), "<"));
        });

        // contact: the card swings in like a shop sign hung from the garland
        all("[data-sign]").forEach((sign) => {
          gsap
            .timeline({ scrollTrigger: enter(sign, "top 80%") })
            .from(sign, { y: -70, opacity: 0, duration: 0.35, ease: "power2.out" })
            .fromTo(sign, { rotation: -7, transformOrigin: "50% -160px" }, { rotation: 0, duration: 2.2, ease: "elastic.out(1.1, 0.28)", clearProps: "transform" }, 0)
            .from(all(".key, .link, ul a", sign), { scale: 0.6, opacity: 0, duration: 0.35, ease: "back.out(2.5)", stagger: 0.06, clearProps: "all" }, 0.35);
        });

        return () => {
          hop?.kill();
          all("[data-pixels]").forEach((el) => el.replaceChildren());
        };
      });

      // windows lean towards the pointer
      mm.add("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)", () => {
        const off = all("[data-tilt]").map((el) => {
          const rx = gsap.quickTo(el, "rotationX", { duration: 0.45, ease: "power3.out" });
          const ry = gsap.quickTo(el, "rotationY", { duration: 0.45, ease: "power3.out" });
          const move = (e) => {
            const r = el.parentElement.getBoundingClientRect();
            ry(((e.clientX - r.left) / r.width - 0.5) * 11);
            rx((0.5 - (e.clientY - r.top) / r.height) * 9);
          };
          const rest = () => {
            rx(0);
            ry(0);
          };
          const area = el.parentElement;
          area.addEventListener("pointermove", move);
          area.addEventListener("pointerleave", rest);
          return () => {
            area.removeEventListener("pointermove", move);
            area.removeEventListener("pointerleave", rest);
          };
        });
        return () => off.forEach((f) => f());
      });
    },
    { scope }
  );
}
