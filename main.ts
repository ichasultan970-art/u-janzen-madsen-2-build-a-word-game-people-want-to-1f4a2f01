// DOVETAIL entry packager for make.fun (Node 22, standard library only).
// Copies game/ and screenshots/ into MAKEFUN_OUTPUT_DIR (or /output) and builds /output/dossier.json
// using the vendored makefun-game.ts helper.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const entryRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const gameSrc = join(entryRoot, 'game');

if (!existsSync(join(gameSrc, 'index.html'))) {
  console.error('main.ts: missing game/index.html entrypoint');
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
cpSync(gameSrc, join(outDir, 'game'), { recursive: true });

const screenshotsSrc = join(entryRoot, 'screenshots');
const screenshotsOut = join(outDir, 'screenshots');
mkdirSync(screenshotsOut, { recursive: true });
if (existsSync(screenshotsSrc)) {
  cpSync(screenshotsSrc, screenshotsOut, { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
} catch (error) {
  if (error instanceof DossierError) {
    console.error(`main.ts: buildDossier refused entry (${error.limit ?? 'rule'}): ${error.message}`);
    process.exitCode = 1;
  } else {
    throw error;
  }
}
