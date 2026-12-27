# Architecture

GitHub Wrapped is a **zero-dependency** web application built with vanilla HTML, CSS, ES modules, Canvas 2D, and Node.js 22+ built-in APIs. It has no frontend build step, no runtime npm packages, and no database.

---

## 1. High-Level System Design

The application runs in **three interchangeable deployment modes** using the exact same frontend codebase:

1. **Static / GitHub Pages Mode (default)** — Runs entirely in the browser, querying GitHub's public REST & Search APIs with adaptive interval splitting and rate-limit awareness.
2. **Serverless / GitHub App Mode (optional)** — Queries `GET /api/wrapped?user=<login>&year=<YYYY>` powered by [`api/wrapped.js`](../api/wrapped.js), which signs an RS256 JWT with native `node:crypto`, obtains a short-lived GitHub App installation token, and fetches GraphQL contribution calendars plus paginated public commits.
3. **Standalone Executable / Local CLI Mode** — Launches a self-contained Node.js HTTP server (`bin/github-wrapped.mjs` or a Node.js 22 Single Executable Application built via `scripts/build-release.mjs`) that serves all static assets alongside `/api/wrapped`.

```mermaid
flowchart TB
    User["Browser (HTML + CSS + Vanilla ES Modules + Canvas)"]

    subgraph Frontend["Client-Side Engine"]
        App["app.js<br/>Slide orchestrator & playback"]
        Story["viz/story.js + viz/remix.js<br/>13-slide score, themes & transitions"]
        Visuals["viz/orb.js · viz/galaxy.js · viz/spiral.js<br/>Canvas visuals, galaxy & PNG poster"]
        Analytics["viz/timeline.js · viz/wordcloud.js · viz/stats.js · viz/summary.js<br/>Streaks, phrases, persona & bento cards"]
        PublicClient["viz/public.js + viz/history.js + viz/lines.js<br/>Public Search API & on-demand line stats"]
    end

    subgraph Backend["Optional Local / Serverless Backend"]
        CLI["bin/github-wrapped.mjs / SEA Binary<br/>Zero-dep HTTP server"]
        API["api/wrapped.js<br/>GET /api/wrapped"]
        Crypto["node:crypto RS256 JWT<br/>Cached installation token"]
    end

    subgraph GitHub["GitHub APIs"]
        REST["REST & Search API<br/>(Public unauthenticated or token)"]
        GQL["GraphQL API<br/>contributionsCollection"]
    end

    User --> App
    App --> Story
    App --> Visuals
    App --> Analytics
    App -->|Pages / Static mode| PublicClient
    PublicClient -->|Adaptive intervals & max 2 concurrent line fetches| REST
    App -->|Server / App mode| CLI
    CLI --> API
    API --> Crypto
    Crypto --> GQL
    Crypto --> REST
```

---

## 2. Module Map

