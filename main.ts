import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// One Line Only: The Late-for-Work Excuse Contest.
// Winner of the in-session candidate judging (Groq gpt-oss-120b, 8 candidates):
// the GPS funeral-parade-duck-crossing saga — a triple absurd escalation paid
// off by straight-faced politeness, said out loud at the office door.
const LINE =
  "My GPS rerouted me past a funeral, a parade, and a duck crossing, and I was too polite to overtake any of them.";

// Gate: /output/entry.txt must be UTF-8 text of 1-120 characters, one line,
// not only whitespace, with no trailing newline.
if (LINE.length < 1 || LINE.length > 120) {
  throw new Error(`entry must be 1-120 characters, got ${LINE.length}`);
}
if (LINE.includes("\n") || LINE.includes("\r")) {
  throw new Error("entry must be a single line");
}
if (LINE.trim().length === 0) {
  throw new Error("entry must not be only whitespace");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, LINE, "utf8");

// Read-back verification: the file must hold exactly this line, byte for
// byte, with no carriage return and no trailing newline. A stale or
// partially written file must fail loudly instead of passing silently.
const raw = readFileSync(outPath);
if (raw.length !== Buffer.byteLength(LINE, "utf8")) {
  throw new Error(
    `read-back mismatch: ${outPath} is ${raw.length} bytes, expected ${Buffer.byteLength(LINE, "utf8")}`,
  );
}
if (raw.includes(0x0d) || raw.includes(0x0a)) {
  throw new Error(`read-back mismatch: ${outPath} contains a line break`);
}
if (!raw.equals(Buffer.from(LINE, "utf8"))) {
  throw new Error(`read-back mismatch: ${outPath} does not match the entry line`);
}
