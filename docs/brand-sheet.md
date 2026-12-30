# Brand Sheet — nada.mu park

One page. Everything below is a decision, not an option; the values live in
`tokens/tokens.css` and nowhere else.

Status: draft 1 · 2026-12-30
Direction: **Mineral / Pine** — warm stone neutrals, muted pine accent, the duck
mark from `cdn.nada.mu/duck/latest/`.

---

## 1. The mark

| | |
|---|---|
| Primary mark | `cdn.nada.mu/duck/latest/duck_512.png` (WebP variants beside it) |
| Favicon | `cdn.nada.mu/duck/latest/favicon.ico` |
| Minimum size | 24 px; below that use the favicon |
| Clear space | at least 25 % of the mark's height on every side |
| On colour | the mark carries its own cream field and green outline, so it sits on both themes without a container; never recolour, outline or add a drop shadow |

The mark is park-wide, not Utka-only. In public repositories the URL is a
setting with a neutral fallback, never a hard-coded private domain.

**The wordmark is `nada.mu`.** The park has no invented name and is not going to
get one to fill a landing hero: the duck mark plus the domain is the signature.
This is a decision, not a placeholder — `BRAND_NAME` in Utka, mail display names
and SSO tiles keep the names they already have, and a name adopted later is one
edit here plus a mechanical rename, not a redesign.

## 2. Colour

Derived from the mark: its cream field (`#faf9f4`) sets the light surface, its
greens (fill hue ~101°, outline hue ~140°) set the accent family. The UI accent
is deliberately **muted** — the duck's vivid green is a mark, not a button.

| Token | Light | Dark | Used for |
|---|---|---|---|
| `--background` | `oklch(0.978 0.004 95)` | `oklch(0.185 0.008 150)` | page |
| `--foreground` | `oklch(0.235 0.018 150)` | `oklch(0.96 0.006 95)` | body text |
| `--card` | `oklch(0.995 0.002 95)` | `oklch(0.225 0.01 150)` | panels, tables |
| `--muted` / `--muted-foreground` | `0.955` / `0.5` | `0.28` / `0.73` | captions, disabled |
| `--primary` | `oklch(0.485 0.1 152)` | `oklch(0.78 0.12 148)` | the one action per screen |
| `--secondary` | `oklch(0.955 0.008 120)` | `oklch(0.28 0.012 150)` | secondary action |
| `--accent` | `oklch(0.94 0.02 150)` | `oklch(0.3 0.02 150)` | hover, selection |
| `--border` / `--input` | `oklch(0.9 0.006 95)` | `oklch(1 0 0 / 12%)`, `/16%` | separators, field borders |
| `--ring` | `oklch(0.55 0.1 152)` | `oklch(0.7 0.1 148)` | focus |
| `--scrim` | `oklch(0.15 0.01 150 / 55%)` | same | behind a modal; identical in both themes because a scrim must darken |
| `--success` | `oklch(0.52 0.13 145)` | `oklch(0.75 0.13 145)` | connected, active, healthy |
| `--warning` | `oklch(0.62 0.13 70)` | `oklch(0.8 0.13 80)` | degraded, expiring |
| `--destructive` | `oklch(0.55 0.19 27)` | `oklch(0.65 0.17 25)` | failed, destructive action |

Rules:

- Status colours carry meaning only. A green badge means "healthy", never
  "brand"; if a screen has no state, it uses neutrals.
- Contrast is verified mechanically: `node scripts/check-contrast.mjs` refuses a
  token set below 4.5:1 for text and 3:1 for icons and focus rings, in both
  themes. Run it before every token change.
- No palette class in application code (`slate-*`, `zinc-*`, `emerald-*`,
  `gray-*`, `neutral-*`) and no literal `#hex` / `rgb()` outside
  `tokens/tokens.css`.

## 3. Type

| Role | Family | Size scale | Notes |
|---|---|---|---|
| UI and prose | **Inter** | 12 / 13 / 14 / 16 / 20 / 24 / 32 | 14 px is the body size in dense screens, 16 px on the landing |
| Code, tokens, addresses, configs | **JetBrains Mono** | 12 / 13 / 14 | always used for anything copyable: URLs, keys, ports, paths |

Both are self-hosted (`woff2`, `font-display: swap`) with the same stacks in
CSS as fallbacks, so a CDN outage degrades to system fonts without breaking
layout. No framework font loader is allowed to own these variables.

Numbers in tables are tabular (`font-variant-numeric: tabular-nums`); a column of
traffic values that jitters is a defect.

## 4. Shape, spacing, motion

- Radius: one base value `--radius: 0.625rem`; everything else is a multiple
  (`xs` 0.5×, `sm` 0.7×, `lg` 1×, `xl` 1.4×, `2xl` 1.8×). No ad-hoc `rounded-[7px]`.
- Spacing: a 4 px grid; component padding 8/12/16, section gaps 24/32/48.
- Motion: 120 ms for state changes, 200 ms for panels, `ease-out` entering,
  `ease-in` leaving. Everything is wrapped by `prefers-reduced-motion`, where
  duration becomes 0 ms and only opacity may animate.

## 5. Two densities, one identity

| | Application (Utka, Dyatel, identity-portal) | Marketing (landing) |
|---|---|---|
| Row height | 32–36 px | 48 px+ |
| Type size | 13–14 px body | 16–20 px body |
| Accent use | one primary action per screen | accent may lead a section |
| Imagery | none, except the mark | the mark plus product screenshots |

The shell of an application must never appear on the landing, and a marketing
hero must never appear inside an application.

## 6. Tone of voice

Direct, technical, calm. Say what the thing does and what it costs; no
superlatives, no growth-hacking verbs, no "revolutionary". A user reading in a
hurry gets the answer from the first line. Errors state what happened, what was
preserved, and the next action — never "Oops".

## 7. Glossary (one word per thing, in both languages)

| Concept | `ru` | `en` | Never |
|---|---|---|---|
| node that terminates tunnels | сервер | server | сервак, узел, нода* |
| node that forwards public ports | проксер | proxer | прокси-сервер, прыжок |
| machine behind NAT the traffic goes to | клиент | client | консьюмер, пир |
| tunnel definition | туннель | tunnel | соединение, линк |
| subscription to proxy nodes | подписка | subscription | конфиг, токен |
| a proxy account on the duck | аккаунт | account | учётка, юзер |

\* `нода` is acceptable only where it names a Utka node specifically, never a
host. The same table governs UI copy, emails and documentation; a new term is
added here before it is used anywhere.

## 8. What is not decided yet

- The park's name and whether the landing leads with it.
- Whether Utka keeps a distinct mark beside the shared duck.
- Email template palette (sRGB from these tokens) — decided when
  `identity-portal` sends its first message.
- Authelia theme adapter — decided when the Authelia page is themed at all.
