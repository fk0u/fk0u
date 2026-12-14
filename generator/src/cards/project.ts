import type { ProjectCard } from "../content.ts";
import { badge, doc, icons, sheen, textWidth } from "../kit.ts";
import { compact, delay, esc, relative, Style } from "../svg.ts";
import { SMALL } from "../theme.ts";
import type { CardData, Theme } from "../types.ts";

const W = 490;
const H = 250;
const MIN_STARS = 10;

interface Stat {
  readonly value: string;
  readonly label: string;
}

function stats(card: ProjectCard, data: CardData): { list: Stat[]; foot: string } {
  if (card.kind === "client") return { list: [...card.metrics], foot: "Private client system, running in production" };
  const now = new Date(data.generatedAt);
  const repo = data.repos.find((r) => r.name.toLowerCase() === card.repo.toLowerCase());
  const out: Stat[] = [...(card.metrics ?? [])];
  if (card.withRelease && data.release) {
    out.push({ value: data.release.tag, label: "latest release" });
    out.push({ value: compact(data.release.downloads), label: "downloads" });
  }
  if (repo && repo.stars >= MIN_STARS) out.push({ value: compact(repo.stars), label: "stars" });
  if (repo && out.length < 3) out.push({ value: relative(repo.pushedAt, now), label: "last update" });
  return { list: out.slice(0, 3), foot: `github.com/${data.login}/${repo?.name ?? card.repo}` };
}

/** A directory listing: breadcrumb, linked title, badge, blurb, numbers, tags. */
export function project(card: ProjectCard, data: CardData, t: Theme): string {
  const s = new Style(`p-${card.slug}-${t.name}`);
  const { list, foot } = stats(card, data);

  const titleW = textWidth(card.title, 22, { bold: true });
  const b = badge(t, 24 + titleW + 12, 58, card.badge, card.badge === "LIVE" ? "lime" : card.badge === "CREATOR" ? "brand" : "outline");

  const colW = (W - 48) / 3;
  const statsSvg = list
    .map((st, i) => {
      const x = 24 + i * colW;
      return `<g class="fu" style="${delay(0.5 + i * 0.08)}">
<text x="${x + 12}" y="${158}" font-size="19" font-weight="800" fill="${t.text}">${esc(st.value)}</text>
<text x="${x + 12}" y="${175}" font-family="${SMALL}" font-size="10.5" fill="${t.faint}">${esc(st.label)}</text>
</g>`;
    })
    .join("");

  let tagX = 24;
  const tags = card.tags
    .map((tag) => {
      const w = textWidth(tag, 11, { small: true }) + 18;
      const g = `<rect x="${tagX.toFixed(1)}" y="${H - 44}" width="${w.toFixed(1)}" height="20" rx="10" fill="${t.panelAlt}" stroke="${t.border}"/><text x="${(tagX + w / 2).toFixed(1)}" y="${H - 30}" text-anchor="middle" font-family="${SMALL}" font-size="10.5" fill="${t.sub}">${esc(tag)}</text>`;
      tagX += w + 6;
      return g;
    })
    .join("");

  // Each card catches the light at its own moment, so the grid shimmers in turn.
  const offset = 3 + ([...card.slug].reduce((a, c) => a + c.charCodeAt(0), 0) % 6) * 1.4;
  const shine = sheen(s, 4, 4, W - 8, H - 8, 12, { period: 11, offset, strength: t.name === "dark" ? 0.5 : 0.8 });
  // A live system gets a little heartbeat next to its badge.
  const dotX = 24 + titleW + 12 + b.w + 12;
  const live = card.badge === "LIVE"
    ? `<circle cx="${dotX}" cy="67" r="4" fill="${t.up}"/><circle class="pl" cx="${dotX}" cy="67" r="4" fill="${t.up}"/><text x="${dotX + 10}" y="71" font-family="${SMALL}" font-size="10" fill="${t.up}">running</text>`
    : "";

  const body = `
<g class="fu"><rect x="4" y="4" width="${W - 8}" height="${H - 8}" rx="12" fill="${t.panel}" stroke="${t.border}" filter="url(#sh)"/>
<rect x="4" y="4" width="5" height="${H - 8}" rx="2.5" fill="url(#head)"/></g>
<g class="fi" style="${delay(0.15)}"><g transform="translate(22 20) scale(.72)">${icons.folder(t.brand)}</g>
<text x="42" y="33" font-family="${SMALL}" font-size="11" fill="${t.sub}">${esc(card.category)}</text></g>
<g class="fu" style="${delay(0.25)}">
<text x="24" y="74" font-size="22" font-weight="800" fill="${t.link}">${esc(card.title)}</text>
<path d="M24 79H${(24 + titleW).toFixed(1)}" stroke="${t.link}" stroke-width="1.5" class="gx" style="${delay(0.7)}"/>
${b.svg}
</g>
${live}
<g class="fu" style="${delay(0.35)}" font-size="14" fill="${t.sub}"><text x="24" y="103">${esc(card.blurb[0])}</text><text x="24" y="122">${esc(card.blurb[1])}</text></g>
<rect x="24" y="136" width="${W - 48}" height="50" rx="9" fill="${t.panelAlt}"/>
${statsSvg}
<g class="fi" style="${delay(0.9)}">${tags}</g>
${shine}
<text class="fi" style="${delay(1)}" x="${W - 24}" y="${H - 30}" text-anchor="end" font-family="${SMALL}" font-size="10" fill="${t.faint}">${esc(card.kind === "client" ? "Private client system" : foot)}</text>`;

  return doc({
    width: W,
    height: H,
    theme: t,
    style: s,
    title: card.title,
    desc: `${card.category}. ${card.blurb.join(" ")} ${list.map((x) => `${x.value} ${x.label}`).join(", ")}. ${foot}`,
    body,
  });
}
