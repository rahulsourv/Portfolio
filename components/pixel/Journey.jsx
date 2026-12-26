"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { journey } from "@/lib/data";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const stops = [...journey].reverse(); // oldest first: the tram runs towards today

/* Scrolling drives a Kolkata tram along the line; each stop lights up as it arrives. */
export default function Journey() {
  const root = useRef(null);
  const [reached, setReached] = useState(stops.length - 1);

  useGSAP(
    () => {
      const ride = (wide) => () => {
        const line = root.current.querySelector(wide ? ".line-x" : ".line-y");
        const car = line.querySelector(".car");
        const items = [...root.current.querySelectorAll("[data-stop]")];
        const room = () => (wide ? line.offsetWidth - car.offsetWidth : line.offsetHeight - car.offsetHeight);
        setReached(0);
        gsap.fromTo(
          car,
          { x: 0, y: 0 },
          {
            [wide ? "x" : "y"]: room,
            ease: "none",
            scrollTrigger: {
              trigger: line,
              start: wide ? "top 78%" : "top 55%",
              end: wide ? "top 18%" : "bottom 60%",
              scrub: 0.5,
              invalidateOnRefresh: true,
              onUpdate: ({ progress }) => {
                const at = wide
                  ? Math.floor(progress * (stops.length - 1) + 0.15)
                  : items.filter((el) => el.offsetTop <= progress * room() + 30).length - 1;
                setReached(Math.max(0, at));
              },
            },
          }
        );
        return () => setReached(stops.length - 1);
      };
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", ride(true));
      mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", ride(false));
    },
    { scope: root }
  );

  return (
    <section id="journey" ref={root} className="scroll-mt-10 bg-card py-20 md:py-28">
      <div className="wrap">
        <h2 className="h-pixel text-[clamp(3.7rem,9vw,7.8rem)]">Next stop, production.</h2>

        <div aria-hidden className="line-x relative mt-12 h-[99px] max-lg:hidden">
          <i className="absolute inset-x-0 top-0 h-[2px] bg-edge" />
          <div className="track absolute inset-x-0 bottom-0 h-[11px]" />
          <div className="car rattle pixelated absolute bottom-[11px] left-0 h-[88px] w-[172px] bg-[url(/pixel/tram.png)] bg-[length:100%_100%] motion-reduce:left-auto motion-reduce:right-0" />
        </div>

        <div className="relative mt-10 lg:mt-0">
          <div aria-hidden className="line-y absolute inset-y-0 left-0 w-[39px] lg:hidden">
            <i className="absolute inset-y-0 left-[9px] w-[3px] bg-edge" />
            <i className="absolute inset-y-0 right-[9px] w-[3px] bg-edge" />
            <div className="car rattle pixelated relative h-[51px] w-[39px] bg-[url(/pixel/tram-front.png)] bg-[length:100%_100%]" />
          </div>
          <ol className="relative grid gap-12 pl-16 lg:grid-cols-5 lg:gap-6 lg:pl-0">
            {stops.map((s, i) => (
              <li key={s.org} data-stop data-on={i <= reached} className="stop min-w-0">
                <i aria-hidden className="ml-3 block h-7 w-1 bg-edge max-lg:hidden" />
                <p className={`chip box font-pixel !text-[1.4rem] ${i <= reached ? "!bg-taxi text-ink" : "text-soft"}`}>{s.period}</p>
                <h3 className="mt-4 font-pixel text-[1.9rem] leading-[0.95]">{s.role}</h3>
                <p className="mt-1.5 font-medium">{s.org}</p>
                <p className="mt-3 leading-relaxed text-soft">{s.note}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
