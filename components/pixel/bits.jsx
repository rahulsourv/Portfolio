import Image from "next/image";

export const host = (url) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/.*$/, "");

// Icons on an 11 × 11 grid, one character per pixel
const GLYPHS = {
  right: ["...........", "......#....", "......##...", "......###..", ".#########.", ".#########.", "......###..", "......##...", "......#...."],
  down: ["....##.....", "....##.....", "....##.....", "....##.....", "....##.....", ".########..", "..######...", "...####....", "....##....."],
  out: ["...#######.", "...#######.", ".......###.", "......####.", ".....###.#.", "....###..#.", "...###.....", "..###......", ".###.......", ".##........"],
  sun: [".....#.....", ".#...#...#.", "...#####...", "...#####...", "...#####...", "##.#####.##", "...#####...", "...#####...", "...#####...", ".#...#...#.", ".....#....."],
  moon: ["....####...", "..####.....", ".####......", ".###.......", "####.......", "####.......", "####.......", ".###.....#.", ".####...##.", "..#######..", "....####..."],
  flake: [".....#.....", "...#.#.#...", "....###....", ".#...#...#.", "..#.###.#..", "###########", "..#.###.#..", ".#...#...#.", "....###....", "...#.#.#...", ".....#....."],
  flower: ["....###....", "....###....", ".##.###.##.", ".####.####.", "..##...##..", "...#...#...", "..##...##..", ".####.####.", ".##.###.##.", "....###....", "....###...."],
  umbrella: [".....#.....", "...#####...", ".#########.", ".#########.", "###########", "#.##.#.##.#", ".....#.....", ".....#.....", ".....#.....", "...#.#.....", "...###....."],
  leaf: ["........##.", ".....#####.", "...######..", "..####.###.", ".####.####.", ".###.####..", ".##.#####..", ".#.#####...", ".#.###.....", ".#.........", "#.........."],
  cap: [".....#.....", "....###....", "...#####...", "..#######..", ".#########.", ".#########.", ".#########.", "...........", "###########", "###########", "..........."],
  menu: ["...........", ".#########.", ".#########.", "...........", "...........", ".#########.", ".#########.", "...........", "...........", ".#########.", ".#########."],
  close: ["...........", ".##.....##.", ".###...###.", "..###.###..", "...#####...", "....###....", "...#####...", "..###.###..", ".###...###.", ".##.....##."],
};

export function Glyph({ name, size = 16, className = "" }) {
  return (
    <svg viewBox="0 0 11 11" width={size} height={size} className={`shrink-0 ${className}`} fill="currentColor" shapeRendering="crispEdges" aria-hidden>
      {GLYPHS[name].flatMap((row, y) =>
        [...row].map((c, x) => c === "#" && <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />)
      )}
    </svg>
  );
}

export function Out() {
  return <span className="sr-only"> (opens in a new tab)</span>;
}

/** A browser window: address bar on top, 16:10 screenshot below. */
export function Window({ src, alt, url, sizes, priority = false }) {
  return (
    <div data-window data-tilt className="box m-[3px]">
      <div className="flex items-center gap-3 bg-bar px-3 py-2 text-cream">
        <span aria-hidden className="h-3 w-3 shrink-0 bg-taxi" />
        <span className="min-w-0 truncate font-pixel text-xl">{host(url)}</span>
        <span aria-hidden className="ml-auto flex shrink-0 gap-1.5">
          <i className="h-3 w-3 bg-cream/35" />
          <i className="h-3 w-3 bg-cream/35" />
          <i className="h-3 w-3 bg-cream" />
        </span>
      </div>
      <div className="relative aspect-[16/10]">
        <Image src={src} alt={alt} fill sizes={sizes} quality={90} priority={priority} className="object-cover object-top" />
        <i data-pixels aria-hidden className="pointer-events-none absolute inset-0 grid" />
      </div>
    </div>
  );
}

/** A small pixel laptop around a 16:10 screenshot. */
export function Laptop({ src, alt, sizes }) {
  return (
    <div className="pt-1">
      <div data-lid data-tilt className="mx-[6%] bg-bar p-[3%] shadow-[0_-4px_0_-0px_var(--color-bar),-4px_0_0_var(--color-bar),4px_0_0_var(--color-bar)]">
        <div className="relative aspect-[16/10]">
          <Image src={src} alt={alt} fill sizes={sizes} quality={90} className="object-cover object-top" />
          <i data-pixels aria-hidden className="pointer-events-none absolute inset-0 grid" />
        </div>
      </div>
      <div aria-hidden data-base className="relative h-3 bg-[#a9b5c9]">
        <i className="absolute inset-x-0 bottom-0 h-1 bg-[#74829d]" />
        <i className="absolute left-1/2 top-0 h-1 w-1/6 -translate-x-1/2 bg-[#74829d]" />
      </div>
    </div>
  );
}
