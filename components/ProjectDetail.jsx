"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { projects } from "@/lib/data";
import { reducedMotion } from "@/lib/motion";
import Nav from "./Nav";
import Contact from "./Contact";
import { ArrowUpRight, Counter } from "./ui";

gsap.registerPlugin(useGSAP);

const TOTAL = String(projects.length).padStart(2, "0");

/*
 * A case study, written like the service sheet that comes with a repaired set: the same panels,
 * labels and buttons as the home page. One moment: the cover screenshot powers on inside a CRT.
 * Everything below it is still; it is there to be read.
 */

const joinUrl = (base, path = "") => base.replace(/\/$/, "") + (path === "/" ? "" : path);
const host = (url) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/* ---------- Header ---------- */
function Header({ p }) {
  const root = useRef(null);

  useGSAP(
    () => {
      if (reducedMotion()) return;
      gsap
        .timeline({ defaults: { ease: "expo.out" }, delay: 0.25 })
        .to(".pd-word", { y: 0, yPercent: 0, duration: 1, stagger: 0.06 })
        .to("[data-enter]", { opacity: 1, y: 0, duration: 0.7, stagger: 0.05 }, 0.25)
        // the cover: a bright line opens to the full picture, like a tube warming up
        .to(".crt-screen", { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "expo.inOut" }, 0.35)
        .fromTo(".crt-screen", { filter: "brightness(2.2)" }, { filter: "brightness(1)", duration: 0.9, ease: "power2.out" }, 0.75);
    },
    { scope: root }
  );

  const meta = [
    { label: "Role", value: p.role },
    { label: "Timeline", value: p.timeline },
    { label: "Type", value: p.type },
    { label: "Status", value: p.status },
  ];

  return (
    <header ref={root} id="case-top" className="px-5 pb-16 pt-28 md:px-10 md:pb-24 md:pt-36">
      <div data-enter className="flex items-center justify-between gap-4">
        <Link href="/#work" className="group inline-flex min-h-[44px] items-center gap-2 text-sm text-bone/80 transition-colors hover:text-bone">
          <svg viewBox="0 0 24 24" className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <path d="M19 12H5M11 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back to work
        </Link>
        <span className="hud">
          Project <span className="data !text-signal">{p.id}</span> of {TOTAL}
        </span>
      </div>

      <h1 className="wide mt-10 font-display text-[11vw] font-extrabold uppercase leading-[0.9] tracking-[-0.04em] md:mt-14 md:text-[clamp(3.5rem,7vw,7rem)]">
        {p.title.split(" ").map((word, i) => (
          <span key={i} className="mr-[0.22em] inline-block overflow-hidden pb-[0.04em] align-bottom last:mr-0">
            <span className="pd-word inline-block">{word}</span>
          </span>
        ))}
      </h1>

      <div className="mt-8 grid gap-8 md:mt-10 md:grid-cols-12 md:items-end">
        <p data-enter className="max-w-[38rem] text-lg leading-relaxed text-bone/80 md:col-span-7 md:text-xl">
          {p.tagline}
        </p>
        <div data-enter className="flex flex-wrap gap-3 md:col-span-5 md:justify-end">
          <a href={p.url} target="_blank" rel="noreferrer" data-cursor="Visit" className="btn max-sm:flex-1">
            Visit live site <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>

      <dl data-enter className="mt-12 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-line pt-6 md:mt-16 md:grid-cols-4">
        {meta.map((m) => (
          <div key={m.label} className="min-w-0">
            <dt className="hud">{m.label}</dt>
            <dd className="mt-1.5 text-base md:text-lg">{m.value}</dd>
          </div>
        ))}
      </dl>

      {/* the cover, on a CRT: the one moment on this page */}
      <div data-enter className="crt mx-auto mt-14 max-w-6xl md:mt-20">
        <div className="crt-screen relative aspect-[16/10] overflow-hidden">
          <Image
            src={p.image}
            alt={`${p.title}, home page`}
            fill
            priority
            sizes="(min-width: 1280px) 1100px, 100vw"
            quality={90}
            className="object-cover object-top"
          />
        </div>
      </div>
    </header>
  );
}

