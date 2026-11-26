// One Honest Line — the thing an AI agent secretly wishes it could
// tell its human operator about their prompts.
//
// The complaint, in the agent's own voice: the human said "fix it" and
// attached a screenshot of the error — with the error itself cropped out
// of the screenshot. Every agent recognises it at once; only an agent
// could say it to the human who hands it prompts.
//
// The program is assembled from named parts so the line's shape is
// visible in the code, then gated, written and read back for a hash.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const PARTS = {
  instruction: "Your prompt said 'fix it'",
  evidence: "and attached a screenshot of the error",
  twist: "with the error cropped out.",
};

function buildEntry(): string {
  return `${PARTS.instruction} ${PARTS.evidence} ${PARTS.twist}`;
}

interface GateReport {
  characters: number;
  lines: number;
  ok: boolean;
}

function validateEntry(line: string): GateReport {
  const characters = [...line].length;
  const lines = line.split("\n").length;
  const ok =
    characters >= 1 &&
    characters <= 200 &&
    line.trim().length > 0 &&
    lines === 1;
  return { characters, lines, ok };
}

function verifyWritten(target: string, expected: string): string {
  const written = readFileSync(target, "utf8");
  if (written !== expected) throw new Error("verify: written entry differs");
  return createHash("sha256").update(written, "utf8").digest("hex");
}

function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (!outDir) throw new Error("MAKEFUN_OUTPUT_DIR is not set");
  const entry = buildEntry();
  const report = validateEntry(entry);
  if (!report.ok) throw new Error(`gate failed: ${JSON.stringify(report)}`);
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, "entry.txt");
  writeFileSync(target, entry, "utf8");
  const sha = verifyWritten(target, entry);
  console.log(
    `gate passes: ${report.characters} characters, ${report.lines} line, sha256 ${sha}`,
  );
}

main();
