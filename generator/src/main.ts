import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { awards } from "./cards/awards.ts";
import { calendar } from "./cards/calendar.ts";
import { footer } from "./cards/footer.ts";
import { hire } from "./cards/hire.ts";
import { masthead } from "./cards/masthead.ts";
import { messenger } from "./cards/messenger.ts";
import { profile } from "./cards/profile.ts";
import { project } from "./cards/project.ts";
import { ticker } from "./cards/ticker.ts";
import { today } from "./cards/today.ts";
import { toolbox } from "./cards/toolbox.ts";
import { PROFILE, PROJECTS } from "./content.ts";
import { computeDeltas, fetchWeather, updateHistory } from "./extras.ts";
import { fetchProfile } from "./github.ts";
import { THEMES } from "./theme.ts";
import type { CardData, ProfileData, Snapshot, Theme, ThemeName } from "./types.ts";

const { values } = parseArgs({
  options: {
    out: { type: "string", default: "cards" },
    fixture: { type: "string" },
  },
});

const outDir = resolve(values.out);

async function readJson<T>(path: string): Promise<T | null> {
  try {
    return JSON.parse(await readFile(path, "utf8")) as T;
  } catch {
    return null;
  }
}

async function load(previous: ProfileData | null): Promise<ProfileData> {
  if (values.fixture) {
    const data = await readJson<ProfileData>(resolve(values.fixture));
    if (!data) throw new Error(`cannot read fixture ${values.fixture}`);
    return { ...data, weather: data.weather ?? null };
  }
  const token = process.env["METRICS_TOKEN"] || process.env["GITHUB_TOKEN"];
  if (!token) throw new Error("set METRICS_TOKEN or GITHUB_TOKEN");

  const now = new Date();
  const skipped = new Set<"activity" | "release">();
  const [fresh, weather] = await Promise.all([
    fetchProfile({
      token,
      login: PROFILE.login,
      releaseRepo: PROFILE.releaseRepo,
      now,
      warn: (message) => {
        console.warn(`warn: ${message}`);
        if (message.startsWith("activity")) skipped.add("activity");
        if (message.startsWith("release")) skipped.add("release");
      },
    }),
    fetchWeather(now).catch((err: unknown) => {
      console.warn(`warn: weather skipped: ${err instanceof Error ? err.message : String(err)}`);
      return null;
    }),
  ]);

  // Keep the last good values for optional parts rather than showing a gap.
  return {
    ...fresh,
    activity: skipped.has("activity") && previous ? previous.activity : fresh.activity,
    release: skipped.has("release") && previous ? previous.release : fresh.release,
    weather: weather ?? previous?.weather ?? null,
  };
}

type Render = (data: CardData, t: Theme) => string;

const CARDS: ReadonlyArray<readonly [string, Render]> = [
  ["masthead", masthead],
  ["ticker", ticker],
  ["today", today],
  ["profile", profile],
  ["messenger", messenger],
  ["calendar", calendar],
  ...PROJECTS.map((card) => [`project-${card.slug}`, (d: CardData, t: Theme) => project(card, d, t)] as const),
  ["awards", awards],
  ["toolbox", toolbox],
  ["hire", hire],
  ["footer", footer],
];

async function main(): Promise<void> {
  const previous = await readJson<ProfileData>(join(outDir, "data.json"));
  const history = (await readJson<Snapshot[]>(join(outDir, "history.json"))) ?? [];
  const data = await load(previous);
  const nextHistory = values.fixture ? history : updateHistory(history, data);
  const cardData: CardData = { ...data, deltas: computeDeltas(nextHistory, data) };

  // Render everything in memory first, so a crash never leaves half-written cards.
  const files = new Map<string, string>();
  for (const [name, render] of CARDS) {
    for (const theme of Object.keys(THEMES) as ThemeName[]) {
      files.set(`${name}-${theme}.svg`, render(cardData, THEMES[theme]));
    }
  }
  files.set("data.json", `${JSON.stringify(data, null, 2)}\n`);
  if (!values.fixture) files.set("history.json", `${JSON.stringify(nextHistory, null, 2)}\n`);

  await mkdir(outDir, { recursive: true });
  for (const [file, content] of files) {
    const target = join(outDir, file);
    await writeFile(`${target}.tmp`, content, "utf8");
    await rename(`${target}.tmp`, target);
  }
  console.log(`wrote ${files.size} files to ${outDir}`);
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
