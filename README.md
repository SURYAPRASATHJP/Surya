# Surya — Personal Portfolio

Next.js 14 portfolio with a Sanity CMS backend and a RAG chatbot.
Full spec and phased build plan live in `../PROJECT_SPEC.md`.

## Status

**Phase 0 complete.** Scaffold, design tokens, Sanity schemas, mock-backed data
layer, layout shell and route stubs are in place. Phases 1–4 are pending.

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. The site runs on fixture content
(`lib/mock-data.ts`) until Sanity is provisioned — no credentials needed.

## Connecting Sanity

1. Create a project at sanity.io and note the project ID.
2. Fill `NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET` in `.env.local`.
3. Set `NEXT_PUBLIC_USE_MOCK_DATA=false`.
4. Visit http://localhost:3000/studio to add content.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test` | Vitest unit tests |

## Structure

```
app/            Routes (App Router). Server components by default.
components/     UI. layout/ for chrome, ui/ for primitives.
lib/            Types, GROQ queries, Sanity client, mock fixtures.
sanity/         Schemas, Studio structure, env resolution.
```

## Conventions

- TypeScript only. No `.js` in `app/`, `lib/`, `components/`.
- All GROQ queries live in `lib/queries.ts`, never inline in components.
- Fixed dark theme. No light mode, no theme toggle.
- Minimal animation. Entrance fades and hover lifts only.
- `/studio` and `/admin` are never linked from the public site.
