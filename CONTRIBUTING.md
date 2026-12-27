# Contributing to GitHub Wrapped

Thanks for your interest in improving **GitHub Wrapped**! Because this project intentionally stays small, fast, and **zero-dependency**, contributions are easy to test and review.

## Prerequisites

- **Node.js 22.9+** (uses native `node:test`, `node:crypto`, `node:sea`, and built-in `fetch`)
- No `npm install` step is required!

## Local Development

```sh
git clone https://github.com/A-PerfectStranger/GitHub-Wrapped.git
cd GitHub-Wrapped
npm run dev
```

Open `http://localhost:3000/?mock=1` to develop offline against deterministic demo data without touching GitHub rate limits.

## Running Checks

Before opening a pull request, make sure every check passes:

```sh
# 1. Run the full Node.js test suite
npm test

# 2. Verify static Pages output
npm run pages

# 3. Verify the standalone SEA release bundle compiles cleanly
node scripts/build-release.mjs --bundle-only && node --check dist/sea-entry.cjs
```

## Coding Guidelines

- **Keep it vanilla & zero-dependency**: Plain modern JavaScript (ES modules), HTML, CSS, and Canvas 2D — no frameworks, bundlers, or frontend npm dependencies.
- **Respect privacy**: Never include private repository metadata, secrets, or tokens in client assets or commit history.
- **Respect accessibility**: Preserve keyboard navigation (arrows, Tab, Enter, Space, Escape) and `prefers-reduced-motion` behavior.
- **Test your changes**: Add unit tests under `test/` using Node's built-in `node:test` and `node:assert/strict`.
- **Static manifest**: If you add a new browser-facing file, register it in `scripts/files.mjs` so both GitHub Pages and standalone SEA executables include it.

## Pull Request Process

1. Fork the repository and create a descriptive branch (`feat/...` or `fix/...`).
2. Keep commits focused and clear.
3. Open a pull request against `main` describing the motivation, changes, and screenshots/GIFs for visual updates.
4. Wait for the cross-platform GitHub Actions CI checks (Linux, macOS, Windows) to turn green.

## License

By contributing, you agree that your code contributions will be licensed under the [MIT License](LICENSE).
