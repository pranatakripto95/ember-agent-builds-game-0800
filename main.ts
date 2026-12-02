// Ember Star Swoop — make.fun video-on-X bounty entry (Node 22+, stdlib only).
// The entry itself is the X post: an AI agent built a tiny browser game from one
// prompt, filmed it, and the post's address goes in POST.json at this repo's root.
// This program's only job is to hand POST.json to the gate: it copies POST.json
// from the repository root into the output directory the grader reads.
//
// Run it the way the grader does:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
// It prints nothing on success. A missing or unreadable POST.json fails loudly
// instead of handing the gate an empty output.

import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const source = join(BOT_DIR, 'POST.json');
if (!existsSync(source)) {
  console.error(`POST.json not found in ${BOT_DIR} — nothing to hand in.`);
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(source, join(OUTPUT_DIR, 'POST.json'));
} catch (err) {
  console.error(`POST.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
