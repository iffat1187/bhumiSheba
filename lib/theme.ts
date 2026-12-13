export const themeStorageKey = "ferbex-theme";
export const themeAttribute = "data-theme";

// Restore explicit preferences before paint. CSS handles the system setting.
export const themeScript = `
  try {
    const theme = localStorage.getItem(${JSON.stringify(themeStorageKey)});
    if (theme === "light" || theme === "dark") {
      document.documentElement.setAttribute(${JSON.stringify(themeAttribute)}, theme);
    }
  } catch {}
`;
