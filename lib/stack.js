import { SiReact, SiJavascript, SiNodedotjs, SiMongodb, SiVercel } from "react-icons/si";

// The five stack logos — one per layer. Shared by the preloader (where they first appear)
// and the hero (where they land), so both always show the same logos in the same order.
export const STACK = [
  { Icon: SiJavascript, color: "#F7DF1E", label: "JavaScript", kind: "Language" },
  { Icon: SiReact, color: "#61DAFB", label: "React", kind: "Frontend" },
  { Icon: SiNodedotjs, color: "#5FA04E", label: "Node.js", kind: "Backend" },
  { Icon: SiMongodb, color: "#47A248", label: "MongoDB", kind: "Database" },
  // follows the theme's text colour (white on dark, near-black on light)
  { Icon: SiVercel, color: "var(--color-bone)", label: "Vercel", kind: "Deploy" },
];

// color-mix works for hex colours and CSS variables alike
export const glow = (color) =>
  `drop-shadow(0 0 14px color-mix(in srgb, ${color} 55%, transparent)) drop-shadow(0 3px 8px rgb(0 0 0 / 0.35))`;
