import { PROFILE } from "../content.ts";
import { describeWeather } from "../extras.ts";
import { button, doc, kouSymbol, sky, sweep, textWidth } from "../kit.ts";
import { delay, esc, Style } from "../svg.ts";
import { SMALL } from "../theme.ts";
import type { CardData, Theme } from "../types.ts";

const W = 1000;
const H = 224;
const TABS = ["Home", "Work", "Awards", "Toolbox", "Hire me"] as const;

function dateLine(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Makassar",
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date(iso));
}

function witaHour(iso: string): number {
  const h = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Makassar", hour: "numeric", hourCycle: "h23" }).format(new Date(iso));
  return Number(h) % 24;
}

function greeting(hour: number): string {
  if (hour >= 5 && hour < 12) return "Good morning from Samarinda";
  if (hour >= 12 && hour < 18) return "Good afternoon from Samarinda";
  return "Good evening from Samarinda";
}

/** Small stars that twinkle over the masthead after dark in Samarinda. */
function stars(t: Theme, s: Style): string {
  s.add(`@keyframes twinkle{0%,100%{opacity:.15}50%{opacity:.9}}`);
  const spots = [[318, 52], [372, 66], [431, 48], [497, 70], [552, 55], [611, 46], [688, 62], [742, 50], [905, 58], [958, 70], [262, 70], [846, 46]] as const;
  return spots
    .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 === 0 ? 1.6 : 1.1}" fill="${t.name === "dark" ? "#f4e7b0" : t.brand}" opacity=".5" style="animation:twinkle ${(2.4 + (i % 4) * 0.7).toFixed(1)}s ease-in-out ${(i * 0.37).toFixed(2)}s infinite"/>`)
    .join("");
}

