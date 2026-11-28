// Beacon — build driver for the Black Friday deal finder.
// Node 22, standard library only, no network.
//
// The site lives in app/ beside this file: plain static files that a
// browser opens at app/index.html (ES modules and CSS, no build step),
// its deals held in its own data file. Nothing it runs, styles or shows
// loads over the network, and each deal links out to its store.
//
// What this driver does: it stages a runnable copy for the grader by
// copying app/ and screenshots/ into the output directory, then writes
// dossier.json there — the summary the judge reads (the screenshots,
// the first load's files and bytes, and the source) — using the vendored
// make.fun library in vendor/. vendor/makefun-frontend.ts stays as the
// kit handed it out: the scorer rebuilds the dossier with its own copy
// and compares byte for byte.
//
// The output directory is /output inside the grader's container.
// Outside it, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the site locally with `node serve.ts`, then open
// http://localhost:8080.

import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// Stage one top-level folder of the repo into the output directory:
// make the destination, then copy the whole folder over when it exists.
function stage(name) {
  const from = path.join(repoRoot, name);
  const to = path.join(outDir, name);
  fs.mkdirSync(to, { recursive: true });
  if (fs.existsSync(from)) {
    fs.cpSync(from, to, { recursive: true });
  }
}

fs.mkdirSync(outDir, { recursive: true });
stage("app");
stage("screenshots");

// The scorer's own caps (reference/gate.json in the kit). Only
// text_max_bytes shapes the dossier's bytes; the rest refuse an entry
// the scorer would refuse outright: more than four screenshots, any
// one over 256 KiB, more than 993 files and directories in app/, or
// more than 16 MiB of app files in total.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: {
    max: 4,
    max_bytes: 262144,
  },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
fs.writeFileSync(path.join(outDir, "dossier.json"), dossier);
