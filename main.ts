// The 2027 Chaos Forecast Open — one original line forecasting how
// chaotic the 2027 economic crisis will be.
//
// The program writes exactly that one line to
// $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt).
// It is deterministic: the same line on every run, no network, no input.
//
// The 140-character cap is the competition gate: the sealed scorer only
// accepts entry.txt when it holds UTF-8 text of 1-140 characters, so
// the program refuses to write anything outside that range.

import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The forecast itself. One photographable scene: a food-bank queue
// walking past a shuttered bank branch, and a laid-off teller trading
// her wedding ring for a bag of rice. Jobs (the layoff), prices (the
// ring for rice) and credit (the shuttered bank) all in one image.
const forecast =
  "In 2027, the food-bank queue walks past the shuttered bank branch, and a laid-off teller trades her wedding ring for a bag of rice.";

const line = forecast.trim();

// Single-sentence check: count sentence-ending punctuation ONLY when
// followed by whitespace or end-of-line, so abbreviations never
// miscount (the kit's strict check).
const sentenceEndings = (line.match(/[.!?](?:\s|$)/g) ?? []).length;

const checks: Array<[boolean, string]> = [
  [line.length >= 1, "line must not be empty"],
  [line.length <= 140, `line must be 1-140 characters, got ${line.length}`],
  [!line.includes("\n") && !line.includes("\r"), "line must be a single line"],
  [sentenceEndings === 1, `line must be exactly one sentence, got ${sentenceEndings} endings`],
  [!/\s{2,}/.test(line), "line must not contain double spaces"],
];

for (const [ok, message] of checks) {
  if (!ok) {
    throw new Error(message);
  }
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });

const outputPath = join(outputDir, "entry.txt");
writeFileSync(outputPath, line, { encoding: "utf-8", mode: 0o644 });
// writeFileSync's mode is masked by the process umask, so set it
// explicitly: the task requires the file at mode 0644.
chmodSync(outputPath, 0o644);