export function masthead(data: CardData, t: Theme): string {
  const s = new Style(`mast-${t.name}`);
  const hour = witaHour(data.generatedAt);
  const night = hour >= 18 || hour < 6;

  // Search box: three queries take turns, each typed out letter by letter.
  const boxX = 280;
  const boxY = 82;
  const boxW = 380;
  const boxH = 44;
  const cycle = 4.2 * PROFILE.searches.length;
  const toastW = Math.ceil(textWidth(PROFILE.searchAnswer, 12, { bold: true })) + 34;
  const toast = `<g opacity="0" style="animation:ans ${cycle}s linear 1.2s infinite both">
  <path d="M${boxX + 28} ${boxY + boxH + 6}l6 -6 6 6Z" fill="url(#lime)"/>
  <rect x="${boxX + 16}" y="${boxY + boxH + 6}" width="${toastW}" height="24" rx="12" fill="url(#lime)" stroke="${t.limeEdge}"/>
  <circle cx="${boxX + 30}" cy="${boxY + boxH + 18}" r="4" fill="${t.onLime}"/>
  <text x="${boxX + 40}" y="${boxY + boxH + 22.5}" font-size="12" font-weight="700" fill="${t.onLime}">${esc(PROFILE.searchAnswer)}</text>
</g>`;
  const queries = PROFILE.searches
    .map((q, i) => {
      const tw = Math.ceil(textWidth(q, 17)) + 4;
      const letters = [...q].length;
      const start = (i * 4.2) / cycle;
      const typed = start + 1.6 / cycle;
      const gone = start + 4.0 / cycle;
      const pct = (v: number) => `${(v * 100).toFixed(2)}%`;
      s.add(`@keyframes q${i}{0%,${pct(start)}{opacity:0}${pct(start + 0.001)},${pct(gone)}{opacity:1}${pct(gone + 0.01)},100%{opacity:0}}`);
      s.add(`@keyframes c${i}{0%,${pct(start)}{transform:translateX(0);animation-timing-function:steps(${letters},end)}${pct(typed)},100%{transform:translateX(${tw}px)}}`);
      const fill = t.panel;
      // Final state: the first query fully typed and the cursor parked after it.
      const shown = i === 0 ? "" : ` opacity="0"`;
      const answer = i === PROFILE.searches.length - 1;
      if (answer) {
        s.add(`@keyframes ans{0%,${pct(typed + 0.01)}{opacity:0;transform:translateY(-6px)}${pct(typed + 0.04)},${pct(gone)}{opacity:1;transform:translateY(0)}${pct(gone + 0.01)},100%{opacity:0}}`);
      }
      return `<g style="animation:q${i} ${cycle}s linear 1.2s infinite both"${shown}>
  <text x="${boxX + 16}" y="${boxY + 28}" font-size="17" fill="${t.text}">${esc(q)}</text>
  <g transform="translate(${tw} 0)" style="animation:c${i} ${cycle}s linear 1.2s infinite both">
    <rect x="${boxX + 16}" y="${boxY + 8}" width="${tw + 6}" height="${boxH - 16}" fill="${fill}"/>
    <rect x="${boxX + 16}" y="${boxY + 11}" width="2" height="${boxH - 22}" fill="${t.brand}" style="animation:blink 1s steps(1,end) infinite"/>
  </g>
</g>`;
    })
    .join("");

  // A pointer glides in after each query is typed and presses Search.
  const btnX = boxX + boxW + 10;
  const qclip = s.id("q");
  s.add(`@keyframes press{0%,36%{transform:scale(1)}39%{transform:scale(.93)}44%,100%{transform:scale(1)}}`);
  s.add(`@keyframes ripple{0%,38%{opacity:0;transform:scale(.6)}40%{opacity:.7;transform:scale(.8)}58%,100%{opacity:0;transform:scale(1.9)}}`);
  s.add(`@keyframes point{0%,12%{opacity:0;transform:translate(90px,70px)}18%{opacity:1}34%{transform:translate(0,0)}39%{transform:translate(0,0) scale(.86)}44%,70%{opacity:1;transform:translate(0,0)}82%,100%{opacity:0;transform:translate(30px,40px)}}`);
  const px = btnX + 78;
  const py = boxY + 24;
  const pointer = `<g opacity="0" style="animation:point 4.2s cubic-bezier(.3,.7,.2,1) 1.2s infinite"><path transform="translate(${px} ${py})" d="M0 0L0 19L4.6 14.6L7.8 21.4L11 20L7.9 13.3L14 13.3Z" fill="${t.name === "dark" ? "#ffffff" : "#26233a"}" stroke="${t.name === "dark" ? "#26233a" : "#ffffff"}" stroke-width="1.4" stroke-linejoin="round"/></g>`;

  // A soft light runs across the wordmark every few seconds.
  const wclip = s.id("word");
  s.add(`@keyframes wsheen{0%,70%{transform:translateX(0)}86%,100%{transform:translateX(320px)}}`);
  const wordSheen = `<clipPath id="${wclip}"><text x="112" y="118" font-size="62" font-weight="800" letter-spacing="-3">${esc(PROFILE.brand)}.</text></clipPath>
<g clip-path="url(#${wclip})"><g transform="skewX(-20)"><rect x="40" y="50" width="46" height="90" fill="#ffffff" opacity="${t.name === "dark" ? ".35" : ".55"}" style="animation:wsheen 6s ease-in-out 3s infinite"/></g></g>`;

  // Weather and date, right side.
  const wx = data.weather;
  const wdesc = wx ? describeWeather(wx.code) : null;
  const weather = wx && wdesc
    ? `<g class="fu" style="${delay(0.6)}">
  ${sky(wdesc.sky, s, W - 186, 80, 42, night)}
  <text x="${W - 136}" y="${104}" font-size="30" font-weight="700" fill="${t.text}">${wx.tempC}°C</text>
  <text x="${W - 136}" y="${124}" font-family="${SMALL}" font-size="11" fill="${t.sub}">${esc(wdesc.label)} · Samarinda</text>
</g>`
    : "";

  // Tab bar.
  const barY = H - 46;
  let tx = 24;
  const tabs = TABS.map((name, i) => {
    const w = Math.round(textWidth(name, 14, { bold: true }) + 36);
    const x = tx;
    tx += w + 4;
    if (i === 0) {
      return `<path d="M${x} ${H}V${barY + 14}a8 8 0 0 1 8-8h${w - 16}a8 8 0 0 1 8 8V${H}Z" fill="${t.panel}"/>` +
        `<text x="${x + w / 2}" y="${barY + 32}" text-anchor="middle" font-size="14" font-weight="700" fill="${t.brand}">${name}</text>`;
    }
    return `<text class="fi" style="${delay(0.5 + i * 0.08)}" x="${x + w / 2}" y="${barY + 32}" text-anchor="middle" font-size="14" font-weight="700" fill="${t.headSub}">${name}</text>`;
  }).join("");

  const body = `
<rect x="0" y="0" width="${W}" height="${H}" rx="14" fill="${t.panel}" stroke="${t.border}"/>
<g font-family="${SMALL}" font-size="11" fill="${t.sub}">
  <text x="24" y="24"><tspan fill="${t.link}">Portfolio</tspan> · <tspan fill="${t.link}">CV</tspan> · <tspan fill="${t.link}">Mail</tspan> · <tspan fill="${t.link}">LinkedIn</tspan></text>
  <text x="${W - 24}" y="24" text-anchor="end">${esc(dateLine(data.generatedAt))} · ${esc(greeting(hour))}</text>
</g>
<path d="M16 36H${W - 16}" stroke="${t.border}"/>
${kouSymbol(t, 26, 60, 0.3, true)}
<text class="fu" style="${delay(1.3)}" x="112" y="118" font-size="62" font-weight="800" letter-spacing="-3" fill="${t.brand}">${esc(PROFILE.brand)}<tspan fill="${t.lime}" stroke="${t.brandDeep}" stroke-width="1">.</tspan></text>
<text class="fi" style="${delay(1.5)}" x="116" y="140" font-family="${SMALL}" font-size="11" fill="${t.sub}">${esc(PROFILE.name)}</text>
<rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" rx="10" fill="${t.panel}" stroke="${t.brand}" stroke-width="2"/>
<clipPath id="${qclip}"><rect x="${boxX + 2}" y="${boxY + 2}" width="${boxW - 4}" height="${boxH - 4}" rx="8"/></clipPath>
<g clip-path="url(#${qclip})">${queries}</g>
${toast}
<g style="transform-box:fill-box;transform-origin:center;animation:press 4.2s ease-out 1.2s infinite">${button(t, s, btnX, boxY + 2, 120, boxH - 4, "Search", 1.0)}</g>
<circle cx="${btnX + 60}" cy="${boxY + boxH / 2}" r="22" fill="none" stroke="${t.brand}" stroke-width="2" opacity="0" style="transform-box:fill-box;transform-origin:center;animation:ripple 4.2s ease-out 1.2s infinite"/>
${night ? stars(t, s) : ""}
${wordSheen}
${weather}
${pointer}
<rect x="0" y="${barY}" width="${W}" height="46" fill="url(#mhead)"/>
<path d="M0 ${barY + 0.5}H${W}" stroke="${t.border}"/>
${sweep(s, 0, barY, W, 46, 0, 0.3)}
${tabs}
<text x="${W - 24}" y="${barY + 30}" text-anchor="end" font-family="${SMALL}" font-size="11" fill="${t.headSub}">${esc(PROFILE.roles.join(" · "))}</text>`;

  // Round the bottom corners of the bar by clipping the whole masthead.
  const clip = s.id("mast");
  return doc({
    width: W,
    height: H,
    theme: t,
    style: s,
    title: `${PROFILE.brand}. ${PROFILE.name}`,
    desc: `${PROFILE.name}, ${PROFILE.roles.join(", ")}. Based in ${PROFILE.location}.` +
      (wx && wdesc ? ` Samarinda weather: ${wx.tempC}°C, ${wdesc.label}.` : ""),
    body: `<clipPath id="${clip}"><rect x="0" y="0" width="${W}" height="${H}" rx="14"/></clipPath><g clip-path="url(#${clip})">${body}</g><rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="${t.border}"/>`,
  });
}
