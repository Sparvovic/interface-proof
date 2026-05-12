# Premium UI Principles

Interface Proof is not a design oracle. It enforces a small set of practical standards that repeatedly catch low-quality AI-generated UI before review.

## Structure

- Use the first screen for the real product experience, not filler marketing.
- Keep hierarchy clear: one primary action, obvious secondary actions, and readable body copy.
- Avoid nested cards and decorative containers that do not clarify the workflow.
- Give fixed-format UI stable dimensions so hover, loading, and long text do not shift layout.

## Typography

- Use responsive layout constraints, not viewport-scaled font-size tricks.
- Keep letter spacing at normal values unless the design system requires otherwise.
- Make compact panels use compact type; reserve hero-scale type for true heroes.
- Check the longest realistic label in every button, tab, and card.

## Interaction

- Every interactive element needs visible focus.
- Icon-only controls need accessible names.
- Loading, empty, error, disabled, hover, and focus states should be present for core workflows.
- Keyboard navigation must reach the same controls as pointer navigation.

## Color And Surfaces

- Avoid one-note palettes dominated by a single hue family.
- Use status colors intentionally and consistently.
- Keep contrast high enough for normal text and controls.
- Prefer the existing design system before inventing new colors, radii, shadows, or component variants.

## Agent Rule

Codex should fix concrete UI quality issues, then request screenshot review for visual judgment. It should not claim a design is polished from static checks alone.
