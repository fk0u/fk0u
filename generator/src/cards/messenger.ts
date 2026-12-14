import { NOW, PROFILE } from "../content.ts";
import { doc, HEAD_H, icons, moduleBox } from "../kit.ts";
import { delay, esc, Style } from "../svg.ts";
import { SMALL } from "../theme.ts";
import type { CardData, Theme } from "../types.ts";

const W = 490;
const H = 350;


export function messenger(data: CardData, t: Theme): string {
  const s = new Style(`msg-${t.name}`);
  const top = 4 + HEAD_H;
  s.add(`@keyframes type{0%,60%,100%{opacity:.25}30%{opacity:1}}`);
  // A little chat moment: Ghani types, a message lands, then he's back to "online".
  s.add(`@keyframes msgA{0%,44%{opacity:1}46%,84%{opacity:0}86%,100%{opacity:1}}`);
  s.add(`@keyframes msgB{0%,44%{opacity:0;transform:translateY(6px)}47%,84%{opacity:1;transform:translateY(0)}86%,100%{opacity:0}}`);
  s.add(`@keyframes msgDots{0%,20%{opacity:0}22%,44%{opacity:1}46%,100%{opacity:0}}`);

  // Status bar: "Ghani is online" with a typing indicator.
  const status = `<g class="fi" style="${delay(0.3)}">
<rect x="16" y="${top + 12}" width="${W - 32}" height="40" rx="10" fill="${t.panelAlt}" stroke="${t.border}"/>
<circle cx="36" cy="${top + 32}" r="6" fill="${t.up}"/><circle class="pl" cx="36" cy="${top + 32}" r="6" fill="${t.up}"/>
<g style="animation:msgA 14s linear 2s infinite"><text x="52" y="${top + 37}" font-size="14" fill="${t.text}"><tspan font-weight="700">${esc(PROFILE.short)}</tspan> is online · open for freelance work</text></g>
<g opacity="0" style="animation:msgB 14s linear 2s infinite"><text x="52" y="${top + 37}" font-size="14" fill="${t.text}"><tspan font-weight="700">${esc(PROFILE.short)}:</tspan> psst, the TV up there has a secret channel</text></g>
<g style="animation:msgDots 14s linear 2s infinite">${[0, 1, 2].map((i) => `<circle cx="${W - 56 + i * 10}" cy="${top + 32}" r="3.2" fill="${t.brand}" style="animation:type 1.2s ease-in-out ${(i * 0.2).toFixed(1)}s infinite"/>`).join("")}</g>
</g>`;

  const rowH = 56;
  const list = NOW.map((b, i) => {
    const y = top + 66 + i * rowH;
    const initials = b.name.slice(0, 2).toUpperCase();
    return `<g class="fu" style="${delay(0.5 + i * 0.1)}">
${i > 0 ? `<path d="M64 ${y - 4}H${W - 24}" stroke="${t.border}"/>` : ""}
<rect x="24" y="${y + 4}" width="32" height="32" rx="9" fill="${i % 2 === 0 ? t.brand : t.brandDeep}"/>
<text x="40" y="${y + 25}" text-anchor="middle" font-size="12" font-weight="800" fill="${t.onBrand}">${esc(initials)}</text>
<circle cx="54" cy="${y + 34}" r="5" fill="${t.panel}"/><circle cx="54" cy="${y + 34}" r="3.4" fill="${t.up}"/>
<text x="68" y="${y + 18}" font-size="14.5" font-weight="700" fill="${t.link}">${esc(b.name)}</text>
<text x="68" y="${y + 35}" font-size="12.5" fill="${t.sub}">${esc(b.status)}</text>
<rect x="${W - 112}" y="${y + 9}" width="88" height="20" rx="10" fill="none" stroke="${t.border}"/>
<text x="${W - 68}" y="${y + 23}" text-anchor="middle" font-family="${SMALL}" font-size="10" fill="${t.faint}">${esc(b.group)}</text>
</g>`;
  }).join("");

  const busy = NOW.length;
  const body = `
${moduleBox(t, s, { x: 4, y: 4, w: W - 8, h: H - 8, title: "Kou Messenger", right: `${busy} things on the go`, icon: icons.chat(t.brand) }, 0)}
${status}
${list}`;

  return doc({
    width: W,
    height: H,
    theme: t,
    style: s,
    title: "What Ghani is doing now",
    desc: NOW.map((b) => `${b.group}: ${b.name}, ${b.status}`).join(". "),
    body,
  });
}
