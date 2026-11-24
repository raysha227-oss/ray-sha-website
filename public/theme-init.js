try {
  if (localStorage.getItem("ray-archive-theme") === "light") {
    document.documentElement.dataset.theme = "light";
  }
} catch {
  // The default theme works when browser storage is unavailable.
}
