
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

export function delay(seconds: number): string {
  return `animation-delay:${seconds.toFixed(2)}s`;
}
