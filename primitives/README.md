# Primitives

Eight primitives, copied into a consumer, never imported from here.

`src/` mirrors the consumer layout exactly — `src/lib/utils.ts` and
`src/components/ui/*.tsx` are where the files must land — so a copy is a copy and
no import has to be rewritten. The components import `../../lib/utils` on
purpose: a public repository must not need a `@/` path alias to compile.

| Item | What it is | Depends on |
|---|---|---|
| `utils` | `cn()` — class merge | `clsx`, `tailwind-merge` |
| `button` | 6 variants, 4 sizes, `busy` that keeps its width | `class-variance-authority` |
| `field` | `Input` and `Select` with label, hint and error wiring | — |
| `card` | card, header, title, description, content, footer | — |
| `badge` | status chip with an optional dot | `class-variance-authority` |
| `dialog` | native `<dialog>`: top layer, Escape, focus trap | — |
| `toast` | live-region toasts, errors persist | — |
| `table` | shell, `numeric` columns, empty state | — |
| `states` | empty state, skeleton, skeleton rows | — |

Deliberately absent: dropdown menus, comboboxes, date pickers, data tables and
charts. Those are where a shared library turns into a framework, and every
product needs a different one.

## Why so few dependencies

Only `clsx`, `tailwind-merge` and `class-variance-authority` — the three a
shadcn-shaped project already has. Dialog and toast use the platform
(`<dialog>`, `role="status"`, `aria-live`) rather than a headless library,
because a copy that carries no runtime contract cannot break two products at
once.

## Consuming

```sh
curl -fsS https://raw.githubusercontent.com/DanyaNADAMU/Design/<commit>/registry/button.json \
  -o /tmp/button.json
npx shadcn@latest add /tmp/button.json
```

Or copy by hand — the registry is only a manifest over these files:

```sh
mkdir -p src/lib src/components/ui
cp <design>/primitives/src/lib/utils.ts                      src/lib/
cp <design>/primitives/src/components/ui/{button,field}.tsx   src/components/ui/
```

For surfaces with no build step (`utka-sub`, nginx error pages, the Authelia
adapter) use `src/styles/primitives.css` instead — same shapes, plain classes
over the same tokens.

## Keeping it honest

```sh
npm --prefix primitives ci
npm --prefix primitives run typecheck     # strict, noUncheckedIndexedAccess
node scripts/build-registry.mjs           # regenerate registry/
node scripts/build-registry.mjs --check   # fail when registry/ is stale
```

The registry is generated, never hand-edited: a hand-written index drifts from
the folder it describes on the first busy day.
