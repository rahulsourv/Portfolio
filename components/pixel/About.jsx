import { profile, stats } from "@/lib/data";

const now = [
  "Tech Lead for iMeet, my department's IT fest",
  "Finishing a B.Tech in IT at RCCIIT, class of 2027",
  "Open to internships, full-time roles and freelance",
];

export default function About() {
  return (
    <section id="about" className="wrap grid scroll-mt-28 gap-12 pb-24 pt-4 md:grid-cols-[1.15fr_1fr] md:items-end md:gap-16 md:pb-32">
      <div data-rise>
        <h2 className="h-pixel text-[clamp(3.7rem,9vw,7.8rem)]">A bit about me</h2>
        <p className="mt-7 max-w-[36rem] text-xl leading-relaxed">{profile.summary}</p>
        <p className="mt-5 text-soft">
          I speak {profile.languages.slice(0, -1).join(", ")} and {profile.languages.at(-1)}.
        </p>
      </div>
      <div data-panel className="box m-[3px] p-6 md:p-8">
        <h3 className="font-pixel text-[2.3rem]">Right now</h3>
        <ul className="mt-4 space-y-3">
          {now.map((n) => (
            <li key={n} className="flex gap-3 leading-relaxed">
              <i aria-hidden className="beat mt-[0.5em] h-2.5 w-2.5 shrink-0 bg-brick" />
              {n}
            </li>
          ))}
        </ul>
        <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-5 border-t-[3px] border-edge pt-6">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse justify-end">
              <dt className="mt-1 text-[0.95rem] leading-snug text-soft">{s.label}</dt>
              <dd className="font-pixel text-5xl leading-none">
                {s.plain ? s.value : <span data-count>{s.value}</span>}
                {s.suffix}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
