"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { motion, useScroll, useTransform } from "framer-motion";
import { markIntroPlayed } from "@/lib/intro";
import { projects } from "@/lib/data";

const TOTAL = String(projects.length).padStart(2, "0");
import Nav from "./Nav";
import Contact from "./Contact";
import { SectionLabel, RevealWords, Magnetic, ArrowUpRight, Counter } from "./ui";

gsap.registerPlugin(useGSAP);

const ease = [0.16, 1, 0.3, 1];

/* ---------- Hero ---------- */
function Hero({ p }) {
  const root = useRef(null);

  useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: "expo.out" }, delay: 0.35 });
      tl.from(".pd-char", { yPercent: 115, duration: 1.3, stagger: 0.03 })
        .from(".pd-fade", { opacity: 0, y: 24, duration: 1, stagger: 0.07 }, 0.4)
        .from(".pd-line", { scaleX: 0, duration: 1.4, ease: "expo.inOut", stagger: 0.05 }, 0.2);
    },
    { scope: root }
  );

  const meta = [
    { label: "Role", value: p.role },
    { label: "Timeline", value: p.timeline },
    { label: "Type", value: p.type },
    { label: "Status", value: p.status, dot: true },
  ];

  return (
    <section ref={root} className="relative px-5 pb-14 pt-32 md:px-10 md:pb-20 md:pt-40">
      <div className="pd-fade flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
        <Link href="/#work" className="group inline-flex items-center gap-2 text-bone/80 hover:text-bone">
          <span className="transition-transform duration-500 group-hover:-translate-x-1">←</span> Back to work
        </Link>
        <span>
          Project <span className="text-brand">{p.id}</span> / {TOTAL}
        </span>
      </div>

      <h1 className="mt-12 font-display text-[11vw] font-bold uppercase leading-[0.88] tracking-[-0.04em] md:mt-16 md:text-[9vw]">
        {p.title.split(" ").map((word, wi) => (
          <span key={wi} className="mr-[0.22em] inline-block whitespace-nowrap">
            {word.split("").map((c, i) => (
              <span key={i} className="inline-block overflow-hidden align-bottom">
                <span className="pd-char inline-block">{c}</span>
              </span>
            ))}
          </span>
        ))}
      </h1>

      <div className="mt-8 grid gap-10 md:mt-12 md:grid-cols-12">
        <p className="pd-fade font-serif text-3xl italic leading-[1.15] text-bone/85 md:col-span-7 md:text-4xl">
          {p.tagline}
        </p>
        <div className="pd-fade flex items-end md:col-span-4 md:col-start-9 md:justify-end">
          <Magnetic>
            <a
              href={p.url}
              target="_blank"
              rel="noreferrer"
              data-cursor="Visit"
              className="group flex items-center gap-3 rounded-full bg-bone px-6 py-3.5 text-sm font-medium text-ink transition-colors hover:bg-brand"
            >
              Visit live site
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-bone">
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-500 group-hover:rotate-45" />
              </span>
            </a>
          </Magnetic>
        </div>
      </div>

      <dl className="mt-14 grid grid-cols-2 gap-x-6 gap-y-8 md:mt-20 md:grid-cols-4">
        {meta.map((m) => (
          <div key={m.label}>
            <div className="pd-line mb-4 h-px origin-left bg-line" />
            <dt className="pd-fade font-mono text-[11px] uppercase tracking-[0.2em] text-muted">{m.label}</dt>
            <dd className="pd-fade mt-2 flex items-center gap-2 text-lg">
              {m.dot && <span className="h-2 w-2 rounded-full bg-brand" />}
              {m.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/* ---------- Browser frame ---------- */
// Screenshots are shown 1:1 inside a browser window: exact 16:10 aspect (the capture size), no zoom,
// no crop — so they stay sharp. Motion is applied to the whole frame, never to the image inside.
function BrowserFrame({ src, alt, url, priority = false, sizes = "100vw", className = "" }) {
  const label = url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  return (
    <div
      className={`overflow-hidden rounded-xl border border-white/10 bg-ink-2 shadow-[0_40px_100px_-30px_rgb(0_0_0/0.85)] md:rounded-2xl ${className}`}
    >
      <div className="flex items-center gap-3 border-b border-white/10 bg-ink-3/90 px-3 py-2 md:px-4 md:py-2.5">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]/80" />
        </div>
        <div className="mx-auto flex min-w-0 max-w-[70%] flex-1 items-center justify-center gap-1.5 rounded-md bg-ink/70 px-3 py-1 font-mono text-[10px] text-muted md:text-[11px]">
          <svg viewBox="0 0 24 24" className="h-3 w-3 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d="M8 11V8a4 4 0 0 1 8 0v3" />
          </svg>
          <span className="truncate">{label}</span>
        </div>
        <div className="w-[42px]" />
      </div>
      <div className="relative aspect-[16/10]">
        <Image src={src} alt={alt} fill priority={priority} sizes={sizes} quality={90} className="object-cover object-top" />
      </div>
    </div>
  );
}

/* A browser frame that floats at its own scroll speed */
function FloatingFrame({ shift = 60, ...props }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [shift, -shift]);
  return (
    <motion.div ref={ref} style={{ y }}>
      <BrowserFrame {...props} />
    </motion.div>
  );
}

function Cover({ p }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  // Leans back in 3D and straightens up as it scrolls into view
  const rotateX = useTransform(scrollYProgress, [0, 1], [22, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1]);

  return (
    <div className="px-5 md:px-10" style={{ perspective: 1600 }}>
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 80 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.4, ease, delay: 0.5 }}
        style={{ rotateX, scale, transformOrigin: "50% 100%" }}
        className="mx-auto max-w-6xl"
      >
        <BrowserFrame src={p.image} alt={`${p.title} — home page`} url={p.url} priority sizes="(min-width: 1280px) 1152px, 100vw" />
      </motion.div>
    </div>
  );
}

/* ---------- Reveal wrapper ---------- */
function Fade({ children, className = "", delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 1, ease, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ---------- Sections ---------- */
function Overview({ p }) {
  return (
    <section className="grid gap-10 px-5 py-28 md:grid-cols-12 md:px-10 md:py-40">
      <div className="md:col-span-3">
        <SectionLabel index="01">Overview</SectionLabel>
      </div>
      <div className="md:col-span-8 md:col-start-5">
        <Fade>
          <p className="font-display text-2xl font-medium leading-[1.25] tracking-[-0.02em] md:text-[2.1vw]">
            {p.overview[0]}
          </p>
        </Fade>
        <Fade delay={0.1}>
          <p className="mt-8 max-w-2xl text-lg leading-relaxed text-bone/60">{p.overview[1]}</p>
        </Fade>
        <Fade delay={0.15} className="mt-10 flex flex-wrap gap-2">
          {p.tech.map((t) => (
            <span key={t} className="rounded-full border border-line px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
              {t}
            </span>
          ))}
        </Fade>
      </div>
    </section>
  );
}

function Stats({ p }) {
  return (
    <section className="px-5 md:px-10">
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-4">
        {p.stats.map((s, i) => (
          <Fade key={s.label} delay={i * 0.06} className="bg-ink p-6 md:p-10">
            <div className="font-display text-5xl font-semibold tracking-tight md:text-7xl">
              <Counter value={s.value} suffix={s.suffix} />
            </div>
            <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">{s.label}</p>
          </Fade>
        ))}
      </div>
    </section>
  );
}

function Contributions({ p }) {
  return (
    <section className="px-5 py-28 md:px-10 md:py-40">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <SectionLabel index="02">My role</SectionLabel>
          <h2 className="mt-8 font-display text-5xl font-semibold leading-[0.95] tracking-[-0.04em] md:text-7xl">
            <RevealWords text="What I" />{" "}
            <span className="font-serif font-normal italic text-brand">
              <RevealWords text="delivered" delay={0.1} />
            </span>
          </h2>
        </div>
        <p className="max-w-xs text-bone/55">{p.role} · {p.timeline}</p>
      </div>

      <ol className="mt-14 border-t border-line md:mt-20">
        {p.contributions.map((c, i) => (
          <motion.li
            key={i}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-10% 0px" }}
            transition={{ duration: 0.9, ease, delay: i * 0.07 }}
            className="group grid grid-cols-[3rem_1fr] gap-4 border-b border-line py-8 md:grid-cols-[8rem_1fr] md:py-10"
          >
            <span className="font-mono text-sm text-brand">0{i + 1}</span>
            <p className="text-xl leading-snug text-bone/80 transition-colors duration-500 group-hover:text-bone md:text-3xl md:tracking-[-0.01em]">
              {c}
            </p>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}

function FeatureCard({ f, i }) {
  const ref = useRef(null);
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--mx", `${e.clientX - r.left}px`);
    ref.current.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <motion.div
      ref={ref}
      onPointerMove={onMove}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 1, ease, delay: (i % 3) * 0.08 }}
      className="group relative overflow-hidden rounded-2xl border border-line bg-ink-2/60 p-7 md:p-8"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: "radial-gradient(380px circle at var(--mx) var(--my), rgb(56 189 248 / 0.15), transparent 60%)" }}
      />
      <div className="relative">
        <span className="font-mono text-[11px] text-muted">0{i + 1}</span>
        <h3 className="mt-10 font-display text-2xl font-semibold tracking-tight">{f.title}</h3>
        <p className="mt-3 leading-relaxed text-bone/60">{f.text}</p>
      </div>
    </motion.div>
  );
}

function Features({ p }) {
  return (
    <section className="px-5 pb-28 md:px-10 md:pb-40">
      <SectionLabel index="03">Features</SectionLabel>
      <h2 className="mt-8 max-w-3xl font-display text-5xl font-semibold leading-[0.95] tracking-[-0.04em] md:text-7xl">
        <RevealWords text="Inside the" />{" "}
        <span className="font-serif font-normal italic text-brand">
          <RevealWords text="product" delay={0.1} />
        </span>
      </h2>
      <div className="mt-14 grid gap-4 md:mt-20 md:grid-cols-2 lg:grid-cols-3">
        {p.features.map((f, i) => (
          <FeatureCard key={f.title} f={f} i={i} />
        ))}
      </div>
    </section>
  );
}

function Caption({ n, text }) {
  return (
    <figcaption className="mt-5 flex items-baseline gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
      <span className="text-brand">{String(n).padStart(2, "0")}</span>
      <span className="h-px w-8 translate-y-[-3px] bg-line" />
      {text}
    </figcaption>
  );
}

// Rhythm: one full-width frame, then a staggered pair, repeating.
function Gallery({ p }) {
  const items = p.gallery;
  const blocks = [];
  for (let i = 0; i < items.length; ) {
    if (blocks.length % 2 === 0 || i === items.length - 1) {
      blocks.push([items[i]]);
      i += 1;
    } else {
      blocks.push(items.slice(i, i + 2));
      i += 2;
    }
  }
  let n = 0;

  return (
    <section className="px-5 md:px-10">
      <SectionLabel index="04">Screens</SectionLabel>
      <div className="mt-12 space-y-20 md:space-y-32">
        {blocks.map((block, b) =>
          block.length === 1 ? (
            <figure key={b} className="mx-auto max-w-6xl">
              <FloatingFrame src={block[0].src} alt={block[0].caption} url={p.url + (block[0].path ?? "")} shift={40} sizes="(min-width: 1280px) 1152px, 100vw" />
              <Caption n={++n} text={block[0].caption} />
            </figure>
          ) : (
            <div key={b} className="grid gap-16 md:grid-cols-2 md:gap-8">
              {block.map((g, i) => (
                <figure key={g.src} className={i === 1 ? "md:mt-40" : ""}>
                  <FloatingFrame src={g.src} alt={g.caption} url={p.url + (g.path ?? "")} shift={i === 1 ? 90 : 30} sizes="(min-width: 768px) 50vw, 100vw" />
                  <Caption n={++n} text={g.caption} />
                </figure>
              ))}
            </div>
          )
        )}
      </div>
    </section>
  );
}

function MobileShowcase({ p }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const phoneY = useTransform(scrollYProgress, [0, 1], [90, -90]);
  const rotate = useTransform(scrollYProgress, [0, 1], [-8, 6]);
  const bgX = useTransform(scrollYProgress, [0, 1], ["10%", "-30%"]);

  return (
    <section ref={ref} className="relative mt-28 overflow-hidden px-5 py-28 md:mt-40 md:px-10 md:py-40">
      <motion.div
        aria-hidden
        style={{ x: bgX }}
        className="text-outline pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 whitespace-nowrap font-display text-[22vw] font-bold uppercase leading-none tracking-tighter"
      >
        Responsive · Responsive
      </motion.div>

      <div className="relative grid items-center gap-16 md:grid-cols-2">
        <div>
          <SectionLabel index="05">Mobile</SectionLabel>
          <h2 className="mt-8 font-display text-5xl font-semibold leading-[0.95] tracking-[-0.04em] md:text-7xl">
            <RevealWords text="Built for" className="block" />
            <span className="font-serif font-normal italic text-brand">
              <RevealWords text="every screen." delay={0.1} />
            </span>
          </h2>
          <p className="mt-8 max-w-md text-lg leading-relaxed text-bone/60">
            Layouts, navigation and type all adapt to small screens, so the experience holds up on a phone as well as a large monitor.
          </p>
        </div>

        <motion.div style={{ y: phoneY, rotate }} className="mx-auto w-[260px] md:w-[300px]">
          <div className="rounded-[2.8rem] border border-white/15 bg-ink-3 p-2.5 shadow-[0_40px_120px_-20px_rgb(56_189_248/0.35)]">
            <div className="relative aspect-[359/777] overflow-hidden rounded-[2.3rem] bg-ink">
              <Image src={p.mobile} alt={`${p.title} on mobile`} fill sizes="300px" className="object-cover object-top" />
              <div className="absolute left-1/2 top-2 h-5 w-20 -translate-x-1/2 rounded-full bg-ink" />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Stack({ p }) {
  return (
    <section className="grid gap-10 px-5 py-28 md:grid-cols-12 md:px-10 md:py-40">
      <div className="md:col-span-3">
        <SectionLabel index="06">Stack</SectionLabel>
      </div>
      <ul className="border-t border-line md:col-span-8 md:col-start-5">
        {p.stack.map((s, i) => (
          <motion.li
            key={s.name}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-10% 0px" }}
            transition={{ duration: 0.8, ease, delay: i * 0.06 }}
            className="flex flex-col gap-1 border-b border-line py-6 md:flex-row md:items-center md:justify-between"
          >
            <span className="font-display text-2xl font-semibold tracking-tight">{s.name}</span>
            <span className="text-bone/55 md:max-w-sm md:text-right">{s.use}</span>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}

function NextProject({ next }) {
  return (
    <section className="px-5 pb-28 md:px-10 md:pb-40">
      <Link href={`/work/${next.slug}`} data-cursor="Next" className="group relative block overflow-hidden rounded-3xl border border-line">
        <div className="absolute inset-0 scale-110 opacity-30 transition-all duration-[1.2s] ease-expo group-hover:scale-100 group-hover:opacity-60">
          <Image src={next.image} alt="" fill sizes="100vw" className="object-cover object-top" />
        </div>
        <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/70 to-ink/30" />
        <div className="relative flex min-h-[55vh] flex-col justify-between p-6 md:p-12">
          <div className="flex justify-between font-mono text-[11px] uppercase tracking-[0.22em] text-bone/70">
            <span>Next project</span>
            <span>{next.id} / {TOTAL}</span>
          </div>
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="font-serif text-xl italic text-brand md:text-2xl">{next.type}</p>
              <h2 className="mt-2 font-display text-[12vw] font-bold uppercase leading-[0.85] tracking-[-0.05em] transition-transform duration-700 ease-expo group-hover:translate-x-3 md:text-[8vw]">
                {next.title}
              </h2>
            </div>
            <span className="hidden h-24 w-24 shrink-0 items-center justify-center rounded-full bg-brand text-ink transition-transform duration-700 ease-expo group-hover:-rotate-45 md:flex">
              <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </div>
        </div>
      </Link>
    </section>
  );
}

/* ---------- Page ---------- */
export default function ProjectDetail({ project: p, next }) {
  useEffect(() => {
    markIntroPlayed();
    document.documentElement.classList.remove("is-loading");
    window.__lenis?.start();
  }, []);

  return (
    <>
      <Nav ready />
      <main>
        <Hero p={p} />
        <Cover p={p} />
        <Overview p={p} />
        <Stats p={p} />
        <Contributions p={p} />
        <Features p={p} />
        <Gallery p={p} />
        <MobileShowcase p={p} />
        <Stack p={p} />
        <NextProject next={next} />
        <Contact />
      </main>
    </>
  );
}
