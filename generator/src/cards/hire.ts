import { PROCESS, PROFILE } from "../content.ts";
import { button, doc, HEAD_H, icons, moduleBox } from "../kit.ts";
import { delay, esc, Style } from "../svg.ts";
import { SMALL } from "../theme.ts";
import type { CardData, Theme } from "../types.ts";

const W = 1000;
const H = 284;

export function hire(_data: CardData, t: Theme): string {
  const s = new Style(`hire-${t.name}`);
  const top = 4 + HEAD_H;
  s.add(`@keyframes dash{to{stroke-dashoffset:-24}}`);
  s.add(`@keyframes ping{0%{opacity:.75;transform:scale(1)}10%{opacity:0;transform:scale(1.8)}100%{opacity:0;transform:scale(1.8)}}`);
  s.add(`@keyframes wobble{0%,86%,100%{transform:rotate(0)}89%{transform:rotate(-3deg)}92%{transform:rotate(3deg)}95%{transform:rotate(-2deg)}98%{transform:rotate(1deg)}}`);

  const n = PROCESS.length;
  const left = 96;
  const right = W - 96;
  const step = (right - left) / (n - 1);
  const cy = top + 74;
  const line = `<path d="M${left} ${cy}H${right}" stroke="${t.border}" stroke-width="4" stroke-linecap="round"/>
<path d="M${left} ${cy}H${right}" stroke="${t.brand}" stroke-width="4" stroke-linecap="round" stroke-dasharray="8 4" style="transform-box:fill-box;transform-origin:left center;animation:growX 1.4s cubic-bezier(.16,1,.3,1) .4s both,dash 1.2s linear 1.8s infinite"/>`;
  // A paper plane flies the whole process every 7 seconds; each step pings as it passes.
  const period = 7;
  const fly = 0.7;
  const start = 2.4;
  s.add(`@keyframes plane{0%{transform:translateX(0);opacity:0}4%{opacity:1}${fly * 100 - 4}%{opacity:1}${fly * 100}%,100%{transform:translateX(${right - left}px);opacity:0}}`);
  const plane = `<g transform="translate(${left} ${cy - 30})"><g opacity="0" style="animation:plane ${period}s cubic-bezier(.45,.05,.55,.95) ${start}s infinite">
<path d="M-13 -7L13 0L-13 7L-8 0Z" fill="${t.brand}"/><path d="M-8 0L13 0L-6 4Z" fill="${t.brandDeep}"/>
<path d="M-30 -1H-17M-26 3H-18" stroke="${t.faint}" stroke-width="1.6" stroke-linecap="round"/></g></g>`;
  const pings = PROCESS.map((_, i) => {
    const x = left + i * step;
    const at = start + (i / (n - 1)) * fly * period;
    return `<circle cx="${x}" cy="${cy}" r="20" fill="none" stroke="${i === n - 1 ? t.limeEdge : t.brand}" stroke-width="2" opacity="0" style="transform-box:fill-box;transform-origin:center;animation:ping ${period}s ease-out ${at.toFixed(2)}s infinite"/>`;
  }).join("");
  const steps = PROCESS.map((p, i) => {
    const x = left + i * step;
    const last = i === n - 1;
    return `<g class="pp" style="${delay(0.6 + i * 0.18)}">
<circle cx="${x}" cy="${cy}" r="20" fill="${last ? "url(#lime)" : "url(#head)"}" stroke="${t.panel}" stroke-width="4"/>
<circle cx="${x}" cy="${cy - 6}" r="12" fill="url(#gloss)"/>
<text x="${x}" y="${cy + 6}" text-anchor="middle" font-size="15" font-weight="800" fill="${last ? t.onLime : t.onBrand}">${i + 1}</text>
</g>
<g class="fu" style="${delay(0.8 + i * 0.18)}">
<text x="${x}" y="${cy + 46}" text-anchor="middle" font-size="14.5" font-weight="700" fill="${t.text}">${esc(p.title)}</text>
<text x="${x}" y="${cy + 64}" text-anchor="middle" font-family="${SMALL}" font-size="11" fill="${t.sub}">${esc(p.sub)}</text>
</g>`;
  }).join("");

  const by = H - 62;
  const body = `
${moduleBox(t, s, { x: 4, y: 4, w: W - 8, h: H - 8, title: "Hire Kou", right: "websites · apps · systems · UI/UX", icon: icons.handshake(t.brand) }, 0)}
<text class="fi" style="${delay(0.2)}" x="24" y="${top + 28}" font-size="14" fill="${t.sub}">How a project with me goes, from first message to handover.</text>
${line}
${pings}
${steps}
${plane}
<rect x="16" y="${by - 10}" width="${W - 32}" height="56" rx="10" fill="${t.panelAlt}" stroke="${t.border}"/>
<text class="fi" style="${delay(1.6)}" x="34" y="${by + 16}" font-size="15" font-weight="700" fill="${t.text}">Got something to build?</text>
<text class="fi" style="${delay(1.6)}" x="34" y="${by + 34}" font-size="13" fill="${t.sub}">Tell me what you need and I'll send a written quote.</text>
<g style="transform-box:fill-box;transform-origin:center;animation:wobble 6s ease-in-out 5s infinite">${button(t, s, W - 360, by - 1, 150, 38, "Get a quote", 1.8, "lime")}</g>
<text class="fi" style="${delay(1.9)}" x="${W - 194}" y="${by + 24}" font-size="14" font-weight="700" fill="${t.link}" text-decoration="underline">${esc(PROFILE.email)}</text>`;

  return doc({
    width: W,
    height: H,
    theme: t,
    style: s,
    title: "Hire Kou",
    desc: `${PROCESS.map((p, i) => `${i + 1}. ${p.title}, ${p.sub}`).join(". ")}. Contact ${PROFILE.email} for a written quote.`,
    body,
  });
}
