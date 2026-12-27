<div align="center">

<a href="https://a-perfectstranger.github.io/GitHub-Wrapped/">
  <img src="docs/banner.svg" alt="GitHub Wrapped — Turn any public GitHub year into a 13-slide musical story & repo galaxy" width="100%" />
</a>

<br />

[![CI](https://github.com/A-PerfectStranger/GitHub-Wrapped/actions/workflows/ci.yml/badge.svg)](https://github.com/A-PerfectStranger/GitHub-Wrapped/actions/workflows/ci.yml)
[![Release](https://github.com/A-PerfectStranger/GitHub-Wrapped/actions/workflows/release.yml/badge.svg)](https://github.com/A-PerfectStranger/GitHub-Wrapped/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-cdff4d.svg?style=flat&labelColor=17171d)](LICENSE)
[![Node.js 22+](https://img.shields.io/badge/Node.js-22%2B-83f4ee.svg?style=flat&labelColor=17171d)](https://nodejs.org/)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-ff552d.svg?style=flat&labelColor=17171d)](package.json)

**Turn any public GitHub user or organization year into an interactive 13-slide musical story, contribution heatmap, and explorable repository galaxy — with zero runtime dependencies and no login required.**

[Launch Live App](https://a-perfectstranger.github.io/GitHub-Wrapped/) · [Try Interactive Demo](https://a-perfectstranger.github.io/GitHub-Wrapped/?mock=1&year=2025) · [Releases](https://github.com/A-PerfectStranger/GitHub-Wrapped/releases) · [Architecture](docs/ARCHITECTURE.md) · [Roadmap](#roadmap)

</div>

---

## Live Demo

<div align="center">
  <a href="https://a-perfectstranger.github.io/GitHub-Wrapped/?mock=1&year=2025">
    <img src="docs/demo.gif" alt="Animated walkthrough of GitHub Wrapped showing the cover ribbons, commit counter, yearly heatmap, language breakdown, commit quote, interactive repository galaxy, and summary cards" width="900" />
  </a>
  <br />
  <sub>Click the preview above to launch the interactive offline demo right in your browser.</sub>
</div>

---

## Highlights

- **13-Slide Musical Story** — Animated counters, contribution heatmap, UTC peak coding hours, language mix, recurring commit phrases, personality title, and shareable 6-card summary.
- **Interactive Repository Galaxy** — Every active repository orbits your avatar as a star weighted by commit count and colored by primary language. Pan, zoom, and click any star to inspect stars, forks, and on-demand lines added/deleted (`+` / `−`).
- **Dynamic Remix Engine** — 6 visual themes, 7 scene transitions, 12 original soundtrack tracks, and 16 illustrated analogies (Eiffel Tower steps, ISS orbits, 88 piano keys, constellations) rotate on every replay while keeping your numbers identical.
- **Works Without Login or Backend** — Runs straight on GitHub Pages via GitHub's public Search & REST APIs (with adaptive interval splitting past the 1,000-result cap), or pairs with an optional zero-dependency GitHub App backend (`api/wrapped.js`) for GraphQL contribution calendars.
- **Export Shareable Postcards** — Download a crisp PNG summary card with a single click, or share direct links like `?user=A-PerfectStranger&year=2026`.
- **Accessible by Default** — Full keyboard navigation, ARIA live regions, and automatic `prefers-reduced-motion` support.

<table>
  <tr>
    <td width="50%">
      <img src="docs/universo.jpg" alt="Interactive repository galaxy with focused repository stats and lines changed" />
      <p align="center"><sub><strong>Repository Galaxy</strong> — Zoom, pan, focus any star, and inspect lines changed</sub></p>
    </td>
    <td width="50%">
      <img src="docs/resumen.jpg" alt="Six-card Year in Numbers summary view" />
      <p align="center"><sub><strong>Year in Numbers</strong> — 6 bento stat cards ready to export as PNG</sub></p>
    </td>
  </tr>
</table>

---

## One-Command Installation

Run **GitHub Wrapped** locally in one command — no cloning, no build step, and no dependency tree to install.

### Option 1: Standalone Binary (No Node.js Required)

**macOS & Linux:**
```sh
curl -fsSL https://raw.githubusercontent.com/A-PerfectStranger/GitHub-Wrapped/main/install.sh | sh
```

**Windows (PowerShell):**
```powershell
irm https://raw.githubusercontent.com/A-PerfectStranger/GitHub-Wrapped/main/install.ps1 | iex
```

Then start the app (or jump straight into the offline demo):
```sh
github-wrapped --demo --open
```

### Option 2: Instant Run via `npx` (Node.js 22+)

```sh
npx github:A-PerfectStranger/GitHub-Wrapped --demo --open
```

### CLI Options

| Flag | Description | Default |
| --- | --- | --- |
| `-p, --port <number>` | Local port to listen on | `3000` (or `$PORT`) |
| `-H, --host <address>` | Network interface to bind | `127.0.0.1` |
| `-d, --demo` | Open directly to the offline demo (`?mock=1`) | `false` |
| `-o, --open` | Launch the URL in your default browser | `false` |
| `-v, --version` | Print the installed version | — |
| `-h, --help` | Show CLI usage help | — |

---

## Downloadable Executables (GitHub Releases)

Self-contained standalone binaries (built with **Node.js 22 Single Executable Applications** and all frontend/audio assets embedded) are published automatically via [GitHub Actions](.github/workflows/release.yml) on every tagged release:

| Platform | Architecture | Binary Asset |
| --- | --- | --- |
| **Linux** | x64 | `github-wrapped-linux-x64` |
| **Linux** | ARM64 | `github-wrapped-linux-arm64` |
| **macOS** | Apple Silicon (ARM64) | `github-wrapped-macos-arm64` |
| **Windows** | x64 | `github-wrapped-win-x64.exe` |
| **Static Bundle** | Any Web Host | `github-wrapped-static.tar.gz` |

Verify any download against `SHA256SUMS.txt` on the [**GitHub Releases page**](https://github.com/A-PerfectStranger/GitHub-Wrapped/releases).

---

## Controls & Exploring the Galaxy

| Action | Shortcut / Control |
| --- | --- |
| Next / Previous slide | Mouse wheel, trackpad swipe, `↑` / `↓`, or navigation arrows |
| Jump to any chapter | Top progress bar (supports keyboard focus) |
| Play / Pause | `Space` or center play/pause button |
| Inspect a repository star | Click a star, or navigate with `Tab` + `Enter` |
| Pan & zoom galaxy (desktop) | Scroll to zoom, drag to pan, click zoom `%` to reset |
| Close card / Exit story | `Esc` or **Exit** |
| Export PNG postcard | **Download card** button |

---

## Architecture

GitHub Wrapped is intentionally **zero-dependency** — pure HTML, CSS, ES Modules, Canvas 2D, and Node.js 22 built-in modules (`node:http`, `node:crypto`, `node:test`, `node:sea`).

```mermaid
flowchart LR
    Browser["Browser Client<br/>index.html · app.js · viz/*"]
    Public["Public Search & REST<br/>viz/public.js · viz/history.js · viz/lines.js"]
    Server["Optional Serverless / CLI<br/>api/wrapped.js · bin/github-wrapped.mjs"]
    GH["GitHub APIs<br/>GraphQL + REST + Search"]

    Browser -->|GitHub Pages default| Public --> GH
    Browser -->|Optional GitHub App mode| Server --> GH
```

- **Adaptive History Splitting** — When a user or organization exceeds GitHub Search's 1,000-item query cap, `viz/history.js` splits the year into disjoint UTC quarters/months/days, deduplicates by `(repo, sha)`, and streams live progress to the UI.
- **Quota-Safe Line Counts** — Per-commit additions/deletions (`viz/lines.js`) are fetched lazily only when a star is clicked, capped at 2 concurrent requests, cached in memory, and canceled via `AbortSignal` on exit.
- **Privacy First** — Only public activity is queried and displayed. In GitHub App mode, private repo metadata is stripped server-side and tokens never leave the backend.

Read the full module map, API schema, personality rules, and SEA packaging pipeline in [**`docs/ARCHITECTURE.md`**](docs/ARCHITECTURE.md).

---

## Development & Automated Testing

Requires **Node.js 22.9+** (no `npm install` needed):

```sh
git clone https://github.com/A-PerfectStranger/GitHub-Wrapped.git
cd GitHub-Wrapped
npm run dev
```

Open `http://localhost:3000` or `http://localhost:3000/?mock=1`.

### Test Suite & GitHub Actions CI

Every push and pull request runs automated checks in [`.github/workflows/ci.yml`](.github/workflows/ci.yml) across **Linux, macOS, and Windows**:

```sh
# Run the full test suite (analytics, pagination, cache, privacy, CLI, API, SEA bundling)
npm test

# Build the static GitHub Pages bundle into _site/
npm run pages

# Build a local standalone executable into dist/
npm run build:release

# Verify live GitHub Pages byte-for-byte parity
CHECK_PAGES=1 node --test test/pages.test.js
```

### Optional GitHub App Backend

GitHub Pages works out of the box using public APIs. If you want to self-host `api/wrapped.js` with higher rate limits and GraphQL contribution calendars:

1. Create a private GitHub App with **no webhooks** and **no callback URL**, granting read-only access to **Contents** and **Metadata** (or run the guided helper `npm run app:setup` followed by `npm run app:connect`).
2. Generate a private key and configure the three variables from [`.env.example`](.env.example) (`GITHUB_APP_ID`, `GITHUB_APP_PRIVATE_KEY`, `GITHUB_APP_INSTALLATION_ID`) on your host or local `.env`.
3. Never commit private keys or expose tokens to the client.

Syncing repository metadata (`description`, `homepage`, `topics`) from [`package.json`](package.json):
```sh
npm run repo:about
```

---

## Roadmap

- [x] **v1.0 — Core Wrapped Experience**
  - 13-slide musical year-in-review with 6 remixable themes and 7 transitions
  - Interactive zoomable/pannable repository galaxy with on-demand line counts
  - Zero-login GitHub Pages public collector + optional GitHub App GraphQL backend
  - PNG postcard export, cross-platform CI, one-command installers, and standalone SEA releases
- [ ] **v1.1 — Internationalization & Sharing**
  - Full English / Spanish UI language toggle (`?lang=en` / `?lang=es`)
  - Vertical `9:16` Story and `16:9` social PNG postcard export presets
  - Custom theme selector so users can lock or share their favorite color palette
- [ ] **v1.2 — Local Git & Offline CLI Mode**
  - `github-wrapped --local ./path/to/repo` to generate a Wrapped directly from local `git log` history with zero network calls
  - Exportable interactive single-file HTML snapshot for archiving or team demos
- [ ] **v2.0 — Teams, Embeds & 3D Galaxy**
  - Multi-contributor team / organization spotlight mode
  - Optional GitHub Action to auto-generate a yearly Wrapped SVG summary card for profile READMEs
  - Optional WebGL 3D starfield mode for huge organizations with 100+ repositories

---

## Contributing

Contributions are welcome! Please read [**`CONTRIBUTING.md`**](CONTRIBUTING.md) for local setup, coding guidelines, and pull request checks.

## License

Source code is licensed under the [**MIT License**](LICENSE) © 2026 [A-PerfectStranger](https://github.com/A-PerfectStranger).  
The Space Grotesk typeface is distributed under the [SIL Open Font License 1.1](assets/OFL.txt). The MIT license applies to source code only and excludes bundled third-party audio tracks and trademarks. GitHub Wrapped is an independent open-source project and is not affiliated with GitHub, Inc.
