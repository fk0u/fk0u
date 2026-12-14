import { doc, HEAD_H, icons, moduleBox } from "../kit.ts";
import { delay, esc, formatInt, Style } from "../svg.ts";
import { SMALL } from "../theme.ts";
import type { CardData, ContributionDay, Theme } from "../types.ts";

const W = 1000;
const H = 316;
const CELL = 13;
const GAP = 3;

function weeks(days: readonly ContributionDay[]): (ContributionDay | null)[][] {
  const out: (ContributionDay | null)[][] = [];
  let col: (ContributionDay | null)[] = [];
  const first = days[0];
  if (first) {
    const pad = new Date(`${first.date}T00:00:00Z`).getUTCDay();
    for (let i = 0; i < pad; i += 1) col.push(null);
  }
  for (const d of days) {
    col.push(d);
    if (col.length === 7) {
      out.push(col);
      col = [];
    }
  }
  if (col.length) out.push(col);
  return out;
}

const MONTH = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
const DAY = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

export function calendar(data: CardData, t: Theme): string {
  const s = new Style(`cal-${t.name}`);
  const top = 4 + HEAD_H;
  const cols = weeks(data.contributions.days).slice(-53);
  const gridW = cols.length * (CELL + GAP) - GAP;
  const gx = Math.round((W - gridW) / 2) + 14;
  const gy = top + 60;

  let lastMonth = -1;
  let lastLabelX = -100;
  const months: string[] = [];
  const cells = cols
    .map((col, ci) => {
      const x = gx + ci * (CELL + GAP);
      const firstDay = col.find((d): d is ContributionDay => d !== null);
      if (firstDay) {
        const m = new Date(`${firstDay.date}T00:00:00Z`).getUTCMonth();
        if (m !== lastMonth && ci < cols.length - 2) {
          if (x - lastLabelX < 34) months.pop();
          {
            lastLabelX = x;
            months.push(`<text x="${x}" y="${gy - 10}" font-family="${SMALL}" font-size="10.5" fill="${t.sub}">${MONTH.format(new Date(`${firstDay.date}T00:00:00Z`))}</text>`);
          }
          lastMonth = m;
        }
      }
      const rects = col
        .map((d, ri) => (d ? `<rect x="${x}" y="${gy + ri * (CELL + GAP)}" width="${CELL}" height="${CELL}" rx="3.5" fill="${t.heat[d.level]}"/>` : ""))
        .join("");
      return `<g class="pp" style="${delay(0.3 + ci * 0.018)}">${rects}</g>`;
    })
    .join("");

  const dayLabels = ["Mon", "Wed", "Fri"]
    .map((d, i) => `<text x="${gx - 8}" y="${gy + (1 + i * 2) * (CELL + GAP) + 10}" text-anchor="end" font-family="${SMALL}" font-size="10" fill="${t.faint}">${d}</text>`)
    .join("");

  // Today ring.
  const lastCol = cols[cols.length - 1] ?? [];
  const todayIdx = lastCol.length - 1;
  const ring = todayIdx >= 0
    ? `<rect class="pl" x="${gx + (cols.length - 1) * (CELL + GAP) - 1.5}" y="${gy + todayIdx * (CELL + GAP) - 1.5}" width="${CELL + 3}" height="${CELL + 3}" rx="4.5" fill="none" stroke="${t.brand}" stroke-width="2"/>`
    : "";

  const best = data.contributions.days.reduce<ContributionDay | null>((a, d) => (!a || d.count > a.count ? d : a), null);

  // A soft light rolls across the year every few seconds, clipped to the squares.
  const gridClip = s.id("grid");
  const shapes = cols
    .map((col, ci) => col.map((d, ri) => (d ? `<rect x="${gx + ci * (CELL + GAP)}" y="${gy + ri * (CELL + GAP)}" width="${CELL}" height="${CELL}" rx="3.5"/>` : "")).join(""))
    .join("");
  s.add(`@keyframes roll{0%,8%{transform:translateX(0)}40%,100%{transform:translateX(${gridW + 330}px)}}`);
  const roll = `<clipPath id="${gridClip}">${shapes}</clipPath><g clip-path="url(#${gridClip})"><g transform="skewX(-25)"><rect x="${gx - 200}" y="${gy - 10}" width="70" height="${7 * (CELL + GAP) + 20}" fill="url(#sweep)" opacity="${t.name === "dark" ? 1 : 0.9}" style="animation:roll 9s cubic-bezier(.45,0,.25,1) 3s infinite"/></g></g>`;

  // Easter egg: the busiest day of the year gets a sparkle and, now and then, a label.
  let bestMark = "";
  if (best && best.count > 0) {
    cols.forEach((col, ci) =>
      col.forEach((d, ri) => {
        if (d?.date !== best.date) return;
        const bx = gx + ci * (CELL + GAP) + CELL / 2;
        const by = gy + ri * (CELL + GAP) + CELL / 2;
        const label = `best day · ${best.count}`;
        const lw = label.length * 6.4 + 16;
        const lx = Math.min(Math.max(bx - lw / 2, 20), W - 20 - lw);
        s.add(`@keyframes star{0%,100%{transform:scale(.6) rotate(0);opacity:.6}50%{transform:scale(1.15) rotate(45deg);opacity:1}}`);
        s.add(`@keyframes tag{0%,55%{opacity:0;transform:translateY(4px)}60%,88%{opacity:1;transform:translateY(0)}93%,100%{opacity:0}}`);
        bestMark = `<g transform="translate(${bx + 7} ${by - 7})"><path d="M0 -6L1.6 -1.6L6 0L1.6 1.6L0 6L-1.6 1.6L-6 0L-1.6 -1.6Z" fill="${t.gold}" style="transform-box:fill-box;transform-origin:center;animation:star 2.2s ease-in-out infinite"/></g>
<g opacity="0" style="animation:tag 11s ease-out 4s infinite"><rect x="${lx}" y="${by - 38}" width="${lw}" height="20" rx="10" fill="${t.text}"/><text x="${lx + lw / 2}" y="${by - 24}" text-anchor="middle" font-family="${SMALL}" font-size="10.5" font-weight="700" fill="${t.panel}">${esc(label)}</text></g>`;
      }),
    );
  }
  const facts = [
    { value: formatInt(data.contributions.total), label: "contributions this year" },
    { value: formatInt(data.deltas.thisWeek), label: "in the last 7 days" },
    { value: `${data.streak.current} days`, label: "current streak" },
    { value: `${data.streak.longest} days`, label: "longest streak" },
    { value: best ? `${best.count}` : "0", label: best ? `best day, ${DAY.format(new Date(`${best.date}T00:00:00Z`))}` : "best day" },
  ];
  const fy = gy + 7 * (CELL + GAP) + 20;
  const fw = (W - 48) / facts.length;
  const row = facts
    .map((f, i) => {
      const x = 24 + i * fw;
      return `<g class="fu" style="${delay(1.4 + i * 0.08)}">
${i > 0 ? `<path d="M${x} ${fy + 6}V${fy + 42}" stroke="${t.border}"/>` : ""}
<text x="${x + fw / 2}" y="${fy + 26}" text-anchor="middle" font-size="21" font-weight="800" fill="${i === 2 ? t.brand : t.text}">${esc(f.value)}</text>
<text x="${x + fw / 2}" y="${fy + 43}" text-anchor="middle" font-family="${SMALL}" font-size="10.5" fill="${t.faint}">${esc(f.label)}</text>
</g>`;
    })
    .join("");

  const legend = `<g class="fi" style="${delay(1.2)}"><text x="${W - 152}" y="${top + 24}" text-anchor="end" font-family="${SMALL}" font-size="10" fill="${t.faint}">Less</text>${t.heat
    .map((c, i) => `<rect x="${W - 146 + i * 16}" y="${top + 14}" width="12" height="12" rx="3" fill="${c}"/>`)
    .join("")}<text x="${W - 60}" y="${top + 24}" font-family="${SMALL}" font-size="10" fill="${t.faint}">More</text></g>`;

  const body = `
${moduleBox(t, s, { x: 4, y: 4, w: W - 8, h: H - 8, title: "Activity Calendar", right: "last 12 months on GitHub", icon: icons.calendar(t.brand) }, 0)}
<text x="24" y="${top + 25}" font-size="14" fill="${t.sub}">Every square is a day. The brighter it is, the more I shipped.</text>
${legend}
${months.join("")}
${dayLabels}
${cells}
${roll}
${ring}
${bestMark}
<rect x="16" y="${fy}" width="${W - 32}" height="50" rx="10" fill="${t.panelAlt}" stroke="${t.border}"/>
${row}`;

  return doc({
    width: W,
    height: H,
    theme: t,
    style: s,
    title: "Activity calendar",
    desc: facts.map((f) => `${f.value} ${f.label}`).join(", "),
    body,
  });
}
