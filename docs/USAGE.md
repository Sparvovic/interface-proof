# Usage

## Audit a Frontend Folder

```bash
node src/cli.mjs audit path/to/frontend --out validation/interface-proof-report.md
```

## JSON Output

```bash
node src/cli.mjs audit path/to/frontend --json
```

## Thresholds

Default passing score is 75.

```bash
node src/cli.mjs audit path/to/frontend --threshold 85
```

Use `--no-fail` when generating reports for intentionally flawed fixtures.

## Checklist

```bash
node src/cli.mjs checklist --out docs/VISUAL_CHECKLIST.md
```

## AI Agent Usage

Codex should:

- Run the audit before claiming the frontend is ready.
- Fix errors before warnings, warnings before info.
- Preserve existing components, tokens, and conventions.
- Capture or request screenshots for final visual judgment.

Codex should not:

- Rewrite unrelated UI.
- Treat static checks as full accessibility compliance.
- Ignore responsive states because desktop preview looks fine.

## Before/After Review

Use `examples/before-after.md` to show how Interface Proof findings translate into concrete UI improvements. Keep before/after notes specific: name the issue, the fix, and the validation evidence.
