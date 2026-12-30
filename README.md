# Design

The park's design system: one brand sheet, one token file, and the small set of
primitives that every web surface copies from.

It is deliberately not a package. Public repositories (`Utka`, `Dyatel`) must
build from a fresh clone with no registry and no token, so a value travels as a
file plus a checksum, not as a dependency.

- **Direction:** Mineral / Pine — warm stone neutrals, muted pine accent, the
  duck mark from `cdn.nada.mu/duck/latest/`.
- **Source of truth:** [`tokens/tokens.css`](tokens/tokens.css). Every colour,
  radius and font stack lives there and nowhere else.
- **Rationale:** [`docs/brand-sheet.md`](docs/brand-sheet.md) — the mark, the
  palette, type, densities, tone of voice and the bilingual glossary.

## Consuming

```sh
# 1. copy the token file into the consumer (Tailwind v4 imports it as CSS)
mkdir -p src/styles
curl -fsS https://raw.githubusercontent.com/DanyaNADAMU/Design/<commit>/tokens/tokens.css \
  -o src/styles/tokens.css

# 2. pin the exact bytes so drift is a failing check, not a review opinion
sha256sum src/styles/tokens.css   # write it into DESIGN_PIN
```

The consumer imports the file once, next to its own Tailwind entry:

```css
@import "tailwindcss";
@import "./styles/tokens.css";
```

Dark mode is a `.dark` class on `<html>`, set before first paint by a small
inline script that reads the saved choice and `prefers-color-scheme`. Both themes
come from the same token names, so a component written with semantic classes
needs no dark-specific variant.

## Consumers with no build step

Go templates, nginx error pages and the Authelia adapter cannot run Tailwind, so
`tokens/tokens.css` (written for the compiler) is not enough for them. Copy the
compiled file instead:

```sh
curl -fsS https://raw.githubusercontent.com/DanyaNADAMU/Design/<commit>/dist/app.css \
  -o internal/app/static/app.css
```

`dist/app.css` is tokens plus the plain-class primitives, with the compiler-only
at-rules removed. Both themes are included; the `.dark` class on `<html>` selects
one.

## Gates

```sh
node scripts/check-contrast.mjs        # WCAG pairs, both themes, exits 1 on failure
```

The same check runs in CI on every pull request. A palette that cannot be read is
a build failure, not a review comment.

## Russian

См. [`README.ru.md`](README.ru.md).
