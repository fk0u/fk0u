import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { activity } from "./cards/activity.ts";
import { contributions } from "./cards/contributions.ts";
import { hero } from "./cards/hero.ts";
import { languages } from "./cards/languages.ts";
import { project } from "./cards/project.ts";
import { stats } from "./cards/stats.ts";
import { PROFILE, PROJECTS } from "./content.ts";
import { fetchProfile } from "./github.ts";
import { THEMES } from "./theme.ts";
import type { ProfileData, Theme, ThemeName } from "./types.ts";

const { values } = parseArgs({
  options: {
    out: { type: "string", default: "cards" },
    fixture: { type: "string" },
  },
});

const outDir = resolve(values.out);

async function readJson(path: string): Promise<ProfileData | null> {
  try {
    return JSON.parse(await readFile(path, "utf8")) as ProfileData;
  } catch {
    return null;
  }
}

async function load(): Promise<ProfileData> {
  if (values.fixture) {
    const data = await readJson(resolve(values.fixture));
    if (!data) throw new Error(`cannot read fixture ${values.fixture}`);
    return data;
  }
  const token = process.env["METRICS_TOKEN"] || process.env["GITHUB_TOKEN"];
  if (!token) throw new Error("set METRICS_TOKEN or GITHUB_TOKEN");

  const skipped = new Set<"activity" | "release">();
  const fresh = await fetchProfile({
    token,
    login: PROFILE.login,
    releaseRepo: PROFILE.releaseRepo,
    now: new Date(),
    warn: (message) => {
      console.warn(`warn: ${message}`);
      if (message.startsWith("activity")) skipped.add("activity");
      if (message.startsWith("release")) skipped.add("release");
    },
  });
  if (skipped.size === 0) return fresh;

  // Keep the last good values for optional parts rather than showing a gap.
  const previous = await readJson(join(outDir, "data.json"));
  if (!previous) return fresh;
  return {
    ...fresh,
    activity: skipped.has("activity") ? previous.activity : fresh.activity,
    release: skipped.has("release") ? previous.release : fresh.release,
  };
}

type Render = (data: ProfileData, t: Theme) => string;

const CARDS: ReadonlyArray<readonly [string, Render]> = [
  ["hero", hero],
  ["stats", stats],
  ["contributions", contributions],
  ["languages", languages],
  ["activity", activity],
  ...PROJECTS.map((card) => [`project-${card.slug}`, (d: ProfileData, t: Theme) => project(card, d, t)] as const),
];

async function main(): Promise<void> {
  const data = await load();
  // Render everything in memory first, so a crash never leaves half-written cards.
  const files = new Map<string, string>();
  for (const [name, render] of CARDS) {
    for (const theme of Object.keys(THEMES) as ThemeName[]) {
      files.set(`${name}-${theme}.svg`, render(data, THEMES[theme]));
    }
  }
  files.set("data.json", `${JSON.stringify(data, null, 2)}\n`);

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
