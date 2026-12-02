// Sunpetal Acres — the make.fun hand-in program (Node 22, stdlib only).
// It copies this repository's game/ and screenshots/ into the output
// directory and writes /output/dossier.json with buildDossier from the
// vendored make.fun library. It runs twice and writes identical bytes:
// every step below is deterministic — sorted directory walks, no clock,
// no randomness — so the second run matches the first byte for byte.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's own caps, so a local run refuses exactly what the scorer
// would refuse: at most 4 screenshots of 256 KiB, at most 993 entries
// and 48 MiB under game/, and no game path over 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function sortedEntries(dir: string): string[] {
  return readdirSync(dir).sort();
}

// Pre-flight: the gate refuses symlinks and special files under game/
// and needs 3 or 4 screenshots, so say so plainly before copying
// anything instead of handing in an entry the scorer would refuse.
function checkTreePlainFiles(dir: string, label: string): void {
  const stack = [dir];
  while (stack.length > 0) {
    const current = stack.pop()!;
    for (const name of sortedEntries(current)) {
      const path = join(current, name);
      const st = statSync(path, { throwIfNoEntry: false });
      if (!st) throw new Error(`${label}: ${path} vanished while being read`);
      if (st.isDirectory()) stack.push(path);
      else if (!st.isFile()) {
        throw new Error(`${label}: ${path} is not a plain file (no symlinks or special files under ${label}/)`);
      }
    }
  }
}

function copyTreeDeterministic(from: string, to: string): void {
  // cpSync follows the directory order the filesystem gives, which can
  // vary; walking sorted keeps the copy (and any error order) stable.
  mkdirSync(to, { recursive: true });
  for (const name of sortedEntries(from)) {
    const src = join(from, name);
    const dst = join(to, name);
    if (statSync(src).isDirectory()) copyTreeDeterministic(src, dst);
    else cpSync(src, dst);
  }
}

function main(): void {
  // Start from a clean output directory so a stale file from an earlier
  // run can never leak into this one. The grader's output directory is
  // a mount point the program may not delete: clear only the entries
  // inside it, never the directory itself.
  mkdirSync(out, { recursive: true });
  for (const name of readdirSync(out)) {
    rmSync(join(out, name), { recursive: true, force: true });
  }

  const gameDir = join(here, 'game');
  if (!existsSync(join(gameDir, 'index.html'))) {
    throw new Error('game/index.html is missing: the game cannot be handed in without it');
  }
  checkTreePlainFiles(gameDir, 'game');
  copyTreeDeterministic(gameDir, join(out, 'game'));

  const shotsDir = join(here, 'screenshots');
  if (existsSync(shotsDir)) {
    checkTreePlainFiles(shotsDir, 'screenshots');
    if (sortedEntries(shotsDir).filter((n) => !n.startsWith('.')).length === 0) {
      throw new Error('screenshots/ is empty: the entry needs 3 or 4 screenshots of the game');
    }
    copyTreeDeterministic(shotsDir, join(out, 'screenshots'));
  } else {
    mkdirSync(join(out, 'screenshots'), { recursive: true });
  }

  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  const shots = existsSync(shotsDir) ? sortedEntries(shotsDir).length : 0;
  console.log(`Sunpetal Acres handed in: ${shots} screenshot(s), dossier ${dossier.length} bytes.`);
}

try {
  main();
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
