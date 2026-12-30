# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- **`--scrim`**: the layer behind a modal. One value in both themes on purpose —
  a scrim has to darken whatever it covers, so it cannot follow `--foreground`,
  which inverts in dark mode. Found by the first consumer: the Dyatel panel had
  been writing `bg-black/40` by hand.
- **`tokens/tokens.css`**: the park's single source of truth for colour, radius
  and type, in the shape every Tailwind v4 consumer imports (`@theme inline` +
  `:root` + `.dark`). Semantic names only — `--primary`, never `--green-600`.
- **`docs/brand-sheet.md`**: the one-page contract — the duck mark and its clear
  space, the Mineral/Pine palette with both themes, type scale, radius and
  spacing scales, motion rules, the two densities (application and marketing),
  tone of voice, and the bilingual glossary (`сервер` / `проксер` / `клиент` /
  `подписка`).
- **`scripts/check-contrast.mjs`**: converts the `oklch` tokens to sRGB,
  composites alpha over the surface each token actually sits on, and fails when
  a text pair drops below 4.5:1 or a focus ring and status icon below 3:1 — in
  both themes. A palette that cannot be read is a build failure, not a review
  comment.
- **`.github/workflows/tokens.yml`**: runs the contrast gate on every pull
  request.
- **`README.md` / `README.ru.md`**: what the system is, why it travels as a file
  plus a checksum rather than a package, and how a consumer imports it.

### Changed
- **Direction fixed as Mineral / Pine**, derived from the duck mark: its cream
  field (`#faf9f4`) sets the light surface, its greens set the accent family,
  and the UI accent stays muted so the mark keeps its own voice.
- **Repository rules replaced the retrofit skeleton** with the real contract:
  `tokens.css` is the only place a colour literal may exist, and token names are
  an API (renaming one is breaking).

## [v0.0.0] - 2026-12-30

### Added
- Initial repository, bootstrapped from the standard baseline
  (`Template/scripts/retrofit.sh`, class `content`).
