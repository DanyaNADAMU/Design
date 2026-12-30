#!/usr/bin/env node
// Builds `registry/*.json` from `primitives/` and checks the result is current.
//
// Why a registry at all: shadcn's model is that a component is *copied* into the
// consumer, not imported. The consumer then owns it, can change it, and never
// breaks when the design system releases. That only works if the copy is
// reproducible — hence one JSON per primitive with its exact files and
// dependencies, which `shadcn add <url>` can consume directly.
//
// Usage:
//   node scripts/build-registry.mjs          # rewrite registry/
//   node scripts/build-registry.mjs --check  # exit 1 if registry/ is stale
//
// The registry is generated, never hand-edited: a hand-written index drifts from
// the folder it describes on the first busy day.

import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const primitivesDir = join(root, "primitives", "src");
const registryDir = join(root, "registry");

// One entry per registry item. `deps` are npm packages the consumer must have;
// `utils` is the shared cn() helper, which every component imports and which is
// therefore its own item.
const ITEMS = [
  {
    name: "utils",
    files: ["lib/utils.ts"],
    type: "registry:lib",
    deps: ["clsx", "tailwind-merge"],
    description: "cn() — class merge helper every primitive imports.",
  },
  {
    name: "button",
    files: ["components/ui/button.tsx"],
    deps: ["class-variance-authority"],
    utils: true,
    description: "Six variants, four sizes, busy state that keeps its width.",
  },
  {
    name: "field",
    files: ["components/ui/field.tsx"],
    deps: [],
    utils: true,
    description: "Input and Select with the label, hint and error wiring built in.",
  },
  {
    name: "card",
    files: ["components/ui/card.tsx"],
    deps: [],
    utils: true,
    description: "Card, header, title, description, content, footer.",
  },
  {
    name: "badge",
    files: ["components/ui/badge.tsx"],
    deps: ["class-variance-authority"],
    utils: true,
    description: "Status chip with an optional dot, so colour is never the only signal.",
  },
  {
    name: "dialog",
    files: ["components/ui/dialog.tsx"],
    deps: [],
    utils: true,
    description: "Native <dialog>: top layer, Escape and focus trap come from the platform.",
  },
  {
    name: "toast",
    files: ["components/ui/toast.tsx"],
    deps: [],
    utils: true,
    description: "Live-region toasts; errors persist, the timer pauses on hover and focus.",
  },
  {
    name: "table",
    files: ["components/ui/table.tsx"],
    deps: [],
    utils: true,
    description: "Table shell with tabular numerals and an empty state.",
  },
  {
    name: "states",
    files: ["components/ui/states.tsx"],
    deps: [],
    utils: true,
    description: "Empty state, skeleton and skeleton rows.",
  },
];

function registryFile(item) {
  // The Design tree mirrors the consumer layout on purpose: `src/lib/utils.ts`
  // and `src/components/ui/*.tsx` are exactly where the files must land, so a
  // copy is a copy and the imports resolve without rewriting a single path.
  const files = item.files.map((file) => ({
    path: `src/${file}`,
    content: readFileSync(join(primitivesDir, file), "utf8"),
    type: item.type ?? "registry:ui",
  }));
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: item.name,
    type: "registry:ui",
    description: item.description,
    dependencies: item.deps,
    registryDependencies: item.utils ? ["utils"] : [],
    files,
  };
}

const rendered = new Map(
  ITEMS.map((item) => [`${item.name}.json`, JSON.stringify(registryFile(item), null, 2) + "\n"]),
);

const check = process.argv.includes("--check");

if (check) {
  const problems = [];
  for (const [name, content] of rendered) {
    let current;
    try {
      current = readFileSync(join(registryDir, name), "utf8");
    } catch {
      problems.push(`${name} is missing — run node scripts/build-registry.mjs`);
      continue;
    }
    if (current !== content) problems.push(`${name} is stale — run node scripts/build-registry.mjs`);
  }
  const extra = readdirSync(registryDir).filter((f) => f.endsWith(".json") && !rendered.has(f));
  for (const name of extra) problems.push(`${name} has no source in primitives/ — delete it or add the item`);

  if (problems.length) {
    console.error(`registry: ${problems.length} problem(s)\n`);
    for (const p of problems) console.error(`  ${p}`);
    process.exit(1);
  }
  console.log(`registry: ${rendered.size} items, all current`);
} else {
  rmSync(registryDir, { recursive: true, force: true });
  mkdirSync(registryDir, { recursive: true });
  for (const [name, content] of rendered) writeFileSync(join(registryDir, name), content);
  console.log(`registry: wrote ${rendered.size} items`);
}
