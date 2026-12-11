import { PROFILE } from "../content.ts";
import { compact, delay, esc, eyebrow, formatInt, frame, odometer, Style } from "../svg.ts";
import type { ProfileData, Theme } from "../types.ts";

const W = 1000;
const H = 176;

interface Tile {
  readonly label: string;
  readonly value: string;
  readonly unit: string;
  readonly note: string;
}

function sparkline(data: ProfileData, t: Theme, s: Style, x: number, y: number, w: number, h: number): string {
  // Weekly totals for the last 16 weeks.
  const days = data.contributions.days;
  const weeks: number[] = [];
  for (let i = Math.max(0, days.length - 16 * 7); i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7).reduce((a, d) => a + d.count, 0));
  }
  if (weeks.length < 2) return "";
  const max = Math.max(1, ...weeks);
  const pts = weeks.map((v, i) => [x + (i / (weeks.length - 1)) * w, y + h - (v / max) * h] as const);
  const line = pts.map(([px, py], i) => `${i === 0 ? "M" : "L"}${px.toFixed(1)} ${py.toFixed(1)}`).join("");
  const len = Math.ceil(pts.reduce((acc, p, i) => {
    const prev = pts[i - 1];
    return prev ? acc + Math.hypot(p[0] - prev[0], p[1] - prev[1]) : acc;
  }, 0));
  s.add(`@keyframes draw${len}{from{stroke-dashoffset:${len}}to{stroke-dashoffset:0}}`);
  const last = pts.at(-1);
  return `<path d="${line}" fill="none" stroke="${t.accentFill}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${len}" style="animation:draw${len} 1.8s cubic-bezier(.65,0,.35,1) .4s both"/>` +
    (last ? `<circle class="pp" style="${delay(2)}" cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="3.5" fill="${t.accentFill}"/>` : "");
}

export function stats(data: ProfileData, t: Theme): string {
  const s = new Style(`stats-${t.name}`);
  const tiles: Tile[] = [
    { label: "Contributions", value: formatInt(data.contributions.total), unit: "", note: "last 12 months" },
    { label: "Current streak", value: String(data.streak.current), unit: "days", note: `longest ${data.streak.longest} days` },
    { label: "Stars earned", value: formatInt(data.totalStars), unit: "", note: `${formatInt(data.totalForks)} forks` },
    { label: "Public repos", value: String(data.publicRepos), unit: "", note: `${formatInt(data.followers)} followers` },
  ];
  if (data.release) {
    tiles.push({
      label: "ONCE downloads",
      value: formatInt(data.release.downloads),
      unit: "",
      note: `${data.release.releaseCount} releases · ${data.release.tag}`,
    });
  }
  const pad = 32;
  const tw = (W - pad * 2) / tiles.length;
  const parts = tiles.map((tile, i) => {
    const x = pad + i * tw;
    const sep = i === 0 ? "" : `<path d="M${x.toFixed(1)} 34V${H - 34}" stroke="${t.border}"/>`;
    const tx = x + (i === 0 ? 8 : 22);
    const unit = tile.unit
      ? `<text class="fi" style="${delay(1)}" x="${(tx + [...tile.value].length * 40 * 0.6 + 8).toFixed(1)}" y="98" font-size="14" fill="${t.mute}">${esc(tile.unit)}</text>`
      : "";
    const spark = i === 0 ? sparkline(data, t, s, tx, 112, tw - 60, 18) : "";
    return `${sep}<g class="fu" style="${delay(0.05 + i * 0.08)}">${eyebrow(t, tx, 46, tile.label)}</g>` +
      odometer({ style: s, x: tx, y: 98, size: 40, value: tile.value, fill: t.fg, start: 0.2 + i * 0.1 }) +
      unit + spark +
      `<text class="fi" style="${delay(1.1 + i * 0.08)}" x="${tx}" y="${i === 0 ? 150 : 132}" font-size="13" fill="${t.mute}">${esc(tile.note)}</text>`;
  });
  return frame({
    width: W,
    height: H,
    theme: t,
    style: s,
    title: "GitHub numbers, live",
    desc: tiles.map((x) => `${x.label}: ${x.value}${x.unit ? ` ${x.unit}` : ""}`).join(". ") + `. ${PROFILE.login}, ${compact(data.contributions.total)} contributions.`,
    body: parts.join(""),
  });
}
