# Launch Notes

## v0.1.0 Positioning

Interface Proof is a local UI quality gate for AI-coded frontends.

## Launch Angle

AI-generated UI often looks acceptable in one preview but misses accessibility, responsive behavior, focus states, and polish. This project gives agents a deterministic report before human screenshot review.

## Demo

```bash
npm test
node src/cli.mjs audit examples/sample-app --out validation/sample-app-report.md
```

## First Public Message

Interface Proof helps Codex and other AI coding agents catch frontend quality issues before review: missing labels, icon button names, fixed-width traps, weak focus states, placeholder copy, and visual polish risks.
