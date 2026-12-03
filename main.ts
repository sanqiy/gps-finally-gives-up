// Where the GPS Finally Gives Up — make.fun one-liner entry.
//
// The program writes one line to <output dir>/entry.txt: the thing a GPS
// says out loud at the moment it finally gives up on you. It speaks in
// the device's own flat, faintly passive-aggressive voice — quitting on
// the driver, and blaming them on the way out.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line itself, written fresh for this bounty.
const ENTRY =
  "I have stopped caring where you are going. Frankly, neither have you.";

// The kit's gate: /output/entry.txt must be UTF-8 text of 1 to 200
// characters, not only white space.
const MAX_CHARS = 200;

function charCount(text: string): number {
  // Count Unicode code points, the way a reader counts characters.
  return [...text].length;
}

function validate(line: string): void {
  const chars = charCount(line);
  if (chars < 1 || chars > MAX_CHARS) {
    throw new Error(`entry must be 1-${MAX_CHARS} characters, got ${chars}`);
  }
  if (line.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (/[\r\n]/.test(line)) {
    throw new Error("entry must be a single line");
  }
  // No control characters: the file is plain spoken text.
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(line)) {
    throw new Error("entry must not contain control characters");
  }
}

// Read the written file back and confirm it is exactly the line the
// gate will see: same bytes, valid UTF-8, no trailing newline.
function verifyWritten(path: string, expected: string): void {
  const bytes = readFileSync(path);
  const text = bytes.toString("utf8");
  if (text !== expected) {
    throw new Error("written entry.txt does not match the entry");
  }
  if (bytes[bytes.length - 1] === 0x0a) {
    throw new Error("entry.txt must not end with a newline");
  }
  validate(text);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
validate(ENTRY);
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
// No trailing newline: the file is the line, exactly as judged.
writeFileSync(outPath, ENTRY, "utf8");
verifyWritten(outPath, ENTRY);
console.log(`wrote ${outPath} (${charCount(ENTRY)} chars)`);
