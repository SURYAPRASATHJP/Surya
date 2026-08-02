# Surya - Personal Portfolio

A personal portfolio site: projects, writing, résumé and a way to get in touch.
Built with Next.js 15 and TypeScript, with content managed in Sanity (a hosted
content editor - you write posts and projects in a web form instead of in code).

Full spec and phased build plan live in `../PROJECT_SPEC.md`.
A file-by-file map of the codebase lives in `docs/INDEX.md`.

## Status

**Phase 2 complete.** Every public page is built and renders real content:
home, projects, project detail, blog, blog post, about, résumé and contact.

Not built yet:

- `/chat` - the question-answering chatbot. The page exists and says it isn't
  live yet.
- `/admin` - the owner's metrics dashboard. Placeholder only.

Both arrive in Phase 3.

## It runs with no configuration at all

This is the important thing to know before setting anything up.

With an empty `.env.local` - no accounts, no API keys, nothing - every page
renders completely. No error boxes, no crashes, no blank sections.

Two things make that true:

1. **Content falls back to fixtures.** Until Sanity is connected, the site
   serves the real content baked into `lib/mock-data.ts`.
2. **Every outside service is optional and independent.** GitHub, the blog
   feeds, email notifications and analytics each check whether they're
   configured. If one isn't - or if it's configured but currently broken - that
   section quietly shows less, and the rest of the page is unaffected. A dead
   service can never take a page down.

Adding credentials adds capability. It is never required to get a working site.

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## What each page does

| Route | What's there |
|---|---|
| `/` | Headline claim, portrait, proof line, GitHub activity, featured projects, "what I'm looking for" |
| `/projects` | All projects, filterable by category, sortable three ways, grid or list |
| `/projects/[slug]` | One project written up as a case study, including measured results where they exist |
| `/blog` | Own posts and syndicated posts (Medium/Substack) in one date-sorted list |
| `/blog/[slug]` | A full post, own posts only - syndicated posts link straight to where they were published |
| `/about` | Bio, capabilities, toolbox, career timeline |
| `/resume` | Résumé download |
| `/contact` | Contact form, direct email, phone, LinkedIn, recruiter FAQ |
| `/chat` | Placeholder - chatbot not live |
| `/studio` | Sanity content editor (not linked from the site) |
| `/admin` | Placeholder - dashboard not built (not linked, and blocked from search engines) |

Every page also carries a footer strip with the email-copy button and the
résumé link, so the way to get in touch is never more than one screen away.

## Phase 2 features in detail

### Unified blog feed

`/blog` merges posts written in Sanity with posts pulled from a Medium and/or
Substack RSS feed (RSS is a standard format blogging platforms publish so other
sites can read their posts). Everything is sorted newest-first in one list.

- Syndicated posts carry a **source badge** ("Medium ↗", "Substack ↗") and open
  in a new tab. Own posts have no badge and open on this site. The rule a
  reader learns: badge means it opens elsewhere.
- **Reading time** is shown for own posts only. Syndicated feeds only give us
  an excerpt, not the full text, so any reading-time estimate for them would be
  a guess.
- Sanity wins ties. If the same URL appears both as a curated Sanity post and
  in an RSS feed, only the curated version is shown.
- If a feed is slow, down or returns broken data, the page still renders - it
  just shows fewer posts, and the problem is written to the server log.

### GitHub activity

The home page shows recent GitHub work, in one of three forms depending on what
the code can actually get:

1. **With `GITHUB_TOKEN` set** - a 30-day contribution strip with real
   day-by-day counts.
2. **With `GITHUB_USERNAME` but no token** - a list of recent public activity
   (last 90 days), no daily chart.
3. **With neither** - the section doesn't appear.

The daily chart deliberately isn't drawn in form 2. Only GitHub's authenticated
API returns per-day counts, and drawing a zero-filled 30-day grid would be
making a claim about the account that nobody measured.

### Project case studies

Project detail pages are structured as case studies. Where a project has
measured results recorded in Sanity, those render as a highlighted "Result"
block. Projects without measured results simply don't show that section -
no empty panel, no placeholder.

### Filters that don't dead-end

Filtering `/projects` down to nothing shows a "no projects match" state with a
reset link. The reset drops only the category filter - the chosen sort order
and grid/list view are kept.

All filter state lives in the URL, and filtering happens on the server. The
page works correctly with JavaScript turned off, and a filtered view can be
bookmarked or shared.

