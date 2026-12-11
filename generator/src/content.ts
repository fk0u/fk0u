/**
 * Hand-written copy for the cards. Live numbers come from the GitHub API;
 * everything here is the owner's own wording and stays put between runs.
 */

export const PROFILE = {
  login: "fk0u",
  name: "Al-Ghani Desta Setyawan",
  brand: "KOU",
  site: "kousozo.tech",
  location: "Samarinda, ID",
  tz: "GMT+8",
  roles: ["Full-Stack Software Engineer", "UI/UX Designer", "Creative Tech Lead"],
  tagline: "shipping systems real businesses run on",
  now: [
    { label: "Software Engineer", at: "Alenkosa" },
    { label: "Founder", at: "Litexly" },
    { label: "Creator", at: "ONCE" },
    { label: "CSE student", at: "UMKT" },
  ],
  releaseRepo: "once-home",
} as const;

export interface OpenSourceCard {
  readonly kind: "repo";
  readonly slug: string; // file name
  readonly repo: string; // repo name under the login
  readonly title: string;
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
    badge: "OPEN SOURCE · CREATOR",
    blurb: ["Ad-free live-TV launcher and app on 7 platforms.", "Smooth on 1 GB RAM TV sticks, one-tap phone pairing."],
    tags: ["Kotlin", "Compose", "Node.js"],
    withRelease: true,
  },
  {
    kind: "client",
    slug: "istana",
    title: "Istana Laundry ERP",
    badge: "CLIENT · ALENKOSA · LIVE",
    blurb: ["POS, production, inventory, payroll, CRM and", "double-entry accounting for a 5-branch laundry."],
    tags: ["Laravel", "MySQL", "Docker"],
    metrics: [
      { value: "5", label: "branches" },
      { value: "8", label: "roles" },
      { value: "3,600+", label: "customers migrated" },
    ],
  },
  {
    kind: "client",
    slug: "isms",
    title: "ISMS Galangan",
    badge: "CLIENT · ALENKOSA · LIVE",
    blurb: ["Shipyard management for PT Syukur Bersaudara:", "BoQ, BOM, PR to PO, warehouse, drydock."],
    tags: ["React 19", "TypeScript", "Fastify"],
    metrics: [
      { value: "14", label: "roles" },
      { value: "5", label: "stages" },
      { value: "RT", label: "sync" },
    ],
  },
  {
    kind: "repo",
    slug: "aortalink",
    repo: "AortaLink",
    title: "AortaLink",
    badge: "OPEN SOURCE · HEALTH",
    blurb: ["Personal health record for hypertension on", "HL7 FHIR R4, offline-first, on-device ML."],
    tags: ["React 19", "TypeScript", "Dexie"],
    metrics: [{ value: "FHIR R4", label: "HL7 standard" }],
  },
  {
    kind: "repo",
    slug: "classpause",
    repo: "classpause",
    title: "ClassPause",
    badge: "STACK 2026 · SEMIFINALIST",
    blurb: ["A class with no word from the lecturer becomes", "a 15-minute learning module. 48 students surveyed."],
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
    badge: "OPEN SOURCE · BUILDING",
    blurb: ["Code knowledge graph for AI coding agents,", "built with Indonesian and ASEAN teams in mind."],
    tags: ["AI agents", "Graph"],
  },
];
