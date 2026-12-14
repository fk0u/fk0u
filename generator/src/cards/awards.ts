import { AWARDS, CERTS, type Medal } from "../content.ts";
import { doc, HEAD_H, icons, moduleBox, wrap } from "../kit.ts";
import { delay, esc, Style } from "../svg.ts";
import { SMALL } from "../theme.ts";
import type { CardData, Theme } from "../types.ts";

const W = 490;
const H = 450;

function medal(t: Theme, kind: Medal, x: number, y: number): string {
  if (kind === "star") return `<g transform="translate(${x - 10} ${y - 10})">${icons.star(t.gold)}</g>`;
  const fill = kind === "gold" ? t.gold : kind === "silver" ? t.silver : t.brand;
  const label = kind === "gold" ? "1" : kind === "silver" ? "2" : "F";
  return `<path d="M${x - 6} ${y + 4}l-4 10 4-2 3 3 3-9M${x + 6} ${y + 4}l4 10-4-2-3 3-3-9" fill="${t.brandDeep}" opacity=".8"/>
<circle cx="${x}" cy="${y}" r="10" fill="${fill}"/><circle cx="${x}" cy="${y}" r="10" fill="url(#gloss)"/>
<text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11" font-weight="800" fill="#ffffff">${label}</text>`;
}

export function awards(_data: CardData, t: Theme): string {
  const s = new Style(`aw-${t.name}`);
  const top = 4 + HEAD_H;
  const rowH = 38;
  // Every ten seconds the medals flip over in a wave, top to bottom.
  s.add(`@keyframes flip{0%,86%{transform:scaleX(1)}90%{transform:scaleX(.08)}94%,100%{transform:scaleX(1)}}`);
  let lastYear = "";
  const rows = AWARDS.map((a, i) => {
    const y = top + 18 + i * rowH;
    const yearLabel = a.year !== lastYear ? `<text x="24" y="${y + 16}" font-family="${SMALL}" font-size="11" font-weight="700" fill="${t.brand}">${a.year}</text>` : "";
    lastYear = a.year;
    return `<g class="fu" style="${delay(0.35 + i * 0.07)}">
${yearLabel}
<g style="transform-box:fill-box;transform-origin:center;animation:flip 10s ease-in-out ${(3 + i * 0.16).toFixed(2)}s infinite">${medal(t, a.medal, 80, y + 11)}</g>
<text x="100" y="${y + 10}" font-size="13.5" font-weight="700" fill="${t.text}">${esc(a.title)}</text>
<text x="100" y="${y + 26}" font-family="${SMALL}" font-size="10.5" fill="${t.sub}">${esc(a.sub)}</text>
</g>`;
  }).join("");

  const cy = top + 18 + AWARDS.length * rowH + 8;
  const certLines = wrap(CERTS, W - 100, 12.5);
  const certs = `<g class="fi" style="${delay(1)}">
<rect x="16" y="${cy}" width="${W - 32}" height="${18 + certLines.length * 17}" rx="10" fill="${t.panelAlt}" stroke="${t.border}"/>
<g transform="translate(26 ${cy + 9}) scale(.8)">${icons.star(t.brand)}</g>
${certLines.map((l, i) => `<text x="50" y="${cy + 22 + i * 17}" font-size="12.5" fill="${t.text}">${esc(l)}</text>`).join("")}
</g>`;

  const body = `
${moduleBox(t, s, { x: 4, y: 4, w: W - 8, h: H - 8, title: "Hall of Fame", right: "awards", icon: icons.trophy(t.brand) }, 0)}
<path d="M56 ${top + 14}V${cy - 10}" stroke="${t.border}" stroke-dasharray="2 4"/>
${rows}
${certs}`;

  return doc({
    width: W,
    height: H,
    theme: t,
    style: s,
    title: "Hall of Fame",
    desc: `${AWARDS.map((a) => `${a.year}: ${a.title}, ${a.sub}`).join(". ")}. ${CERTS}.`,
    body,
  });
}