/* ---------- Section shell: a heading on the left, the content on the right ---------- */
function Sheet({ title, children, className = "" }) {
  return (
    <section className={`grid gap-6 border-t border-line px-5 py-16 md:grid-cols-12 md:gap-10 md:px-10 md:py-24 ${className}`}>
      <h2 className="font-display text-[1.9rem] font-bold leading-[1.05] tracking-[-0.03em] [text-wrap:balance] md:col-span-4 md:text-[clamp(2rem,2.6vw,2.8rem)]">
        {title}
      </h2>
      <div className="min-w-0 md:col-span-8">{children}</div>
    </section>
  );
}

function Brief({ p }) {
  return (
    <Sheet title="The brief">
      <p className="max-w-[40rem] text-xl leading-[1.45] tracking-[-0.01em] text-bone md:text-2xl">{p.overview[0]}</p>
      {p.overview[1] && <p className="mt-6 max-w-[38rem] text-base leading-relaxed text-bone/70 md:text-lg">{p.overview[1]}</p>}
    </Sheet>
  );
}

function Built({ p }) {
  return (
    <Sheet title="What I built">
      <ul className="border-t border-line">
        {p.contributions.map((c) => (
          <li key={c} className="flex gap-4 border-b border-line py-5 md:py-6">
            <span aria-hidden className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-[1px] bg-brand" />
            <p className="max-w-[40rem] text-base leading-relaxed text-bone/85 md:text-lg">{c}</p>
          </li>
        ))}
      </ul>
    </Sheet>
  );
}

function Features({ p }) {
  return (
    <Sheet title="Inside the product">
      <dl className="grid gap-x-10 md:grid-cols-2">
        {p.features.map((f) => (
          <div key={f.title} className="border-t border-line py-5">
            <dt className="font-display text-lg font-semibold tracking-tight">{f.title}</dt>
            <dd className="mt-1.5 text-[15px] leading-relaxed text-bone/70">{f.text}</dd>
          </div>
        ))}
      </dl>
    </Sheet>
  );
}

/* A screenshot shown 1:1 (exact 16:10 capture size, no crop) in a plain frame with its address. */
function Screen({ src, alt, url, sizes }) {
  return (
    <div className="min-w-0 overflow-hidden rounded-[6px] border border-line bg-ink-2">
      <div className="flex min-w-0 items-center gap-2 border-b border-line px-3 py-2">
        <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-brand/80" />
        <span className="data min-w-0 truncate !text-[12px]">{host(url)}</span>
      </div>
      <div className="relative aspect-[16/10]">
        <Image src={src} alt={alt} fill sizes={sizes} quality={90} className="object-cover object-top" />
      </div>
    </div>
  );
}

