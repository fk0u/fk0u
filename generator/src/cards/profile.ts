import { PROFILE } from "../content.ts";
import { doc, HEAD_H, icons, kouSymbol, moduleBox, wrap } from "../kit.ts";
import { delay, esc, formatInt, relative, Style } from "../svg.ts";
import { SMALL } from "../theme.ts";
import type { CardData, Theme } from "../types.ts";

const W = 490;
const H = 350;

export function profile(data: CardData, t: Theme): string {
  const s = new Style(`prof-${t.name}`);
  const now = new Date(data.generatedAt);
  const last = data.activity[0]?.at;
  const top = 4 + HEAD_H;

  const avatarX = 24;
  const avatarY = top + 20;
  const ocx = avatarX + 48;
  const ocy = avatarY + 48;
  s.add(`@keyframes orbit{to{transform:rotate(360deg)}}`);
  // A small lime moon circles the avatar, slowly.
  const orbit = `<g class="fi" style="${delay(1.2)}"><circle cx="${ocx}" cy="${ocy}" r="60" fill="none" stroke="${t.border}" stroke-width="1.2" stroke-dasharray="3 5"/>
<g style="transform-box:view-box;transform-origin:${ocx}px ${ocy}px;animation:orbit 14s linear 1.2s infinite"><circle cx="${ocx + 60}" cy="${ocy}" r="4.5" fill="${t.lime}" stroke="${t.panel}" stroke-width="2"/></g></g>`;
  const avatar = `${orbit}<g class="pp" style="${delay(0.3)}">
<rect x="${avatarX}" y="${avatarY}" width="96" height="96" rx="20" fill="url(#head)"/>
<rect x="${avatarX + 2}" y="${avatarY + 2}" width="92" height="44" rx="18" fill="url(#gloss)"/>
${kouSymbol(t, avatarX + 18, avatarY + 18, 0.235, true, [t.lime, "#ffffff"])}
</g>
<g transform="translate(${avatarX + 90} ${avatarY + 90})"><circle r="9" fill="${t.panel}"/><circle r="6" fill="${t.up}"/><circle class="pl" r="6" fill="${t.up}"/></g>`;

  const tx = 140;
  let ty = avatarY + 16;
  const text = [
    `<text class="fu" style="${delay(0.4)}" x="${tx}" y="${ty}" font-size="20" font-weight="800" letter-spacing="-.3" fill="${t.text}">${esc(PROFILE.name)}</text>`,
    ...PROFILE.roles.map((r, i) => `<text class="fu" style="${delay(0.5 + i * 0.06)}" x="${tx}" y="${(ty += i === 0 ? 24 : 19)}" font-size="13.5" fill="${i === 0 ? t.brand : t.sub}" font-weight="${i === 0 ? 700 : 400}">${esc(r)}</text>`),
    `<g class="fi" style="${delay(0.8)}"><g transform="translate(${tx - 2} ${(ty += 14)}) scale(.7)">${icons.pin(t.faint)}</g><text x="${tx + 14}" y="${ty + 11}" font-family="${SMALL}" font-size="11" fill="${t.sub}">${esc(PROFILE.location)} · ${esc(PROFILE.tz)}${last ? ` · active ${esc(relative(last, now))}` : ""}</text></g>`,
  ].join("");

  let ay = avatarY + 122;
  const about = wrap(PROFILE.about.join(" "), W - 52, 13.5)
    .map((l) => `<text class="fi" style="${delay(0.9)}" x="24" y="${(ay += 20)}" font-size="13.5" fill="${t.text}">${esc(l)}</text>`)
    .join("");

  const facts = [
    { value: formatInt(data.followers), label: "followers" },
    { value: formatInt(data.publicRepos), label: "public repos" },
    { value: formatInt(data.totalStars), label: "stars earned" },
    { value: PROFILE.facts[0].value, label: PROFILE.facts[0].label },
  ];
  const fy = H - 66;
  const cw = (W - 48) / facts.length;
  const row = facts
    .map((f, i) => {
      const x = 24 + i * cw;
      return `<g class="fu" style="${delay(1.1 + i * 0.08)}">
${i > 0 ? `<path d="M${x} ${fy + 8}V${fy + 44}" stroke="${t.border}"/>` : ""}
<text x="${x + cw / 2}" y="${fy + 28}" text-anchor="middle" font-size="20" font-weight="800" fill="${t.text}">${esc(f.value)}</text>
<text x="${x + cw / 2}" y="${fy + 45}" text-anchor="middle" font-family="${SMALL}" font-size="10.5" fill="${t.faint}">${esc(f.label)}</text>
</g>`;
    })
    .join("");

  const body = `
${moduleBox(t, s, { x: 4, y: 4, w: W - 8, h: H - 8, title: "My Profile", right: `@${PROFILE.login}`, icon: icons.person(t.brand) }, 0)}
${avatar}
${text}
${about}
<rect x="16" y="${fy}" width="${W - 32}" height="54" rx="10" fill="${t.panelAlt}" stroke="${t.border}"/>
${row}`;

  return doc({
    width: W,
    height: H,
    theme: t,
    style: s,
    title: `${PROFILE.name}, profile`,
    desc: `${PROFILE.roles.join(", ")}. ${PROFILE.location}. ${PROFILE.about.join(" ")} ${facts.map((f) => `${f.value} ${f.label}`).join(", ")}.`,
    body,
  });
}
