/**
 * Hand-written copy for the cards. Live numbers come from the GitHub API and Open-Meteo;
 * everything here is the owner's own wording and stays put between runs.
 */

export const PROFILE = {
  login: "fk0u",
  name: "Al-Ghani Desta Setyawan",
  short: "Ghani",
  brand: "kou",
  site: "kousozo.tech",
  email: "hello@kousozo.tech",
  location: "Samarinda, Indonesia",
  tz: "GMT+8",
  roles: ["Full-Stack Software Engineer", "UI/UX Designer", "Creative Tech Lead"],
  tagline: "I build software that real businesses run on.",
  about: [
    "Full-stack and mobile engineer from Samarinda. I own the whole path:",
    "requirements, UI/UX in Figma, frontend, backend, database and",
    "deployment, then I look after it in production.",
  ],
  facts: [
    { value: "~50", label: "client projects" },
    { value: "2", label: "systems in production" },
    { value: "7", label: "platforms for ONCE" },
  ],
  searches: ["full-stack engineer in samarinda", "who built ONCE live tv", "hire a ui/ux designer", "is kou free for a new project?"],
  /** Shown under the search box when the last query comes round: a small easter egg. */
  searchAnswer: "Yes! Say hi at hello@kousozo.tech",
  releaseRepo: "once-home",
} as const;

/** Display names for repos in the news feed. */
export const REPO_NAMES: Readonly<Record<string, string>> = {
  "once-home": "ONCE",
  aortalink: "AortaLink",
  classpause: "ClassPause",
  ruas: "Ruas",
  "pos-crm-saas": "QLon",
  "sipper-ti": "Permitly",
};

export const NOW: readonly { readonly group: string; readonly name: string; readonly status: string }[] = [
  { group: "Work", name: "Alenkosa", status: "Software Engineer, client systems" },
  { group: "Ventures", name: "Litexly", status: "Founder, formerly Kiloux Digital Agency" },
  { group: "Open source", name: "ONCE", status: "Creator and lead maintainer" },
  { group: "Campus", name: "UMKT", status: "CSE student, international class" },
];

export type Medal = "gold" | "silver" | "finalist" | "star";

export const AWARDS: readonly { readonly year: string; readonly medal: Medal; readonly title: string; readonly sub: string }[] = [
  { year: "2026", medal: "finalist", title: "Finalist, LKS Web Technology", sub: "East Kalimantan, provincial" },
  { year: "2026", medal: "silver", title: "2nd place, university web competition", sub: "Masta Maba UMKT, with Nyala" },
  { year: "2026", medal: "finalist", title: "Semifinalist and team lead, STACK 2026", sub: "National hackathon, GDGoC ITB" },
  { year: "2025", medal: "silver", title: "2nd place, LKS Web Technologies", sub: "Samarinda city" },
  { year: "2025", medal: "star", title: "Internship score 100/100", sub: "PT Duta Meta Graha" },
  { year: "2024", medal: "silver", title: "2nd place, Creative Content Competition", sub: "Bank Indonesia East Kalimantan" },
  { year: "2024", medal: "gold", title: "1st place, Web Design", sub: "Classmeet SenTech in Borneo" },
  { year: "2024", medal: "finalist", title: "National top 200, Ruangguru Science", sub: "Biology" },
];

export const CERTS = "60+ certifications, incl. BNSP Junior Programmer and AWS Academy · TOEIC 600";

export const TOOLBOX: readonly { readonly group: string; readonly items: readonly string[] }[] = [
  { group: "Build", items: ["TypeScript", "Next.js", "React", "Laravel", "Flutter", "Kotlin"] },
  { group: "Data", items: ["Supabase", "PostgreSQL", "MySQL", "MongoDB"] },
  { group: "Ship", items: ["Docker", "Vercel", "AWS", "GitHub Actions"] },
  { group: "Design", items: ["Figma", "Design systems", "Motion", "Prototyping"] },
];

