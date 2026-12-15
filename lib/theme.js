"use client";

import { useEffect, useState } from "react";

// Dark is the default. Light is opt-in via <html data-theme="light">, remembered in localStorage.
// lib/theme-script.js applies the saved choice before first paint (no flash).

export const getTheme = () =>
  typeof document !== "undefined" && document.documentElement.dataset.theme === "light" ? "light" : "dark";

export function setTheme(theme) {
  const root = document.documentElement;
  // brief cross-fade of colours while switching
  root.classList.add("theme-switching");
  if (theme === "light") root.dataset.theme = "light";
  else delete root.dataset.theme;
  // the phone's status bar follows the page, not the OS setting
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "light" ? "#ece6da" : "#0e0c0a");
  try {
    localStorage.setItem("theme", theme);
  } catch {}
  window.dispatchEvent(new Event("themechange"));
  setTimeout(() => root.classList.remove("theme-switching"), 500);
}

export function useTheme() {
  const [theme, set] = useState("dark");
  useEffect(() => {
    const sync = () => set(getTheme());
    sync();
    window.addEventListener("themechange", sync);
    return () => window.removeEventListener("themechange", sync);
  }, []);
  return theme;
}
