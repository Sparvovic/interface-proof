# Before / After Example

## Scenario

An AI agent generated a dashboard screen that looked acceptable in a desktop preview but had weak mobile behavior and accessibility gaps.

## Before

```html
<button><svg></svg></button>
<input placeholder="Search" />
<img src="/dashboard.png" />
```

```css
.dashboard {
  width: 1280px;
}

.title {
  letter-spacing: -0.06em;
}
```

Issues:

- Icon-only button has no accessible name.
- Input relies on placeholder text instead of a label.
- Image has no alt text.
- Layout uses a fixed desktop width.
- Negative letter spacing can hurt readability.

## After

```html
<button aria-label="Open dashboard filters"><svg aria-hidden="true"></svg></button>
<label for="dashboard-search">Search dashboards</label>
<input id="dashboard-search" name="dashboard-search" type="search" />
<img src="/dashboard.png" alt="Dashboard preview with revenue, task, and validation columns" />
```

```css
.dashboard {
  width: min(1120px, calc(100% - 32px));
}

.title {
  letter-spacing: 0;
}

button:focus-visible,
input:focus-visible {
  outline: 3px solid #7fc7ba;
  outline-offset: 3px;
}
```

Validation:

```bash
node src/cli.mjs audit examples/sample-app --out validation/sample-app-report.md
```

Result:

- Accessibility findings removed.
- Layout has mobile-safe width constraints.
- Focus state is visible.
- Final visual approval still requires desktop and mobile screenshots.