## Connecting Sanity

Sanity is where the site's content is written and edited.

1. Create a project at sanity.io and note the project ID.
2. Fill `NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET` in `.env.local`.
3. Set `NEXT_PUBLIC_USE_MOCK_DATA=false`.
4. Visit http://localhost:3000/studio to add content.

Until step 3, the site serves the fixture content in `lib/mock-data.ts`.

## Optional integrations

All of these are off by default and each one is independent. `.env.example`
documents every variable with notes on where to get it and what it costs - all
are free.

| Integration | Variables | Turns on |
|---|---|---|
| GitHub | `GITHUB_USERNAME`, `GITHUB_TOKEN` | Activity strip and repo list on `/` |
| Medium | `MEDIUM_RSS_URL` | Medium posts in the `/blog` feed |
| Substack | `SUBSTACK_RSS_URL` | Substack posts in the `/blog` feed |
| Email alerts | `RESEND_API_KEY`, `CONTACT_NOTIFY_EMAIL`, `CONTACT_FROM_EMAIL` | Email on each contact form submission |
| Submission storage | `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Contact submissions saved to a database |
| Analytics | `NEXT_PUBLIC_UMAMI_WEBSITE_ID`, `NEXT_PUBLIC_UMAMI_SCRIPT_URL` | Privacy-friendly visitor stats |

Note on the contact form: email and storage are separate. With neither set, the
form still validates input and returns success to the visitor - it just doesn't
send or save anything. Set at least one before relying on it in production.

### A note on the GitHub token

Use a **classic personal access token with zero scopes ticked**, or a
fine-grained token limited to public repositories. That is enough for
everything this site does.

**Do not grant `read:user`.** With that permission, GitHub's contribution API
starts including private contribution counts - which would then be rendered
publicly on the portfolio.

The token is used on every GitHub call, even ones that don't strictly need it.
Unauthenticated GitHub requests are limited to 60 per hour **per IP address**,
and Vercel's free tier routes outbound traffic through shared, rotating IPs -
so that 60 is shared with whatever else is running on the same address. With a
token, the limit is 5,000 per hour and belongs to this project alone.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server on http://localhost:3000 |
| `npm run build` | Production build |
| `npm run start` | Serve a production build locally |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check, no output files |
| `npm run test` | Unit tests (Vitest), one pass |
| `npm run test:watch` | Unit tests, re-running on file changes |
| `npm run test:e2e` | Browser tests (Playwright) - **see below** |

**`test:e2e` has nothing to run yet.** Playwright is installed and the script
is wired up, but there are no browser test specs and no Playwright config file
in the repo. Treat end-to-end coverage as zero until specs exist.

Unit tests are real and do cover the Phase 2 work - the GitHub fetchers, RSS
parsing, blog feed merging, project filters, contact validation, SEO builders
and several components. They live next to the code they test (`*.test.ts`),
not in a separate folder.

There is no `seed` or `ingest` script. Both were removed because they pointed
at files that never existed. `ingest` returns in Phase 3 as part of the
chatbot work.

## Structure

```
app/            Routes (App Router). Server components by default.
components/     UI, grouped by feature: layout/, hero/, home/, github/,
                projects/, contact/, ui/, seo/, analytics/
lib/            Types, GROQ queries, Sanity client, fixtures, and the
                GitHub / RSS / blog-feed logic
sanity/         Content schemas, Studio layout, env resolution
supabase/       Database migrations
docs/           INDEX.md (codebase map) and build plans
public/         Static assets
```

## Continuous integration

Every push to `main` and every pull request runs lint, typecheck, unit tests
and a production build via GitHub Actions, all against the fixture content so
CI never needs real credentials. There is no end-to-end test step, because
there are no end-to-end tests.

## Conventions

- TypeScript only. No `.js` in `app/`, `lib/`, `components/`.
- All GROQ queries live in `lib/queries.ts`, never inline in components.
- Light and dark themes, toggled in the header. Theme stored as `data-theme="dark"` or `"light"` on `<html>`, with `prefers-color-scheme` fallback for first paint and no-JS.
- Minimal animation. Entrance fades and hover lifts only, and every effect has
  a reduced-motion fallback for visitors who've asked their device to limit
  animation.
- `/studio` and `/admin` are never linked from the public site.
- Nothing displayed publicly is hardcoded in the page files - it comes from
  Sanity or from an API.
