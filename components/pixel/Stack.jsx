import { toolkit } from "@/lib/data";

export default function Stack() {
  return (
    <section id="stack" className="wrap scroll-mt-10 py-20 md:py-28">
      <h2 className="h-pixel text-[clamp(3.7rem,9vw,7.8rem)]">What&apos;s in the backpack.</h2>
      <dl className="mt-10 border-t-[3px] border-edge md:mt-14">
        {toolkit.map((g) => (
          <div key={g.title} className="grid gap-4 border-b-[3px] border-edge py-6 md:grid-cols-[16rem_1fr] md:items-center">
            <dt className="font-pixel text-[2.3rem] leading-none">{g.title}</dt>
            <dd>
              <ul className="flex flex-wrap gap-2">
                {g.items.map((i) => (
                  <li key={i} className="chip box">
                    {i}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
