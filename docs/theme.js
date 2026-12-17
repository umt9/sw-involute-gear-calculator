(() => {
  const root = document.documentElement;
  try {
    if (window.localStorage.getItem("gear-language") === "en") root.lang = "en";
  } catch { /* Turkish remains the default. */ }
  const preferenceQuery = window.matchMedia("(prefers-color-scheme: dark)");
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
    const label = document.querySelector("#theme-label");
    const icon = document.querySelector("#theme-icon");
    const themeColors = document.querySelectorAll('meta[name="theme-color"]');
    const isDark = () => root.dataset.theme === "dark" || (!root.dataset.theme && preferenceQuery.matches);

    function updateControl() {
      root.dataset.systemTheme = preferenceQuery.matches ? "dark" : "light";
      const dark = isDark();
      const next = root.lang === "en" ? (dark ? "Light" : "Dark") : (dark ? "Açık" : "Koyu");
      label.textContent = next;
      icon.textContent = dark ? "☀" : "☾";
      toggle.setAttribute("aria-label", root.lang === "en" ? `${next} theme` : `${next} temaya geç`);
      themeColors.forEach((meta) => meta.content = dark ? "#202327" : "#eef1f4");
    }

    toggle.addEventListener("click", () => {
      const theme = isDark() ? "light" : "dark";
      root.dataset.theme = theme;
      try {
        window.localStorage.setItem(storageKey, theme);
      } catch (error) {
        // The active choice still takes effect for this page.
      }
      updateControl();
    });

    if (preferenceQuery.addEventListener) preferenceQuery.addEventListener("change", updateControl);
    else preferenceQuery.addListener(updateControl);
    updateControl();
    toggle.hidden = false;
  });
})();
