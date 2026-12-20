"use client";

import { useEffect } from "react";
import { useSnow } from "@/lib/theme";

const shared = { accumulation: 1.5, melt: false, ground: false, gusts: true, parallax: true, settings: false };

/* Two sheets of snow over the whole page. The near one settles on the nav; the other falls behind the
   nav (z-50), so the cards and buttons below it aren't sheltered and collect snow as well. */
const LAYERS = [
  { ...shared, surfaces: "header nav", zIndex: 60, intensity: 0.5, bursts: false },
  { ...shared, surfaces: "main .box:not(.chip, [role=status]), main .key", zIndex: 40, intensity: 1 },
];

/* Brush the snow off with the mouse or a finger. The package is only downloaded once somebody switches
   snowfall on; it hides itself under reduced motion and pauses in background tabs. */
export default function Snowfall() {
  const on = useSnow();

  useEffect(() => {
    if (!on) return;
    let layers = [];
    let gone = false;
    import("snowfall-overlay").then(({ createSnowfall }) => {
      if (!gone) layers = LAYERS.map((l) => createSnowfall(l));
    });
    return () => {
      gone = true;
      layers.forEach((l) => l.destroy());
    };
  }, [on]);

  return null;
}
