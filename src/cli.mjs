#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { auditProject, generateMarkdownReport, visualChecklist } from "./core.mjs";

const args = process.argv.slice(2);
const command = args[0];

if (!command || ["-h", "--help"].includes(command)) {
  printHelp();
  process.exit(command ? 0 : 1);
}

try {
  if (command === "audit") {
    const projectDir = args[1];
    if (!projectDir) throw new Error("Missing project directory.");
    const result = auditProject(projectDir);
    const out = readFlag("--out");
    const json = args.includes("--json");
    const threshold = Number(readFlag("--threshold") || 75);

    if (out) writeFile(out, json ? `${JSON.stringify(result, null, 2)}\n` : generateMarkdownReport(result));

    process.stdout.write(json ? `${JSON.stringify(result, null, 2)}\n` : `${result.grade}: ${result.score}/100 (${result.findings.length} findings)\n`);
    process.exit(result.score >= threshold || args.includes("--no-fail") ? 0 : 2);
  }

  if (command === "checklist") {
    const out = readFlag("--out");
    const content = visualChecklist();
    if (out) {
      writeFile(out, content);
      process.stdout.write(`Wrote ${path.resolve(out)}\n`);
    } else {
      process.stdout.write(content);
    }
    process.exit(0);
  }

  throw new Error(`Unknown command: ${command}`);
} catch (error) {
  process.stderr.write(`interface-proof: ${error.message}\n`);
  process.exit(1);
}

function readFlag(name) {
  const index = args.indexOf(name);
  if (index === -1) return undefined;
  return args[index + 1];
}

function writeFile(filePath, content) {
  const absolutePath = path.resolve(filePath);
  fs.mkdirSync(path.dirname(absolutePath), { recursive: true });
  fs.writeFileSync(absolutePath, content.endsWith("\n") ? content : `${content}\n`);
}

function printHelp() {
  process.stdout.write(`interface-proof\n\nUsage:\n  interface-proof audit <project-dir> [--out report.md] [--json] [--threshold 75] [--no-fail]\n  interface-proof checklist [--out docs/VISUAL_CHECKLIST.md]\n\nExamples:\n  node src/cli.mjs audit examples/sample-app --out validation/sample-app-report.md\n  node src/cli.mjs checklist --out docs/VISUAL_CHECKLIST.md\n`);
}
