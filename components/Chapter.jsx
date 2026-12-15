/*
 * One chapter of the home page: exactly one screen, content docked to the side the 3D camera
 * leaves empty in that shot (see components/three/theatre.js). On phones the content sits at the
 * bottom and the scene shows above it.
 */
export function Chapter({ id, scene, side = "left", align = "center", className = "", children }) {
  const dock = side === "right" ? "md:justify-end" : side === "center" ? "md:justify-center" : "";
  const v = align === "end" ? "items-end" : align === "start" ? "items-start" : "items-end md:items-center";
  return (
    <section id={id} data-scene={scene} className={`relative flex min-h-[100svh] ${v} px-5 pb-10 pt-28 md:px-10 md:pb-16 md:pr-24 ${className}`}>
      <div className={`flex w-full ${dock}`}>{children}</div>
    </section>
  );
}

/** Section heading. The channel number lives in the on-screen display, not above every h2. */
export function ChapterHead({ title, className = "" }) {
  return (
    <h2
      className={`font-display text-[1.9rem] font-bold leading-[1.02] tracking-[-0.03em] [text-wrap:balance] md:text-[clamp(2rem,3vw,3.1rem)] ${className}`}
    >
      {title}
    </h2>
  );
}
