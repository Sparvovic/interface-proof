import fs from "node:fs";
import path from "node:path";

const SCANNED_EXTENSIONS = new Set([".html", ".css", ".js", ".jsx", ".ts", ".tsx"]);
const IGNORE_DIRS = new Set([".git", "node_modules", "dist", "build", ".next", "coverage"]);

export function auditProject(projectDir) {
  const root = path.resolve(projectDir);
  const findings = [];
  let score = 100;

  function addFinding(severity, category, file, message, recommendation, penalty, evidence = "") {
    findings.push({ severity, category, file: file ? path.relative(root, file) : "", message, recommendation, evidence });
    score -= penalty;
  }

  if (!fs.existsSync(root)) {
    addFinding("error", "project", "", "Project directory does not exist.", "Pass a directory containing frontend source files.", 100, root);
    return buildResult(root, score, findings, { filesScanned: 0, colors: [] });
  }

  const files = listFiles(root).filter((file) => SCANNED_EXTENSIONS.has(path.extname(file)));
  const htmlLike = files.filter((file) => [".html", ".jsx", ".tsx"].includes(path.extname(file)));
  const cssFiles = files.filter((file) => path.extname(file) === ".css");
  const allText = files.map((file) => readText(file)).join("\n");
  const colors = extractColors(allText);

  if (files.length === 0) {
    addFinding("error", "project", "", "No frontend files were found.", "Audit a folder with HTML, CSS, JS, JSX, TS, or TSX files.", 80);
    return buildResult(root, score, findings, { filesScanned: 0, colors });
  }

  checkHtmlBasics(root, htmlLike, addFinding);
  checkAccessibility(root, htmlLike, addFinding);
  checkCssQuality(cssFiles, addFinding);
  checkResponsiveSignals(cssFiles, allText, addFinding);
  checkVisualPolish(files, allText, colors, addFinding);

  if (findings.length === 0) {
    findings.push({
      severity: "ok",
      category: "quality",
      file: "",
      message: "No issues found by the current static UI quality gate.",
      recommendation: "Still capture desktop and mobile screenshots before shipping.",
      evidence: ""
    });
  }

  return buildResult(root, score, findings, { filesScanned: files.length, colors });
}

export function generateMarkdownReport(result) {
  const grouped = groupBy(result.findings, (finding) => finding.category);
  const categorySections = [...grouped.entries()].map(([category, findings]) => {
    const lines = findings.map((finding, index) => {
      const file = finding.file ? `\nFile: \`${finding.file}\`` : "";
      const evidence = finding.evidence ? `\nEvidence: \`${finding.evidence}\`` : "";
      return `### ${index + 1}. ${finding.severity.toUpperCase()} - ${finding.message}${file}\n\nRecommendation: ${finding.recommendation}${evidence}\n`;
    });
    return [`## ${titleCase(category)}`, ``, ...lines].join("\n");
  });

  return [
    `# Interface Proof Report`,
    ``,
    `Project: \`${result.projectDir}\``,
    `Score: **${result.score}/100** (${result.grade})`,
    `Files scanned: ${result.metadata.filesScanned}`,
    ``,
    `## What This Gate Checks`,
    ``,
    `- Accessibility basics: labels, alt text, button names, heading structure.`,
    `- Responsive readiness: viewport metadata, media queries, fluid sizing signals.`,
    `- Visual polish: focus states, color variety, extreme radii, fixed-width traps, placeholder text.`,
    ``,
    ...categorySections,
    `## Screenshot Review Checklist`,
    ``,
    `Capture at least these states before marking a UI task complete:`,
    ``,
    `- Desktop: 1440 x 1000.`,
    `- Small laptop: 1280 x 800.`,
    `- Mobile: 390 x 844.`,
    `- Empty, loading, error, and long-content states where relevant.`,
    `- Keyboard focus on primary navigation and forms.`,
    ``,
    `## Codex Remediation Prompt`,
    ``,
    "```text",
    "Read this Interface Proof report. Fix the highest-severity UI quality findings with the smallest cohesive patch. Preserve the existing design system, rerun the audit, and describe screenshot states that still need human review.",
    "```",
    ``,
    `Codex should not rewrite the application, introduce a new design system, or claim visual approval without a screenshot review.`,
    ``
  ].join("\n");
}

