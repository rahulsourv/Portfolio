"use client";

import { useEffect, useState } from "react";

// Day is the default. Night is opt-in via <html data-theme="dark">, remembered in localStorage.
// Snowfall is a separate switch that works with both: <html data-snow>.
// lib/theme-script.js applies the saved choice before first paint (no flash).

// the browser's own bar takes the colour of the sky being shown (app/scenes.css)
export function syncThemeColor() {
  const sky = getComputedStyle(document.documentElement).getPropertyValue("--sky").trim();
  if (sky) document.querySelector('meta[name="theme-color"]')?.setAttribute("content", sky);
}

export const getTheme = () =>
  typeof document !== "undefined" && document.documentElement.dataset.theme === "dark" ? "dark" : "light";

export function setTheme(theme) {
  const root = document.documentElement;
  if (theme === "dark") root.dataset.theme = "dark";
  else delete root.dataset.theme;
  syncThemeColor();
  try {
    localStorage.setItem("theme", theme);
  } catch {}
  window.dispatchEvent(new Event("themechange"));
}

export function useTheme() {
  const [theme, set] = useState("light");
  useEffect(() => {
    const sync = () => set(getTheme());
    sync();
    window.addEventListener("themechange", sync);
    return () => window.removeEventListener("themechange", sync);
  }, []);
  return theme;
}

export function setSnow(on) {
  document.documentElement.toggleAttribute("data-snow", on);
  syncThemeColor();
  try {
    localStorage.setItem("snow", on ? "on" : "off");
  } catch {}
  window.dispatchEvent(new Event("snowchange"));
}

export function useSnow() {
  const [snow, set] = useState(false);
  useEffect(() => {
    const sync = () => set(document.documentElement.hasAttribute("data-snow"));
    sync();
    window.addEventListener("snowchange", sync);
    return () => window.removeEventListener("snowchange", sync);
  }, []);
  return snow;
}
