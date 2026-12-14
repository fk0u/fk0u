import { delay, esc, Style } from "./svg.ts";
import { FONT, KOU_CHEVRON, KOU_PIPE, SMALL } from "./theme.ts";
import type { Theme } from "./types.ts";

// ---------------------------------------------------------------------------
// Text measuring. SVG in <img> can't measure text, so widths are estimated from
// average glyph advances of the font stacks. Layouts leave slack for the error.
// ---------------------------------------------------------------------------

const NARROW = /[iljtfI.,:;'|!·\s()]/;
const WIDE = /[mwMWOQGD@%]/;

export function textWidth(text: string, size: number, opts: { small?: boolean; bold?: boolean } = {}): number {
  const base = opts.small ? 0.62 : 0.54;
  let units = 0;
  for (const ch of text) {
    if (NARROW.test(ch)) units += base * 0.55;
    else if (WIDE.test(ch)) units += base * 1.45;
    else if (/[A-Z0-9]/.test(ch)) units += base * 1.18;
    else units += base;
  }
  return units * size * (opts.bold ? 1.07 : 1);
}

/** Greedy word wrap against the width estimate. */
export function wrap(text: string, maxWidth: number, size: number, opts: { small?: boolean; bold?: boolean } = {}): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (line && textWidth(next, size, opts) > maxWidth) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

// ---------------------------------------------------------------------------
// Document and module chrome
// ---------------------------------------------------------------------------

export function doc(o: {
  width: number;
  height: number;
  title: string;
  desc: string;
  theme: Theme;
  style: Style;
  body: string;
}): string {
  const t = o.theme;
  const tid = o.style.id("t");
  const did = o.style.id("d");
  o.style.add(`@keyframes shine{0%{transform:translateX(0)}100%{transform:translateX(${o.width + 400}px)}}`);
  o.style.add(`.shine{animation:shine 1.6s cubic-bezier(.4,0,.2,1) both}`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${o.width}" height="${o.height}" viewBox="0 0 ${o.width} ${o.height}" role="img" aria-labelledby="${tid} ${did}" font-family="${FONT}">
<title id="${tid}">${esc(o.title)}</title>
<desc id="${did}">${esc(o.desc)}</desc>
${o.style.render()}
<defs>
  <linearGradient id="head" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${t.brand}"/>
    <stop offset="1" stop-color="${t.brandDeep}"/>
  </linearGradient>
  <linearGradient id="mhead" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${t.headTop}"/>
    <stop offset="1" stop-color="${t.headBottom}"/>
  </linearGradient>
  <linearGradient id="gloss" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ffffff" stop-opacity="${t.name === "dark" ? ".1" : ".22"}"/>
    <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="sweep" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#ffffff" stop-opacity="0"/>
    <stop offset=".5" stop-color="#ffffff" stop-opacity="${t.name === "dark" ? ".08" : ".55"}"/>
    <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="lime" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${t.limeTop}"/>
    <stop offset="1" stop-color="${t.limeBottom}"/>
  </linearGradient>
  <filter id="sh" x="-5%" y="-5%" width="110%" height="120%">
    <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="${t.shadow}" flood-opacity="${t.name === "dark" ? 0.35 : 0.06}"/>
  </filter>
</defs>
${o.body}
</svg>
`;
}

/** A sweeping highlight across a glossy bar, clipped to the bar. */
export function sweep(s: Style, x: number, y: number, w: number, h: number, rx: number, d: number): string {
  const clip = s.id("clip");
  return `<clipPath id="${clip}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/></clipPath>` +
    `<g clip-path="url(#${clip})"><g transform="skewX(-20)"><rect class="shine" style="${delay(d)}" x="${x - 300}" y="${y}" width="140" height="${h}" fill="url(#sweep)" transform="translate(${w + 400} 0)"/></g></g>`;
}

/**
 * A soft highlight that glides across a shape now and then, forever.
 * Drawn off-shape at rest, so static renderers show nothing.
 */
export function sheen(s: Style, x: number, y: number, w: number, h: number, rx: number, o: { period: number; offset: number; strength?: number }): string {
  const clip = s.id("sheen");
  const travel = w + 260;
  s.add(`@keyframes sheen${travel}{0%{transform:translateX(0)}22%,100%{transform:translateX(${travel}px)}}`);
  return `<clipPath id="${clip}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/></clipPath>` +
    `<g clip-path="url(#${clip})"><g transform="skewX(-18)"><rect x="${x - 160}" y="${y - 20}" width="110" height="${h + 40}" fill="url(#sweep)" opacity="${o.strength ?? 0.7}" style="animation:sheen${travel} ${o.period}s cubic-bezier(.45,0,.2,1) ${o.offset.toFixed(2)}s infinite"/></g></g>`;
}

export interface ModuleBox {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly title: string;
  readonly right?: string;
  readonly icon?: string;
}

export const HEAD_H = 38;

/** A portal module: white panel, glossy violet header bar with a title. */
export function moduleBox(t: Theme, s: Style, m: ModuleBox, d = 0): string {
  const clip = s.id("mod");
  const titleX = m.x + (m.icon ? 42 : 16);
  return `<g class="fu" style="${delay(d)}">
<rect x="${m.x}" y="${m.y}" width="${m.w}" height="${m.h}" rx="12" fill="${t.panel}" stroke="${t.border}" filter="url(#sh)"/>
<clipPath id="${clip}"><rect x="${m.x}" y="${m.y}" width="${m.w}" height="${m.h}" rx="12"/></clipPath>
<g clip-path="url(#${clip})">
  <rect x="${m.x}" y="${m.y}" width="${m.w}" height="${HEAD_H}" fill="url(#mhead)"/>
  <rect x="${m.x}" y="${m.y}" width="${m.w}" height="3" fill="${t.brand}" fill-opacity=".85"/>
  <path d="M${m.x} ${m.y + HEAD_H - 0.5}H${m.x + m.w}" stroke="${t.border}"/>
</g>
${sweep(s, m.x, m.y, m.w, HEAD_H, 12, d + 0.4)}
${m.icon ? `<g transform="translate(${m.x + 14} ${m.y + 9})">${m.icon}</g>` : ""}
<text x="${titleX}" y="${m.y + 24.5}" font-size="15" font-weight="700" fill="${t.headText}">${esc(m.title)}</text>
${m.right ? `<text x="${m.x + m.w - 16}" y="${m.y + 24}" text-anchor="end" font-family="${SMALL}" font-size="11" fill="${t.headSub}">${esc(m.right)}</text>` : ""}
</g>`;
}

/** Glossy pill button. */
export function button(t: Theme, s: Style, x: number, y: number, w: number, h: number, label: string, d: number, kind: "brand" | "lime" = "brand"): string {
  const fill = kind === "brand" ? "url(#head)" : "url(#lime)";
  const color = kind === "brand" ? t.onBrand : t.onLime;
  return `<g class="pp" style="${delay(d)}">
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}" stroke="${kind === "brand" ? t.brandDeep : t.limeEdge}"/>
<rect x="${x + 2}" y="${y + 1.5}" width="${w - 4}" height="${h / 2 - 1}" rx="${h / 2 - 2}" fill="url(#gloss)"/>
${sweep(s, x, y, w, h, h / 2, d + 0.8)}
<text x="${x + w / 2}" y="${y + h / 2 + 5}" text-anchor="middle" font-size="15" font-weight="700" fill="${color}">${esc(label)}</text>
</g>`;
}

/** Small rounded label, e.g. LIVE or NEW. */
export function badge(t: Theme, x: number, y: number, label: string, kind: "lime" | "brand" | "outline" = "lime"): { svg: string; w: number } {
  const w = Math.round(textWidth(label, 10, { small: true, bold: true }) + 14);
  const fill = kind === "lime" ? "url(#lime)" : kind === "brand" ? t.brand : "none";
  const stroke = kind === "outline" ? t.border : "none";
  const color = kind === "lime" ? t.onLime : kind === "brand" ? t.onBrand : t.sub;
  return {
    w,
    svg: `<rect x="${x}" y="${y}" width="${w}" height="18" rx="9" fill="${fill}" stroke="${stroke}"/><text x="${x + w / 2}" y="${y + 12.5}" text-anchor="middle" font-family="${SMALL}" font-size="10" font-weight="700" letter-spacing=".4" fill="${color}">${esc(label)}</text>`,
  };
}

export function kouSymbol(t: Theme, x: number, y: number, scale: number, animated: boolean, colors?: readonly [string, string]): string {
  const [a, b] = colors ?? t.logo;
  const pipe = `<path fill="${a}" d="${KOU_PIPE}"/>`;
  const chevron = `<path fill="${b}" d="${KOU_CHEVRON}"/>`;
  if (!animated) return `<g transform="translate(${x} ${y}) scale(${scale})">${pipe}${chevron}</g>`;
  return `<g transform="translate(${x} ${y}) scale(${scale})"><g style="animation:blink 1.1s steps(1,end) 2">${pipe}</g><g style="transform-box:fill-box;animation:slideIn .9s cubic-bezier(.16,1,.3,1) 1.1s both">${chevron}</g></g>`;
}

/** Up/down change, e.g. ▲ 12. Returns empty for null or zero. */
export function change(t: Theme, n: number | null, fmt: (v: number) => string): { text: string; color: string } | null {
  if (n === null || n === 0) return null;
  return n > 0 ? { text: `▲ ${fmt(n)}`, color: t.up } : { text: `▼ ${fmt(-n)}`, color: t.down };
}

// ---------------------------------------------------------------------------
// Icons (drawn in a 20x20 box)
// ---------------------------------------------------------------------------

export const icons = {
  pin: (c: string) => `<path d="M10 1.5a6 6 0 0 0-6 6c0 4.5 6 11 6 11s6-6.5 6-11a6 6 0 0 0-6-6Z" fill="${c}"/><circle cx="10" cy="7.5" r="2.3" fill="#fff"/>`,
  star: (c: string) => `<path d="M10 1.8l2.5 5.2 5.7.8-4.1 4 1 5.7L10 14.8l-5.1 2.7 1-5.7-4.1-4 5.7-.8Z" fill="${c}"/>`,
  person: (c: string) => `<circle cx="10" cy="6.5" r="4" fill="${c}"/><path d="M2.5 18.5c.8-4.2 3.8-6.5 7.5-6.5s6.7 2.3 7.5 6.5Z" fill="${c}"/>`,
  chat: (c: string) => `<path d="M3 3.5h14a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5H8l-4 3.5v-3.5H3A1.5 1.5 0 0 1 1.5 13V5A1.5 1.5 0 0 1 3 3.5Z" fill="${c}"/>`,
  news: (c: string) => `<rect x="2" y="3" width="16" height="14" rx="2" fill="${c}"/><path d="M5 7h10M5 10h10M5 13h6" stroke="#fff" stroke-opacity=".75" stroke-width="1.6" stroke-linecap="round"/>`,
  trophy: (c: string) => `<path d="M6 2.5h8v5a4 4 0 0 1-8 0Z" fill="${c}"/><path d="M6 4H3v1.5A3 3 0 0 0 6 8.5M14 4h3v1.5a3 3 0 0 1-3 3" stroke="${c}" stroke-width="1.6" fill="none"/><path d="M8.5 11.5h3v3h-3ZM6 15h8v2.5H6Z" fill="${c}"/>`,
  tools: (c: string) => `<path d="M13.5 2.2a4.5 4.5 0 0 0-4.3 5.9L2.6 14.7a1.9 1.9 0 0 0 2.7 2.7l6.6-6.6a4.5 4.5 0 0 0 5.9-4.3l-2.6 2.6-2.4-.6-.6-2.4Z" fill="${c}"/>`,
  calendar: (c: string) => `<rect x="2" y="3.5" width="16" height="14" rx="2" fill="${c}"/><path d="M2 8h16" stroke="#fff" stroke-opacity=".75" stroke-width="1.6"/><path d="M6 1.8v3.5M14 1.8v3.5" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`,
  folder: (c: string) => `<path d="M2 5a1.5 1.5 0 0 1 1.5-1.5h4l2 2h7A1.5 1.5 0 0 1 18 7v8.5A1.5 1.5 0 0 1 16.5 17h-13A1.5 1.5 0 0 1 2 15.5Z" fill="${c}"/>`,
  handshake: (c: string) => `<path d="M1.5 7l4-3 4.5 2 4.5-2 4 3v4l-6.5 5-2-1.5-2 1-6.5-4.5Z" fill="${c}"/>`,
};

export function sky(kind: "clear" | "partly" | "cloudy" | "fog" | "rain" | "storm", s: Style, x: number, y: number, size: number, night = false): string {
  s.add(`@keyframes spin{to{transform:rotate(360deg)}}`);
  s.add(`@keyframes drift{0%,100%{transform:translateX(0)}50%{transform:translateX(4px)}}`);
  s.add(`@keyframes fall{0%{transform:translateY(-4px);opacity:0}30%{opacity:1}100%{transform:translateY(8px);opacity:0}}`);
  const k = size / 40;
  const sun = (cx: number, cy: number, r: number) =>
    `<g style="transform-box:fill-box;transform-origin:center;animation:spin 18s linear infinite"><path d="${Array.from({ length: 8 }, (_, i) => {
      const a = (i * Math.PI) / 4;
      return `M${(cx + Math.cos(a) * (r + 3)).toFixed(1)} ${(cy + Math.sin(a) * (r + 3)).toFixed(1)}L${(cx + Math.cos(a) * (r + 7)).toFixed(1)} ${(cy + Math.sin(a) * (r + 7)).toFixed(1)}`;
    }).join("")}" stroke="#f5b521" stroke-width="2.4" stroke-linecap="round"/></g><circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffc83a"/>`;
  s.add(`@keyframes glow{0%,100%{opacity:.35}50%{opacity:.8}}`);
  const moon = (cx: number, cy: number, r: number) =>
    `<circle cx="${cx}" cy="${cy}" r="${r + 5}" fill="#f4e7b0" style="animation:glow 4s ease-in-out infinite" opacity=".35"/>` +
    `<path d="M${cx + r * 0.35} ${cy - r}A${r} ${r} 0 1 0 ${cx + r} ${cy + r * 0.35}A${r * 0.8} ${r * 0.8} 0 0 1 ${cx + r * 0.35} ${cy - r}Z" fill="#f4e7b0"/>`;
  const orb = night ? moon : sun;
  const cloud = (dx: number, dy: number, fill: string) =>
    `<g style="animation:drift 6s ease-in-out infinite"><path transform="translate(${dx} ${dy})" d="M9 30h21a7 7 0 0 0 0-14 9.5 9.5 0 0 0-18.2 2.6A5.8 5.8 0 0 0 9 30Z" fill="${fill}"/></g>`;
  let inner: string;
  switch (kind) {
    case "clear":
      inner = orb(20, 20, 9);
      break;
    case "partly":
      inner = orb(15, 14, 7) + cloud(4, 4, "#e9ecf5");
      break;
    case "fog":
      inner = cloud(0, -2, "#d7dbe6") + `<path d="M6 34h28M10 38h20" stroke="#b9bfce" stroke-width="2.4" stroke-linecap="round"/>`;
      break;
    case "rain":
    case "storm":
      inner = cloud(0, -4, "#c9cfdd") +
        [10, 18, 26].map((x, i) => `<path d="M${x} 30l-2 5" stroke="#4aa3ff" stroke-width="2.4" stroke-linecap="round" style="animation:fall 1.2s ease-in ${(i * 0.3).toFixed(1)}s infinite"/>`).join("") +
        (kind === "storm" ? `<path d="M22 27l-4 7h4l-3 6" stroke="#ffc83a" stroke-width="2.4" fill="none" stroke-linejoin="round"/>` : "");
      break;
    default:
      inner = cloud(-2, -2, "#d3d8e5") + cloud(6, 4, "#eef0f6");
  }
  return `<g transform="translate(${x} ${y}) scale(${k})">${inner}</g>`;
}
