const KEY = "joyce.theme";

/** Auto follows the system; light and dark are the reader's own choice. */
export const THEMES = ["auto", "light", "dark"] as const;

export type Theme = (typeof THEMES)[number];

export function isTheme(value: unknown): value is Theme {
  return typeof value === "string" && (THEMES as readonly string[]).includes(value);
}

export function readTheme(): Theme {
  try {
    const raw = localStorage.getItem(KEY);
    return isTheme(raw) ? raw : "auto";
  } catch {
    return "auto";
  }
}

export function writeTheme(theme: Theme): void {
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // The page still reads if storage is blocked.
  }
}

/**
 * Put the theme on the document, where the stylesheet can see it. Auto is the
 * absence of the attribute, so the system's own setting is the default.
 */
export function applyTheme(theme: Theme, root: Element = document.documentElement): void {
  if (theme === "auto") {
    root.removeAttribute("data-theme");
    return;
  }
  root.setAttribute("data-theme", theme);
}

/**
 * The theme the page is actually showing: an explicit choice, or the system's
 * setting while the reader has not made one.
 */
export function effectiveTheme(theme: Theme, systemDark: boolean): "light" | "dark" {
  if (theme === "auto") return systemDark ? "dark" : "light";
  return theme;
}
