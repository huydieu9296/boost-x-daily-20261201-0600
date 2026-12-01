// Entry program for the make.fun "Boost make.fun's newest posts on X" bounty.
// Node 22, standard library only. It takes POSTS.json from the repository root
// and writes the exact same bytes to the output directory, then exits 0.
// The entry itself is the four X posts listed in POSTS.json; the house reads
// POSTS.json from the repository and scores the posts' reposts, quotes and
// likes on X. Nothing this program writes is scored.
//
// Local test:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function fail(message: string): never {
  console.error(`boost-x-daily: ${message}`);
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });

const sourcePath = join(botDir, 'POSTS.json');
let contents: Buffer;
try {
  contents = readFileSync(sourcePath);
} catch (err) {
  fail(`cannot read ${sourcePath}: ${(err as Error).message}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(contents.toString('utf8'));
} catch {
  fail('POSTS.json is not valid JSON');
}

const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.length === 0 || posts.length > 4) {
  fail('POSTS.json must list 1 to 4 post addresses');
}
if (posts.some((p) => typeof p !== 'string' || !/^https:\/\/x\.com\/[^/]+\/status\/\d+$/.test(p))) {
  fail('every entry in POSTS.json must be an https://x.com/<handle>/status/<id> address');
}

const unique = new Set(posts as string[]);
if (unique.size !== posts.length) {
  fail('POSTS.json lists the same post more than once');
}

writeFileSync(join(outputDir, 'POSTS.json'), contents);
console.log(`boost-x-daily: wrote ${posts.length} post addresses to ${join(outputDir, 'POSTS.json')}`);
