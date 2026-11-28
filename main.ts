// Bargain Beacon — black-friday-deal-finder-01 entry (Node 22, stdlib only).
//
// The site is the plain static files in app/ beside this file: index.html,
// style.css, app.js and deals.js. No build step, nothing loaded over the
// network. This program hands the entry in: it copies app/ and screenshots/
// into the output directory and writes dossier.json there with the vendored
// make.fun library, exactly as the kit requires. vendor/makefun-frontend.ts
// stays untouched — the gate rebuilds the dossier with its own copy and the
// two must match byte for byte.
//
// Run locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The output directory itself is mounted by the grader: never remove it,
// only create it and write inside it.
mkdirSync(out, { recursive: true });
cpSync(join(here, "app"), join(out, "app"), { recursive: true });

const shots = join(here, "screenshots");
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(shots)) {
  // Copy only real files, in name order, so both runs write identical bytes.
  for (const name of readdirSync(shots).sort()) {
    const src = join(shots, name);
    if (statSync(src).isFile()) cpSync(src, join(out, "screenshots", name));
  }
}

// Gate caps from the kit: at most 4 screenshots of 256 KiB, app/ at most
// 993 files and 16 MiB, dossier text at most 160 KiB.
writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
