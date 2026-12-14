import { describeWeather } from "../extras.ts";
import { change, doc } from "../kit.ts";
import { esc, formatInt, Style } from "../svg.ts";
import { SMALL } from "../theme.ts";
import type { CardData, Theme } from "../types.ts";

const W = 1000;
const H = 52;
const SLOT = 210;

interface Quote {
  readonly label: string;
  readonly value: string;
  readonly delta: { text: string; color: string } | null;
}

/** "Kou Index": a scrolling quote board of live numbers, like a portal's market ticker. */
export function ticker(data: CardData, t: Theme): string {
  const s = new Style(`tick-${t.name}`);
  const d = data.deltas;
  const quotes: Quote[] = [
    { label: "This week", value: `${formatInt(d.thisWeek)} contributions`, delta: null },
    { label: "Stars", value: formatInt(data.totalStars), delta: change(t, d.stars, formatInt) },
    { label: "Followers", value: formatInt(data.followers), delta: change(t, d.followers, formatInt) },
    { label: "Streak", value: `${data.streak.current} days`, delta: null },
    { label: "12 months", value: `${formatInt(data.contributions.total)} contributions`, delta: null },
    { label: "Public repos", value: formatInt(data.publicRepos), delta: null },
  ];
  if (data.release) {
    quotes.splice(1, 0, {
      label: "ONCE downloads",
      value: formatInt(data.release.downloads),
      delta: change(t, d.downloads, formatInt),
    });
    quotes.push({ label: "ONCE", value: data.release.tag, delta: null });
  }
  if (data.weather) {
    quotes.push({ label: "Samarinda", value: `${data.weather.tempC}°C ${describeWeather(data.weather.code).label.toLowerCase()}`, delta: null });
  }

  const run = quotes.length * SLOT;
  s.add(`@keyframes marquee{from{transform:translateX(0)}to{transform:translateX(-${run}px)}}`);
  const item = (q: Quote, i: number) => {
    const x = i * SLOT;
    return `<g transform="translate(${x} 0)">
<text x="0" y="22" font-family="${SMALL}" font-size="10" font-weight="700" letter-spacing=".6" fill="${t.sub}">${esc(q.label.toUpperCase())}</text>
<text x="0" y="40" font-size="15" font-weight="700" fill="${t.text}">${esc(q.value)}${q.delta ? ` <tspan font-size="12" fill="${q.delta.color}">${esc(q.delta.text)}</tspan>` : ""}</text>
<path d="M${SLOT - 18} 14V42" stroke="${t.border}"/>
</g>`;
  };
  const strip = [...quotes, ...quotes].map(item).join("");
  const clip = s.id("clip");
  const label = 128;

  const body = `
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="12" fill="${t.panel}" stroke="${t.border}"/>
<clipPath id="${clip}"><rect x="${label}" y="0" width="${W - label - 8}" height="${H}"/></clipPath>
<g clip-path="url(#${clip})"><g transform="translate(${label + 18} 0)"><g style="animation:marquee ${quotes.length * 4.5}s linear infinite">${strip}</g></g></g>
<path d="M1 12a11.5 11.5 0 0 1 11.5-11.5H${label}V${H - 0.5}H12.5A11.5 11.5 0 0 1 1 ${H - 12}Z" fill="url(#mhead)"/>
<path d="M1 12a11.5 11.5 0 0 1 11.5-11.5H${label}V${H / 2}H1Z" fill="url(#gloss)"/>
<text x="18" y="24" font-size="14" font-weight="800" fill="${t.headText}">Kou Index</text>
<text x="18" y="40" font-family="${SMALL}" font-size="10" fill="${t.headSub}">live · weekly change</text>`;

  return doc({
    width: W,
    height: H,
    theme: t,
    style: s,
    title: "Kou Index: live numbers",
    desc: quotes.map((q) => `${q.label}: ${q.value}${q.delta ? ` (${q.delta.text.replace("▲", "up").replace("▼", "down")} this week)` : ""}`).join("; "),
    body,
  });
}
