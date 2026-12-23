import {
  type HawkTheme,
  type HawkThemeMeta,
  HAWK_THEMES,
} from "./generated-token-data";

export type { HawkTheme, HawkThemeMeta };
export { HAWK_THEMES };

export type Theme = HawkTheme | "system";

const VALID_HAWK_THEMES = new Set<HawkTheme>([
  "dark",
  "light",
  "jihuo",
  "jihuo-dark",
  "xiaohuo",
  "xiaohuo-night",
]);

export function isValidHawkTheme(value: string): value is HawkTheme {
  return VALID_HAWK_THEMES.has(value as HawkTheme);
}

export function isDarkHawkTheme(theme: HawkTheme): boolean {
  return theme === "dark" || theme === "jihuo-dark" || theme === "xiaohuo-night";
}

function getSystemTheme(): HawkTheme {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return "light";
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function getTheme(): Theme {
  if (typeof window === "undefined") return "system";
  const stored = localStorage.getItem("hawk-theme");
  if (!stored || stored === "system") return "system";
  return isValidHawkTheme(stored) ? stored : "system";
}

export function resolveTheme(theme: Theme): HawkTheme {
  return theme === "system" ? getSystemTheme() : theme;
}

export function setTheme(theme: Theme) {
  localStorage.setItem("hawk-theme", theme);
  applyTheme(theme);
}

export function applyTheme(theme: Theme) {
  const resolved = resolveTheme(theme);
  document.documentElement.setAttribute("data-theme", resolved);
}

export function getResolvedTheme(): HawkTheme {
  if (typeof window === "undefined") return "light";
  return resolveTheme(getTheme());
}
