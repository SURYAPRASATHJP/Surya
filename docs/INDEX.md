# Index

Map of `Surya/` - the Next.js 15.5.22 App Router portfolio app. Read this before
grepping the tree. It's kept up to date as the codebase changes; if it looks
stale, say so.

Two products live in this one Next app: the public portfolio site (routes
under `app/`) and Sanity Studio (`/studio`), mounted as a route but configured
from `sanity/` and `sanity.config.ts` at the repo root.

**Mock-data switch:** the whole site runs on zero Sanity credentials by
default. `sanity/env.ts` exports `useMockData`, `true` unless
`NEXT_PUBLIC_USE_MOCK_DATA="false"` **and** `NEXT_PUBLIC_SANITY_PROJECT_ID` is
set. `lib/sanity.client.ts` returns `null` in mock mode; every fetcher in
`lib/queries.ts` falls back to the fixtures in `lib/mock-data.ts` whenever
that happens. Flip the env var once Sanity is actually populated.

**Known stubs (scaffolded, not built):**
- `/admin` renders `<PhasePlaceholder>` - no dashboard yet. `/chat` is no longer a stub page in that sense: it hosts the Three.js particle field and a "not answering questions yet" panel, but the RAG pipeline itself is still unbuilt.
- `certification` and `testimonial` Sanity documents have no fixture content (`mockCertifications` / `mockTestimonials` are empty arrays) - those `/about` sections simply don't render in mock mode.

**Phase 2 (shipped):** Hero with portrait, GitHub activity (calendar or events feed, with recently-pushed repo rows), proof-point metrics line, "What I'm looking for" recruiter section, unified blog feed (Sanity + Medium/Substack RSS with fallback to stale cache), and full Portable Text post rendering.

**Phase 2 hardening (2026-08-02):** Upgraded to Next.js 15.5.22 with async `params`/`searchParams` migration across dynamic routes. Hardened `lib/rss.ts` against quadratic-regex DoS with 1 MB streamed body cap and 20 KB per-field cap. Removed `export const revalidate` from `app/page.tsx` and `app/projects/page.tsx` - fetch-level `next: { revalidate }` in `lib/github.ts` now governs ISR. Added `isGitHubProfileRoot` to `lib/content.ts` to suppress per-project GitHub links while all projects point to the profile-root URL. Introduced light/dark theme toggle (stored in `localStorage`, honored at paint-time via `data-theme` HTML attribute) with accent as a green-cyan blend (`#00E5B0` dark / `#007056` light). Added `components/layout/Logo.tsx` (SPJ monogram, home link) and `components/layout/ThemeToggle.tsx`. Updated 7 component files for theme support; HeroParticleField and HeroPortrait now dark-only. Test count rose to 170 at the time of this pass (171 now - see the Tests section below for the current total).

---

## Routes - `app/`

App Router tree. Server components by default; anything interactive is called
out below as client (`"use client"`).

### app/layout.tsx
Root layout: loads JetBrains Mono + Inter via `next/font/google`, injects a no-flash theme-init script (reads `localStorage.theme` and sets `html[data-theme]` before paint), renders `<Header>`, `<Footer>`, `<Umami>` around `{children}`, and builds the site-wide `<title>` template and OG/Twitter defaults from `getSiteSettings()`.
Touch this when: fonts, global chrome, the default metadata template, or the theme contract change.
Depends on: `lib/queries.ts` (`getSiteSettings`), `lib/seo.ts` (`getSiteUrl`), `components/layout/Header.tsx`, `components/layout/Footer.tsx`, `components/analytics/Umami.tsx`, `app/globals.css`.

### app/page.tsx
Home page. Renders `<Hero>` (availability badge + one-liner + bio intro + CTAs + portrait), `<ProofLine>` (proof metrics like awards/degree count), optional "currently working on" strip, `<GitHubActivitySection>` (activity calendar or recent events + top 3 repos), featured-projects grid, and `<LookingFor>` section (role/location/start-date/work-auth for recruiters). All copy comes from `siteSettings`/`project`/GitHub data, never hardcoded JSX strings.
Touch this when: home layout, hero copy, featured-projects, or recruiter requirements change.
Depends on: `components/hero/Hero.tsx`, `components/github/GitHubActivity.tsx`, `components/home/ProofLine.tsx`, `components/ui/LookingFor.tsx`, `lib/github.ts`, `lib/queries.ts`, `lib/seo.ts`.

### app/not-found.tsx
Global 404. Static, no data fetching.