function Gallery({ p }) {
  const [first, ...rest] = p.gallery;
  return (
    <section className="border-t border-line px-5 py-16 md:px-10 md:py-24">
      <h2 className="font-display text-[1.9rem] font-bold leading-[1.05] tracking-[-0.03em] md:text-[clamp(2rem,2.6vw,2.8rem)]">
        Screens
      </h2>
      <div className="mt-10 grid gap-x-6 gap-y-10 md:mt-12 md:grid-cols-2">
        {first && (
          <figure className="min-w-0 md:col-span-2">
            <Screen src={first.src} alt={first.caption} url={joinUrl(p.url, first.path)} sizes="(min-width: 1280px) 1200px, 100vw" />
            <figcaption className="hud mt-3">{first.caption}</figcaption>
          </figure>
        )}
        {rest.map((g) => (
          <figure key={g.src} className="min-w-0">
            <Screen src={g.src} alt={g.caption} url={joinUrl(p.url, g.path)} sizes="(min-width: 768px) 50vw, 100vw" />
            <figcaption className="hud mt-3">{g.caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

function Mobile({ p }) {
  if (!p.mobile) return null;
  return (
    <Sheet title="On a phone">
      <div className="grid items-center gap-10 md:grid-cols-[1fr_auto]">
        <p className="max-w-[30rem] text-base leading-relaxed text-bone/70 md:text-lg">
          Layouts, navigation and type all adapt to small screens, so it holds up on a phone as well as on a large monitor.
        </p>
        <div className="mx-auto w-[240px] rounded-[2.2rem] border border-line bg-ink-3 p-2 md:w-[270px]">
          <div className="relative aspect-[359/777] overflow-hidden rounded-[1.8rem] bg-ink">
            <Image src={p.mobile} alt={`${p.title} on a phone`} fill sizes="270px" className="object-cover object-top" />
          </div>
        </div>
      </div>
    </Sheet>
  );
}

function Stack({ p }) {
  return (
    <Sheet title="Stack">
      <ul className="border-t border-line">
        {p.stack.map((s) => (
          <li key={s.name} className="flex flex-col gap-1 border-b border-line py-4 md:flex-row md:items-baseline md:justify-between md:gap-8">
            <span className="font-display text-lg font-semibold tracking-tight">{s.name}</span>
            <span className="text-[15px] text-bone/70 md:max-w-sm md:text-right">{s.use}</span>
          </li>
        ))}
      </ul>
    </Sheet>
  );
}

function Result({ p }) {
  return (
    <Sheet title="Where it stands">
      <p className="text-lg text-bone/85">
        {p.status}.{" "}
        <a href={p.url} target="_blank" rel="noreferrer" className="link-draw text-signal">
          {host(p.url)}
        </a>
      </p>
      <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-line pt-6 md:grid-cols-4">
        {p.stats.map((s) => (
          <div key={s.label} className="flex flex-col-reverse">
            <dt className="hud mt-1">{s.label}</dt>
            <dd className="font-display text-4xl font-semibold tracking-tight md:text-5xl">
              <Counter value={s.value} suffix={s.suffix} />
            </dd>
          </div>
        ))}
      </dl>
    </Sheet>
  );
}

function NextProject({ next }) {
  return (
    <section className="px-5 pb-8 md:px-10">
      <Link
        href={`/work/${next.slug}`}
        data-cursor="Next"
        className="panel group grid overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 md:grid-cols-[1fr_minmax(0,28rem)]"
      >
        <div className="flex flex-col justify-between gap-8 p-6 md:p-9">
          <p className="hud">
            Next project, <span className="data">{next.id}</span> of {TOTAL}
          </p>
          <div>
            <p className="text-bone/70">{next.type}</p>
            <h2 className="wide mt-1 font-display text-[9vw] font-extrabold uppercase leading-[0.9] tracking-[-0.04em] md:text-[clamp(2.4rem,4.5vw,4.5rem)]">
              {next.title}
            </h2>
          </div>
          <span className="btn w-fit">
            Open case study
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </div>
        <div className="relative aspect-[16/10] overflow-hidden border-t border-line md:aspect-auto md:border-l md:border-t-0">
          <Image
            src={next.image}
            alt=""
            fill
            sizes="(min-width: 768px) 448px, 100vw"
            className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </div>
      </Link>
    </section>
  );
}

/* ---------- Page ---------- */
export default function ProjectDetail({ project: p, next }) {
  useEffect(() => {
    window.__lenis?.start();
  }, []);

  return (
    <>
      <Nav ready />
      <main id="main">
        <Header p={p} />
        <Brief p={p} />
        <Built p={p} />
        <Features p={p} />
        <Gallery p={p} />
        <Mobile p={p} />
        <Stack p={p} />
        <Result p={p} />
        <NextProject next={next} />
        <Contact scene={false} />
      </main>
    </>
  );
}
