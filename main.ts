// Pasar Malam Atlas hand-in program (Node 22, standard library only).
// The game is the static site under game/: a spot-the-difference campaign
// of 12 districts, 132 differences and 3 tiers, drawn in canvas code with
// no libraries and no network. This program copies game/ and
// screenshots/ to the output directory and writes dossier.json with the
// kit's vendored buildDossier, byte for byte the same on every run.
//
// Local check:  MAKEFUN_OUTPUT_DIR=/tmp/spot16-out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps, so a local run refuses exactly what grading refuses.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(out, caps);
  if (Buffer.byteLength(dossier) > DOSSIER_MAX_BYTES) {
    console.error(`dossier.json would be ${Buffer.byteLength(dossier)} bytes, over the ${DOSSIER_MAX_BYTES} cap`);
    process.exitCode = 1;
  } else {
    writeFileSync(join(out, 'dossier.json'), dossier);
    console.log(`Pasar Malam Atlas (12 districts, 132 differences, 3 tiers): dossier.json written (${Buffer.byteLength(dossier)} bytes, screenshot cap ${caps.screenshots.max} of ${DOSSIER_MAX_IMAGES} allowed, index cap ${INDEX_HTML_MAX_BYTES}, path cap ${GAME_PATH_MAX_BYTES})`);
  }
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
