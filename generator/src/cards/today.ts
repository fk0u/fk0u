import { REPO_NAMES } from "../content.ts";
import { badge, doc, HEAD_H, icons, kouSymbol, moduleBox, textWidth, wrap } from "../kit.ts";
import { delay, esc, formatInt, relative, Style, truncate } from "../svg.ts";
import { SMALL } from "../theme.ts";
import type { ActivityItem, CardData, Theme } from "../types.ts";

const W = 1000;
const H = 340;

interface Story {
  readonly headline: string;
  readonly meta: string;
}

const EVERGREEN: readonly Story[] = [
  { headline: "Istana Laundry ERP runs all 5 branches", meta: "Client work" },
  { headline: "ISMS Galangan goes live at the shipyard", meta: "Client work" },
  { headline: "ClassPause reaches STACK 2026 semifinals", meta: "Hackathon" },
  { headline: "Ruas: a code map for AI coding agents", meta: "Open source" },
];

export function displayName(repo: string): string {
  return REPO_NAMES[repo.toLowerCase()] ?? repo;
}

function count(detail: string): number {
  return Number(/\d+/.exec(detail)?.[0] ?? 1);
}

/** Turns a GitHub event into a plain-language headline. */
export function headline(a: ActivityItem): string {
  const name = displayName(a.repo);
  const n = count(a.detail);
  switch (a.kind) {
    case "release":
      return `${name} ${a.detail.replace(/^Released\s+/, "").replace(/\s+of$/, "")} released`;
    case "push":
      return n > 1 ? `${n} updates pushed to ${name}` : `An update pushed to ${name}`;
    case "pr":
      if (a.detail.startsWith("Merged")) return n > 1 ? `${n} changes merged into ${name}` : `A change merged into ${name}`;
      return n > 1 ? `${n} changes proposed for ${name}` : `A change proposed for ${name}`;
    case "issue":
      return n > 1 ? `${n} issues reported on ${name}` : `An issue reported on ${name}`;
    case "create":
      return `New project started: ${name}`;
    case "fork":
      return `Forked ${name}`;
    default:
      return `${name} updated`;
  }
}

/** Deterministic static: little grey blocks, no Math.random so cards don't churn between runs. */
function noise(x: number, y: number, w: number, h: number): string {
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const out: string[] = [];
  for (let i = 0; i < 150; i += 1) {
    const g = Math.round(90 + rnd() * 150);
    out.push(`<rect x="${(x + rnd() * w).toFixed(1)}" y="${(y + rnd() * h).toFixed(1)}" width="${(3 + rnd() * 9).toFixed(1)}" height="2.4" fill="rgb(${g},${g},${g + 10})"/>`);
  }
  return out.join("");
}

interface Channel {
  readonly from: number; // % of the loop
  readonly to: number;
  readonly body: string;
}

/**
 * The TV flips channels on a loop, with a burst of static between each one.
 * Channel 1 is the resting picture, so static renderers show the Kou logo.
 */
function channels(s: Style, sx: number, sy: number, sw: number, sh: number, list: readonly Channel[], period: number, start: number): string {
  const f = (v: number) => `${v.toFixed(2)}%`;
  const groups = list
    .map((c, i) => {
      const name = `tv${i}`;
      if (i === 0) s.add(`@keyframes ${name}{0%,${f(c.to)}{opacity:1}${f(c.to + 0.01)},99.98%{opacity:0}100%{opacity:1}}`);
      else s.add(`@keyframes ${name}{0%,${f(c.from - 0.01)}{opacity:0}${f(c.from)},${f(c.to)}{opacity:1}${f(c.to + 0.01)},100%{opacity:0}}`);
      return `<g${i === 0 ? "" : ` opacity="0"`} style="animation:${name} ${period}s linear ${start}s infinite">${c.body}</g>`;
    })
    .join("");
  // Static shows in the gaps between channels.
  const gaps: string[] = [];
  list.forEach((c, i) => {
    const next = list[i + 1]?.from ?? 100;
    gaps.push(`${f(c.to + 0.01)},${f(next - 0.01)}{opacity:1}`);
  });
  s.add(`@keyframes tvnoise{0%{opacity:0}${list.map((c, i) => `${f(c.to)}{opacity:0}${gaps[i]}${f(list[i + 1]?.from ?? 100)}{opacity:0}`).join("")}}`);
  s.add(`@keyframes jitter{0%{transform:translate(0,0)}25%{transform:translate(-7px,3px)}50%{transform:translate(5px,-4px)}75%{transform:translate(-3px,6px)}100%{transform:translate(0,0)}}`);
  const snow = `<g opacity="0" style="animation:tvnoise ${period}s linear ${start}s infinite"><rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="#2a2833"/><g style="animation:jitter .24s steps(4,end) infinite">${noise(sx - 10, sy - 10, sw + 20, sh + 20)}</g></g>`;
  return groups + snow;
}