export const PROCESS: readonly { readonly title: string; readonly sub: string }[] = [
  { title: "Written quote", sub: "scope, cost, schedule" },
  { title: "50% deposit", sub: "to book the slot" },
  { title: "Design sign-off", sub: "in Figma first" },
  { title: "Preview link", sub: "watch it come alive" },
  { title: "Handover", sub: "30-day bug warranty" },
];

export interface OpenSourceCard {
  readonly kind: "repo";
  readonly slug: string; // file name
  readonly repo: string; // repo name under the login
  readonly title: string;
  readonly category: string;
  readonly badge: string;
  readonly blurb: readonly [string, string];
  readonly tags: readonly string[];
  /** Show the release tag and total downloads from the release repo. */
  readonly withRelease?: boolean;
  /** Fixed facts shown before live numbers, for repos whose story is not their star count. */
  readonly metrics?: readonly { readonly value: string; readonly label: string }[];
}

export interface ClientCard {
  readonly kind: "client";
  readonly slug: string;
  readonly title: string;
  readonly category: string;
  readonly badge: string;
  readonly blurb: readonly [string, string];
  readonly tags: readonly string[];
  readonly metrics: readonly { readonly value: string; readonly label: string }[];
}

export type ProjectCard = OpenSourceCard | ClientCard;

export const PROJECTS: readonly ProjectCard[] = [
  {
    kind: "repo",
    slug: "once",
    repo: "once-home",
    title: "ONCE",
    category: "Open source › Entertainment",
    badge: "CREATOR",
    blurb: ["Ad-free live-TV launcher and app on 7 platforms.", "Smooth on 1 GB RAM TV sticks, one-tap pairing."],
    tags: ["Kotlin", "Compose", "Node.js"],
    withRelease: true,
  },
  {
    kind: "client",
    slug: "istana",
    title: "Istana Laundry ERP",
    category: "Client work › Alenkosa",
    badge: "LIVE",
    blurb: ["POS, production, inventory, payroll, CRM and", "double-entry accounting for a 5-branch laundry."],
    tags: ["Laravel", "MySQL", "Docker"],
    metrics: [
      { value: "5", label: "branches" },
      { value: "8", label: "roles" },
      { value: "3,600+", label: "customers moved" },
    ],
  },
  {
    kind: "client",
    slug: "isms",
    title: "ISMS Galangan",
    category: "Client work › Alenkosa",
    badge: "LIVE",
    blurb: ["Shipyard management for PT Syukur Bersaudara:", "BoQ, BOM, PR to PO, warehouse, drydock."],
    tags: ["React 19", "TypeScript", "Fastify"],
    metrics: [
      { value: "14", label: "roles" },
      { value: "5", label: "stages" },
      { value: "Real time", label: "sync" },
    ],
  },
  {
    kind: "repo",
    slug: "aortalink",
    repo: "AortaLink",
    title: "AortaLink",
    category: "Open source › Health",
    badge: "OPEN SOURCE",
    blurb: ["Personal health record for hypertension on", "HL7 FHIR R4, offline-first, on-device ML."],
    tags: ["React 19", "TypeScript", "Dexie"],
    metrics: [{ value: "FHIR R4", label: "HL7 standard" }],
  },
  {
    kind: "repo",
    slug: "classpause",
    repo: "classpause",
    title: "ClassPause",
    category: "Hackathon › STACK 2026",
    badge: "SEMIFINALIST",
    blurb: ["A class with no word from the lecturer becomes", "a 15-minute learning module."],
    tags: ["Next.js", "TypeScript", "PWA"],
    metrics: [
      { value: "48", label: "students surveyed" },
      { value: "9", label: "campuses" },
    ],
  },
  {
    kind: "repo",
    slug: "ruas",
    repo: "ruas",
    title: "Ruas",
    category: "Open source › AI tools",
    badge: "BUILDING",
    blurb: ["Code knowledge graph for AI coding agents,", "built with Indonesian and ASEAN teams in mind."],
    tags: ["AI agents", "Graph"],
  },
];
