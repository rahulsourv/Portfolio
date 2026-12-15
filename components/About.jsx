"use client";

import { profile, stats } from "@/lib/data";
import { Counter } from "./ui";
import { Chapter, ChapterHead } from "./Chapter";

/** About: one panel on the left; the camera has slid so the laptop sits on the right. */
export default function About() {
  return (
    <Chapter id="about" scene="2,2.8" side="left">
      <div className="panel max-w-[620px] p-6 md:p-9">
        <ChapterHead title="One developer, the whole stack." />
        <p className="mt-5 text-[15px] leading-relaxed text-bone/70 md:text-base">{profile.summary}</p>

        <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-line pt-6">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse">
              <dt className="hud mt-1.5">{s.label}</dt>
              <dd className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
                <Counter value={s.value} suffix={s.suffix} plain={s.plain} />
              </dd>
            </div>
          ))}
        </dl>

        <p className="hud mt-6">Speaks {profile.languages.slice(0, -1).join(", ")} and {profile.languages.at(-1)}</p>
      </div>
    </Chapter>
  );
}
