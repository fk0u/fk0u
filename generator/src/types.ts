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
}

export interface Theme {
  readonly name: ThemeName;
  readonly bg: string;
  readonly surface: string;
  readonly border: string;
  readonly grid: string;
  readonly fg: string;
  readonly mute: string;
  readonly faint: string;
  /** Accent used for text and strokes; readable on bg. */
  readonly accent: string;
  /** Accent used for fills (bars, rings, dots). */
  readonly accentFill: string;
  /** Contribution heat ramp, level 0..4. */
  readonly heat: readonly [string, string, string, string, string];
  /** Kou symbol colours: pipe, chevron. */
  readonly logo: readonly [string, string];
}
