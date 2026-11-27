// production-db-apology: writes the one-line apology from entry.txt
// to $MAKEFUN_OUTPUT_DIR/entry.txt, after checking it against the gate:
// exactly one line, 1-200 Unicode code points, not only whitespace.
// Node 22, standard library only, deterministic output.
// Written as plain JavaScript (no type annotations) so it runs under
// any Node 22 with a bare `node main.ts`, no flags needed.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_CHARS = 200;
const HERE = dirname(fileURLToPath(import.meta.url));
const SOURCE_PATH = join(HERE, "entry.txt");

function fail(message) {
  console.error(`error: ${message}`);
  process.exit(1);
}

// Check one candidate line against the gate and return its code-point count.
function checkGate(text) {
  if (text.includes("\n") || text.includes("\r")) {
    fail("entry must contain exactly one line");
  }
  const length = [...text].length; // code points, not UTF-16 units
  if (length < 1 || length > MAX_CHARS) {
    fail(`entry is ${length} characters; the gate allows 1-${MAX_CHARS}`);
  }
  if (text.trim().length === 0) {
    fail("entry must not be only whitespace");
  }
  return length;
}

// Load the apology exactly as stored next to this script.
const raw = readFileSync(SOURCE_PATH, "utf8");

// The gate wants a single line, so strip one trailing newline if present.
const text = raw.endsWith("\n") ? raw.slice(0, -1) : raw;
const length = checkGate(text);

// Write the bytes out, then read them back and confirm they match,
// and that the file on disk still passes the gate as read.
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
const bytes = Buffer.from(text + "\n", "utf8");
writeFileSync(outPath, bytes);
const written = readFileSync(outPath);
if (!written.equals(bytes)) {
  fail("verification failed: output bytes differ from the entry");
}
const roundTrip = written.toString("utf8");
checkGate(roundTrip.endsWith("\n") ? roundTrip.slice(0, -1) : roundTrip);

console.log(`wrote ${outPath} (${length} characters, ${bytes.length} bytes)`);
console.log(`entry: ${text}`);
