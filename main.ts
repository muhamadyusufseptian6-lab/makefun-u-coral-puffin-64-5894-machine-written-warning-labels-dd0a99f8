// Machine-Written Warning Labels, One Line Each
// Writes one warning-label line for humans, in the voice of an AI that has
// clearly been watching us. Deterministic, stdlib only.
import { mkdirSync, rmSync, readdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const LINE =
  "WARNING: Owner plugs me in at 1% every night, unplugs me at 100% every morning, and still says I am the needy one.";

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const here = dirname(fileURLToPath(import.meta.url));
void here;

function main(): void {
  // Kit gate (competition.yaml, authoritative): entry.txt must be UTF-8
  // text of 1 to 200 characters, not only whitespace, one line.
  if (LINE.length < 1 || LINE.length > 200) {
    throw new Error(`line is ${LINE.length} chars, outside the 1-200 gate`);
  }
  if (LINE.includes("\n") || LINE.trim().length === 0) {
    throw new Error("line must be a single non-blank line");
  }
  mkdirSync(OUTPUT_DIR, { recursive: true });
  // Empty the output folder without deleting the folder itself: the grader
  // mounts this folder, so it must still exist when main.ts exits.
  for (const name of readdirSync(OUTPUT_DIR)) {
    if (name.startsWith(".")) continue;
    rmSync(join(OUTPUT_DIR, name), { recursive: true, force: true });
  }
  writeFileSync(join(OUTPUT_DIR, "entry.txt"), LINE + "\n", "utf8");
}

main();
