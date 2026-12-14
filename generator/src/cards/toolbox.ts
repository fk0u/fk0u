import { TOOLBOX } from "../content.ts";
import { doc, HEAD_H, icons, moduleBox, sheen, textWidth } from "../kit.ts";
import { delay, esc, Style } from "../svg.ts";
import { SMALL } from "../theme.ts";
import type { CardData, Theme } from "../types.ts";

const W = 490;
const H = 450;

export function toolbox(data: CardData, t: Theme): string {
  const s = new Style(`tb-${t.name}`);
  const top = 4 + HEAD_H;

  // Live language mix across public repos.
  const total = data.languages.reduce((a, l) => a + l.bytes, 0) || 1;
  const langs = data.languages.slice(0, 6);
  const barX = 24;
  const barW = W - 48;
  const barY = top + 44;
  let x = barX;
  const clip = s.id("bar");
  const segs = langs
    .map((l) => {
      const w = (l.bytes / total) * barW;
      const r = `<rect x="${x.toFixed(1)}" y="${barY}" width="${Math.max(w, 1).toFixed(1)}" height="14" fill="${l.color}"/>`;
      x += w;
      return r;
    })
    .join("");
  const legend = langs
    .map((l, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const lx = barX + col * (barW / 3);
      const ly = barY + 40 + row * 22;
      const pct = (l.bytes / total) * 100;
      return `<g class="fi" style="${delay(0.9 + i * 0.06)}"><circle cx="${lx + 5}" cy="${ly - 4}" r="5" fill="${l.color}"/><text x="${lx + 16}" y="${ly}" font-size="13" fill="${t.text}">${esc(l.name)} <tspan font-family="${SMALL}" font-size="10.5" fill="${t.faint}">${pct < 1 ? "<1" : pct.toFixed(pct < 10 ? 1 : 0)}%</tspan></text></g>`;
    })
    .join("");

  // Tool groups as glossy chips.
  let gy = barY + 40 + Math.ceil(langs.length / 3) * 22 + 22;
  let chipNo = 0;
  const groups = TOOLBOX.map((g, gi) => {
    const label = `<text x="24" y="${gy + 14}" font-family="${SMALL}" font-size="10.5" font-weight="700" letter-spacing=".6" fill="${t.brand}">${esc(g.group.toUpperCase())}</text>`;
    let cx = 88;
    let cy = gy;
    const chips = g.items
      .map((item) => {
        const w = textWidth(item, 12.5) + 22;
        if (cx + w > W - 24) {
          cx = 88;
          cy += 28;
        }
        chipNo += 1;
        const chip = `<g class="pp" style="${delay(1.1 + chipNo * 0.05)}"><rect x="${cx.toFixed(1)}" y="${cy}" width="${w.toFixed(1)}" height="22" rx="11" fill="${t.panelAlt}" stroke="${t.border}"/><text x="${(cx + w / 2).toFixed(1)}" y="${cy + 15.5}" text-anchor="middle" font-size="12.5" fill="${t.text}">${esc(item)}</text></g>`;
        cx += w + 6;
        return chip;
      })
      .join("");
    const out = `<g class="fi" style="${delay(1 + gi * 0.1)}">${label}</g>${chips}`;
    gy = cy + 38;
    return out;
  }).join("");

  const body = `
${moduleBox(t, s, { x: 4, y: 4, w: W - 8, h: H - 8, title: "Toolbox", right: "live from my repos", icon: icons.tools(t.brand) }, 0)}
<text x="24" y="${top + 28}" font-size="14" fill="${t.sub}">What my public code is written in</text>
<clipPath id="${clip}"><rect x="${barX}" y="${barY}" width="${barW}" height="14" rx="7"/></clipPath>
<rect x="${barX}" y="${barY}" width="${barW}" height="14" rx="7" fill="${t.panelAlt}"/>
<g clip-path="url(#${clip})"><g class="gx" style="${delay(0.4)}">${segs}</g><rect x="${barX}" y="${barY}" width="${barW}" height="7" fill="url(#gloss)"/></g>
${sheen(s, barX, barY, barW, 14, 7, { period: 7, offset: 2.5, strength: 0.9 })}
${legend}
<path d="M24 ${barY + 40 + Math.ceil(langs.length / 3) * 22 + 6}H${W - 24}" stroke="${t.border}"/>
${groups}`;

  return doc({
    width: W,
    height: H,
    theme: t,
    style: s,
    title: "Toolbox",
    desc: `Languages: ${langs.map((l) => `${l.name} ${((l.bytes / total) * 100).toFixed(0)}%`).join(", ")}. ${TOOLBOX.map((g) => `${g.group}: ${g.items.join(", ")}`).join(". ")}.`,
    body,
  });
}
