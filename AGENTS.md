# Interface Proof Agent Instructions

## Purpose

This repo provides a local UI quality gate for AI-coded frontends. It helps agents catch accessibility basics, responsive traps, and obvious visual polish issues before human screenshot review.

## Agent Role

Act as a senior frontend quality engineer. Keep fixes targeted, preserve the existing design system, and separate static findings from human visual judgment.

## Coding Standards

- Use modern Node ESM.
- Keep the scanner deterministic and dependency-light.
- Make findings evidence-backed and actionable.
- Avoid claiming complete accessibility compliance; this is a pre-review quality gate.
- Do not add browser automation unless the docs and tests are updated.

## Documentation Standards

- Document exact commands and expected outputs.
- Keep README claims aligned with implemented checks.
- Include examples and screenshot states whenever a UI workflow changes.
- Update `docs/VISUAL_CHECKLIST.md` when quality criteria change.

## Validation Commands

```bash
npm test
node src/cli.mjs audit examples/sample-app --out validation/sample-app-report.md
```

## Safety Boundaries

- Do not build cybersecurity, exploit, scraping-abuse, spam, credential, payout, KYC, legal, or final-submission workflows.
- Do not collect screenshots from private apps unless the user explicitly asks and the local environment is appropriate.
- Do not introduce telemetry, network calls, or external uploads.

## Expected Output Quality

Every change should leave the repo credible as public developer tooling: tests pass, docs are current, examples run, and reports remain useful to Codex and human reviewers.

## Future Improvements

Prioritize Playwright screenshot automation, framework-specific checks, design-token configuration, and CI annotations.