| Layer | File | Responsibility |
| --- | --- | --- |
| **Entry & UI** | `index.html`, `style.css` | Semantic 13-slide layout, accessible controls, keyboard navigation, responsive styling, and `prefers-reduced-motion` support. |
| **Orchestrator** | `app.js` | Manages slide progression, 12-track audio synchronization, live progressive updates during API loading, URL query params (`?user=`, `?year=`, `?mock=1`), and PNG card downloads. |
| **Score & Narrative** | `viz/story.js` | Single source of truth for the 13 slides, soundtrack mapping (`bpm`, track name, accent color), and illustrated analogies (Eiffel Tower steps, ISS orbits, 88 piano keys, constellations, film frames, vinyl revolutions). |
| **Remix Engine** | `viz/remix.js` | Rotates 6 color themes, 7 scene transitions, shuffled soundtrack ordering, and comparison motifs per replay using `sessionStorage` so repeated views stay fresh while preserving identical numbers. |
| **Canvas Visuals** | `viz/orb.js` | Real-time Canvas 2D backdrop animations synchronized to slide themes, plus high-resolution PNG postcard export (`poster()`). |
| **Repo Galaxy** | `viz/galaxy.js`, `viz/spiral.js` | Deterministic seeded spiral sky (`randomSource()`), interactive desktop pan/zoom, star luminance weighted by commits, color-coded by primary language, weekly activity rings around the avatar sun, and star focus view. |
| **Public Collector** | `viz/public.js`, `viz/history.js` | Fetches public activity for individual users (`author:`) or organizations (`org:`), splits time windows recursively whenever GitHub Search caps results at 1,000 items, deduplicates by `(repo, sha)`, and pauses/resumes automatically across rate-limit resets. |
| **On-Demand Lines** | `viz/lines.js` | Lazily fetches per-commit additions/deletions only when a user selects a star in the galaxy, capped at 2 concurrent requests with in-memory caching and `AbortSignal` cancellation on deselection. |
| **Analytics & NLP** | `viz/stats.js`, `viz/wordcloud.js`, `viz/timeline.js`, `viz/summary.js` | Extracts recurring 2–6 word commit clauses (filtering URLs, SHAs, conventional prefixes, automated merge/Dependabot messages, and EN/ES stopwords), computes streaks, UTC hour histograms, personality titles, milestones, and the 6 final summary cards. |
| **Serverless API** | `api/wrapped.js` | Exposes `GET /api/wrapped?user=<login>&year=<YYYY>` using GraphQL + paginated REST, strict input validation, zero private-repo metadata exposure, and CDN cache headers (`s-maxage=3600, stale-while-revalidate=86400`). |
| **CLI & Packaging** | `bin/github-wrapped.mjs`, `scripts/*.mjs` | Local CLI server, static GitHub Pages builder (`_site/`), GitHub App Manifest setup helper (`app:setup` / `app:connect`), repo metadata sync (`repo:about`), and Node.js 22 SEA executable builder (`build-release.mjs`). |

---

## 3. Adaptive Public Data Collection (`viz/history.js`)

GitHub's public Search API returns up to **100 items per page** and caps any single query at **1,000 results**. To handle prolific developers and large organizations accurately without credentials:

```mermaid
sequenceDiagram
    participant UI as app.js
    participant Pub as viz/public.js
    participant Hist as viz/history.js
    participant GH as GitHub Search API

    UI->>Pub: publicHistory(login, year, onProgress)
    Pub->>GH: Fetch profile & annual totals (commits, PRs, merged, issues, repos)
    alt Search count <= 1,000 & complete
        Hist->>GH: Paginate pages 1..10 (100/page)
    else Search count > 1,000 or incomplete_results
        Hist->>Hist: Split [Jan 1, Dec 31] into disjoint UTC quarters/months/days
        loop Each sub-interval
            Hist->>GH: Query interval commits
            GH-->>Hist: Deduplicate by repo + SHA
            Hist-->>UI: Stream live updates to calendar, streaks & quotes
        end
    end
    opt Rate limit reached (403/429)
        Hist-->>UI: Emit "waiting" status with reset timestamp
        Hist->>Hist: Wait until X-RateLimit-Reset & resume automatically
    end
```

---

## 4. API Contract (`GET /api/wrapped`)

When backed by [`api/wrapped.js`](../api/wrapped.js) (or in local/SEA mode), `GET /api/wrapped?user=<login>&year=<YYYY>` returns JSON with the following shape:

```json
{
  "user": { "login": "", "name": "", "avatarUrl": "", "createdAt": "" },
  "year": 2026,
  "totals": { "commits": 0, "pullRequests": 0, "issues": 0, "reviews": 0, "newRepos": 0 },
  "calendar": [{ "date": "YYYY-MM-DD", "count": 0 }],
  "languages": [{ "name": "", "color": "", "bytes": 0 }],
  "repos": [{ "name": "", "stars": 0, "forks": 0, "commits": 0, "language": "", "color": "", "lastPushed": "" }],
  "phrase": { "text": "", "count": 0 },
  "phrases": [{ "text": "", "count": 0 }],
  "commitWords": [{ "word": "", "count": 0 }],
  "hourHistogram": [0, 0, "... (24 UTC buckets)"],
  "timeline": [{ "date": "", "type": "", "title": "", "detail": "" }],
  "persona": { "title": "", "reason": "" },
  "sample": { "commits": 0, "weekends": 0, "partial": false, "complete": true, "timezone": "UTC" }
}
```

