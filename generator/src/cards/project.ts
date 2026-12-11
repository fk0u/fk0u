import type { ProjectCard } from "../content.ts";
import { compact, delay, esc, eyebrow, frame, relative, Style } from "../svg.ts";
import { MONO } from "../theme.ts";
import type { ProfileData, Theme } from "../types.ts";

const W = 490;
const H = 236;
const MIN_STARS = 10;

interface Stat {
  readonly value: string;
  readonly label: string;
}

function stats(card: ProjectCard, data: ProfileData): { stats: Stat[]; foot: string } {
  if (card.kind === "client") {
    return { stats: [...card.metrics], foot: "Private client system · in production" };
  }
  const now = new Date(data.generatedAt);
  const repo = data.repos.find((r) => r.name.toLowerCase() === card.repo.toLowerCase());
  const out: Stat[] = [...(card.metrics ?? [])];
  if (card.withRelease && data.release) {
    out.push({ value: data.release.tag, label: "latest" });
    out.push({ value: compact(data.release.downloads), label: "downloads" });
  }
  // Star counts only earn a slot once they say something.
  if (repo && repo.stars >= MIN_STARS) out.push({ value: compact(repo.stars), label: "stars" });
  if (repo && out.length < 3) out.push({ value: relative(repo.pushedAt, now), label: "last push" });
  const foot = `github.com/${data.login}/${repo?.name ?? card.repo}`;
  return { stats: out.slice(0, 3), foot };
}

export function project(card: ProjectCard, data: ProfileData, t: Theme): string {
  const s = new Style(`p-${card.slug}-${t.name}`);
  const { stats: list, foot } = stats(card, data);
  const colW = (W - 64) / 3;
  const statsSvg = list
    .map((st, i) => {
      const x = 32 + i * colW;
      return `<g class="fu" style="${delay(0.55 + i * 0.08)}"><text x="${x}" y="150" font-family="${MONO}" font-size="20" font-weight="600" fill="${t.fg}">${esc(st.value)}</text>` +
        `<text x="${x}" y="168" font-size="12" fill="${t.mute}">${esc(st.label)}</text></g>`;
    })
    .join("");
  let tagX = 32;
  const tags = card.tags
    .map((tag) => {
      const w = tag.length * 6.6 + 18;
      const g = `<g class="fi" style="${delay(0.9)}"><rect x="${tagX.toFixed(1)}" y="184" width="${w.toFixed(1)}" height="20" rx="10" fill="none" stroke="${t.border}"/><text x="${(tagX + w / 2).toFixed(1)}" y="198" text-anchor="middle" font-family="${MONO}" font-size="11" fill="${t.mute}">${esc(tag)}</text></g>`;
      tagX += w + 6;
      return g;
    })
    .join("");

  const body = `
<rect class="gx" style="${delay(0.1)};transform-origin:left center" x="32" y="0" width="40" height="3" rx="1.5" fill="${t.accentFill}"/>
${eyebrow(t, 32, 38, card.badge)}
<text class="fu" style="${delay(0.15)}" x="32" y="72" font-size="24" font-weight="700" fill="${t.fg}">${esc(card.title)}</text>
<g class="fu" style="${delay(0.3)}" font-size="14" fill="${t.mute}"><text x="32" y="98">${esc(card.blurb[0])}</text><text x="32" y="117">${esc(card.blurb[1])}</text></g>
${statsSvg}
<text class="fi" style="${delay(0.9)}" x="32" y="${H - 14}" font-family="${MONO}" font-size="11" fill="${t.faint}">${esc(foot.length > 66 ? foot.slice(0, 65) + "…" : foot)}</text>
${tags}`;

  return frame({
    width: W,
    height: H,
    theme: t,
    style: s,
    title: card.title,
    desc: `${card.blurb.join(" ")} ${list.map((x) => `${x.value} ${x.label}`).join(", ")}`,
    body,
  });
}
