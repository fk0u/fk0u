import { FONT, MONO } from "./theme.ts";
import type { Theme } from "./types.ts";

const XML_ESCAPES: Readonly<Record<string, string>> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** Escapes any text that ends up inside SVG markup. Every API string goes through this. */
export function esc(value: string): string {
  // Drop control characters that are invalid in XML 1.0.
  const clean = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, "");
  return clean.replace(/[&<>"']/g, (c) => XML_ESCAPES[c] ?? c);
}

export function truncate(value: string, max: number): string {
  const chars = [...value];
  return chars.length <= max ? value : `${chars.slice(0, max - 1).join("").trimEnd()}…`;
}

export function formatInt(n: number): string {
  return Math.round(n).toLocaleString("en-US");
}

export function compact(n: number): string {
  if (n < 1000) return String(Math.round(n));
  if (n < 10_000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return `${Math.round(n / 1000)}k`;
}

/** "3h ago", "5d ago", relative to the time the card was generated. */
export function relative(iso: string, now: Date): string {
  const diff = Math.max(0, now.getTime() - new Date(iso).getTime());
  const min = Math.floor(diff / 60_000);
  if (min < 1) return "just now";
  if (min < 60) return `${min}m ago`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d ago`;
  const mo = Math.floor(d / 30);
  if (mo < 12) return `${mo}mo ago`;
  return `${Math.floor(d / 365)}y ago`;
}

/** Timestamp in Samarinda time (WITA, UTC+8), e.g. "12 Dec 2026, 01:00 WITA". */
export function stamp(iso: string): string {
  const d = new Date(iso);
  const date = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Makassar",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Makassar",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
  return `${date}, ${time} WITA`;
}

/**
 * Collects CSS for one SVG. Every animated element is drawn in its final state and the
 * animation only describes where it comes *from*, so static renderers, reduced motion
 * and GitHub's image proxy all show a correct, complete card.
 */
export class Style {
  private readonly rules = new Set<string>();
  private nextId = 0;

  private readonly prefix: string;
  constructor(prefix: string) {
    this.prefix = prefix;
  }

  id(name: string): string {
    this.nextId += 1;
    return `${this.prefix}-${name}-${this.nextId}`;
  }

  add(rule: string): void {
    this.rules.add(rule);
  }

  render(): string {
    const base = [
      `@keyframes fadeUp{from{opacity:0;transform:translateY(10px)}}`,
      `@keyframes fadeIn{from{opacity:0}}`,
      `@keyframes growX{from{transform:scaleX(0)}}`,
      `@keyframes growY{from{transform:scaleY(0)}}`,
      `@keyframes pop{from{opacity:0;transform:scale(.2)}}`,
      `@keyframes pulse{0%{opacity:.9;transform:scale(1)}70%,100%{opacity:0;transform:scale(2.8)}}`,
      `@keyframes blink{0%,49%{opacity:1}50%,100%{opacity:0}}`,
      `@keyframes slideIn{from{opacity:0;transform:translateX(-26px)}}`,
      `.fu{animation:fadeUp .8s cubic-bezier(.16,1,.3,1) both}`,
      `.fi{animation:fadeIn .9s ease-out both}`,
      `.gx{transform-box:fill-box;transform-origin:left center;animation:growX 1.1s cubic-bezier(.16,1,.3,1) both}`,
      `.gy{transform-box:fill-box;transform-origin:center bottom;animation:growY .9s cubic-bezier(.16,1,.3,1) both}`,
      `.pp{transform-box:fill-box;transform-origin:center;animation:pop .5s cubic-bezier(.34,1.56,.64,1) both}`,
      `.pl{transform-box:fill-box;transform-origin:center;animation:pulse 2s ease-out infinite}`,
      `.od{animation-duration:1.6s;animation-timing-function:cubic-bezier(.16,1,.3,1);animation-fill-mode:both}`,
    ];
    const reduce =
      "@media (prefers-reduced-motion:reduce){*{animation:none!important}}";
    return `<style>${[...base, ...this.rules, reduce].join("")}</style>`;
  }
}

export interface Frame {
  readonly width: number;
  readonly height: number;
  readonly title: string;
  readonly desc: string;
  readonly theme: Theme;
  readonly style: Style;
  readonly body: string;
  /** Draw the faint grid and border chrome. */
  readonly chrome?: boolean;
}

export function frame(f: Frame): string {
  const { width: W, height: H, theme: t } = f;
  const tid = f.style.id("t");
  const did = f.style.id("d");
  const chrome =
    f.chrome === false
      ? ""
      : `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="16" fill="${t.bg}" stroke="${t.border}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="${tid} ${did}" font-family="${FONT}">
<title id="${tid}">${esc(f.title)}</title>
<desc id="${did}">${esc(f.desc)}</desc>
${f.style.render()}
${chrome}
${f.body}
</svg>
`;
}

export function delay(seconds: number): string {
  return `animation-delay:${seconds.toFixed(2)}s`;
}

/** Small uppercase label, used as section eyebrow. */
export function eyebrow(t: Theme, x: number, y: number, text: string, extra = ""): string {
  return `<text x="${x}" y="${y}" font-family="${MONO}" font-size="11" letter-spacing="1.6" fill="${t.mute}" ${extra}>${esc(text.toUpperCase())}</text>`;
}

/**
 * Rolling-digit counter ("odometer"). Each digit is a clipped column of 0-9 twice that
 * spins up to its value. Digits use the monospace stack so widths are predictable.
 */
export function odometer(opts: {
  style: Style;
  x: number;
  y: number; // baseline
  size: number;
  value: string;
  fill: string;
  weight?: number;
  start?: number;
  anchor?: "start" | "end";
}): string {
  const { style, size, fill } = opts;
  const cw = size * 0.6; // monospace advance
  const lh = Math.round(size * 1.25);
  const chars = [...opts.value];
  // Digits take a full monospace cell; separators like "," and "." take a narrow one.
  const adv = (ch: string): number => (/[0-9]/.test(ch) ? cw : /[,.]/.test(ch) ? size * 0.3 : cw);
  const totalW = chars.reduce((a, ch) => a + adv(ch), 0);
  const x0 = opts.anchor === "end" ? opts.x - totalW : opts.x;
  const top = opts.y - size * 0.95;
  const start = opts.start ?? 0.2;
  const weight = opts.weight ?? 600;
  const parts: string[] = [];
  let digitIndex = 0;
  let cx = x0;
  for (const ch of chars) {
    const here = cx;
    cx += adv(ch);
    if (!/[0-9]/.test(ch)) {
      const narrow = /[,.]/.test(ch);
      const tx = narrow ? here + adv(ch) / 2 : here;
      parts.push(
        `<text x="${tx.toFixed(1)}" y="${opts.y}"${narrow ? ' text-anchor="middle"' : ""} font-family="${MONO}" font-size="${size}" font-weight="${weight}" fill="${fill}" class="fi" style="${delay(start + 0.3)}">${esc(ch)}</text>`,
      );
      continue;
    }
    const d = Number(ch);
    const travel = (10 + d) * lh;
    const kf = `od${travel}`;
    style.add(`@keyframes ${kf}{from{transform:translateY(0)}to{transform:translateY(-${travel}px)}}`);
    const clip = style.id("clip");
    const column = Array.from({ length: 20 }, (_, k) =>
      `<text x="${here.toFixed(1)}" y="${(opts.y + k * lh).toFixed(1)}">${k % 10}</text>`,
    ).join("");
    parts.push(
      `<clipPath id="${clip}"><rect x="${(here - 1).toFixed(1)}" y="${top.toFixed(1)}" width="${(cw + 2).toFixed(1)}" height="${lh}"/></clipPath>` +
        `<g clip-path="url(#${clip})"><g transform="translate(0 -${travel})" class="od" style="animation-name:${kf};${delay(start + digitIndex * 0.07)}" font-family="${MONO}" font-size="${size}" font-weight="${weight}" fill="${fill}">${column}</g></g>`,
    );
    digitIndex += 1;
  }
  return parts.join("");
}

export function kouSymbol(t: Theme, x: number, y: number, scale: number, animated: boolean): string {
  const pipe = `<path fill="${t.logo[0]}" d="M20.72 32H62.72V224H20.72Z"/>`;
  const chevron = `<path fill="${t.logo[1]}" d="M86.72 128L182.72 32L239.28 32L143.28 128L239.28 224L182.72 224Z"/>`;
  if (!animated) return `<g transform="translate(${x} ${y}) scale(${scale})">${pipe}${chevron}</g>`;
  return `<g transform="translate(${x} ${y}) scale(${scale})"><g style="animation:blink 1.1s steps(1,end) 2">${pipe}</g><g style="transform-box:fill-box;animation:slideIn .9s cubic-bezier(.16,1,.3,1) 1.1s both">${chevron}</g></g>`;
}
