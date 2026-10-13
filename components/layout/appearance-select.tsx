"use client";

import { useEffect, useRef } from "react";

type Theme = "system" | "light" | "dark";

export function AppearanceSelect() {
  const select = useRef<HTMLSelectElement>(null);
  useEffect(() => {
    try {
      const saved = localStorage.getItem("ray-archive-theme");
      if (saved === "light" || saved === "dark") {
        document.documentElement.dataset.theme = saved;
        if (select.current) select.current.value = saved;
      }
    } catch {
      // System appearance still works when storage is unavailable.
    }
  }, []);

  function change(theme: Theme) {
    if (theme === "system") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("ray-archive-theme", theme);
    } catch {
      // Keep this visit's selection even when it cannot be saved.
    }
  }

  return (
    <select
      ref={select}
      className="appearance-select"
      aria-label="Color theme"
      defaultValue="system"
      onChange={(event) => change(event.target.value as Theme)}
    >
      <option value="system">System</option>
      <option value="light">Light</option>
      <option value="dark">Dark</option>
    </select>
  );
}
