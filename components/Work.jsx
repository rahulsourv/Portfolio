"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { projects } from "@/lib/data";
import { SectionLabel, ArrowUpRight, RevealWords } from "./ui";

gsap.registerPlugin(useGSAP, ScrollTrigger);

function ProjectCard({ p }) {
  return (
    <article className="work-card w-full shrink-0 lg:w-[min(58vw,84vh)]">
      <Link href={`/work/${p.slug}`} data-cursor="View" className="group block">
        <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-line bg-ink-2">
          <div className="work-img absolute inset-y-0 -left-[8%] -right-[8%] will-change-transform">
            <Image
              src={p.image}
              alt={`${p.title} — ${p.type}`}
              fill
              loading="eager"
              sizes="(min-width: 1024px) 64vw, 100vw"
              className="object-cover object-top transition-transform duration-[1.2s] ease-expo group-hover:scale-[1.06]"
            />
          </div>
          <div className="absolute inset-0 bg-linear-to-t from-ink/70 via-transparent to-ink/20" />
          <div className="absolute inset-x-0 top-0 flex items-center justify-between p-5 font-mono text-[11px] uppercase tracking-[0.18em]">
            <span className="rounded-full bg-ink/60 px-3 py-1.5 backdrop-blur-md">
              {p.id} / {String(projects.length).padStart(2, "0")}
            </span>
            <span className="rounded-full bg-ink/60 px-3 py-1.5 backdrop-blur-md">{p.year}</span>
          </div>
          <div className="absolute bottom-5 right-5 flex h-14 w-14 scale-0 items-center justify-center rounded-full bg-brand text-ink transition-transform duration-500 ease-expo group-hover:scale-100">
            <ArrowUpRight className="h-6 w-6" />
          </div>
        </div>
      </Link>

      <div className="mt-5 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <h3 className="font-display text-4xl font-semibold tracking-tight lg:whitespace-nowrap">
            <Link href={`/work/${p.slug}`} className="transition-colors hover:text-brand">
              {p.title}
            </Link>
          </h3>
          <p className="mt-2 text-bone/60">
            {p.type} · <span className="font-serif text-lg italic text-brand">{p.role}</span>
          </p>
        </div>
        <ul className="flex max-w-xs flex-wrap gap-1.5 md:justify-end">
          {p.tech.map((t) => (
            <li key={t} className="rounded-full border border-line px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              {t}
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-3 max-w-2xl leading-relaxed text-bone/60 lg:line-clamp-2">{p.description}</p>
      <div className="mt-5 flex items-center gap-6 text-sm">
        <Link href={`/work/${p.slug}`} className="group inline-flex items-center gap-2 text-bone">
          <span className="border-b border-brand pb-0.5">Case study</span>
          <span className="transition-transform duration-500 group-hover:translate-x-1">→</span>
        </Link>
        <a href={p.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-bone/50 transition-colors hover:text-bone">
          Live site <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>
    </article>
  );
}

export default function Work() {
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Desktop: pinned horizontal scroll with inner image parallax
      mm.add("(min-width: 1024px)", () => {
        const track = root.current.querySelector(".work-track");
        const distance = () => track.scrollWidth - window.innerWidth;

        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: ".work-pin",
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => gsap.set(".work-progress", { scaleX: self.progress }),
          },
        });

        gsap.utils.toArray(".work-card").forEach((card) => {
          const img = card.querySelector(".work-img");
          gsap.fromTo(
            img,
            { xPercent: -6 },
            {
              xPercent: 6,
              ease: "none",
              scrollTrigger: {
                trigger: card,
                containerAnimation: tween,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            }
          );
        });
      });

      // Mobile / tablet: vertical stack with subtle vertical image parallax
      mm.add("(max-width: 1023px)", () => {
        gsap.utils.toArray(".work-card").forEach((card) => {
          gsap.fromTo(
            card.querySelector(".work-img"),
            { yPercent: -6, scale: 1.12 },
            {
              yPercent: 6,
              ease: "none",
              scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true },
            }
          );
        });
      });

      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section id="work" ref={root} className="relative">
      <div className="work-pin relative lg:flex lg:h-screen lg:flex-col lg:justify-center lg:overflow-hidden">
        <div className="work-track flex flex-col gap-24 px-5 py-24 md:px-10 lg:flex-row lg:items-center lg:gap-[6vw] lg:py-0 lg:pl-10 lg:pr-[8vw]">
          {/* Intro panel */}
          <div className="shrink-0 lg:w-[34vw]">
            <SectionLabel index="02">Selected Work</SectionLabel>
            <h2 className="mt-8 font-display text-6xl font-semibold leading-[0.92] tracking-[-0.04em] md:text-8xl lg:text-[7vw]">
              <RevealWords text="Things I've" className="block" />
              <span className="block">
                <RevealWords text="built" delay={0.1} />{" "}
                <span className="font-serif font-normal italic text-brand">
                  <RevealWords text="lately." delay={0.15} />
                </span>
              </span>
            </h2>
            <p className="mt-8 max-w-sm text-bone/60">
              Production sites and full-stack apps — from component systems to deployment on Vercel.
            </p>
            <div className="mt-10 hidden items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-muted lg:flex">
              Scroll
              <span className="relative h-px w-16 overflow-hidden bg-line">
                <span className="absolute inset-0 origin-left animate-[slide_1.8s_ease-in-out_infinite] bg-brand" />
              </span>
            </div>
          </div>

          {projects.map((p) => (
            <ProjectCard key={p.id} p={p} />
          ))}
        </div>

        {/* Progress bar (desktop) */}
        <div className="absolute inset-x-10 bottom-8 hidden h-px bg-line lg:block">
          <div className="work-progress h-px origin-left scale-x-0 bg-brand" />
        </div>
      </div>
    </section>
  );
}
