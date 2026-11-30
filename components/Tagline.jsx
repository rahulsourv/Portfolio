// The italic tagline, rendered with identical markup on the loading screen and in the hero.
// Line breaks are fixed (not left to wrapping), so the two copies always have the same lines and
// only differ in font-size — the loader copy can then shrink onto the hero copy with a pure scale.
// *word* = highlighted.
export const TAGLINE_LINES = ["building web", "apps end to end,", "from *pixels* to", "APIs"];

export default function Tagline({ className = "", wordClass = "" }) {
  return (
    <span className={`font-serif font-normal normal-case italic leading-[1.05] tracking-normal text-bone/80 ${className}`}>
      {TAGLINE_LINES.map((line, l) => (
        <span key={l} className="block whitespace-nowrap">
          {line.split(" ").map((w, i, arr) => (
            <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
              <span className={`inline-block ${wordClass} ${w.startsWith("*") ? "text-brand" : ""}`}>
                {w.replace(/\*/g, "")}
                {i < arr.length - 1 ? " " : ""}
              </span>
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}