### Validation & Status Codes

| Status | Trigger | Caching |
| --- | --- | --- |
| `200 OK` | Valid profile/year (or `?mock=1` deterministic demo) | `s-maxage=3600, stale-while-revalidate=86400` (only when `sample.partial === false`) |
| `400 Bad Request` | Invalid username (`^[a-zA-Z0-9-]{1,39}$`), out-of-range year, or year prior to account creation | `no-store` |
| `404 Not Found` | GitHub profile does not exist | `no-store` |
| `405 Method Not Allowed` | Non-`GET` request | `no-store` |
| `429 Too Many Requests` | GitHub rate limit exhausted (`Retry-After: 60`) | `no-store` |
| `503 Service Unavailable` | GitHub App env vars missing or invalid installation | `no-store` |
| `504 Gateway Timeout` | Upstream GitHub API timeout exceeded | `no-store` |

---

## 5. Personality Classification Rules

Evaluated in strict precedence order in [`viz/stats.js`](../viz/stats.js):

| Priority | Persona | Condition (UTC) |
| --- | --- | --- |
| 1 | **Búho nocturno** *(Night Owl)* | > 40% of analyzed commits between `22:00` and `04:59` UTC |
| 2 | **Madrugador** *(Early Bird)* | > 40% of analyzed commits between `05:00` and `09:59` UTC |
| 3 | **Maratonista de fines de semana** *(Weekend Marathoner)* | > 45% of analyzed commits on Saturday or Sunday |
| 4 | **Políglota** *(Polyglot)* | 5 or more languages each exceeding 5% of total bytes |
| 5 | **Imparable** *(Unstoppable)* | Longest consecutive contribution streak ≥ 30 days |
| 6 | **Constructor** *(Builder)* | Default fallback |

---

## 6. Build, Static Pages & Standalone Executable Pipeline

- **Asset Manifest (`scripts/files.mjs`)**: Single explicit allowlist of every public file (`index.html`, `style.css`, `app.js`, `viz/*.js`, `assets/github.svg`, `assets/demo.svg`, `assets/space.woff2`, `assets/OFL.txt`, and the 12 `.mp3` tracks). Server code (`api/`, `scripts/`, `.env`) is never served or copied into `_site/`.
- **GitHub Pages (`npm run pages`)**: Copies only allowlisted files into `_site/` and emits `.nojekyll`. Automated tests in `test/pages.test.js` verify byte-for-byte parity on `main` pushes.
- **Standalone Executables (`scripts/build-release.mjs`)**:
  1. Concatenates `viz/wordcloud.js`, `viz/stats.js`, `api/wrapped.js`, and a lightweight Node HTTP CLI server into `dist/sea-entry.cjs` with zero external bundlers.
  2. Emits `dist/sea-config.json` registering every file from `scripts/files.mjs` as a native **Node.js 22 SEA raw asset** (`sea.getRawAsset(path)`).
  3. Injects the SEA blob into the Node 22 binary via `postject` in [`.github/workflows/release.yml`](../.github/workflows/release.yml) for Linux (`x64`, `arm64`), macOS (`arm64`), and Windows (`x64`), publishing binaries + `SHA256SUMS.txt` to GitHub Releases.

---

## 7. Security & Privacy Model

- **Public Data Only**: No user OAuth login is required; private repositories are filtered out (`!repository.isPrivate`) before any repo name, commit title, or language breakdown leaves the server.
- **Zero Credential Leakage**: When using the optional GitHub App backend, the PEM private key and installation token live strictly on the server (never serialized to the browser or bundled into static builds).
- **Strict File Allowlisting**: Both `scripts/dev.mjs`, `bin/github-wrapped.mjs`, and the SEA binary resolve requests against the explicit `files` allowlist and guard against path traversal, returning `X-Content-Type-Options: nosniff`.
- **Minimal Client Storage**: Completed profile summaries stay in memory for up to 10 minutes; only lightweight replay counters and visual theme rotation state are persisted in `sessionStorage`.