function tv(t: Theme, s: Style, x: number, y: number, isNew: boolean, rel: CardData["release"]): string {
  s.add(`@keyframes scan{from{transform:translateY(0)}to{transform:translateY(118px)}}`);
  s.add(`@keyframes wob{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}`);
  const clip = s.id("screen");
  const burst = Array.from({ length: 24 }, (_, i) => {
    const a = (i * Math.PI) / 12;
    const r = i % 2 === 0 ? 30 : 23;
    return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
  }).join(" ");
  return `<g class="fu" style="${delay(0.5)}">
<path d="M${x + 70} ${y + 8}L${x + 100} ${y + 30}L${x + 140} ${y + 2}" stroke="${t.sub}" stroke-width="3" fill="none" stroke-linecap="round"/>
<circle cx="${x + 70}" cy="${y + 8}" r="4" fill="${t.sub}"/><circle cx="${x + 140}" cy="${y + 2}" r="4" fill="${t.sub}"/>
<rect x="${x}" y="${y + 28}" width="210" height="150" rx="22" fill="url(#head)"/>
<rect x="${x + 3}" y="${y + 31}" width="204" height="60" rx="20" fill="url(#gloss)"/>
<clipPath id="${clip}"><rect x="${x + 16}" y="${y + 44}" width="150" height="118" rx="14"/></clipPath>
<g clip-path="url(#${clip})">
  <rect x="${x + 16}" y="${y + 44}" width="150" height="118" fill="#120d22"/>
  ${screen(t, s, x + 16, y + 44, 150, 118, rel)}
  <rect x="${x + 16}" y="${y + 40}" width="150" height="10" fill="#ffffff" fill-opacity=".08" style="animation:scan 3.2s linear infinite"/>
  <rect x="${x + 16}" y="${y + 44}" width="150" height="40" fill="url(#gloss)" opacity=".5"/>
</g>
<circle cx="${x + 188}" cy="${y + 76}" r="8" fill="${t.lime}"/><circle cx="${x + 188}" cy="${y + 102}" r="8" fill="#ffffff" fill-opacity=".35"/>
<path d="M${x + 181} ${y + 124}h14M${x + 181} ${y + 132}h14M${x + 181} ${y + 140}h14" stroke="#ffffff" stroke-opacity=".35" stroke-width="2.5" stroke-linecap="round"/>
<path d="M${x + 60} ${y + 178}l-12 14M${x + 150} ${y + 178}l12 14" stroke="${t.sub}" stroke-width="5" stroke-linecap="round"/>
${isNew ? `<g transform="translate(${x + 196} ${y + 36})"><g style="transform-box:fill-box;transform-origin:center;animation:wob 2.4s ease-in-out infinite"><polygon points="${burst}" fill="url(#lime)" stroke="${t.limeEdge}"/><text y="4" text-anchor="middle" font-family="${SMALL}" font-size="11" font-weight="800" fill="${t.onLime}">NEW</text></g></g>` : ""}
</g>`;
}

function osd(x: number, y: number, label: string): string {
  return `<text x="${x + 10}" y="${y + 18}" font-family="${SMALL}" font-size="10" font-weight="700" fill="#b7f5a0" letter-spacing="1">${esc(label)}</text>`;
}

function screen(t: Theme, s: Style, sx: number, sy: number, sw: number, sh: number, rel: CardData["release"]): string {
  const cx = sx + sw / 2;
  const list: Channel[] = [
    { from: 0, to: 30, body: `${kouSymbol(t, sx + 40, sy + 26, 0.28, true, [t.lime, "#ffffff"])}${osd(sx, sy, "CH 01")}` },
    {
      from: 34,
      to: 56,
      body: `${osd(sx, sy, "CH 07")}<text x="${cx}" y="${sy + 66}" text-anchor="middle" font-size="34" font-weight="800" letter-spacing="-1" fill="#ffffff">ONCE</text>` +
        `<text x="${cx}" y="${sy + 88}" text-anchor="middle" font-family="${SMALL}" font-size="10.5" fill="${t.lime}">${esc(rel ? `${rel.tag} · live tv` : "live tv")}</text>`,
    },
    {
      from: 60,
      to: 80,
      body: `${osd(sx, sy, "CH 12")}<text x="${cx}" y="${sy + 62}" text-anchor="middle" font-size="24" font-weight="800" fill="#ffffff">No ads.</text>` +
        `<text x="${cx}" y="${sy + 90}" text-anchor="middle" font-size="24" font-weight="800" fill="${t.lime}">Ever.</text>`,
    },
    {
      from: 84,
      to: 96,
      body: `${osd(sx, sy, "CH 404")}<text x="${cx}" y="${sy + 62}" text-anchor="middle" font-size="13" font-weight="700" fill="#ffffff">you found the</text>` +
        `<text x="${cx}" y="${sy + 80}" text-anchor="middle" font-size="13" font-weight="700" fill="${t.lime}">secret channel</text>` +
        `<text x="${cx}" y="${sy + 100}" text-anchor="middle" font-family="${SMALL}" font-size="9.5" fill="#9b98a8">hi from Samarinda :)</text>`,
    },
  ];
  return channels(s, sx, sy, sw, sh, list, 22, 3);
}

