"use client";

import { useEffect, useState } from "react";

// Day is the default. Night is opt-in via <html data-theme="dark">, remembered in localStorage.
// Snowfall is a separate switch that works with both: <html data-snow>.
// lib/theme-script.js applies the saved choice before first paint (no flash).

export const THEME_COLORS = { light: "#58b6ee", dark: "#0c1433" };

export const getTheme = () =>
  typeof document !== "undefined" && document.documentElement.dataset.theme === "dark" ? "dark" : "light";

export function setTheme(theme) {
  const root = document.documentElement;
  if (theme === "dark") root.dataset.theme = "dark";
  else delete root.dataset.theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLORS[theme]);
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
