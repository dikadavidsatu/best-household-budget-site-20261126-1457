// Hearth & Ledger — entry program for best-household-budget-site-20261126-1457.
//
// The site itself is this directory's app/ folder: plain static files
// (ES modules, one stylesheet, no build step) that any static HTTP server
// can serve with app/ at its root. Nothing the site runs, styles or shows
// is loaded over the network — every file it names lives under app/.
//
// This program hands the site in: it copies app/ and screenshots/ from
// beside this file to the output directory and writes dossier.json there
// with buildDossier from vendor/makefun-frontend.ts. That vendored file is
// the kit's copy, unchanged — the scorer rebuilds the dossier with its own
// copy and compares the two byte for byte.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the site itself with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps (reference/gate.json): only text_max_bytes shapes the
// dossier bytes; the others refuse an entry the scorer would refuse (more
// than 4 screenshots or one over 256 KiB; more than 993 files and
// directories in app/ or 16 MiB of app files in all).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

console.log('Hearth & Ledger handed in: app/, screenshots/ and dossier.json written to', out);
