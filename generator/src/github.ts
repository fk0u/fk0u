import type {
  ActivityItem,
  ContributionDay,
  ContributionLevel,
  Language,
  ProfileData,
  ReleaseInfo,
  RepoInfo,
  Streak,
} from "./types.ts";

const API = "https://api.github.com";

export class GitHubError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
    this.name = "GitHubError";
  }
}

interface Client {
  readonly token: string;
}

function headers(c: Client): Record<string, string> {
  return {
    Authorization: `Bearer ${c.token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "fk0u-profile-cards",
  };
}

async function rest<T>(c: Client, path: string): Promise<T> {
  const res = await fetch(`${API}${path}`, { headers: headers(c), signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new GitHubError(`GET ${path} -> ${res.status}`, res.status);
  return (await res.json()) as T;
}

async function graphql<T>(c: Client, query: string, variables: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${API}/graphql`, {
    method: "POST",
    headers: { ...headers(c), "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new GitHubError(`GraphQL -> ${res.status}`, res.status);
  const body = (await res.json()) as { data?: T; errors?: readonly { message: string }[] };
  if (body.errors?.length) throw new GitHubError(`GraphQL: ${body.errors.map((e) => e.message).join("; ")}`, 200);
  if (!body.data) throw new GitHubError("GraphQL: empty response", 200);
  return body.data;
}

/* ---------- GraphQL shapes (only the fields we ask for) ---------- */

interface GqlRepo {
  name: string;
  description: string | null;
  url: string;
  stargazerCount: number;
  forkCount: number;
  pushedAt: string | null;
  isFork: boolean;
  isArchived: boolean;
  primaryLanguage: { name: string; color: string | null } | null;
  languages: { edges: { size: number; node: { name: string; color: string | null } }[] };
}

interface GqlUser {
  user: {
    name: string | null;
    login: string;
    followers: { totalCount: number };
    repositories: {
      totalCount: number;
      pageInfo: { hasNextPage: boolean; endCursor: string | null };
      nodes: GqlRepo[];
    };
    contributionsCollection?: {
      totalCommitContributions: number;
      totalPullRequestContributions: number;
      totalIssueContributions: number;
      totalPullRequestReviewContributions: number;
      restrictedContributionsCount: number;
      contributionCalendar: {
        totalContributions: number;
        weeks: { contributionDays: { date: string; contributionCount: number; contributionLevel: string }[] }[];
      };
    };
  } | null;
}

const REPO_FIELDS = `
  name description url stargazerCount forkCount pushedAt isFork isArchived
  primaryLanguage { name color }
  languages(first: 10, orderBy: { field: SIZE, direction: DESC }) { edges { size node { name color } } }
`;

const FIRST_PAGE = `
query($login: String!) {
  user(login: $login) {
    name login
    followers { totalCount }
    repositories(first: 100, ownerAffiliations: OWNER, privacy: PUBLIC, orderBy: { field: PUSHED_AT, direction: DESC }) {
      totalCount pageInfo { hasNextPage endCursor } nodes { ${REPO_FIELDS} }
    }
    contributionsCollection {
      totalCommitContributions totalPullRequestContributions totalIssueContributions
      totalPullRequestReviewContributions restrictedContributionsCount
      contributionCalendar { totalContributions weeks { contributionDays { date contributionCount contributionLevel } } }
    }
  }
}`;

const NEXT_PAGE = `
query($login: String!, $after: String!) {
  user(login: $login) {
    name login
    followers { totalCount }
    repositories(first: 100, after: $after, ownerAffiliations: OWNER, privacy: PUBLIC, orderBy: { field: PUSHED_AT, direction: DESC }) {
      totalCount pageInfo { hasNextPage endCursor } nodes { ${REPO_FIELDS} }
    }
  }
}`;

const LEVELS: Readonly<Record<string, ContributionLevel>> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

const FALLBACK_LANG_COLOR = "#8b978e";

function toRepo(r: GqlRepo): RepoInfo {
  return {
    name: r.name,
    description: r.description,
    url: r.url,
    stars: r.stargazerCount,
    forks: r.forkCount,
    pushedAt: r.pushedAt ?? new Date(0).toISOString(),
    isFork: r.isFork,
    isArchived: r.isArchived,
    language: r.primaryLanguage
      ? { name: r.primaryLanguage.name, color: r.primaryLanguage.color ?? FALLBACK_LANG_COLOR }
      : null,
  };
}

/** Languages that describe markup or generated files rather than code written by hand. */
const IGNORED_LANGUAGES = new Set(["HTML", "CSS", "SCSS", "Jupyter Notebook", "Makefile", "Batchfile", "Procfile", "Blade", "Hack"]);

function aggregateLanguages(repos: readonly GqlRepo[]): Language[] {
  const map = new Map<string, Language>();
  for (const r of repos) {
    if (r.isFork) continue;
    for (const e of r.languages.edges) {
      if (IGNORED_LANGUAGES.has(e.node.name)) continue;
      const prev = map.get(e.node.name);
      map.set(e.node.name, {
        name: e.node.name,
        color: e.node.color ?? FALLBACK_LANG_COLOR,
        bytes: (prev?.bytes ?? 0) + e.size,
      });
    }
  }
  return [...map.values()].sort((a, b) => b.bytes - a.bytes);
}

export function computeStreak(days: readonly ContributionDay[], today: string): Streak {
  let longest = 0;
  let run = 0;
  for (const d of days) {
    run = d.count > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  // Current streak counts back from today; a quiet "today" doesn't break it yet.
  let current = 0;
  const past = days.filter((d) => d.date <= today);
  for (let i = past.length - 1; i >= 0; i -= 1) {
    const d = past[i];
    if (!d) break;
    if (d.count > 0) current += 1;
    else if (d.date === today && current === 0) continue;
    else break;
  }
  return { current, longest };
}

/* ---------- REST: events and releases ---------- */

interface RestEvent {
  type: string;
  created_at: string;
  repo: { name: string };
  payload: {
    size?: number;
    distinct_size?: number;
    ref_type?: string;
    action?: string;
    release?: { tag_name?: string };
    pull_request?: { merged?: boolean };
  };
}

function toActivity(e: RestEvent, login: string): ActivityItem | null {
  const repo = e.repo.name.startsWith(`${login}/`) ? e.repo.name.slice(login.length + 1) : e.repo.name;
  const at = e.created_at;
  switch (e.type) {
    case "PushEvent": {
      // Since Oct 2025 the Events API no longer reports commit counts on pushes.
      const n = e.payload.distinct_size ?? e.payload.size;
      if (n === 0) return null;
      return { kind: "push", repo, detail: n === undefined ? "Pushed to" : `Pushed ${n} commit${n === 1 ? "" : "s"} to`, at };
    }
    case "ReleaseEvent":
      return e.payload.action === "published"
        ? { kind: "release", repo, detail: `Released ${e.payload.release?.tag_name ?? "a new version"} of`, at }
        : null;
    case "CreateEvent":
      return e.payload.ref_type === "repository" ? { kind: "create", repo, detail: "Created", at } : null;
    case "PullRequestEvent": {
      const action = e.payload.action === "closed" && e.payload.pull_request?.merged ? "merged" : e.payload.action;
      return action === "opened" || action === "merged" ? { kind: "pr", repo, detail: `${action === "merged" ? "Merged" : "Opened"} a PR in`, at } : null;
    }
    case "IssuesEvent":
      return e.payload.action === "opened" ? { kind: "issue", repo, detail: "Opened an issue in", at } : null;
    case "ForkEvent":
      return { kind: "fork", repo, detail: "Forked", at };
    default:
      return null;
  }
}

/**
 * Groups repeated events (several merges or pushes to one repo) into one line with a count,
 * so the feed shows breadth, not noise. Newest first.
 */
export function collapse(items: readonly ActivityItem[]): ActivityItem[] {
  const groups = new Map<string, { item: ActivityItem; n: number }>();
  for (const item of items) {
    const verb = item.detail.split(" ")[0] ?? "";
    const key = item.kind === "release" ? `${item.kind}|${item.detail}|${item.repo}` : `${item.kind}|${verb}|${item.repo}`;
    const g = groups.get(key);
    if (!g) groups.set(key, { item, n: 1 });
    else {
      g.n += 1;
      if (item.at > g.item.at) g.item = { ...g.item, at: item.at };
    }
  }
  return [...groups.values()]
    .map(({ item, n }) => (n === 1 ? item : { ...item, detail: plural(item, n) }))
    .sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
}

function plural(item: ActivityItem, n: number): string {
  switch (item.kind) {
    case "push":
      return `Pushed ${n} times to`;
    case "pr":
      return `${item.detail.startsWith("Merged") ? "Merged" : "Opened"} ${n} PRs in`;
    case "issue":
      return `Opened ${n} issues in`;
    default:
      return item.detail;
  }
}

interface RestRelease {
  tag_name: string;
  draft: boolean;
  prerelease: boolean;
  published_at: string | null;
  assets: { download_count: number }[];
}

async function releaseInfo(c: Client, owner: string, repo: string): Promise<ReleaseInfo | null> {
  const all: RestRelease[] = [];
  for (let page = 1; page <= 5; page += 1) {
    const batch = await rest<RestRelease[]>(c, `/repos/${owner}/${repo}/releases?per_page=100&page=${page}`);
    all.push(...batch);
    if (batch.length < 100) break;
  }
  const published = all.filter((r) => !r.draft && r.published_at);
  const stable = published.find((r) => !r.prerelease) ?? published[0];
  if (!stable?.published_at) return null;
  const downloads = published.reduce((sum, r) => sum + r.assets.reduce((s, a) => s + a.download_count, 0), 0);
  return { repo, tag: stable.tag_name, publishedAt: stable.published_at, downloads, releaseCount: published.length };
}

export interface FetchOptions {
  readonly token: string;
  readonly login: string;
  readonly releaseRepo: string;
  readonly now: Date;
  readonly warn: (message: string) => void;
}

export async function fetchProfile(o: FetchOptions): Promise<ProfileData> {
  const c: Client = { token: o.token };

  const first = await graphql<GqlUser>(c, FIRST_PAGE, { login: o.login });
  const user = first.user;
  if (!user?.contributionsCollection) throw new GitHubError(`user ${o.login} not found`, 404);
  const repos: GqlRepo[] = [...user.repositories.nodes];
  let page = user.repositories.pageInfo;
  while (page.hasNextPage && page.endCursor && repos.length < 1000) {
    const next = await graphql<GqlUser>(c, NEXT_PAGE, { login: o.login, after: page.endCursor });
    if (!next.user) break;
    repos.push(...next.user.repositories.nodes);
    page = next.user.repositories.pageInfo;
  }

  const cc = user.contributionsCollection;
  const days: ContributionDay[] = cc.contributionCalendar.weeks.flatMap((w) =>
    w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount, level: LEVELS[d.contributionLevel] ?? 0 })),
  );
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Makassar" }).format(o.now);

  // Optional parts: a failure here keeps the rest of the profile fresh.
  let activity: ActivityItem[] = [];
  try {
    const events = await rest<RestEvent[]>(c, `/users/${o.login}/events/public?per_page=100`);
    activity = collapse(events.map((e) => toActivity(e, o.login)).filter((x): x is ActivityItem => x !== null)).slice(0, 7);
  } catch (err) {
    o.warn(`activity skipped: ${(err as Error).message}`);
  }
  let release: ReleaseInfo | null = null;
  try {
    release = await releaseInfo(c, o.login, o.releaseRepo);
  } catch (err) {
    o.warn(`release skipped: ${(err as Error).message}`);
  }

  const own = repos.filter((r) => !r.isFork);
  return {
    generatedAt: o.now.toISOString(),
    login: user.login,
    name: user.name ?? user.login,
    followers: user.followers.totalCount,
    publicRepos: user.repositories.totalCount,
    totalStars: own.reduce((s, r) => s + r.stargazerCount, 0),
    totalForks: own.reduce((s, r) => s + r.forkCount, 0),
    contributions: {
      total: cc.contributionCalendar.totalContributions,
      commits: cc.totalCommitContributions,
      pullRequests: cc.totalPullRequestContributions,
      issues: cc.totalIssueContributions,
      reviews: cc.totalPullRequestReviewContributions,
      restricted: cc.restrictedContributionsCount,
      days,
    },
    streak: computeStreak(days, today),
    languages: aggregateLanguages(repos).slice(0, 8),
    repos: repos.map(toRepo),
    activity,
    release,
    weather: null,
  };
}
