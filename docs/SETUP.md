# Setup

## Requirements

- Node.js 20 or newer.
- No API keys.
- No browser dependencies for the MVP.

## Install

```bash
npm install
```

## Verify

```bash
npm test
node src/cli.mjs audit examples/sample-app --out validation/sample-app-report.md
```

## Optional Global Use

```bash
npm link
interface-proof audit examples/sample-app
```
