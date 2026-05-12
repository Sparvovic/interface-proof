# Architecture

Interface Proof is a static pre-review gate.

## Components

- `src/cli.mjs`: command-line interface.
- `src/core.mjs`: file discovery, static checks, scoring, Markdown report generation.
- `tests/core.test.mjs`: regression coverage for audit and checklist output.
- `examples/sample-app`: realistic demo fixture.

## Audit Categories

- `accessibility`: language, labels, alt text, buttons, headings.
- `responsive`: viewport metadata, media/fluid sizing signals, fixed widths.
- `interaction`: focus visibility.
- `visual-polish`: palette balance, radii, letter spacing, placeholder copy.

## Scoring

The score starts at 100. Findings subtract weighted penalties based on severity and expected user impact. The MVP is intentionally heuristic: it catches obvious agent mistakes and creates a better review packet, but it does not replace browser-based visual QA.

## Extension Points

- Add checks in `src/core.mjs`.
- Add fixtures in `examples/`.
- Add regression tests in `tests/`.
- Add project-specific configuration once repeated false positives are known.
