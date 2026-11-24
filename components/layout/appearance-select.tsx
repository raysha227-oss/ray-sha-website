"use client";

import { useSyncExternalStore } from "react";

const themeChange = "ray-theme-change";
const storageKey = "ray-archive-theme";

function isDark() {
  return document.documentElement.dataset.theme !== "light";
}

function subscribe(callback: () => void) {
  function syncTheme(event: StorageEvent) {
    if (
      event.storageArea !== localStorage ||
      (event.key !== storageKey && event.key !== null)
    ) {
      return;
    }
    document.documentElement.dataset.theme =
      event.newValue === "light" ? "light" : "dark";
    callback();
  }

  window.addEventListener(themeChange, callback);
  window.addEventListener("storage", syncTheme);
  return () => {
    window.removeEventListener(themeChange, callback);
    window.removeEventListener("storage", syncTheme);
  };
}

export function AppearanceSelect() {
  const dark = useSyncExternalStore(subscribe, isDark, () => true);

  function toggle() {
    const theme = isDark() ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(storageKey, theme);
    } catch {
      // Keep this visit's selection even when it cannot be saved.
    }
    window.dispatchEvent(new Event(themeChange));
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={`Switch to ${dark ? "light" : "dark"} mode`}
      onClick={toggle}
    >
      {dark ? "LIGHT" : "DARK"}
    </button>
  );
}
