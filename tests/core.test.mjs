import assert from "node:assert/strict";
import test from "node:test";
import { auditProject, generateMarkdownReport, visualChecklist } from "../src/core.mjs";

test("sample app is review-ready and reports findings", () => {
  const result = auditProject("examples/sample-app");
  assert.equal(result.score >= 75, true);
  assert.equal(result.findings.length > 0, true);
});

test("report includes screenshot checklist and Codex prompt", () => {
  const result = auditProject("examples/sample-app");
  const report = generateMarkdownReport(result);
  assert.match(report, /Screenshot Review Checklist/);
  assert.match(report, /Codex Remediation Prompt/);
});

test("visual checklist is useful standalone documentation", () => {
  const checklist = visualChecklist();
  assert.match(checklist, /mobile/);
  assert.match(checklist, /keyboard/);
});
