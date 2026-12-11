import { delay, esc, eyebrow, frame, relative, Style, truncate } from "../svg.ts";
import { MONO } from "../theme.ts";
import type { ActivityKind, ProfileData, Theme } from "../types.ts";

const W = 490;
const H = 264;

function icon(kind: ActivityKind, t: Theme, x: number, y: number): string {
  const c = t.accentFill;
  switch (kind) {
    case "release":
      return `<path d="M${x - 6} ${y}L${x} ${y - 6}L${x + 6} ${y}L${x} ${y + 6}Z" fill="${c}"/>`;
    case "create":
      return `<path d="M${x - 5} ${y}H${x + 5}M${x} ${y - 5}V${y + 5}" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`;
    case "pr":
      return `<circle cx="${x}" cy="${y}" r="5" fill="none" stroke="${c}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="1.6" fill="${c}"/>`;
    default:
      return `<circle cx="${x}" cy="${y}" r="5" fill="${t.bg}" stroke="${c}" stroke-width="2"/>`;
  }
}

export function activity(data: ProfileData, t: Theme): string {
  const s = new Style(`activity-${t.name}`);
  const now = new Date(data.generatedAt);
  const items = data.activity.slice(0, 6);
  const rowH = 32;
  const y0 = 78;
  const rail = items.length > 1
    ? `<path class="gy" style="${delay(0.2)};transform-origin:center top" d="M44 ${y0}V${y0 + (items.length - 1) * rowH}" stroke="${t.border}" stroke-width="2"/>`
    : "";
  const rows = items
    .map((a, i) => {
      const y = y0 + i * rowH;
      return `<g class="fu" style="${delay(0.35 + i * 0.1)}">${icon(a.kind, t, 44, y)}` +
        `<text x="64" y="${y + 5}" font-size="14" fill="${t.mute}">${esc(a.detail)} <tspan fill="${t.fg}" font-weight="600">${esc(truncate(a.repo, 22))}</tspan></text>` +
        `<text x="${W - 32}" y="${y + 5}" text-anchor="end" font-family="${MONO}" font-size="12" fill="${t.mute}">${esc(relative(a.at, now))}</text></g>`;
    })
    .join("");
  const empty = items.length === 0
    ? `<text x="32" y="${y0 + 5}" font-size="14" fill="${t.mute}">No public activity in the last 90 days.</text>`
    : "";

  const body = `
${eyebrow(t, 32, 40, "Live feed · public activity")}
<circle cx="${W - 40}" cy="36" r="4" fill="${t.accentFill}"/><circle class="pl" cx="${W - 40}" cy="36" r="4" fill="${t.accentFill}"/>
${rail}
${rows}${empty}`;

  return frame({
    width: W,
    height: H,
    theme: t,
    style: s,
    title: "Recent public activity",
    desc: items.map((a) => `${a.detail} ${a.repo}, ${relative(a.at, now)}`).join("; ") || "No recent public activity.",
    body,
  });
}
