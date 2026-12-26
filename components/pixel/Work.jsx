import Link from "next/link";
import { profile, projects } from "@/lib/data";
import { Glyph, Laptop, Out } from "./bits";

const featured = projects.slice(0, 2);
const others = projects.slice(2);

function Links({ p }) {
  return (
    <div className="mt-auto flex flex-wrap gap-3 pt-5">
      <Link href={`/work/${p.slug}`} className="key">
        Case study<span className="sr-only">: {p.title}</span> <Glyph name="right" />
      </Link>
      <a href={p.url} target="_blank" rel="noreferrer" className="link inline-flex min-h-[48px] items-center gap-2 px-2 font-pixel text-[1.4rem]">
        Visit site <Glyph name="out" size={13} />
        <Out />
      </a>
    </div>
  );
}

export default function Work() {
  return (
    <section id="work" className="wrap scroll-mt-10 py-20 md:py-28">
      <h2 className="h-pixel text-[clamp(3.7rem,9vw,7.8rem)]">Four projects, all online.</h2>

      <div className="mt-10 grid gap-14 md:mt-14 md:grid-cols-2 md:gap-10">
        {featured.map((p) => (
          <article key={p.slug} data-project className="flex min-w-0 flex-col">
            <Laptop src={p.image} alt={`${p.title} home page`} sizes="(min-width: 768px) 570px, 100vw" />
            <ul className="mt-5 flex flex-wrap gap-2">
              <li className="chip box !bg-bar font-pixel !text-[1.3rem] !leading-none text-cream">{p.role}</li>
              {p.stats.slice(0, 2).map((s) => (
                <li key={s.label} className="chip box">
                  <b className="font-pixel text-[1.4rem] leading-none">
                    <span data-count>{s.value}</span>
                    {s.suffix}
                  </b>{" "}
                  {s.label[0].toLowerCase() + s.label.slice(1)}
                </li>
              ))}
            </ul>
            <h3 className="h-pixel mt-6 text-[clamp(3.2rem,6vw,5.2rem)]">{p.title}</h3>
            <p className="mt-4 max-w-[34rem] text-lg leading-relaxed text-soft">{p.tagline}</p>
            <Links p={p} />
          </article>
        ))}
      </div>

      <div className="mt-20 grid gap-14 sm:grid-cols-2 md:mt-28 lg:grid-cols-[1fr_1fr_0.8fr] lg:gap-10">
        {others.map((p) => (
          <article key={p.slug} data-project className="flex min-w-0 flex-col">
            <Laptop src={p.image} alt={`${p.title} home page`} sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" />
            <h3 className="h-pixel mt-6 text-5xl">{p.title}</h3>
            <p className="mt-1.5 text-soft">
              {p.type}, {p.year}
            </p>
            <p className="mt-3 leading-relaxed">{p.tagline}</p>
            <Links p={p} />
          </article>
        ))}
        <aside data-rise className="self-end sm:max-lg:col-span-2">
          <p className="font-pixel text-[2.3rem] leading-tight">Want to read the code?</p>
          <p className="mt-3 leading-relaxed text-soft">My repositories are on GitHub.</p>
          <a href={profile.github} target="_blank" rel="noreferrer" className="key mt-5">
            Open GitHub <Glyph name="out" />
            <Out />
          </a>
        </aside>
      </div>
    </section>
  );
}
