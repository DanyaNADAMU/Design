---
project: Design
ruleset: 2
class: content
staging: none
production: none
summary: The park's design system — brand sheet, colour and type tokens, and the transport every web surface copies from.
---

# Design — Project Rules

This repository is public and is copied into public projects. It runs no
service and holds no runtime: consumers copy files out of it and verify the copy
with a checksum.

## What this is

The single source of truth for how the park looks: the brand sheet, the token
file every Tailwind v4 surface imports, the small set of primitives that
applications share, and the gates that refuse drift. Consumers today are
`Utka`, `Dyatel`, `identity-portal` and the landing.

## Non-negotiables

- **`tokens/tokens.css` is the only place a colour literal may exist.** No
  application repository may carry `slate-*`, `zinc-*`, `emerald-*`, `gray-*`,
  `neutral-*`, `#hex` or `rgb()` outside this file (allowlist: inline SVG,
  `<meta name="theme-color">`, chart series).
- **A token change without a passing contrast check is a broken change.** The
  script must exit 0 in both themes before the commit.
- **Token names are an API.** Adding one is minor; renaming or removing one is
  breaking and needs an `## [Unreleased]` note plus the consumer update in the
  same release.
- **Nothing here can require the network at runtime.** Tokens and primitives are
  copied, never fetched from a CDN at page load; a CDN outage degrades to system
  fonts, not to an unstyled page.
- **Public by construction.** No private hostname, no internal domain, no asset
  that is not already published.

## Module boundaries

- `tokens/` — the source of truth. Generated artifacts never live here.
- `scripts/` — gates that verify this repository itself (contrast, and later the
  sync/diff helper consumers run).
- `docs/` — the brand sheet and the rationale behind a value. Prose explains
  *why*; only `tokens.css` decides *what*.
- `primitives/` — vendored component sources, copied into a consumer, never
  imported from here at build time.

## Routing — read before acting

| Before you… | Read |
|---|---|
| add or change a colour, radius or font | `docs/brand-sheet.md`, then `tokens/tokens.css` |
| add a shared primitive | `docs/adr/INDEX.md` and the D3 scope rule below |
| hand a value to a new consumer | `README.md` §Consuming |
| change the gates | `scripts/check-contrast.mjs` |

## Scope rule (inherited decision)

Unification stops at tokens plus 8–10 primitives: `button`, `input`, `select`,
`card`, `badge`, `dialog`, `toast`, `table shell`, `empty state`, `skeleton`.
Page layouts, charts, config editors and hero blocks stay in the products.
Adding a primitive outside that list is a decision, not a commit.

## Conventions

- Commits: Conventional Commits, English, SSH-signed (`danya-git`).
- Docs: bilingual `docs/en/` + `docs/ru/` only for user-facing content; this
  repository's working documents stay English.
- Tokens: `oklch` only, semantic names only (`--primary`, not `--green-600`).
- Change log: a line under `## [Unreleased]` for every behaviour-visible change.
