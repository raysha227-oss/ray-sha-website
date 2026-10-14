"use client";

import { useEffect, useSyncExternalStore } from "react";

function isDark() {
  const theme = document.documentElement.dataset.theme;
  return theme
    ? theme === "dark"
    : window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function subscribe(callback: () => void) {
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  system.addEventListener("change", callback);
  window.addEventListener("ray-theme-change", callback);
  return () => {
    system.removeEventListener("change", callback);
    window.removeEventListener("ray-theme-change", callback);
  };
}

export function AppearanceSelect() {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);
  useEffect(() => {
    try {
      const saved = localStorage.getItem("ray-archive-theme");
      if (saved === "light" || saved === "dark") {
        document.documentElement.dataset.theme = saved;
        window.dispatchEvent(new Event("ray-theme-change"));
      }
    } catch {
      // System appearance still works when storage is unavailable.
    }
  }, []);

  function toggle() {
    const theme = isDark() ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("ray-archive-theme", theme);
    } catch {
      // Keep this visit's selection even when it cannot be saved.
    }
    window.dispatchEvent(new Event("ray-theme-change"));
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      role="switch"
      aria-label="Dark mode"
      aria-checked={dark}
      title={`Switch to ${dark ? "light" : "dark"} mode`}
      onClick={toggle}
    >
      <span className="theme-toggle-track" aria-hidden="true">
        <span className="theme-toggle-thumb" />
      </span>
    </button>
  );
}
