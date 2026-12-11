import { PROFILE } from "../content.ts";
import { delay, esc, formatInt, frame, kouSymbol, relative, stamp, Style, truncate } from "../svg.ts";
import { MONO } from "../theme.ts";
import type { ProfileData, Theme } from "../types.ts";

const W = 1000;
const H = 340;

function chip(t: Theme, x: number, y: number, label: string, value: string, d: number): { svg: string; w: number } {
  const text = `${label} ${value}`;
  const w = Math.round([...text].length * 7.2 + 28);
  const svg = `<g class="fu" style="${delay(d)}"><rect x="${x}" y="${y}" width="${w}" height="28" rx="14" fill="${t.surface}" stroke="${t.border}"/>` +
    `<text x="${x + 14}" y="${y + 18.5}" font-family="${MONO}" font-size="12"><tspan fill="${t.mute}">${esc(label)}</tspan> <tspan fill="${t.fg}">${esc(value)}</tspan></text></g>`;
  return { svg, w };
}

export function hero(data: ProfileData, t: Theme): string {
  const s = new Style(`hero-${t.name}`);
  const now = new Date(data.generatedAt);
  s.add(`@keyframes rot{0%{opacity:0;transform:translateY(12px)}5%,30%{opacity:1;transform:none}35%,100%{opacity:0;transform:translateY(-12px)}}`);
  s.add(`.rot{animation:rot 9s cubic-bezier(.16,1,.3,1) infinite both}`);
  s.add(`@keyframes sweepX{0%{transform:translateX(0)}60%,100%{transform:translateX(${W * 1.6}px)}}`);
  s.add(`.sweep{animation:sweepX 7s cubic-bezier(.45,0,.55,1) 2s infinite both}`);
  s.add(`.cur{animation:blink 1.06s steps(1,end) infinite}`);

  const synced = `LIVE · SYNCED ${stamp(data.generatedAt).toUpperCase()}`;
  // Monospace 11px advance (6.6) plus 1.6 letter-spacing per glyph.
  const dotX = Math.round(W - 40 - [...synced].length * 8.2 - 12);
  const clip = s.id("clip");
  const grad = s.id("sweep");
  const gridLines: string[] = [];
  for (let x = 40; x < W; x += 40) gridLines.push(`M${x} 0V${H}`);
  for (let y = 40; y < H; y += 40) gridLines.push(`M0 ${y}H${W}`);

  const roles = PROFILE.roles
    .map((r, i) => `<text class="rot" x="272" y="200" font-size="24" fill="${t.mute}" style="${delay(1.8 + i * 3)}"${i === 0 ? "" : ` opacity="0"`}>${esc(r)}</text>`)
    .join("");

  const lastPush = data.activity.find((a) => a.kind === "push");
  const chipsData: [string, string][] = [
    ["★", `${formatInt(data.totalStars)} stars`],
    ["◆", `${formatInt(data.contributions.total)} contributions / yr`],
  ];
  if (data.release) chipsData.push([`${PROFILE.releaseRepo === data.release.repo ? "ONCE" : data.release.repo}`, data.release.tag]);
  if (lastPush) chipsData.push(["pushed", `${truncate(lastPush.repo, 16)} ${relative(lastPush.at, now)}`]);
  let cx = 272;
  const chips = chipsData
    .map(([label, value], i) => {
      const c = chip(t, cx, 264, label, value, 2.3 + i * 0.12);
      cx += c.w + 10;
      return cx - 10 <= W - 40 ? c.svg : "";
    })
    .join("");

  const body = `
<defs>
  <clipPath id="${clip}"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="15"/></clipPath>
  <linearGradient id="${grad}" x1="0" x2="1" y1="0" y2="0">
    <stop offset="0" stop-color="${t.accentFill}" stop-opacity="0"/>
    <stop offset=".5" stop-color="${t.accentFill}" stop-opacity="${t.name === "dark" ? 0.07 : 0.12}"/>
    <stop offset="1" stop-color="${t.accentFill}" stop-opacity="0"/>
  </linearGradient>
</defs>
<g clip-path="url(#${clip})">
  <path d="${gridLines.join("")}" stroke="${t.grid}" stroke-width="1"/>
  <g transform="skewX(-12)"><rect class="sweep" x="-${W * 0.4}" y="0" width="${W * 0.35}" height="${H}" fill="url(#${grad})" transform="translate(${W * 1.6} 0)"/></g>
</g>
<g font-family="${MONO}" font-size="11" letter-spacing="1.6" fill="${t.mute}">
  <text x="40" y="34">${esc(PROFILE.brand)} · ${esc(PROFILE.login.toUpperCase())}</text>
  <circle cx="${dotX}" cy="30" r="4" fill="${t.accentFill}"/>
  <circle class="pl" cx="${dotX}" cy="30" r="4" fill="${t.accentFill}"/>
  <text x="${W - 40}" y="34" text-anchor="end">${esc(synced)}</text>
</g>
${kouSymbol(t, 48, 86, 0.66, true)}
<text class="fu" style="${delay(1.4)}" x="270" y="154" font-size="52" font-weight="650" letter-spacing="-1.5" fill="${t.fg}">${esc(PROFILE.name)}</text>
${roles}
<text class="fu" style="${delay(1.6)}" x="272" y="238" font-family="${MONO}" font-size="15" fill="${t.mute}">~/samarinda <tspan fill="${t.accent}">$</tspan> <tspan fill="${t.fg}">${esc(PROFILE.tagline)}</tspan><tspan class="cur" fill="${t.accent}">_</tspan></text>
${chips}
<g font-family="${MONO}" font-size="11" letter-spacing="1.6" fill="${t.mute}">
  <text x="40" y="${H - 22}">${esc(PROFILE.location.toUpperCase())} · ${esc(PROFILE.tz)}</text>
  <text x="${W - 40}" y="${H - 22}" text-anchor="end">${esc(PROFILE.site.toUpperCase())}</text>
</g>`;

  return frame({
    width: W,
    height: H,
    theme: t,
    style: s,
    title: `${PROFILE.name} (Kou)`,
    desc: `${PROFILE.roles.join(", ")} from Samarinda, Indonesia. ${data.totalStars} stars and ${data.contributions.total} contributions in the last year.`,
    body,
  });
}
