"use client";

import { useEffect, useState } from "react";
import { getTheme, setSnow, syncThemeColor } from "./theme";

// Five seasons by the month in Kolkata. The page carries the current one as <html data-season="...">,
// set before first paint by lib/theme-script.js, which has its own copy of the month table: change both.
export const SEASONS = [
  { id: "spring", name: "Spring", months: "Feb – Mar", start: 1, length: 2, color: "#f283ae", icon: "flower" },
  { id: "summer", name: "Summer", months: "Apr – May", start: 3, length: 2, color: "#ffc72e", icon: "sun" },
  { id: "monsoon", name: "Monsoon", months: "Jun – Sep", start: 5, length: 4, color: "#4f9fb5", icon: "umbrella" },
  { id: "autumn", name: "Autumn", months: "Oct – Nov", start: 9, length: 2, color: "#e98a2b", icon: "leaf" },
  { id: "winter", name: "Winter", months: "Dec – Jan", start: 11, length: 2, color: "#a9bfd3", icon: "cap" },
];
export const byId = (id) => SEASONS.find((s) => s.id === id);

const IST = 5.5 * 3600e3; // Kolkata is UTC+5:30 all year

/** The season the calendar is in, when the next one starts, and how far through the seasonal year we are. */
export function calendar(now = Date.now()) {
  const local = new Date(now + IST);
  const year = local.getUTCFullYear();
  const month = local.getUTCMonth();
  const i = SEASONS.findIndex((s) => (month - s.start + 12) % 12 < s.length);
  const next = SEASONS[(i + 1) % SEASONS.length];
  const at = (y, m) => Date.UTC(y, m, 1) - IST;
  // the seasonal year runs from 1 February to 1 February
  const y0 = month < 1 ? year - 1 : year;
  return {
    season: SEASONS[i],
    next,
    nextAt: at(next.start > month ? year : year + 1, next.start),
    progress: (now - at(y0, 1)) / (at(y0 + 1, 1) - at(y0, 1)),
  };
}

let picked = false; // true while the visitor is looking at a season other than the calendar's

/** Show a season; null goes back to the calendar. Not saved: the next visit follows the calendar again. */
export function setSeason(id) {
  const today = calendar().season.id;
  picked = id !== null && id !== today;
  document.documentElement.dataset.season = id ?? today;
  if (picked) setSnow(false); // the snow scene would hide the season they asked to see
  syncThemeColor();
  window.dispatchEvent(new Event("seasonchange"));
}

export function useSeason() {
  const [state, set] = useState({ id: null, picked: false });
  useEffect(() => {
    const sync = () => set({ id: document.documentElement.dataset.season, picked });
    sync();
    window.addEventListener("seasonchange", sync);
    return () => window.removeEventListener("seasonchange", sync);
  }, []);
  return state;
}

/** Fetch a season's drawings so the change doesn't flash an empty sky. */
export function preloadSeason(id) {
  const night = getTheme() === "dark";
  const mood = id === "summer" ? (night ? "night" : "day") : id + (night ? "-night" : "");
  const tall = window.matchMedia("(max-width: 767px) and (max-aspect-ratio: 3/4)").matches ? "-tall" : "";
  const load = ["", "-left", "-right"].map((part) => {
    const img = new Image();
    img.src = `/pixel/kolkata-${mood}${tall}${part}.png`;
    return img.decode().catch(() => {});
  });
  return Promise.race([Promise.all(load), new Promise((r) => setTimeout(r, 1500))]);
}
