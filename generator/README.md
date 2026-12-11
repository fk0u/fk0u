# Profile cards generator

Builds the animated SVG cards in `../cards` from live GitHub data. Runs in GitHub Actions every 6 hours (`.github/workflows/profile-cards.yml`), and on any change to this folder.

```bash
npm ci
npm run typecheck
GITHUB_TOKEN=ghp_xxx npm run generate   # live data, writes ../cards
npm run generate:fixture                 # sample data, writes ./preview
```

- Needs Node 22.18 or newer (runs TypeScript directly, no build step).
- `METRICS_TOKEN` (optional repo secret): a token with read-only access. Adds private contribution counts; without it the workflow token is used and only public data shows.
- Copy and project blurbs live in `src/content.ts`. Everything else is fetched.
- If the activity feed or release lookup fails, the last good values from `cards/data.json` are kept. If the main query fails, nothing is overwritten.
- Every element is drawn in its final state and animations only describe where it comes from, so static viewers and `prefers-reduced-motion` still show a complete card.
