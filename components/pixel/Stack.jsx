import { toolkit } from "@/lib/data";

export default function Stack() {
  return (
    <section id="stack" className="wrap scroll-mt-10 py-20 md:py-28">
      <h2 className="h-pixel text-[clamp(3.7rem,9vw,7.8rem)]">What&apos;s in the backpack.</h2>
      <dl className="relative mt-10 md:mt-14">
        {toolkit.map((g) => (
          <div key={g.title} data-shelf className="relative grid gap-4 py-6 md:grid-cols-[16rem_1fr] md:items-center">
            <dt className="font-pixel text-[2.3rem] leading-none">{g.title}</dt>
            <dd>
              <i data-rule aria-hidden className="absolute inset-x-0 top-0 h-[3px] bg-edge" />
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
      <div aria-hidden className="h-[3px] bg-edge" />
    </section>
  );
}
