import { delay, esc, eyebrow, frame, Style } from "../svg.ts";
import { MONO } from "../theme.ts";
import type { ProfileData, Theme } from "../types.ts";

const W = 490;
const H = 264;

export function languages(data: ProfileData, t: Theme): string {
  const s = new Style(`langs-${t.name}`);
  const top = data.languages.slice(0, 8);
  const total = top.reduce((a, l) => a + l.bytes, 0) || 1;
  const barX = 32;
  const barW = W - 64;
  let cursor = barX;
  const segments = top
    .map((l, i) => {
      const w = (l.bytes / total) * barW;
      const seg = `<rect class="gx" style="${delay(0.3 + i * 0.09)}" x="${cursor.toFixed(1)}" y="72" width="${Math.max(0, w - 2).toFixed(1)}" height="12" rx="3" fill="${l.color}"/>`;
      cursor += w;
      return seg;
    })
    .join("");

  const rows = top
    .map((l, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 32 + col * ((W - 64) / 2);
      const y = 124 + row * 36;
      const pct = ((l.bytes / total) * 100).toFixed(1);
      return `<g class="fu" style="${delay(0.8 + i * 0.07)}"><circle cx="${x + 5}" cy="${y - 4}" r="5" fill="${l.color}"/>` +
        `<text x="${x + 18}" y="${y}" font-size="14" fill="${t.fg}">${esc(l.name)}</text>` +
        `<text x="${x + (W - 64) / 2 - 16}" y="${y}" text-anchor="end" font-family="${MONO}" font-size="13" fill="${t.mute}">${pct}%</text></g>`;
    })
    .join("");

  const body = `
${eyebrow(t, 32, 40, "Languages · by code across public repos")}
<rect x="${barX}" y="72" width="${barW}" height="12" rx="3" fill="${t.surface}"/>
${segments}
${rows}`;

  return frame({
    width: W,
    height: H,
    theme: t,
    style: s,
    title: "Most used languages",
    desc: top.map((l) => `${l.name} ${((l.bytes / total) * 100).toFixed(1)}%`).join(", "),
    body,
  });
}
