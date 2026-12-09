(() => {
  const root = document.documentElement;
  const android = window.AndroidGearFiles;
  const preferenceQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const storageKey = "gear-calculator-theme";

  if (android) {
    root.dataset.platform = "android";
  }
  function updateSystemTheme() {
    // The original Android 8 WebView has no prefers-color-scheme query.
    root.dataset.systemTheme = android && typeof android.systemTheme === "function"
      ? android.systemTheme()
      : preferenceQuery.matches ? "dark" : "light";
  }

  updateSystemTheme();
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
    const themeColor = document.querySelector('meta[name="theme-color"]');

    function isDark() {
      return (root.dataset.theme || root.dataset.systemTheme) === "dark";
    }

    function updateControl() {
      const dark = isDark();
      const next = dark ? "Açık" : "Koyu";
      label.textContent = next;
      icon.textContent = dark ? "☀" : "☾";
      toggle.setAttribute("aria-label", next + " temaya geç");
      themeColor.content = dark ? "#0b0d11" : "#f1f3f6";
      if (android && typeof android.setAppTheme === "function") {
        android.setAppTheme(dark ? "dark" : "light");
      }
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

    function systemChanged() {
      updateSystemTheme();
      updateControl();
    }
    if (typeof preferenceQuery.addEventListener === "function") {
      preferenceQuery.addEventListener("change", systemChanged);
    } else if (typeof preferenceQuery.addListener === "function") {
      preferenceQuery.addListener(systemChanged);
    }

    updateControl();
    toggle.hidden = false;
  });
})();
