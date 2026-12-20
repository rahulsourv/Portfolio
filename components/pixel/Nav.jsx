"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { setSnow, setTheme, useSnow, useTheme } from "@/lib/theme";
import { scrollToTarget } from "../SmoothScroll";
import { Glyph } from "./bits";

const links = [
  ["Work", "#work"],
  ["Journey", "#journey"],
  ["Stack", "#stack"],
  ["About", "#about"],
];

export default function Nav() {
  const home = usePathname() === "/";
  const night = useTheme() === "dark";
  const snow = useSnow();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);

  // slides away while reading down, comes back on the way up
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 8) return;
      setHidden(y > last && y > 300);
      if (y > last) setOpen(false);
      last = y;
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const go = (hash) => (e) => {
    setOpen(false);
    if (!home) return; // let the link load the home page at that section
    e.preventDefault();
    scrollToTarget(hash);
  };

  return (
    <header
      onFocus={() => setHidden(false)}
      className={`fixed inset-x-0 top-[calc(0.9rem+env(safe-area-inset-top))] z-50 transition-transform duration-300 ease-out-ui ${hidden ? "-translate-y-[130%]" : ""}`}
    >
      <nav aria-label="Main" className="wrap box flex items-center justify-between gap-3 py-1.5 pl-3 pr-1.5">
        <Link href="/#top" onClick={go("#top")} className="flex min-h-[44px] items-center gap-2.5 font-pixel text-[1.9rem]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/pixel/face.png" alt="" width={40} height={38} className="pixelated" />
          Rahul
        </Link>
        <ul className="flex gap-1 max-md:hidden">
          {links.map(([label, hash]) => (
            <li key={hash}>
              <Link
                href={`/${hash}`}
                onClick={go(hash)}
                className="flex min-h-[44px] items-center px-4 font-pixel text-2xl decoration-taxi-deep decoration-[3px] underline-offset-8 hover:underline"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="flex items-center">
          <button
            onClick={() => setSnow(!snow)}
            className="flex h-12 w-11 items-center justify-center"
            aria-label="Snowfall"
            aria-pressed={snow}
            title={snow ? "Stop the snow" : "Let it snow"}
          >
            <span className={`flex h-9 w-9 items-center justify-center ${snow ? "bg-taxi text-ink" : ""}`}>
              <Glyph name="flake" size={22} />
            </span>
          </button>
          <button
            onClick={() => setTheme(night ? "light" : "dark")}
            className="flex h-12 w-12 items-center justify-center"
            aria-label={night ? "Switch to day" : "Switch to night"}
            title={night ? "Switch to day" : "Switch to night"}
          >
            <Glyph name={night ? "sun" : "moon"} size={22} />
          </button>
          <Link href="/#contact" onClick={go("#contact")} className="key key-sm key-taxi max-md:hidden">
            Say hi <Glyph name="right" size={14} />
          </Link>
          <button
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex h-12 w-12 items-center justify-center md:hidden"
          >
            <Glyph name={open ? "close" : "menu"} size={22} />
          </button>
        </div>
      </nav>
      <ul id="menu" hidden={!open} className="wrap box mt-3 p-3 md:hidden">
        {[...links, ["Say hi", "#contact"]].map(([label, hash]) => (
          <li key={hash}>
            <Link href={`/${hash}`} onClick={go(hash)} className="block px-3 py-2.5 font-pixel text-[2.3rem]">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </header>
  );
}
