(() => {
  const root = document.documentElement;
  try {
    if (!window.chrome?.webview && window.localStorage.getItem("gear-language") === "en") root.lang = "en";
  } catch { /* Turkish remains the default. */ }
  const preferenceQuery = typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-color-scheme: dark)") : { matches: false };
  root.dataset.systemTheme = preferenceQuery.matches ? "dark" : "light";
  const storageKey = "gear-calculator-theme";

  try {
    const saved = window.localStorage.getItem(storageKey);
    if (saved === "light" || saved === "dark") root.dataset.theme = saved;
  } catch (error) {
    // System colors remain available when storage is blocked.
  }

  document.addEventListener("DOMContentLoaded", () => {
    const toggle = document.querySelector("#theme-toggle");
    const themeColors = document.querySelectorAll('meta[name="theme-color"]');
    const isDark = () => root.dataset.theme === "dark" || (!root.dataset.theme && preferenceQuery.matches);

    function updateControl() {
      root.dataset.systemTheme = preferenceQuery.matches ? "dark" : "light";
      const dark = isDark();
      toggle.checked = dark;
      themeColors.forEach((meta) => meta.content = dark ? "#202327" : "#eef1f4");
    }

    toggle.addEventListener("change", () => {
      const theme = toggle.checked ? "dark" : "light";
      root.dataset.theme = theme;
      try {
        window.localStorage.setItem(storageKey, theme);
      } catch (error) {
        // The active choice still takes effect for this page.
      }
      updateControl();
    });

    if (preferenceQuery.addEventListener) preferenceQuery.addEventListener("change", updateControl);
    else if (preferenceQuery.addListener) preferenceQuery.addListener(updateControl);
    updateControl();
    window.addEventListener("pageshow", updateControl);
  });
})();
