import { PROFILE } from "../content.ts";
import { doc, kouSymbol } from "../kit.ts";
import { delay, esc, stamp, Style } from "../svg.ts";
import { SMALL } from "../theme.ts";
import type { CardData, Theme } from "../types.ts";

const W = 1000;
const H = 84;
const LINKS = ["Portfolio", "CV", "Mail", "LinkedIn", "Instagram"] as const;

export function footer(data: CardData, t: Theme): string {
  const s = new Style(`foot-${t.name}`);
  const links = LINKS.map((l) => `<tspan fill="${t.link}">${l}</tspan>`).join(`<tspan fill="${t.faint}"> · </tspan>`);
  const year = new Intl.DateTimeFormat("en-US", { year: "numeric", timeZone: "Asia/Makassar" }).format(new Date(data.generatedAt));
  s.add(`@keyframes gone{to{opacity:0}}`);
  s.add(`@keyframes show{from{opacity:0}to{opacity:1}}`);
  s.add(`@keyframes peek{0%,88%,100%{transform:translateX(0)}92%{transform:translateX(5px)}96%{transform:translateX(-2px)}}`);
  // Easter eggs for whoever is still reading: the copyright line changes after 40s,
  // and a famous cheat code fades in after a minute.
  const body = `
<g class="fi">
<rect x="4" y="4" width="${W - 8}" height="${H - 8}" rx="12" fill="${t.panelAlt}" stroke="${t.border}"/>
<g style="animation:peek 9s ease-in-out 5s infinite">${kouSymbol(t, 24, 24, 0.14, false)}</g>
<text x="68" y="38" font-size="13.5" font-weight="700">${links}</text>
<text x="68" y="58" font-family="${SMALL}" font-size="10.5" fill="${t.faint}" style="animation:gone .6s ease 40s forwards">© ${year} Kou · Built in Samarinda</text>
<text x="68" y="58" font-family="${SMALL}" font-size="10.5" fill="${t.brand}" opacity="0" style="animation:show .8s ease 40.4s both">still reading? you'd be a great client. say hi :)</text>
<text x="${W - 250}" y="66" font-family="${SMALL}" font-size="9.5" fill="${t.faint}" letter-spacing="2" opacity="0" style="animation:show 2s ease 60s both">↑ ↑ ↓ ↓ ← → ← → B A</text>
<g class="fi" style="${delay(0.6)}">
<circle cx="${W - 250}" cy="42" r="4" fill="${t.up}"/><circle class="pl" cx="${W - 250}" cy="42" r="4" fill="${t.up}"/>
<text x="${W - 240}" y="46" font-family="${SMALL}" font-size="10.5" fill="${t.sub}">Synced ${esc(stamp(data.generatedAt))}</text>
</g>
</g>`;
  return doc({
    width: W,
    height: H,
    theme: t,
    style: s,
    title: "Footer",
    desc: `${PROFILE.site}. Numbers synced ${stamp(data.generatedAt)}, refreshed every 6 hours.`,
    body,
  });
}
