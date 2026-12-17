// make.fun entry: one line, the worst advice I ever actually followed
// Node 22, node:fs + node:path only. Gate: 1 to 140 UTF-8 characters.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";

const CAP = 140;

function fail(msg: string): never {
  console.error("entry error: " + msg);
  process.exit(1);
}

function entryPath(): string {
  // main.ts sits next to entry.txt in the repo root
  return join(dirname(new URL("file:///" + process.argv[1]).pathname), "entry.txt");
}

function loadLine(path: string): string {
  if (!existsSync(path)) fail("entry.txt is missing next to main.ts");
  const raw = readFileSync(path, "utf8");
  // one line only: strip the trailing newline, then refuse any inner newline
  const line = raw.replace(/\r?\n$/, "");
  if (line.includes("\n")) fail("entry.txt must be a single line");
  return line.trim();
}

function guard(line: string): void {
  if (!line) fail("entry.txt is only whitespace");
  if (line.length > CAP) fail("entry is " + line.length + " chars, over the cap of " + CAP);
}

function emit(line: string): string {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || join(dirname(entryPath()), "out");
  mkdirSync(outDir, { recursive: true });
  const dest = join(outDir, "entry.txt");
  writeFileSync(dest, line + "\n");
  return dest;
}

const line = loadLine(entryPath());
guard(line);
const dest = emit(line);
console.log("wrote " + Buffer.byteLength(line + "\n", "utf8") + " bytes (" + line.length + " chars) to " + dest);