export function visualChecklist() {
  return `# Visual Quality Checklist\n\n- Text fits inside controls at mobile and desktop widths.\n- Primary actions have visible hover, focus, disabled, and loading states.\n- Form inputs have labels and useful error states.\n- Navigation works with keyboard only.\n- Images have useful alt text or are explicitly decorative.\n- Layout does not rely on one fixed desktop width.\n- Components use the existing design system before custom styles.\n- Screenshots are captured for desktop, small laptop, and mobile.\n`;
}

function checkHtmlBasics(root, files, addFinding) {
  const htmlFiles = files.filter((file) => path.extname(file) === ".html");
  const htmlText = htmlFiles.map((file) => readText(file)).join("\n");

  if (htmlFiles.length > 0 && !/<html[^>]*\blang=/i.test(htmlText)) {
    addFinding("warning", "accessibility", htmlFiles[0], "Missing html lang attribute.", "Add a language attribute such as <html lang=\"en\">.", 6);
  }

  if (htmlFiles.length > 0 && !/<meta[^>]*name=["']viewport["']/i.test(htmlText)) {
    addFinding("error", "responsive", htmlFiles[0], "Missing viewport meta tag.", "Add a viewport meta tag so mobile layouts render correctly.", 12);
  }

  for (const file of files) {
    const text = readText(file);
    const headings = [...text.matchAll(/<h([1-6])\b/gi)].map((match) => Number(match[1]));
    if (headings.length > 0 && !headings.includes(1)) {
      addFinding("warning", "accessibility", file, "Headings are present but no h1 was found.", "Add one descriptive h1 for the page or screen.", 5);
    }
    for (let index = 1; index < headings.length; index += 1) {
      if (headings[index] - headings[index - 1] > 1) {
        addFinding("warning", "accessibility", file, "Heading levels skip unexpectedly.", "Keep heading order sequential for screen-reader navigation.", 4, `h${headings[index - 1]} to h${headings[index]}`);
        break;
      }
    }
  }
}

function checkAccessibility(root, files, addFinding) {
  for (const file of files) {
    const text = readText(file);
    const labelsByFor = new Set([...text.matchAll(/<label[^>]*\bfor=["']([^"']+)["'][^>]*>/gi)].map((match) => match[1]));

    for (const match of text.matchAll(/<img\b([^>]*)>/gi)) {
      if (!/\balt=/.test(match[1])) {
        addFinding("error", "accessibility", file, "Image is missing alt text.", "Add useful alt text or alt=\"\" for decorative images.", 10, trimEvidence(match[0]));
      }
    }

    for (const match of text.matchAll(/<input\b([^>]*)>/gi)) {
      const attrs = match[1];
      const id = attrs.match(/\bid=["']([^"']+)["']/i)?.[1];
      const hasProgrammaticLabel = /\baria-label=|\baria-labelledby=|\btype=["']hidden["']/i.test(attrs) || (id && labelsByFor.has(id));
      if (!hasProgrammaticLabel) {
        addFinding("error", "accessibility", file, "Input is missing a programmatic label.", "Add a <label for=\"...\">, aria-label, or aria-labelledby.", 10, trimEvidence(match[0]));
      }
    }

    for (const match of text.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi)) {
      const attrs = match[1];
      const body = stripTags(match[2]).trim();
      if (!body && !/\baria-label=|\btitle=/i.test(attrs)) {
        addFinding("error", "accessibility", file, "Icon-only button is missing an accessible name.", "Add aria-label or visible text.", 10, trimEvidence(match[0]));
      }
    }
  }
}

function checkCssQuality(files, addFinding) {
  const hasFocus = files.some((file) => /:focus-visible|:focus\b/.test(readText(file)));
  if (files.length > 0 && !hasFocus) {
    addFinding("warning", "interaction", files[0], "No focus styles were found.", "Add visible :focus-visible styles for keyboard users.", 8);
  }

  for (const file of files) {
    const text = readText(file);
    for (const match of text.matchAll(/letter-spacing\s*:\s*(-[0-9.]+)(px|em|rem)/gi)) {
      addFinding("warning", "visual-polish", file, "Negative letter spacing can hurt readability.", "Use normal letter spacing unless the design system explicitly requires it.", 4, match[0]);
    }
    for (const match of text.matchAll(/border-radius\s*:\s*([0-9.]+)px/gi)) {
      const value = Number(match[1]);
      if (value > 24) {
        addFinding("info", "visual-polish", file, "Large border radius detected.", "Confirm this is intentional and not generic AI-card styling.", 2, match[0]);
      }
    }
    for (const match of text.matchAll(/\bwidth\s*:\s*([0-9]{4,})px/gi)) {
      addFinding("warning", "responsive", file, "Large fixed width detected.", "Prefer max-width, minmax(), clamp(), or percentage-based layout.", 7, match[0]);
    }
  }
}

function checkResponsiveSignals(files, allText, addFinding) {
  const hasResponsiveCss = /@media|clamp\(|minmax\(|container-type|grid-template-columns\s*:\s*repeat\(auto/i.test(allText);
  if (files.length > 0 && !hasResponsiveCss) {
    addFinding("warning", "responsive", files[0], "No responsive layout signals found.", "Add media/container queries or fluid sizing for mobile and small laptop states.", 9);
  }
}

function checkVisualPolish(files, allText, colors, addFinding) {
  if (/\blorem ipsum\b|\bplaceholder\b|\bTODO\b/i.test(allText)) {
    addFinding("warning", "content", files[0], "Placeholder copy found in UI source.", "Replace placeholder copy with realistic product language before publishing.", 5);
  }

  if (colors.length >= 6) {
    const buckets = colors.map((color) => Math.round(hexToHue(color) / 45));
    const counts = new Map();
    for (const bucket of buckets) counts.set(bucket, (counts.get(bucket) || 0) + 1);
    const dominant = Math.max(...counts.values());
    if (dominant / buckets.length > 0.75) {
      addFinding("info", "visual-polish", files[0], "Palette appears dominated by one hue family.", "Check that status, neutral, and accent colors are intentionally balanced.", 3, `${dominant}/${buckets.length} colors in one hue bucket`);
    }
  }
}

function buildResult(projectDir, rawScore, findings, metadata) {
  const score = Math.max(0, Math.min(100, Math.round(rawScore)));
  return {
    projectDir,
    score,
    grade: score >= 90 ? "ship-shape" : score >= 75 ? "review-ready" : score >= 60 ? "needs polish" : "blocked",
    findings,
    metadata
  };
}

function listFiles(dir) {
  const output = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      output.push(...listFiles(fullPath));
    } else {
      output.push(fullPath);
    }
  }
  return output;
}

function readText(file) {
  return fs.readFileSync(file, "utf8");
}

function extractColors(text) {
  return [...new Set([...text.matchAll(/#[0-9a-f]{6}\b/gi)].map((match) => match[0].toLowerCase()))];
}

function hexToHue(hex) {
  const value = hex.replace("#", "");
  const r = Number.parseInt(value.slice(0, 2), 16) / 255;
  const g = Number.parseInt(value.slice(2, 4), 16) / 255;
  const b = Number.parseInt(value.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  if (delta === 0) return 0;
  let hue = 0;
  if (max === r) hue = ((g - b) / delta) % 6;
  if (max === g) hue = (b - r) / delta + 2;
  if (max === b) hue = (r - g) / delta + 4;
  return (hue * 60 + 360) % 360;
}

function groupBy(items, getKey) {
  const map = new Map();
  for (const item of items) {
    const key = getKey(item);
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(item);
  }
  return map;
}

function titleCase(value) {
  return value.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
}

function stripTags(value) {
  return value.replace(/<[^>]+>/g, "");
}

function trimEvidence(value) {
  return value.replace(/\s+/g, " ").trim().slice(0, 120);
}
