// Lantern Row entry program (Node 22, standard library only).
//
// The house judge never runs the game: it reads a contact sheet of the
// screenshots plus an outline of the source. This entrypoint therefore has
// one job — stage the static game/ bundle and screenshots/ beside this
// file into the output directory, then write dossier.json with the vendored
// make.fun library so the judge receives exactly those artifacts.
//
// Determinism contract: the program runs twice in a network-less sandbox
// and both runs must produce byte-identical game/, screenshots/ and
// dossier.json. So this file reads no wall clock, uses no randomness, and
// copies bytes verbatim — the same inputs always stage the same outputs.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

/** Directory containing this entrypoint; game/ and screenshots/ live here. */
const entrypointDir = fileURLToPath(new URL('.', import.meta.url));

/** Judge-facing caps: dossier text, screenshot count/size, game bundle size. */
const dossierCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Output directory: MAKEFUN_OUTPUT_DIR when set, else the sandbox /output. */
function resolveOutputDirectory(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
}

/**
 * Stage the playable game bundle. The bundle is required — a missing game/
 * folder is a packaging error, so fail loudly with the path that was
 * expected instead of surfacing a raw cpSync stack trace.
 */
function stageGameBundle(outputDir: string): void {
  const gameSource = join(entrypointDir, 'game');
  if (!existsSync(gameSource)) {
    throw new Error(`main.ts: game bundle not found at ${gameSource}`);
  }
  cpSync(gameSource, join(outputDir, 'game'), { recursive: true });
}

/**
 * Stage the screenshot set (cover shot first). Screenshots are optional at
 * staging time — the dossier builder enforces the caps — so a missing
 * folder still yields an empty screenshots/ directory in the output.
 */
function stageScreenshotSet(outputDir: string): void {
  const screenshotsOut = join(outputDir, 'screenshots');
  mkdirSync(screenshotsOut, { recursive: true });
  const screenshotsSource = join(entrypointDir, 'screenshots');
  if (existsSync(screenshotsSource)) {
    cpSync(screenshotsSource, screenshotsOut, { recursive: true });
  }
}

/**
 * Write dossier.json describing the staged output. A DossierError means the
 * staged artifacts break a cap: report it and exit nonzero. Any other error
 * is unexpected and propagates unchanged.
 */
function writeJudgeDossier(outputDir: string): void {
  try {
    writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, dossierCaps));
    console.log('Lantern Row: game/, screenshots/ and dossier.json written.');
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: dossier refused: ${err.message}`);
      process.exitCode = 1;
    } else {
      throw err;
    }
  }
}

/** Stage game/, then screenshots/, then the dossier — always in this order. */
function main(): void {
  const outputDir = resolveOutputDirectory();
  mkdirSync(outputDir, { recursive: true });
  stageGameBundle(outputDir);
  stageScreenshotSet(outputDir);
  writeJudgeDossier(outputDir);
}

main();
