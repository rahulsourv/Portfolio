import Image from "next/image";
import Link from "next/link";
import { projects } from "@/lib/data";
import Nav from "./Nav";
import Contact from "./Contact";
import { Glyph, Laptop, Out, Window, host } from "./bits";

const joinUrl = (base, path = "") => base.replace(/\/$/, "") + (path === "/" ? "" : path);

function Row({ title, children }) {
  return (
    <section className="wrap grid gap-6 border-t-[3px] border-edge py-14 md:grid-cols-[18rem_1fr] md:gap-12 md:py-20">
      <h2 className="h-pixel text-5xl md:text-[3.6rem]">{title}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

/* A case study, top to bottom: what it is, the brief, what I built, how it looks, where it stands. */
export default function CaseStudy({ project: p, next }) {
  const meta = [
    ["Role", p.role],
    ["Timeline", p.timeline],
    ["Type", p.type],
    ["Status", p.status],
  ];
  const wideFirst = p.gallery.length % 2 === 1; // an odd count leaves no gap in the grid this way
  return (
    <>
      <Nav />
      <main id="main">
        <header className="wrap pb-16 pt-28 md:pb-24 md:pt-36">
          <Link href="/#work" className="link inline-flex min-h-[44px] items-center gap-2 font-pixel text-[1.4rem]">
            <Glyph name="right" className="rotate-180" /> All work
          </Link>
          <h1 className="h-pixel mt-5 text-[clamp(4.2rem,13vw,11rem)] !leading-[0.8]">{p.title}</h1>
          <div className="mt-7 flex flex-wrap items-end justify-between gap-7">
            <p className="max-w-[38rem] text-xl leading-relaxed md:text-2xl md:leading-snug">{p.tagline}</p>
            <a href={p.url} target="_blank" rel="noreferrer" className="key key-taxi">
              Visit live site <Glyph name="out" />
              <Out />
            </a>
          </div>
          <dl className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-4">
            {meta.map(([k, v]) => (
              <div key={k}>
                <dt className="text-soft">{k}</dt>
                <dd className="mt-1 font-pixel text-2xl leading-tight">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-10 md:mt-14">
            <Window src={p.image} alt={`${p.title} home page`} url={p.url} sizes="(min-width: 1240px) 1180px, 100vw" priority />
          </div>
        </header>

        <Row title="The brief">
          <p className="max-w-[42rem] text-xl leading-relaxed">{p.overview[0]}</p>
          <p className="mt-6 max-w-[42rem] text-lg leading-relaxed text-soft">{p.overview[1]}</p>
        </Row>

        <Row title="What I built">
          <ul className="max-w-[44rem] space-y-6">
            {p.contributions.map((c) => (
              <li key={c} className="flex gap-4 text-lg leading-relaxed">
                <i aria-hidden className="mt-[0.5em] h-3 w-3 shrink-0 bg-brick" />
                {c}
              </li>
            ))}
          </ul>
          <dl className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {p.features.map((f) => (
              <div key={f.title}>
                <dt className="font-pixel text-[1.9rem]">{f.title}</dt>
                <dd className="mt-1.5 leading-relaxed text-soft">{f.text}</dd>
              </div>
            ))}
          </dl>
        </Row>

        <section className="bg-card py-16 md:py-24">
          <div className="wrap">
            <h2 className="h-pixel text-5xl md:text-[3.6rem]">Screens</h2>
            <div className="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-2">
              {p.gallery.map((g, i) => {
                const wide = wideFirst && i === 0;
                return (
                  <figure key={g.src} className={`min-w-0 ${wide ? "md:col-span-2" : ""}`}>
                    <Window
                      src={g.src}
                      alt={g.caption}
                      url={joinUrl(p.url, g.path)}
                      sizes={wide ? "(min-width: 1240px) 1180px, 100vw" : "(min-width: 768px) 50vw, 100vw"}
                    />
                    <figcaption className="mt-4 text-soft">{g.caption}</figcaption>
                  </figure>
                );
              })}
            </div>
          </div>
        </section>

        <section className="wrap grid items-center gap-12 py-16 md:grid-cols-[18rem_1fr] md:gap-20 md:py-24">
          <div className="box mx-auto w-[260px] !bg-bar p-2.5 pt-6">
            <div className="relative aspect-[359/777]">
              <Image src={p.mobile} alt={`${p.title} on a phone`} fill sizes="260px" className="object-cover object-top" />
            </div>
          </div>
          <div>
            <h2 className="h-pixel text-5xl md:text-[3.6rem]">Built with</h2>
            <dl className="mt-6 border-t-[3px] border-edge">
              {p.stack.map((s) => (
                <div key={s.name} className="grid gap-1 border-b-[3px] border-edge py-4 sm:grid-cols-[13rem_1fr] sm:items-baseline">
                  <dt className="font-pixel text-2xl">{s.name}</dt>
                  <dd className="text-soft">{s.use}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <Row title="Where it stands">
          <p className="text-xl">
            {p.status}:{" "}
            <a href={p.url} target="_blank" rel="noreferrer" className="link">
              {host(p.url)}
              <Out />
            </a>
          </p>
          <dl className="mt-9 grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
            {p.stats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse justify-end">
                <dt className="mt-2 leading-snug text-soft">{s.label}</dt>
                <dd className="h-pixel text-7xl">
                  {s.value}
                  {s.suffix}
                </dd>
              </div>
            ))}
          </dl>
        </Row>

        <section className="bg-card py-16 md:py-24">
          <Link href={`/work/${next.slug}`} className="wrap grid items-center gap-10 md:grid-cols-[1fr_26rem]">
            <span>
              <span className="text-lg text-soft">
                Next project, {Number(next.id)} of {projects.length}
              </span>
              <span className="h-pixel mt-3 block text-[clamp(3.4rem,8vw,7rem)]">{next.title}</span>
              <span className="key mt-7">
                Open case study <Glyph name="right" />
              </span>
            </span>
            <Laptop src={next.image} alt="" sizes="(min-width: 768px) 416px, 100vw" />
          </Link>
        </section>
        <Contact />
      </main>
    </>
  );
}
