// Pantry & Purse — hand-in program for best-household-budget-site-20261126-1457.
//
// What is being entered is a static website: the app/ folder beside this
// file (index.html, theme.css, purse.js — no build step, nothing fetched
// from the network). This program's only job is to hand that site over
// the way the program/v1 harness expects:
//
//   1. copy app/ into the output directory,
//   2. copy screenshots/ alongside it when the folder is present,
//   3. write dossier.json describing the handed-in tree.
//
// The dossier is produced by buildDossier from vendor/makefun-frontend.ts,
// the kit's vendored helper, kept byte-for-byte as shipped: the scorer
// rebuilds the dossier with its own copy and compares the two, so the
// helper — and the caps passed to it below, which mirror the scorer's
// gate — must not drift. The caps: at most 4 screenshots of at most
// 256 KiB each, at most 993 files under app/, at most 16 MiB of app
// files in total, and text content clipped at 160 KiB per the dossier's
// own rules.
//
// Run it the way the grader does, with the output directory named by
// the environment (falling back to /output):
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts
//
// To look at the site itself instead, run `node serve.ts` and open
// http://localhost:8080.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });

cpSync(join(repoRoot, 'app'), join(outDir, 'app'), { recursive: true });

const shotsDir = join(repoRoot, 'screenshots');
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);

console.log(`Pantry & Purse handed in: app/, screenshots/ and dossier.json are in ${outDir}`);