export function today(data: CardData, t: Theme): string {
  const s = new Style(`today-${t.name}`);
  const now = new Date(data.generatedAt);
  const rel = data.release;
  const fresh = rel ? now.getTime() - Date.parse(rel.publishedAt) < 45 * 86_400_000 : false;

  const x0 = 4;
  const y0 = 4;
  const top = y0 + HEAD_H;

  // Featured story.
  const head = rel && fresh ? `ONCE ${rel.tag} is out` : "ONCE: live TV without the ads";
  const headLines = wrap(head, 320, 28, { bold: true });
  const sub = rel
    ? `Ad-free live TV on 7 platforms, smooth on 1 GB TV sticks. ${formatInt(rel.downloads)} downloads across ${rel.releaseCount} releases.`
    : "Ad-free live TV on 7 platforms, smooth on 1 GB TV sticks, one-tap phone pairing.";
  const subLines = wrap(sub, 320, 14);
  const fx = 268;
  let fy = top + 46;
  const featured = [
    `<text class="fi" style="${delay(0.4)}" x="${fx}" y="${fy}" font-family="${SMALL}" font-size="10" font-weight="700" letter-spacing=".8" fill="${t.brand}">FEATURED · OPEN SOURCE${rel && fresh ? ` · ${esc(relative(rel.publishedAt, now).toUpperCase())}` : ""}</text>`,
    ...headLines.map((l, i) => `<text class="fu" style="${delay(0.6 + i * 0.08)}" x="${fx}" y="${(fy += i === 0 ? 34 : 32)}" font-size="28" font-weight="800" letter-spacing="-.6" fill="${t.text}">${esc(l)}</text>`),
    ...subLines.map((l, i) => `<text class="fi" style="${delay(0.9)}" x="${fx}" y="${(fy += i === 0 ? 28 : 20)}" font-size="14" fill="${t.sub}">${esc(l)}</text>`),
    `<text class="fi" style="${delay(1.1)}" x="${fx}" y="${fy + 30}" font-size="14" font-weight="700" fill="${t.link}" text-decoration="underline">Get ONCE on GitHub »</text>`,
  ].join("");

  // Top stories.
  const live: Story[] = data.activity.slice(0, 5).map((a) => ({ headline: headline(a), meta: `${displayName(a.repo)} · ${relative(a.at, now)}` }));
  const stories = [...live, ...EVERGREEN].slice(0, 5);
  const sx = 640;
  const list = stories
    .map((st, i) => {
      const y = top + 58 + i * 50;
      const titleW = W - 24 - (sx + 36);
      let line = st.headline;
      while (textWidth(line, 14, { bold: true }) > titleW && line.length > 8) line = truncate(line, [...line].length - 1);
      return `<g class="fu" style="${delay(0.7 + i * 0.1)}">
<rect x="${sx}" y="${y - 15}" width="24" height="24" rx="6" fill="${i === 0 ? t.brand : t.panelAlt}" stroke="${i === 0 ? "none" : t.border}"/>
<text x="${sx + 12}" y="${y + 2}" text-anchor="middle" font-size="13" font-weight="800" fill="${i === 0 ? t.onBrand : t.brand}">${i + 1}</text>
<text x="${sx + 36}" y="${y}" font-size="14" font-weight="700" fill="${t.link}">${esc(line)}</text>
<text x="${sx + 36}" y="${y + 18}" font-family="${SMALL}" font-size="10.5" fill="${t.faint}">${esc(st.meta)}</text>
</g>`;
    })
    .join("");
  const liveBadge = badge(t, sx + 112, top + 18, "LIVE", "lime");

  const body = `
${moduleBox(t, s, { x: x0, y: y0, w: W - 8, h: H - 8, title: "Today on Kou", right: "updated every 6 hours", icon: icons.news(t.brand) }, 0)}
${tv(t, s, 32, top + 40, Boolean(rel && fresh), rel)}
${featured}
<path d="M${sx - 20} ${top + 18}V${H - 24}" stroke="${t.border}"/>
<text x="${sx}" y="${top + 31}" font-size="16" font-weight="800" fill="${t.text}">Top stories</text>
${liveBadge.svg}
${list}`;

  return doc({
    width: W,
    height: H,
    theme: t,
    style: s,
    title: "Today on Kou",
    desc: `Featured: ${head}. ${sub} Top stories: ${stories.map((x) => `${x.headline} (${x.meta})`).join("; ")}.`,
    body,
  });
}
