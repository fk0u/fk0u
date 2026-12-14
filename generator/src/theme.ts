import type { Theme, ThemeName } from "./types.ts";

/**
 * "Kou Portal": a classic web-portal look (glossy module headers, tab bars, blue links)
 * redrawn with the Kou palette. Light is the classic page; dark is the night edition.
 */
export const THEMES: Readonly<Record<ThemeName, Theme>> = {
  light: {
    name: "light",
    page: "#f4f4f8",
    panel: "#ffffff",
    panelAlt: "#f8f7fb",
    border: "#e3e1ec",
    text: "#26233a",
    sub: "#625e78",
    faint: "#a19db3",
    brand: "#6d55c7",
    brandDeep: "#5642a8",
    onBrand: "#ffffff",
    headTop: "#f6f3fd",
    headBottom: "#ece7f9",
    headText: "#4a3a96",
    headSub: "#837aa8",
    link: "#3b4fc4",
    up: "#2f8a4e",
    down: "#b8545a",
    lime: "#b4d36a",
    limeTop: "#dcefae",
    limeBottom: "#bfdc7c",
    limeEdge: "#a3c25e",
    onLime: "#2c3a12",
    gold: "#d6a83a",
    silver: "#a7adbb",
    heat: ["#efeef4", "#ddd6f3", "#c0b1ea", "#9d88d9", "#7660c1"],
    logo: ["#26233a", "#26233a"],
    shadow: "#3b3360",
  },
  dark: {
    name: "dark",
    page: "#111018",
    panel: "#17161f",
    panelAlt: "#1d1b27",
    border: "#2a2737",
    text: "#e9e6f3",
    sub: "#a29db8",
    faint: "#6c6882",
    brand: "#9a87e6",
    brandDeep: "#6f5cc0",
    onBrand: "#16141f",
    headTop: "#232031",
    headBottom: "#1d1a29",
    headText: "#d6ccff",
    headSub: "#8f88ad",
    link: "#a9b5ee",
    up: "#7fcf98",
    down: "#e39a9a",
    lime: "#b7d27a",
    limeTop: "#cfe39b",
    limeBottom: "#aac76c",
    limeEdge: "#8fab55",
    onLime: "#1d2410",
    gold: "#dcb55a",
    silver: "#aeb4c3",
    heat: ["#1f1d29", "#2f2a48", "#463c74", "#6a5aa8", "#9a87e6"],
    logo: ["#b7d27a", "#e9e6f3"],
    shadow: "#000000",
  },
};
/** Friendly, portal-era type: no monospace anywhere. */
export const FONT = "'Helvetica Neue', Helvetica, Arial, 'Liberation Sans', sans-serif";
export const SMALL = "Verdana, Tahoma, 'DejaVu Sans', sans-serif";

/** Kou symbol geometry in a 256 box (from the brand kit, flat-end variant). */
export const KOU_PIPE = "M20.72 32H62.72V224H20.72Z";
export const KOU_CHEVRON = "M86.72 128L182.72 32L239.28 32L143.28 128L239.28 224L182.72 224Z";
