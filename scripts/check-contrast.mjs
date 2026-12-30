#!/usr/bin/env node
// WCAG contrast gate for tokens/tokens.css.
//
// Why a script and not a review: a palette is the one part of a design system
// that is edited by hand in two themes at once, and "looks fine" is exactly the
// judgement that fails on someone else's screen. This converts the oklch values
// to sRGB, composites alpha over the surface it sits on, and refuses a token set
// that cannot be read.
//
// Usage: node scripts/check-contrast.mjs [--json]

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const tokenFile = join(here, "..", "tokens", "tokens.css");

// --- oklch -> sRGB (Björn Ottosson's matrices) ------------------------------

function oklchToLinearRgb(L, C, H) {
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3;
  const m = m_ ** 3;
  const s = s_ ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const gamma = (c) =>
  c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;

const clamp01 = (c) => Math.min(1, Math.max(0, c));

function luminance([r, g, b]) {
  return 0.2126 * clamp01(r) + 0.7152 * clamp01(g) + 0.0722 * clamp01(b);
}

function contrast(fg, bg) {
  const a = luminance(fg) + 0.05;
  const b = luminance(bg) + 0.05;
  return a > b ? a / b : b / a;
}

// --- token parsing ---------------------------------------------------------

const OKLCH = /oklch\(\s*([\d.]+%?)\s+([\d.]+%?)\s+([\d.]+)(?:deg)?\s*(?:\/\s*([\d.]+%?)\s*)?\)/;

function parseOklch(value) {
  const m = OKLCH.exec(value);
  if (!m) return null;
  const num = (raw, scale) => {
    const pct = raw.endsWith("%");
    const n = Number.parseFloat(raw);
    return pct ? (n / 100) * scale : n;
  };
  return {
    L: num(m[1], 1),
    C: num(m[2], 0.4),
    H: Number.parseFloat(m[3]),
    alpha: m[4] === undefined ? 1 : num(m[4], 1),
  };
}

function block(css, selector) {
  const i = css.indexOf(`${selector} {`);
  if (i === -1) return {};
  const start = css.indexOf("{", i) + 1;
  const end = css.indexOf("}", start);
  const out = {};
  for (const line of css.slice(start, end).split("\n")) {
    const m = /^\s*(--[a-z-]+):\s*([^;]+);/.exec(line);
    if (m) out[m[1]] = m[2].trim();
  }
  return out;
}

// Resolves a token to linear RGB, following `var(...)` one level and
// compositing alpha over the supplied surface.
function resolve(map, name, over = [1, 1, 1]) {
  const seen = new Set();
  let raw = map[name];
  while (raw && raw.startsWith("var(") && !seen.has(raw)) {
    seen.add(raw);
    raw = map[raw.slice(4, raw.indexOf(")")).trim()];
  }
  if (!raw) return null;
  const c = parseOklch(raw);
  if (!c) return null;
  const rgb = oklchToLinearRgb(c.L, c.C, c.H);
  if (c.alpha >= 1) return rgb;
  return rgb.map((v, i) => v * c.alpha + over[i] * (1 - c.alpha));
}

function hex(rgb) {
  return (
    "#" +
    rgb
      .map((v) => Math.round(clamp01(gamma(v)) * 255).toString(16).padStart(2, "0"))
      .join("")
  );
}

// --- the contract ----------------------------------------------------------

// [foreground, background, minimum, why]
const TEXT = 4.5;
const UI = 3;

const PAIRS = [
  ["--foreground", "--background", TEXT, "body text"],
  ["--card-foreground", "--card", TEXT, "card text"],
  ["--popover-foreground", "--popover", TEXT, "menu text"],
  ["--primary-foreground", "--primary", TEXT, "primary button label"],
  ["--secondary-foreground", "--secondary", TEXT, "secondary button label"],
  ["--accent-foreground", "--accent", TEXT, "hover/selected text"],
  ["--muted-foreground", "--background", TEXT, "captions on the page"],
  ["--muted-foreground", "--card", TEXT, "captions on a card"],
  ["--muted-foreground", "--muted", TEXT, "captions on a muted block"],
  ["--destructive-foreground", "--destructive", TEXT, "destructive button label"],
  ["--destructive", "--card", UI, "error icon on a surface"],
  ["--success-foreground", "--success", TEXT, "success badge label"],
  ["--success", "--card", UI, "success icon on a surface"],
  ["--warning", "--card", UI, "warning icon on a surface"],
  ["--ring", "--background", UI, "focus ring against the page"],
  ["--ring", "--card", UI, "focus ring against a card"],
];

const css = readFileSync(tokenFile, "utf8");
const themes = [
  ["light", block(css, ":root")],
  ["dark", block(css, ".dark")],
];

const failures = [];
const report = [];

for (const [theme, map] of themes) {
  // Dark surfaces composite the translucent border/input tokens over
  // --background, so its value is the "surface" for alpha tokens.
  const surface = resolve(map, "--background", [0, 0, 0]) ?? [0, 0, 0];
  for (const [fgName, bgName, min, why] of PAIRS) {
    const bgBase = resolve(map, bgName, surface);
    const fg = resolve(map, fgName, bgBase ?? surface);
    if (!fg || !bgBase) {
      failures.push(`${theme}: ${fgName} or ${bgName} is missing or unparsable`);
      continue;
    }
    const ratio = contrast(fg, bgBase);
    const ok = ratio >= min;
    report.push({ theme, pair: `${fgName} on ${bgName}`, why, ratio, min, ok, fg: hex(fg), bg: hex(bgBase) });
    if (!ok) failures.push(`${theme}: ${fgName} on ${bgName} is ${ratio.toFixed(2)}:1, needs ${min}:1 (${why})`);
  }
}

if (process.argv.includes("--json")) {
  console.log(JSON.stringify({ report, failures }, null, 2));
} else {
  for (const theme of ["light", "dark"]) {
    console.log(`\n${theme}`);
    for (const row of report.filter((r) => r.theme === theme)) {
      console.log(
        `  ${row.ok ? "ok  " : "FAIL"} ${row.ratio.toFixed(2).padStart(5)}:1  ${row.pair}  (${row.fg} on ${row.bg})`,
      );
    }
  }
}

if (failures.length) {
  console.error(`\n${failures.length} contrast failure(s):`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
console.log("\nAll contrast pairs pass.");