### app/robots.ts
Generates `robots.txt`. Disallows `/studio` and `/admin` explicitly (defense in depth - they're also never linked). Points at `sitemap.xml` using `NEXT_PUBLIC_SITE_URL`.

### app/sitemap.ts
Generates `sitemap.xml`: static routes plus every project and post slug from `lib/queries.ts` (`getProjectSlugs`, `getPostSlugs`).
Touch this when: a new top-level route is added - it must be added to `STATIC_ROUTES` by hand.

### app/opengraph-image.tsx
Default OG image for every route, built with `next/og`'s `ImageResponse` from `siteSettings` (name, role, one-liner, email, location). Deliberately loads no custom font (would require a network fetch at render time) and is pinned to the dark palette (social scrapers have no visitor context). Hex values are inlined since `ImageResponse` doesn't run Tailwind or read CSS custom properties. Routes needing their own card can export their own `opengraph-image.tsx` to override this fallback; none currently do.

### app/api/contact/route.ts
`POST /api/contact` - the only API route in the app. Rate-limits by IP (`lib/rate-limit.ts`, 5/min), caps raw body size before JSON-parsing it, checks a honeypot field (fake success response, no email/DB write), then validates with `lib/contact-validation.ts`. On success, fires two integrations via `Promise.allSettled` - Resend email and a Supabase insert into `admin_contact_submissions` - both **optional and independently non-fatal**: an unconfigured or failing integration can never turn into a 500 for the visitor.
Touch this when: contact form fields change, rate limit needs tuning, or a new notification channel is added.
Depends on: `lib/contact-validation.ts`, `lib/rate-limit.ts`, `resend` (dynamic import), `@supabase/supabase-js` (dynamic import), env vars `RESEND_API_KEY` / `CONTACT_NOTIFY_EMAIL` / `CONTACT_FROM_EMAIL` / `NEXT_PUBLIC_SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY`.

### app/projects/page.tsx
`/projects`. Server component: receives async `searchParams` (Next 15 pattern), awaits them, and fetches all projects (in parallel with `getGitHubActivity()`), then runs them through the pure helpers in `lib/project-filters.ts` (category filter, sort, split into featured/rest). Filtering happens server-side from whatever query string the request arrives with, so the page renders correctly with JavaScript disabled - `<ProjectControls>` (client) only rewrites the URL. No `export const revalidate` here; this route is request-rendered since it reads `searchParams`. A `<ContributionGrid>` sits at the top of the body as the first child of `.container-page`, the same container `<PageHeader>` uses, so it lines up with the "Projects" title at every width; it renders nothing without a `GITHUB_TOKEN`.
Touch this when: filter/sort behavior or the featured-vs-rest split logic changes.
Depends on: `lib/project-filters.ts`, `lib/queries.ts` (`getAllProjects`), `lib/github.ts` (`getGitHubActivity`), `components/github/ContributionGrid.tsx`, `components/projects/ProjectControls.tsx`, `components/projects/ProjectGrid.tsx`.

### app/projects/[slug]/page.tsx
Project detail page. Statically generated via `generateStaticParams` from `getProjectSlugs()`; 404s via `notFound()` for unknown slugs. Receives async `params` (Next 15 pattern) and awaits the slug. Renders tech stack, live/GitHub links (suppressed by `isGitHubProfileRoot` when URL is the profile root), and a `CreativeWork` JSON-LD block.
Depends on: `lib/queries.ts`, `lib/seo.ts` (`buildCreativeWorkSchema`), `lib/content.ts` (`isGitHubProfileRoot`), `components/seo/JsonLd.tsx`.

### app/blog/page.tsx
`/blog`. Unified feed: Sanity posts (rendered locally) merged with external Medium/Substack RSS posts (syndicated, linking out). Calls `getBlogFeed()` which gracefully handles dead feeds by serving stale cache. A feed failure never blanks the page.
Touch this when: feed URL env vars change, or the merge/sort strategy shifts.
Depends on: `lib/blog-feed.ts` (`getBlogFeed`), which wraps `lib/queries.ts` (`getAllPosts`) and `lib/rss.ts` (`getExternalPosts`).

### app/blog/[slug]/page.tsx
Individual post page, own posts only (external slugs 404 here by design - `getPostBySlug` filters `isExternal != true`). Receives async `params` (Next 15 pattern) and awaits the slug. Renders full Portable Text body with custom components (headings, blockquotes, lists, code spans with syntax highlighting, links with protocol safety). Imports `@portabletext/react` dynamically per-route (not loaded on routes that don't need it) to keep bundle cost down.
Touch this when: post styling, Portable Text schema, or link safety rules change.
Depends on: `lib/queries.ts`, `lib/seo.ts` (`buildBlogPostingSchema`), `@portabletext/react` (dynamic import).

### app/about/page.tsx
`/about`. Bio (rendered via `portableTextToParagraphs`, no `@portabletext/react` dependency), capabilities grid, skill-group "Toolbox", timeline (ordered by `order`, not date - see `lib/content.ts`), then conditionally: legacy flat skills list, certifications, testimonials (each section only renders if its data is non-empty).
Touch this when: a new About section is added, or the legacy skill list is finally retired.
Depends on: `lib/content.ts`, `lib/queries.ts` (six fetchers), `lib/seo.ts` (Person schema).

### app/resume/page.tsx
`/resume`. Single download link built from `settings.resumeUrl` (a Sanity file asset URL); shows a "upload in Studio" message when absent.

### app/contact/page.tsx
`/contact`. Direct email/phone/LinkedIn links, the `<ContactForm>`, and a recruiter FAQ list from `getFaqs()`.
Depends on: `components/contact/ContactForm.tsx`, `lib/queries.ts` (`getFaqs`, `getSiteSettings`).

### app/chat/page.tsx
`/chat`. Not wired to a chatbot yet, but no longer a placeholder card either: it mounts `<HeroCanvas>` (the Three.js particle field, moved here from the homepage) behind a "not answering questions yet" panel that points visitors to `/projects` in the meantime.
Touch this when: the RAG chatbot pipeline (embed → pgvector search → Groq completion → stream) is built. See `PROJECT_SPEC.md` and the RAG Chatbot Architecture section of `CLAUDE.md`.
Depends on: `components/hero/HeroCanvas.tsx`, `components/ui/PageHeader.tsx`, `lib/queries.ts` (`getSiteSettings`), `lib/seo.ts` (`buildRouteMetadata`).

### app/admin/page.tsx
`/admin`. **Stub** - `<PhasePlaceholder phase="Phase 3 - admin dashboard + auth middleware">`. Explicitly `robots: { index: false, follow: false }`, and never linked from `<NavLinks>`.
Touch this when: the admin dashboard (contact metrics, chatbot metrics, Groq cost, error log, Umami embed) and its auth middleware are built.

### app/studio/layout.tsx
Studio-only layout - no site `<Header>`/`<Footer>`, `robots: noindex`.

### app/studio/[[...tool]]/page.tsx
Client component (`"use client"`) that mounts Sanity's `<NextStudio>` with `sanity.config.ts`. This is the entire Studio route - a Sanity-provided catch-all, not custom UI.
Touch this when: Studio config (plugins, structure) changes in `sanity.config.ts` / `sanity/structure.ts`.

---

## Components - `components/`

### components/layout/
Site chrome, used only from `app/layout.tsx`.

- **Header.tsx** (server) - sticky nav bar; renders `<Logo>` (the SPJ monogram, home link), `<NavLinks>`, and `<ThemeToggle>`. `NAV_ITEMS` now has 6 items (including Home), intentionally excludes `/studio`, `/admin`, and `/chat`.
- **Logo.tsx** (server) - inline SVG monogram (SPJ initials) - the home link, replacing the old text wordmark.
- **ThemeToggle.tsx** (`"use client"`) - light/dark theme toggle, reads and writes `localStorage.theme`, rewrites the HTML `data-theme` attribute.
- **NavLinks.tsx** (`"use client"`) - active-link highlighting via `usePathname()`, plus the mobile hamburger menu and its open/close state. Touch this when: nav items change or the mobile menu behavior needs fixing.
- **Footer.tsx** (server) - copyright line and social links (`PLATFORM_LABEL` maps `SocialPlatform` values to display text) plus a mailto link.

### components/ui/
Small shared primitives with no data fetching of their own.

- **PageHeader.tsx** - the eyebrow/title/description banner used at the top of every non-home route.
- **PhasePlaceholder.tsx** - the "not built yet" card, currently rendered only by `/admin` (`/chat` moved to its own inline "not answering questions yet" panel and no longer uses this component). Comment flags it as temporary, to be deleted phase-by-phase (see `PROJECT_SPEC.md` section 13).
- **CopyEmail.tsx** - "Copy email to clipboard" button used in the hero and contact page.
- **LookingFor.tsx** - "What I'm looking for" recruiter section (role, location, start date, work authorization). Reads from `settings.lookingFor`; renders null if data is missing.
  Touch this when: the recruiter-facing fields in siteSettings change.
  Depends on: `lib/types.ts` (`LookingFor` type).

### components/analytics/Umami.tsx
Server component. Renders the Umami `<Script>` tag only when both `NEXT_PUBLIC_UMAMI_WEBSITE_ID` and `NEXT_PUBLIC_UMAMI_SCRIPT_URL` are set - silent no-op otherwise, so local dev and Umami-less deploys never 404 on the script.

### components/hero/
The homepage hero region and portrait, plus the particle field now used on `/chat`.

- **Hero.tsx** (server) - renders the availability badge, owner one-liner as h1, intro paragraph from bio, two CTAs (See Work + Résumé), and calls `<HeroPortrait>` in a two-column grid (text left, portrait right, portrait bleeds past bottom on lg). All data from `siteSettings`. No longer renders a particle field - that moved to `/chat` once the portrait claimed this region.
  Touch this when: hero layout, copy, or CTA order changes.
  Depends on: `components/hero/HeroPortrait.tsx`, `components/ui/CopyEmail.tsx`, `lib/content.ts` (`portableTextToParagraphs`).
- **HeroPortrait.tsx** (server) - unframed alpha-cut headshot image at `/public/headshot.webp` with a radial-gradient rim backdrop and drop shadow, both gated to dark theme. Static image, no motion, bleeds past the hero's bottom border on large screens. In dark mode, the rim is load-bearing - without it the shoulders dissolve against the dark ground. In light mode, both accent effects hide and the shoulders separate naturally.
  Touch this when: the portrait needs resizing or the rim colour/intensity changes.
  Depends on: `next/image`, `/public/headshot.webp`.
- **HeroCanvas.tsx** (`"use client"`) - thin wrapper that `next/dynamic`-imports `HeroParticleField` with `ssr: false`. Exists only so `app/chat/page.tsx`, a server component, never has to become a client component itself to mount the scene.
  Depends on: `components/hero/HeroParticleField.tsx`.
- **HeroParticleField.tsx** (`"use client"`) - Three.js particle field backdrop (180 particles, low opacity, very slow drift). Dark-only; hidden in light theme. Lives on `/chat` now, mounted via `HeroCanvas`, not on the homepage. Low particle count by design; never competes with copy on top. Animation respects `prefers-reduced-motion`.
  Depends on: `three`, no external assets.

### components/home/
Homepage-only sections.

- **ProofLine.tsx** (server) - a single-row facts display (2 cols on mobile, 4 cols on sm+) showing completed achievements: degree year, hackathon win, article count, etc. Reads from `settings.proofPoints`; renders null if empty. Values render in gold (accent-gold) to mark them as already-shipped, not future projections.
  Touch this when: the proof-metrics change or the layout needs adapting.
  Depends on: `lib/types.ts` (`ProofPoint` type).

### components/github/
GitHub data visualization and repo listing.

- **ContributionGrid.tsx** (server) - the 30-day contribution grid itself, rendered by both `/` (inside `GitHubActivitySection`) and `/projects`, so the same data can never appear in two colours on two pages. Returns `null` unless `activity.mode === "calendar"`, and callers cannot override that: only the GraphQL calendar carries daily granularity, so without a `GITHUB_TOKEN` nothing is drawn rather than a zero-filled 30 squares. Bars are accent green in three tiers plus a `line-strong` zero track, every tier measured against `--base` in both themes (see the `barTone` comment for the ratios). Height is a deliberate second, non-colour channel: a zero day is a 3px track and any day with contributions is at least 8px. Optional `label` renders an `<h2>` plus the window total; optional `className` carries outer spacing so a null render leaves no empty margin.
  Touch this when: the tier ramp, the day labels, or the grid's aria summary change. Any colour change here must be re-measured in both themes, not eyeballed.
  Depends on: `lib/types.ts` (`GitHubActivity`, `ContributionDay`).
- **ContributionGrid.test.tsx** - column count, the accent tier ramp, per-day date+count labels, the label/total header, the zero track's token and its height floor, and the three no-calendar paths that must render nothing.
- **GitHubActivity.tsx** (server) - three genuinely different renderings based on `GitHubActivity` union type: (1) `calendar` mode: `<ContributionGrid>` + top 3 recent repos; (2) `events` mode: unordered list of public events from the last 90 days (shown when auth token missing); (3) a bare recently-pushed repo list, or nothing at all, when neither calendar nor events data came back. Renders its own repo rows inline; does not delegate to a separate repo-list component.
  Touch this when: the GitHub data display looks wrong, or new fields arrive from the API.
  Depends on: `components/github/ContributionGrid.tsx`, `lib/github.ts` (activity + repos types).
- **GitHubActivity.test.tsx** - exercises all three activity modes (calendar, events, unavailable) and the repo rendering.

### components/contact/ContactForm.tsx
`"use client"`. Controlled form with inline field errors, a visually-hidden ARIA-safe honeypot (`company`, `tabIndex={-1}`, never seen by real users), and a `role="status"` live region for submit feedback. Re-runs the exact same `validateContactForm` used server-side before submitting, and only clears the form on a confirmed 200 (input is preserved on network or validation error).
Touch this when: the contact form's fields, honeypot, or client-side validation UX changes.
Depends on: `lib/contact-validation.ts`, `POST /api/contact`.

### components/projects/
The `/projects` page's interactive pieces, split cleanly into server-rendered content and one client controls bar.

- **ProjectGrid.tsx** (server) - pure presentational grid/list renderer, no state.
- **ProjectCard.tsx** (server) - each card is a native `<details>/<summary>` disclosure (not a div + click handler), so keyboard/screen-reader toggle behavior is free; CSS in `globals.css` additionally reveals the expanded panel on `:hover`/`:focus-within` as a bonus preview. The expanded panel's links are `<details>` siblings of the `<summary>`, never nested inside another `<a>`.
- **ProjectControls.tsx** (`"use client"`) - category/sort/view controls. Never filters data itself; it only reads `useSearchParams()` and writes new ones via `router.replace(..., { scroll: false })`, letting the server page re-render with the new query. This is the *only* client-interactive piece of `/projects`.
  Touch this when: a new filter/sort/view control is added - keep `PROJECT_PARAM_KEYS` in `lib/project-filters.ts` as the single source of param names so this file and the server page never drift.
- **EvaluationMetrics.tsx** (server) - displays a project's rating and other evaluation fields. Conditionally renders based on whether the data is present.
- **EvaluationMetrics.test.tsx** - tests metric display and conditional rendering.
- **ProjectsEmptyState.tsx** (server) - renders when no projects exist (e.g., all filtered out).

### components/seo/JsonLd.tsx
Renders one `<script type="application/ld+json">` block from a plain object. Uses `dangerouslySetInnerHTML` (the documented Next.js pattern for JSON-LD) but escapes `<` in the serialized JSON so a string field can never break out of the script tag.

---

## Data layer - `lib/`

### lib/types.ts
Every shared content type (`Project`, `Post`, `SiteSettings`, `SkillGroup`, `TimelineEntry`, etc.), mirroring the Sanity schemas in `sanity/schemas/`. Also owns the three display-label maps (`AVAILABILITY_LABEL`, `CATEGORY_LABEL`, `TIMELINE_TYPE_LABEL`) used across pages. **`Skill` is marked `@deprecated`** - superseded by `SkillGroup`, kept only so existing `skill` documents still render on `/about`.
Touch this when: a Sanity schema field changes shape - update the type here first, TypeScript will then point at every call site that needs updating.

### lib/queries.ts
Every GROQ query in the app, plus the fetchers that run them. `groq` is imported from the `groq` package directly (never `next-sanity` - see the file-header comment and the bundle-size note in `CLAUDE.md`'s change log). Each `getX()` fetcher calls the shared `fetchOrMock()` helper, which returns `null`/mock fixtures when `getSanityClient()` is null (mock mode) or when a live Sanity fetch throws. Exports `getAllPosts()` (for the blog feed), `getFeaturedProjects()`, `getSiteSettings()`, and others.
Touch this when: a new content type needs fetching, or a query's field selection changes. **This is the only file allowed to contain GROQ** - never inline queries in components.
Depends on: `lib/mock-data.ts`, `lib/sanity.client.ts`, `lib/types.ts`.

### lib/github.ts
Fetches GitHub activity and public repos via GitHub's REST and GraphQL APIs. Two fetchers: `getGitHubActivity()` (returns a union: calendar mode with 30 days of daily contribution counts when authenticated, or events mode with public events from the last 90 days, or unavailable when unconfigured/rate-limited) and `getGitHubRepos()` (returns up to 100 public repos sorted by `pushed_at`). Both follow the contact-route pattern: missing credentials, rate limits, or API failures degrade gracefully to "nothing to show" - they never throw or 500 a page.
  Caches at ISR boundaries: contribution calendar and events revalidate every 5 minutes; repos revalidate every hour. Warns when REST API quota is nearly exhausted.
  Touch this when: the GitHub profile username/token env vars are added, or the activity/repo display needs new fields.
  Depends on: `lib/types.ts` (GitHubActivity/GitHubRepo types), env vars `GITHUB_USERNAME`/`GITHUB_TOKEN`.

### lib/github.test.ts
Tests for `lib/github.ts`. Exercises both auth paths (token present, token absent), verifies calendar/events/unavailable renderings, and checks rate-limit handling and quota warnings.

### lib/rss.ts
Medium and Substack RSS ingestion for the unified blog feed. Fetches and parses RSS/Atom feeds, converting them to plain-text-only `ExternalPost` objects (titles, excerpts, publish dates, links). Hardened against quadratic-regex DoS: 1 MB per-feed byte cap (enforced before parsing), 20 KB per-field cap. Strips all markup to text before returning - a compromised account cannot inject HTML or scripts. One dead feed never blanks `/blog`; failures are collected in a `failures` array so `/admin` can report them, and the last known-good posts are served from an in-memory cache while the feed is down. Revalidates every hour (same cadence as repos).
  Exports `getExternalPosts()` (fetches all configured feeds, returns settled results) and `parseFeed()` (test-only: parses raw RSS/Atom XML).
  Touch this when: Medium/Substack feed URLs change, or the excerpt/text-stripping logic needs tweaking.
  Depends on: `fast-xml-parser` (XMLParser, XMLValidator), env vars `MEDIUM_RSS_URL`/`SUBSTACK_RSS_URL`.

### lib/rss.test.ts
Tests for `lib/rss.ts`. Covers feed parsing, text stripping, excerpt truncation, and stale-cache fallback when a feed fails.

### lib/blog-feed.ts
Merges Sanity posts (own, authoritative) with external RSS posts (syndicated Medium/Substack) into a single date-sorted feed. Sanity posts win if the same URL is curated in both layers (prevents duplicates). Calls `getAllPosts()` and `getExternalPosts()` in parallel, then shapes external posts to the `Post` type so both layers render identically on `/blog`.
  Exports `getBlogFeed()` (fetch and merge) and `mergeBlogFeed()` / `externalPostToPost()` (pure, testable merge logic).
  Touch this when: the deduplication strategy changes, or Sanity's post schema gains fields that external posts need to echo.
  Depends on: `lib/queries.ts`, `lib/rss.ts`, `lib/types.ts`.

### lib/blog-feed.test.ts
Tests the merged feed: identical URLs win to the curated Sanity post, date sort, external-to-Post coercion, and the two empty-input edge cases - no external posts configured, and syndicated posts present with zero Sanity posts (the mock data's current real state, since `mockPosts` is empty).

### lib/mock-data.ts
The owner's real content (not placeholder text), transcribed verbatim from `reference/Portfolio.html`: site settings, 7 projects, 6 capabilities, 7 skill groups, 4 FAQs, 11 chronological timeline entries, and 7 legacy flat `mockSkills` entries (kept only so the deprecated skill list keeps rendering). `mockTestimonials`, `mockCertifications`, and `mockPosts` are empty arrays - no source content exists yet for the first two, and the blog feed currently runs on RSS posts alone as a result. Copy is verbatim on purpose (em dashes, `·` separators are the owner's own formatting - do not "clean up" them).
Touch this when: the owner's actual bio/projects/skills change, or once Sanity is populated and these become historical seed values rather than the live source.

### lib/sanity.client.ts
Constructs (and memoizes) the Sanity client, importing `createClient` from `@sanity/client` directly rather than `next-sanity` for the same bundle-size reason as `queries.ts`. Returns `null` when `sanity/env.ts`'s `useMockData` is true - this null is the actual mock-mode switch that `fetchOrMock()` checks.

### lib/content.ts
Three small presentation helpers kept out of `queries.ts` so the data layer stays purely about fetching: `portableTextToParagraphs` (renders Portable Text block plain-text without pulling in `@portabletext/react`), `formatTimelineRange` (returns null for undated entries like "Now"/"Next", which callers fall back to `yearLabel` for), and `isGitHubProfileRoot` (returns true for profile-root URLs like `github.com/username` vs. actual repo URLs - every project in mock-data currently points to the owner's profile root as a placeholder, so callers use this to suppress the per-project GitHub link; once real per-repo URLs land, this starts returning false for them with no code change needed).

### lib/contact-validation.ts
The single source of truth for contact-form validation rules (name/email/message length limits, email regex, honeypot check), imported by both `components/contact/ContactForm.tsx` (client-side) and `app/api/contact/route.ts` (server-side) so the two layers can never drift apart.
Touch this when: form field limits or validation rules change - one edit updates both client and server behavior.

### lib/rate-limit.ts
In-memory, fixed-window rate limiter keyed by IP, used only by the contact API route. Explicitly documented as **not** correct under multiple concurrent serverless instances (each has its own counters) - an accepted tradeoff for a single-owner contact form. Swap for a shared store (Supabase table, Upstash Redis) only if abuse becomes real.

### lib/project-filters.ts
Pure, framework-free functions for `/projects`' filter/sort/view state: category filtering, three sort comparators (`top-rated`, `newest`, `alphabetical`), and search-param parsing that never throws (unrecognized or missing params silently fall back to documented defaults, so a stale bookmarked URL still renders). Shared by the server page (`app/projects/page.tsx`) and the client controls (`ProjectControls.tsx`) so both agree on param names (`PROJECT_PARAM_KEYS`) and defaults.
Touch this when: `/projects` filtering, sorting, or URL param behavior is wrong or needs a new mode.

### lib/seo.ts
Structured-data (JSON-LD) builders - `buildPersonSchema`, `buildWebSiteSchema`, `buildCreativeWorkSchema`, `buildBlogPostingSchema` - plus `buildRouteMetadata`, the helper every route's `generateMetadata` calls to get canonical/OG/Twitter tags. `buildRouteMetadata` exists specifically because Next does **not** deep-merge `openGraph` between layout and page - every route must restate `siteName` or lose it.
Touch this when: a schema.org type is added/changed, or a route's metadata is missing a field.

### Tests (colocated in `lib/` and `components/`)
Test suite totals 222 passing tests across 15 test files.
- **queries.test.ts** - exercises the mock-mode data layer end to end: settings shape, project rating sort, featured-only filter, post date sort, slug lookup (found + not-found).
- **contact-validation.test.ts** - field-level and whole-form validation, including blank/whitespace-only input and the honeypot check.
- **project-filters.test.ts** - category filtering, all three sort comparators, and search-param parsing against garbage/missing values.
- **seo.test.ts** - `absoluteUrl` path handling and each JSON-LD builder's shape against real mock content; also imports `app/robots.ts` and `app/sitemap.ts` directly (no separate `app/*.test.ts` files exist for those).
- **mock-data-invariants.test.ts** - asserts the shape and completeness of fixture data: required fields, string lengths, date formats, no duplicates, no broken links.
- **github.test.ts** - exercises GitHub activity modes (calendar, events, unavailable) and rate-limit handling.
- **rss.test.ts** - feed parsing, text stripping, excerpt truncation, and stale-cache fallback when a feed fails.
- **blog-feed.test.ts** - merged feed deduplication, date sort, external-to-Post coercion, and the empty-Sanity/empty-external edge cases.
- **theme-tokens.test.ts** - scans `app/`, `components/`, `lib/` and `tailwind.config.ts` from disk for raw colour (hex, Tailwind palette classes, bare white/black, `rgb()`/`hsl()` literals), skipping git-ignored files. `app/opengraph-image.tsx` is the one allowlisted file.
- **github/GitHubActivity.test.tsx** - activity rendering and repo list display.
- **github/ContributionGrid.test.tsx** - the shared 30-day grid: column count, accent tier ramp, per-day date+count labels, the zero track's token and height floor, and the three no-calendar paths that must render nothing.
- **hero/HeroParticleField.test.tsx** - particle field animation and prefers-reduced-motion handling.
- **ui/LookingFor.test.tsx** - recruiter section rendering and data presence checks.
- **projects/EvaluationMetrics.test.tsx** - project rating and metric display.
- **home/ProofLine.test.tsx** - proof-point facts display.

---

## Sanity - `sanity/`, `sanity.config.ts`

### sanity.config.ts
Root-level Studio config (`defineConfig`): mounts at `/studio`, registers `schemaTypes` and the custom `structure`, adds `structureTool` and `visionTool` (GROQ playground) plugins.

### sanity/env.ts
Resolves `projectId`/`dataset`/`apiVersion` from env vars and - critically - computes **`useMockData`**, the flag every other mock/live decision in the app traces back to: true unless `NEXT_PUBLIC_USE_MOCK_DATA === "false"` and a project ID is actually set. In mock mode, a missing project ID/dataset resolves to `""` instead of throwing, so local dev never needs real Sanity credentials.

### sanity/structure.ts
Custom Studio sidebar (`StructureResolver`): pins `siteSettings` as a singleton document (no list, fixed `documentId`), then groups the rest into Projects/Blog posts, Capabilities/Skill groups/Timeline/FAQs, and a "legacy" divider for Skills (legacy)/Certifications/Testimonials.
Touch this when: a new schema is added and needs a home in the Studio sidebar.

### sanity/schemas/index.ts
Aggregates every schema into the `schemaTypes` array consumed by `sanity.config.ts`. A new schema file must be imported and added here or it won't appear in Studio.

### sanity/schemas/project.ts
`project` document: title/slug/description/detailedDescription (Portable Text)/techStack/category/screenshots/liveUrl/githubUrl/rating (1-10, drives the default `/projects` sort)/isFeatured/isWIP/isAutoImported (read-only, reserved for the GitHub auto-import feature)/publishedAt.

### sanity/schemas/post.ts
`post` document: title/slug/excerpt/coverImage/body (Portable Text, hidden when `isExternal`)/publishedAt/isExternal/externalUrl (required + shown only when external)/externalSource.

### sanity/schemas/siteSettings.ts
Singleton `siteSettings` document backing nearly every page: name/one-liner/role/availabilityStatus/currentlyWorkingOn/bio (Portable Text)/email/phone/location/resumeUrl (file)/socialLinks (array of platform+url)/seoDescription/ogImage.

### sanity/schemas/capability.ts
`capability` document: `num` (two-digit display index, also the sort key), title, description. Powers the About page's "Capabilities" grid.

### sanity/schemas/skillGroup.ts
`skillGroup` document - **supersedes `skill`**. One named bucket ("GenAI & LLMs") with a tag-list of `items`, rendered as a single block on `/about`'s "Toolbox" section. File-header comment explicitly documents the supersession relationship.

### sanity/schemas/skill.ts
**Legacy.** Flat per-skill document (name/category/proficiencyLevel/order). Still registered in `schemaTypes` and still rendered (conditionally) on `/about` so any existing `skill` documents keep working, but new content should go into `skillGroup` instead.

### sanity/schemas/certification.ts
`certification` document: name/issuer/dateEarned/credentialUrl/issuerLogo. No fixture content exists yet (`mockCertifications` is empty).

### sanity/schemas/testimonial.ts
`testimonial` document: quote/personName/personRole/personAvatar/order (lower first). No fixture content exists yet (`mockTestimonials` is empty).

### sanity/schemas/timelineEntry.ts
`timelineEntry` document: title/organization/type (job/education/milestone)/**`order`** (required sort key, not date-derived - undated "Now"/"Next" milestones need it)/yearLabel/startDate (optional)/endDate/description.

### sanity/schemas/faq.ts
`faq` document: question/answer/order. Powers the "For recruiters" section on `/contact`.

---

## Backend / infra

### app/api/contact/route.ts
See Routes section above - the only API route in the app. (GitHub activity and external blog feeds are no longer fetched via API routes; they're called directly from server components in `lib/github.ts` and `lib/rss.ts`.)

### supabase/migrations/20260730211809_admin_contact_submissions.sql
Creates `admin_contact_submissions` (id/name/email/message/ip/user_agent/created_at). RLS is enabled with **zero policies defined on purpose** - anon and authenticated roles get no access at all; only the service-role key (used exclusively server-side, in `app/api/contact/route.ts`) can read or write, since it bypasses RLS. Follows the `admin_*` vs. `rag_*` table naming convention documented in `CLAUDE.md` (this project has no `rag_*` tables yet - that's Phase 3's pgvector work).
Touch this when: a new admin log table is needed, or contact-submission columns change - keep the migration filename timestamp-prefixed and additive; don't edit an already-applied migration in place.


---

## Docs and assets

Planning and research documents live under `docs/plans/` locally but are gitignored and deliberately excluded from this public repo - they won't show up in a checkout, so there's no entry for them here.

### public/headshot.webp
Hero portrait image, loaded and optimized by `components/hero/HeroPortrait.tsx`. Must be alpha-cut (transparent background).

---

## Config & tooling

- **package.json** - scripts (`dev`/`build`/`start`/`lint`/`typecheck`/`test`/`test:watch`/`test:e2e`) and dependencies. Notably: `next-sanity` is a dependency (needed for `NextStudio` in `app/studio/`) but must **never** be imported for `groq` or `createClient` in server data code - see the header comments in `lib/queries.ts` and `lib/sanity.client.ts`. `@huggingface/transformers` is also a dependency with no tracked call site - it exists for a Phase 3 RAG embedding spike that lives at `app/api/embed-spike/`, deliberately gitignored (unauthenticated public route, never run in prod), so don't be surprised to find it unused in a checkout.
- **next.config.mjs** - `reactStrictMode: true`; whitelists `cdn.sanity.io` as a remote image host for `next/image` and prefers AVIF for the hero portrait's transparent cutout. `serverExternalPackages` and `outputFileTracingExcludes` keep `onnxruntime-node`/`onnxruntime-web`/`sharp` out of the deployed bundle - build-time housekeeping for the same embed-spike dependency above, not something any shipped route needs.
- **tailwind.config.ts** - design tokens that resolve via CSS custom properties so one class works across both themes: `base`/`surface`/`elevated` colors and `accent` (green-cyan blend, with warm/gold variants). JetBrains Mono/Inter font variables, the `glow`/`lift` box-shadows, and the single `fade-up` entrance keyframe (no looping animations defined here on purpose). Colors in tailwind are space-separated channel syntax so opacity modifiers (`/40`, `/60`) work throughout.
- **app/globals.css** - Tailwind layers plus the theme contract (CSS custom properties for both dark and light palettes, keyed on `[data-theme="dark"]` and `[data-theme="light"]`), hand-written component classes (`.container-page`, `.surface-card`, `.label-mono`, `.num-mono`, `.tag-pill`), and the `.project-card*` disclosure CSS that backs `ProjectCard.tsx`'s hover/focus-within reveal. Also the global `prefers-reduced-motion` override that collapses all animation/transition durations to near-zero.
- **tsconfig.json** - strict mode on; `@/*` path alias resolves to the repo root (so `@/lib/...`, `@/components/...` work); includes `vitest/globals` types.
- **vitest.config.ts** - jsdom environment, `**/*.test.{ts,tsx}` glob (tests are colocated with source, not in a separate `tests/` directory), same `@/*` alias as `tsconfig.json`.
- **.eslintrc.json** - Next's `eslint-config-next`.
- **.github/workflows/ci.yml** - on push to `main` and on PRs: `npm ci` → lint → typecheck → unit tests → build, all against `NEXT_PUBLIC_USE_MOCK_DATA=true` so CI never needs real Sanity credentials. No E2E (Playwright) step yet, despite `test:e2e` existing as an npm script and `playwright` being a dev dependency - there's also no `e2e/` directory with actual test specs yet.
- **.env.example** - documents every env var, grouped by which phase turns it on. `.env.local` (the real file) is gitignored.
