"use client";

import { useEffect, useState } from "react";
import { profile } from "@/lib/data";
import { useKolkataTime } from "../ui";
import { scrollToTarget } from "../SmoothScroll";
import { Glyph, Out } from "./bits";

const links = [
  ["LinkedIn", profile.linkedin],
  ["GitHub", profile.github],
  ["Resume", profile.resume],
];

function CopyEmail() {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };
  return (
    <button onClick={copy} className="key min-w-[9.5rem]">
      <span aria-live="polite">{copied ? "Copied!" : "Copy email"}</span>
    </button>
  );
}

/* The same riverbank at sunset, under a marigold garland; the taxi has parked for the day. */
export default function Contact() {
  const time = useKolkataTime();
  return (
    <section id="contact" className="scene scene-dusk flex min-h-[135svh] flex-col md:min-h-[125svh]">
      <div aria-hidden className="layer back" />
      <div aria-hidden className="sprite taxi !animate-none" style={{ left: "16%", transform: "none" }} />
      <div aria-hidden className="layer front" />
      <div aria-hidden className="garland relative w-full shrink-0" />

      <div className="wrap relative flex flex-col items-center pt-12 text-center md:pt-16">
        <h2 className="h-pixel text-[clamp(4.2rem,12vw,10.5rem)] text-cream">Got something to build?</h2>
        <div data-sign className="box mt-10 w-full max-w-[36rem] p-6 md:p-8">
          <p className="text-lg leading-relaxed">
            An internship, a full-time role or a freelance project: write to me and I&apos;ll reply within a day.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <a href={`mailto:${profile.email}`} className="key key-taxi">
              Email me <Glyph name="right" />
            </a>
            <CopyEmail />
          </div>
          <p className="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-2 text-lg">
            <a href={`mailto:${profile.email}`} className="link">
              {profile.email}
            </a>
            <a href={profile.phoneHref} className="link tabular-nums">
              {profile.phone}
            </a>
          </p>
          <ul className="mt-6 flex flex-wrap justify-center gap-x-6 border-t-[3px] border-edge pt-3">
            {links.map(([label, href]) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noreferrer" className="flex min-h-[44px] items-center gap-2 font-pixel text-[1.4rem] hover:text-brick">
                  {label} <Glyph name="out" size={12} />
                  <Out />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <footer className="wrap relative mt-auto pb-[calc(var(--px)*14+env(safe-area-inset-bottom))] pt-[42svh]">
        <div className="box flex flex-wrap items-center justify-between gap-x-6 px-5 py-1.5">
          <span>
            © {new Date().getFullYear()} {profile.name}
          </span>
          <span className="tabular-nums">{time} in Kolkata</span>
          <button onClick={() => scrollToTarget(0)} className="link min-h-[44px]">
            Back to top
          </button>
        </div>
      </footer>
    </section>
  );
}
