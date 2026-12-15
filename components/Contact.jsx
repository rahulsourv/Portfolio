"use client";

import { useEffect, useState } from "react";
import { profile } from "@/lib/data";
import { ArrowUpRight, useKolkataTime } from "./ui";
import { scrollToTarget } from "./SmoothScroll";

const elsewhere = [
  { label: "LinkedIn", href: profile.linkedin },
  { label: "GitHub", href: profile.github },
  { label: "Resume", href: profile.resume },
];

/*
 * Contact: the laptop closes in the middle of the frame ("logging off"); the invitation sits
 * above it and the ways to reach me in one panel below it.
 */
/** Copies the email address. Both labels share one grid cell, so the button never changes width. */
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
    <button onClick={copy} className="btn-ghost !min-h-[44px] !px-4 text-sm" aria-label="Copy email address">
      <span className="grid">
        <span className={`copy-label col-start-1 row-start-1 ${copied ? "is-out" : ""}`}>Copy email</span>
        <span className={`copy-label col-start-1 row-start-1 ${copied ? "" : "is-out"}`} aria-hidden>
          Copied
        </span>
      </span>
      <span role="status" className="sr-only">
        {copied ? "Email address copied" : ""}
      </span>
    </button>
  );
}

/** `scene`: the 3D laptop sits between the heading and the panel (home page only). */
export default function Contact({ scene = true }) {
  const time = useKolkataTime();

  return (
    <section id="contact" data-scene={scene ? "10,10" : undefined} className="relative flex min-h-[100svh] flex-col justify-between px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-28 md:px-10 md:pb-8 md:pr-24">
      <header className="max-w-[900px]">
        <h2 className="wide font-display text-[11vw] font-extrabold uppercase leading-[0.88] tracking-[-0.04em] md:text-[clamp(3.2rem,6vw,6.4rem)]">
          Let&apos;s build<br />something.
        </h2>
        <p className="mt-5 max-w-md leading-relaxed text-bone/70">
          Got an internship, a full-time role or a freelance project? Write to me and I&apos;ll reply within a day.
        </p>
      </header>

      <div className={scene ? "mt-[38vh] md:mt-0" : "mt-12"}>
        <div className="panel grid gap-7 p-6 md:grid-cols-12 md:items-end md:p-8">
          <div className="min-w-0 md:col-span-6">
            <p className="hud">Drop a line</p>
            <a
              href={`mailto:${profile.email}`}
              data-cursor="Say hi"
              className="group mt-2 inline-flex max-w-full items-center gap-2 font-display text-[clamp(1.05rem,5.4vw,1.9rem)] font-semibold tracking-tight md:text-[clamp(1.6rem,2.4vw,2.4rem)]"
            >
              <span className="link-draw min-w-0 pb-1 [overflow-wrap:anywhere]">{profile.email}</span>
              <ArrowUpRight className="h-5 w-5 shrink-0 text-signal transition-transform duration-300 group-hover:rotate-45 md:h-6 md:w-6" />
            </a>
            <div className="mt-3">
              <CopyEmail />
            </div>
            <a href={profile.phoneHref} className="link-draw mt-1 flex min-h-[44px] w-fit items-center text-lg tabular-nums text-bone/75 transition-colors hover:text-bone">
              {profile.phone}
            </a>
          </div>

          <div className="md:col-span-3">
            <p className="hud">Elsewhere</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {elsewhere.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noreferrer" className="btn-ghost !min-h-[44px] !px-4 text-sm">
                    {s.label} <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 md:text-right">
            <p className="hud">Local time</p>
            <p className="mt-2 text-lg">
              {profile.location}
              <br />
              <span className="tabular-nums text-bone/60">{time} IST</span>
            </p>
          </div>
        </div>

        <footer className="hud mt-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <span>Built with Next.js, React Three Fiber and Theatre.js. 3D models and HDRI from Poly Haven (CC0).</span>
          <button onClick={() => scrollToTarget(0)} className="link-draw flex min-h-[44px] w-fit items-center text-bone">
            Back to top
          </button>
        </footer>
      </div>
    </section>
  );
}
