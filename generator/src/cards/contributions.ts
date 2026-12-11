import { delay, esc, eyebrow, formatInt, frame, odometer, Style } from "../svg.ts";
import { MONO } from "../theme.ts";
import type { ContributionDay, ProfileData, Theme } from "../types.ts";

const W = 1000;
const H = 300;
const CELL = 14;
const GAP = 3;
const STEP = CELL + GAP;
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

function weekday(date: string): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

function prettyDate(date: string): string {
  return new Intl.DateTimeFormat("en-US", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}

export function contributions(data: ProfileData, t: Theme): string {
  const s = new Style(`contrib-${t.name}`);
  const days = data.contributions.days;
  const first = days[0];
  if (!first) {
    return frame({ width: W, height: H, theme: t, style: s, title: "Contributions", desc: "No contribution data.", body: "" });
  }
  const x0 = 64;
  const y0 = 78;
  const offset = weekday(first.date);
  const cells: string[] = [];
  const months: string[] = [];
  let lastMonth = "";
  days.forEach((d: ContributionDay, i) => {
    const idx = i + offset;
    const col = Math.floor(idx / 7);
    const row = idx % 7;
    const x = x0 + col * STEP;
    const y = y0 + row * STEP;
    const wave = 0.25 + col * 0.016 + row * 0.02;
    cells.push(
      `<rect class="pp" style="${delay(wave)}" x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="3" fill="${t.heat[d.level]}"><title>${esc(`${d.count} on ${d.date}`)}</title></rect>`,
    );
    const m = d.date.slice(0, 7);
    if (row === 0 && m !== lastMonth && col < 52) {
      lastMonth = m;
      const label = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" }).format(new Date(`${d.date}T00:00:00Z`));
      months.push(`<text x="${x}" y="${y0 - 12}" font-size="11" fill="${t.mute}">${esc(label)}</text>`);
    }
  });

  const lastDay = days.at(-1);
  const lastIdx = days.length - 1 + offset;
  const pulse = lastDay
    ? `<rect class="pl" x="${x0 + Math.floor(lastIdx / 7) * STEP}" y="${y0 + (lastIdx % 7) * STEP}" width="${CELL}" height="${CELL}" rx="3" fill="none" stroke="${t.accentFill}" stroke-width="1.5"/>`
    : "";

  const best = days.reduce((a, b) => (b.count > a.count ? b : a), first);
  const perWeekday = [0, 0, 0, 0, 0, 0, 0];
  for (const d of days) perWeekday[weekday(d.date)] = (perWeekday[weekday(d.date)] ?? 0) + d.count;
  const busiest = perWeekday.indexOf(Math.max(...perWeekday));
  const activeDays = days.filter((d) => d.count > 0).length;

  const dayLabels = [1, 3, 5]
    .map((r) => `<text x="${x0 - 12}" y="${y0 + r * STEP + 11}" font-size="10" text-anchor="end" fill="${t.mute}">${WEEKDAYS[r]}</text>`)
    .join("");

  const legendX = W - 40 - 5 * (CELL + 3) - 70;
  const legend =
    `<text x="${legendX}" y="${y0 + 7 * STEP + 22}" font-size="11" fill="${t.mute}">Less</text>` +
    t.heat.map((c, i) => `<rect x="${legendX + 30 + i * (CELL + 3)}" y="${y0 + 7 * STEP + 11}" width="${CELL}" height="${CELL}" rx="3" fill="${c}"/>`).join("") +
    `<text x="${legendX + 30 + 5 * (CELL + 3) + 4}" y="${y0 + 7 * STEP + 22}" font-size="11" fill="${t.mute}">More</text>`;

  const facts: [string, string][] = [
    ["Active days", `${activeDays} / ${days.length}`],
    ["Best day", `${best.count} on ${prettyDate(best.date)}`],
    ["Busiest weekday", WEEKDAYS[busiest] ?? "-"],
    ["Commits · PRs", `${formatInt(data.contributions.commits)} · ${formatInt(data.contributions.pullRequests)}`],
  ];
  const fy = H - 46;
  const fw = (W - 80) / facts.length;
  const factSvg = facts
    .map(([k, v], i) =>
      `<g class="fu" style="${delay(1.4 + i * 0.08)}">${eyebrow(t, 40 + i * fw, fy, k)}<text x="${40 + i * fw}" y="${fy + 22}" font-family="${MONO}" font-size="15" fill="${t.fg}">${esc(v)}</text></g>`,
    )
    .join("");

  const body = `
${eyebrow(t, 40, 36, "Contribution graph · last 12 months")}
${odometer({ style: s, x: W - 40, y: 40, size: 22, value: formatInt(data.contributions.total), fill: t.fg, anchor: "end", start: 0.1 })}
<text x="${W - 40 - [...formatInt(data.contributions.total)].length * 13.2 - 8}" y="40" text-anchor="end" font-size="12" fill="${t.mute}">total</text>
<g font-family="${MONO}">${months.join("")}${dayLabels}</g>
${cells.join("")}
${pulse}
<g font-family="${MONO}">${legend}</g>
<path d="M40 ${fy - 24}H${W - 40}" stroke="${t.border}"/>
${factSvg}`;

  return frame({
    width: W,
    height: H,
    theme: t,
    style: s,
    title: "Contribution graph",
    desc: `${data.contributions.total} contributions in the last 12 months, ${activeDays} active days, best day ${best.count} on ${best.date}.`,
    body,
  });
}
