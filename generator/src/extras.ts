import type { ContributionDay, Deltas, ProfileData, Snapshot, Weather } from "./types.ts";

/** Samarinda, East Kalimantan. */
const LAT = -0.5022;
const LON = 117.1536;

interface OpenMeteo {
  current?: { time?: string; temperature_2m?: number; weather_code?: number; relative_humidity_2m?: number };
}

/** Current weather from Open-Meteo (free, no key). */
export async function fetchWeather(now: Date): Promise<Weather> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}` +
    `&current=temperature_2m,weather_code,relative_humidity_2m&timezone=Asia%2FMakassar`;
  const res = await fetch(url, { signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw new Error(`open-meteo ${res.status}`);
  const body = (await res.json()) as OpenMeteo;
  const c = body.current;
  if (c?.temperature_2m === undefined || c.weather_code === undefined) throw new Error("open-meteo: no current data");
  return {
    tempC: Math.round(c.temperature_2m),
    code: c.weather_code,
    humidity: Math.round(c.relative_humidity_2m ?? 0),
    at: now.toISOString(),
  };
}

export type Sky = "clear" | "partly" | "cloudy" | "fog" | "rain" | "storm";

/** WMO weather code to a plain word and a sky kind for the icon. */
export function describeWeather(code: number): { label: string; sky: Sky } {
  if (code === 0) return { label: "Clear", sky: "clear" };
  if (code <= 2) return { label: "Partly cloudy", sky: "partly" };
  if (code === 3) return { label: "Cloudy", sky: "cloudy" };
  if (code === 45 || code === 48) return { label: "Foggy", sky: "fog" };
  if (code >= 95) return { label: "Thunderstorm", sky: "storm" };
  if (code >= 51) return { label: "Rain", sky: "rain" };
  return { label: "Cloudy", sky: "cloudy" };
}

export function witaDate(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Makassar" }).format(d);
}

const KEEP_DAYS = 120;

/** Adds or replaces today's snapshot and keeps the newest KEEP_DAYS days. */
export function updateHistory(history: readonly Snapshot[], data: ProfileData): Snapshot[] {
  const today = witaDate(new Date(data.generatedAt));
  const snap: Snapshot = {
    date: today,
    stars: data.totalStars,
    followers: data.followers,
    downloads: data.release?.downloads ?? null,
  };
  return [...history.filter((h) => h.date !== today), snap]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-KEEP_DAYS);
}

function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);
}

/** Week-over-week change against the newest snapshot that is at least 7 days old (or the oldest one). */
export function computeDeltas(history: readonly Snapshot[], data: ProfileData): Deltas {
  const today = witaDate(new Date(data.generatedAt));
  const older = history.filter((h) => daysBetween(h.date, today) >= 1);
  const base = [...older].reverse().find((h) => daysBetween(h.date, today) >= 7) ?? older[0] ?? null;
  const thisWeek = lastDays(data.contributions.days, 7);
  if (!base) return { stars: null, followers: null, downloads: null, thisWeek };
  return {
    stars: data.totalStars - base.stars,
    followers: data.followers - base.followers,
    downloads:
      data.release && base.downloads !== null ? data.release.downloads - base.downloads : null,
    thisWeek,
  };
}

function lastDays(days: readonly ContributionDay[], n: number): number {
  return days.slice(-n).reduce((a, d) => a + d.count, 0);
}
