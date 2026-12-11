import type { Theme, ThemeName } from "./types.ts";

export const THEMES: Readonly<Record<ThemeName, Theme>> = {
  dark: {
    name: "dark",
    bg: "#0d120f",
    surface: "#121a15",
    border: "#1f2a23",
    grid: "#16201a",
    fg: "#e9eee8",
    mute: "#8b978e",
    faint: "#4c5a50",
    accent: "#c6f03b",
    accentFill: "#c6f03b",
    heat: ["#17201a", "#2e4620", "#557f26", "#8ebd31", "#c6f03b"],
    logo: ["#c6f03b", "#e9eee8"],
  },
  light: {
    name: "light",
    bg: "#edf1ec",
    surface: "#f6f8f5",
    border: "#d5ddd4",
    grid: "#e3e9e2",
    fg: "#0d120f",
    mute: "#5b665e",
    faint: "#9aa69d",
    accent: "#3f5a08",
    accentFill: "#7fa61a",
    heat: ["#dfe6de", "#cde49a", "#a9d34a", "#7fa61a", "#4d6b0c"],
    logo: ["#0d120f", "#0d120f"],
  },
};

export const FONT =
  "ui-sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif";
export const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace";

/** Kou symbol geometry in a 256 box (from the brand kit, flat-end variant). */
export const KOU_PIPE = "M20.72 32H62.72V224H20.72Z";
export const KOU_CHEVRON = "M86.72 128L182.72 32L239.28 32L143.28 128L239.28 224L182.72 224Z";
