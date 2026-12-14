export type ThemeName = "dark" | "light";

export interface Language {
  readonly name: string;
  readonly color: string;
  readonly bytes: number;
}

export interface RepoInfo {
  readonly name: string;
  readonly description: string | null;
  readonly url: string;
  readonly stars: number;
  readonly forks: number;
  readonly pushedAt: string;
  readonly isFork: boolean;
  readonly isArchived: boolean;
  readonly language: { readonly name: string; readonly color: string } | null;
}

export type ContributionLevel = 0 | 1 | 2 | 3 | 4;

export interface ContributionDay {
  readonly date: string; // YYYY-MM-DD
  readonly count: number;
  readonly level: ContributionLevel;
}

export type ActivityKind = "push" | "release" | "create" | "pr" | "issue" | "star" | "fork";

export interface ActivityItem {
  readonly kind: ActivityKind;
  readonly repo: string;
  readonly detail: string;
  readonly at: string; // ISO timestamp
}

export interface ReleaseInfo {
  readonly repo: string;
  readonly tag: string;
  readonly publishedAt: string;
  readonly downloads: number;
  readonly releaseCount: number;
}

export interface Contributions {
  readonly total: number;
  readonly commits: number;
  readonly pullRequests: number;
  readonly issues: number;
  readonly reviews: number;
  readonly restricted: number;
  readonly days: readonly ContributionDay[];
}

export interface Streak {
  readonly current: number;
  readonly longest: number;
}

export interface ProfileData {
  readonly generatedAt: string;
  readonly login: string;
  readonly name: string;
  readonly followers: number;
  readonly publicRepos: number;
  readonly totalStars: number;
  readonly totalForks: number;
  readonly contributions: Contributions;
  readonly streak: Streak;
  readonly languages: readonly Language[];
  readonly repos: readonly RepoInfo[];
  readonly activity: readonly ActivityItem[];
  readonly release: ReleaseInfo | null;
  readonly weather: Weather | null;
}

/** What the cards render from: the fetched profile plus derived numbers. */
export interface CardData extends ProfileData {
  readonly deltas: Deltas;
}

export interface Theme {
  readonly name: ThemeName;
  readonly page: string;
  readonly panel: string;
  readonly panelAlt: string;
  readonly border: string;
  readonly text: string;
  readonly sub: string;
  readonly faint: string;
  readonly brand: string;
  readonly brandDeep: string;
  readonly onBrand: string;
  /** Module header bar: a soft tint, not a solid brand block. */
  readonly headTop: string;
  readonly headBottom: string;
  readonly headText: string;
  readonly headSub: string;
  /** Lime accent, as a soft gradient with an edge colour. */
  readonly limeTop: string;
  readonly limeBottom: string;
  readonly limeEdge: string;
  readonly link: string;
  readonly up: string;
  readonly down: string;
  readonly lime: string;
  readonly onLime: string;
  readonly gold: string;
  readonly silver: string;
  /** Contribution heat ramp, level 0..4. */
  readonly heat: readonly [string, string, string, string, string];
  /** Kou symbol colours: pipe, chevron. */
  readonly logo: readonly [string, string];
  readonly shadow: string;
}

export interface Weather {
  readonly tempC: number;
  readonly code: number;
  readonly humidity: number;
  readonly at: string;
}

/** One snapshot a day, kept in cards/history.json, used for week-over-week changes. */
export interface Snapshot {
  readonly date: string; // YYYY-MM-DD, WITA
  readonly stars: number;
  readonly followers: number;
  readonly downloads: number | null;
}

export interface Deltas {
  readonly stars: number | null;
  readonly followers: number | null;
  readonly downloads: number | null;
  /** Contributions in the last 7 days, straight from the calendar. */
  readonly thisWeek: number;
}
