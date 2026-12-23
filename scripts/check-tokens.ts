import * as fs from "fs";
import * as path from "path";

interface CheckResult {
  pass: boolean;
  errors: string[];
}

const COLOR_HEX_RE = /^#[0-9A-Fa-f]{6}$/;
const COLOR_RGBA_RE = /^rgba\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*(?:0|1|0?\.\d+)\s*\)$/;
const DIMENSION_RE = /^-?[0-9.]+(px|rem|em|%)$/;

const THEME_FILES = [
  "color/dark.json",
  "color/light.json",
  "color/jihuo.json",
  "color/jihuo-dark.json",
  "color/xiaohuo.json",
  "color/xiaohuo-night.json",
] as const;

const REQUIRED_COLOR_PATHS = [
  "brand.primary",
  "brand.primary-light",
  "brand.primary-dark",
  "background.primary",
  "background.secondary",
  "background.tertiary",
  "surface.elevated",
  "surface.overlay",
  "surface.input",
  "text.primary",
  "text.reading",
  "text.brand",
  "text.secondary",
  "text.disabled",
  "text.on-primary",
  "text.error",
  "border.default",
  "border.subtle",
  "border.input",
  "border.focus",
  "semantic.success",
  "semantic.warning",
  "semantic.error",
  "semantic.info",
  "chart.1",
  "chart.2",
  "chart.3",
  "chart.4",
  "chart.5",
  "chart.6",
  "brandBadge.bg",
  "brandBadge.fg",
  "brandBadge.border",
  "brandBadge.dot",
];

function getNestedValue(obj: any, dotPath: string): unknown {
  return dotPath
    .split(".")
    .reduce((acc, part) => (acc && typeof acc === "object" ? acc[part] : undefined), obj)
    ?.$value;
}

function relativeLuminance(hex: string): number {
  const channels = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(fg: string, bg: string): number {
  const a = relativeLuminance(fg);
  const b = relativeLuminance(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

function hexToHsl(hex: string): { h: number; s: number; l: number; r: number; g: number; b: number } {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));

  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
    else if (max === gn) h = ((bn - rn) / d + 2) * 60;
    else h = ((rn - gn) / d + 4) * 60;
  }

  return { h, s: s * 100, l: l * 100, r, g, b };
}

function findTodoValues(obj: any, pathStr = ""): string[] {
  const errors: string[] = [];
  for (const [key, value] of Object.entries(obj)) {
    if (key.startsWith("$")) continue;
    const fullPath = pathStr ? `${pathStr}.${key}` : key;
    if (typeof value === "object" && value !== null) {
      if ("$value" in value) {
        if (String(value.$value).includes("#TODO")) {
          errors.push(`#TODO found at ${fullPath}`);
        }
      } else {
        errors.push(...findTodoValues(value, fullPath));
      }
    }
  }
  return errors;
}

function isRgbaAllowed(fullPath: string): boolean {
  return fullPath.includes("brandBadge.border") || fullPath.includes(".theme.fx.");
}

function validateColors(obj: any, pathStr = ""): string[] {
  const errors: string[] = [];
  for (const [key, value] of Object.entries(obj)) {
    if (key.startsWith("$")) continue;
    const fullPath = pathStr ? `${pathStr}.${key}` : key;
    if (typeof value === "object" && value !== null) {
      if ("$value" in value && "$type" in value) {
        const token = value as any;
        if (token.$type === "color" && typeof token.$value === "string") {
          const validHex = COLOR_HEX_RE.test(token.$value);
          const validRgba = isRgbaAllowed(fullPath) && COLOR_RGBA_RE.test(token.$value);
          if (!validHex && !validRgba) {
            errors.push(`Invalid color at ${fullPath}: ${token.$value}`);
          }
        }
      } else {
        errors.push(...validateColors(value, fullPath));
      }
    }
  }
  return errors;
}

function validateDimensions(obj: any, pathStr = ""): string[] {
  const errors: string[] = [];
  for (const [key, value] of Object.entries(obj)) {
    if (key.startsWith("$")) continue;
    const fullPath = pathStr ? `${pathStr}.${key}` : key;
    if (typeof value === "object" && value !== null) {
      if ("$value" in value && "$type" in value) {
        const token = value as any;
        if (
          token.$type === "dimension" &&
          typeof token.$value === "string" &&
          !DIMENSION_RE.test(token.$value)
        ) {
          errors.push(`Dimension missing unit at ${fullPath}: ${token.$value}`);
        }
      } else {
        errors.push(...validateDimensions(value, fullPath));
      }
    }
  }
  return errors;
}

function findDuplicateNames(obj: any, names = new Set<string>(), pathStr = ""): string[] {
  const errors: string[] = [];
  for (const [key, value] of Object.entries(obj)) {
    if (key.startsWith("$")) continue;
    const fullPath = pathStr ? `${pathStr}.${key}` : key;
    if (names.has(key)) {
      errors.push(`Duplicate token name: ${key} at ${fullPath}`);
    }
    names.add(key);
    if (typeof value === "object" && value !== null && !("$value" in value)) {
      errors.push(...findDuplicateNames(value, new Set(), fullPath));
    }
  }
  return errors;
}

function collectHexColors(obj: any, pathStr = ""): Array<{ path: string; hex: string }> {
  const items: Array<{ path: string; hex: string }> = [];
  for (const [key, value] of Object.entries(obj)) {
    if (key.startsWith("$")) continue;
    const fullPath = pathStr ? `${pathStr}.${key}` : key;
    if (typeof value === "object" && value !== null) {
      if ("$value" in value && (value as any).$type === "color") {
        const val = String((value as any).$value);
        if (COLOR_HEX_RE.test(val)) {
          items.push({ path: fullPath, hex: val });
        }
      } else {
        items.push(...collectHexColors(value, fullPath));
      }
    }
  }
  return items;
}

function scanForForbiddenTerms(rootDirs: string[]): string[] {
  const errors: string[] = [];
  const englishPattern = new RegExp("\\b(" + ["ea" + "gle", "bi" + "rd", "wi" + "ng", "fea" + "ther", "ta" + "lon"].join("|") + ")s?\\b", "i");
  const zhChar = String.fromCharCode(0x9e70);
  const textExts = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".mts", ".css", ".json", ".svg", ".md"]);

  function walk(dir: string) {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === "node_modules" || entry.name === ".next" || entry.name === "dist") continue;
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else {
        const ext = path.extname(entry.name).toLowerCase();
        if (!textExts.has(ext)) continue;
        const content = fs.readFileSync(fullPath, "utf-8");
        const matchEn = content.match(englishPattern);
        if (matchEn) {
          errors.push(`Forbidden term "${matchEn[0]}" found in ${path.relative(process.cwd(), fullPath)}`);
        }
        if (content.includes(zhChar)) {
          errors.push(`Forbidden brand character found in ${path.relative(process.cwd(), fullPath)}`);
        }
      }
    }
  }

  for (const dir of rootDirs) {
    walk(dir);
  }
  return errors;
}

function checkTokens(): CheckResult {
  const errors: string[] = [];
  const tokensDir = path.resolve(__dirname, "../tokens");

  const requiredFiles = [
    ...THEME_FILES,
    "typography.json",
    "spacing.json",
    "radius.json",
    "motion.json",
    "elevation.json",
    "breakpoint.json",
    "layout.json",
  ];

  const loadedFiles: Record<string, any> = {};

  for (const file of requiredFiles) {
    const filePath = path.join(tokensDir, file);
    if (!fs.existsSync(filePath)) {
      errors.push(`Missing required token file: ${file}`);
      continue;
    }

    const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
    loadedFiles[file] = data;

    errors.push(...findTodoValues(data, file));
    errors.push(...validateColors(data, file));
    errors.push(...validateDimensions(data, file));
    errors.push(...findDuplicateNames(data, new Set(), file));
  }

  // Immutable guardrails for protected brand source colors
  const protectedDarkColors: Record<string, string> = {
    "brand.primary": "#D4AF37",
    "brand.primary-light": "#E8D48B",
    "brand.primary-dark": "#B8941E",
    "background.primary": "#0A0A0A",
    "background.secondary": "#141414",
    "background.tertiary": "#1E1E1E",
    "text.brand": "#D4AF37",
  };

  const protectedLightColors: Record<string, string> = {
    "brand.primary": "#9A6B1F",
    "brand.primary-light": "#B6822B",
    "brand.primary-dark": "#7A5316",
    "background.primary": "#FAFAF8",
    "background.secondary": "#F3F2EE",
    "background.tertiary": "#EAE8E1",
    "text.brand": "#7A5316",
  };

  if (loadedFiles["color/dark.json"]?.color) {
    for (const [tokenPath, expected] of Object.entries(protectedDarkColors)) {
      const actual = getNestedValue(loadedFiles["color/dark.json"].color, tokenPath);
      if (String(actual).toUpperCase() !== expected.toUpperCase()) {
        errors.push(`Protected dark brand color tampered at color.${tokenPath}: expected ${expected}, got ${String(actual)}`);
      }
    }
  }

  if (loadedFiles["color/light.json"]?.color) {
    for (const [tokenPath, expected] of Object.entries(protectedLightColors)) {
      const actual = getNestedValue(loadedFiles["color/light.json"].color, tokenPath);
      if (String(actual).toUpperCase() !== expected.toUpperCase()) {
        errors.push(`Protected light brand color tampered at color.${tokenPath}: expected ${expected}, got ${String(actual)}`);
      }
    }
  }

  // 6-theme semantic key completeness + WCAG AA contrast checks
  for (const file of THEME_FILES) {
    const colorObj = loadedFiles[file]?.color;
    if (!colorObj) continue;

    for (const keyPath of REQUIRED_COLOR_PATHS) {
      const val = getNestedValue(colorObj, keyPath);
      if (val === undefined) {
        errors.push(`Missing required semantic key color.${keyPath} in ${file}`);
      }
    }

    const bgPrimary = String(getNestedValue(colorObj, "background.primary") ?? "");
    const bgSecondary = String(getNestedValue(colorObj, "background.secondary") ?? "");
    const brandPrimary = String(getNestedValue(colorObj, "brand.primary") ?? "");

    const pairs: Array<{ label: string; fg: string; bg: string; min: number }> = [
      { label: "text.primary on background.primary", fg: String(getNestedValue(colorObj, "text.primary")), bg: bgPrimary, min: 4.5 },
      { label: "text.primary on background.secondary", fg: String(getNestedValue(colorObj, "text.primary")), bg: bgSecondary, min: 4.5 },
      { label: "text.reading on background.primary", fg: String(getNestedValue(colorObj, "text.reading")), bg: bgPrimary, min: 4.5 },
      { label: "text.reading on background.secondary", fg: String(getNestedValue(colorObj, "text.reading")), bg: bgSecondary, min: 4.5 },
      { label: "text.secondary on background.primary", fg: String(getNestedValue(colorObj, "text.secondary")), bg: bgPrimary, min: 4.5 },
      { label: "text.secondary on background.secondary", fg: String(getNestedValue(colorObj, "text.secondary")), bg: bgSecondary, min: 4.5 },
      { label: "text.brand on background.primary", fg: String(getNestedValue(colorObj, "text.brand")), bg: bgPrimary, min: 4.5 },
      { label: "text.on-primary on brand.primary", fg: String(getNestedValue(colorObj, "text.on-primary")), bg: brandPrimary, min: 4.5 },
      { label: "text.error on background.primary", fg: String(getNestedValue(colorObj, "text.error")), bg: bgPrimary, min: 4.5 },
    ];

    for (const pair of pairs) {
      if (COLOR_HEX_RE.test(pair.fg) && COLOR_HEX_RE.test(pair.bg)) {
        const ratio = contrastRatio(pair.fg, pair.bg);
        if (ratio < pair.min) {
          errors.push(`WCAG AA fail in ${file}: ${pair.label} (${pair.fg} on ${pair.bg}) = ${ratio.toFixed(2)}:1 < ${pair.min}:1`);
        }
      }
    }
  }

  // Zero-blue guardrail for achromatic Jihuo themes
  for (const file of ["color/jihuo.json", "color/jihuo-dark.json"] as const) {
    const colorObj = loadedFiles[file]?.color;
    if (!colorObj) continue;
    for (const item of collectHexColors(colorObj, file)) {
      const { h, s, r, g, b } = hexToHsl(item.hex);
      const isBlueHue = h >= 190 && h <= 260 && s > 15;
      const isBlueCast = b > r && b >= g && b - r > 15;
      if (isBlueHue || isBlueCast) {
        errors.push(`Achromatic guardrail fail in ${item.path}: ${item.hex} contains blue tint (H=${h.toFixed(0)}, S=${s.toFixed(0)}%, B-R=${b - r})`);
      }
    }
  }

  // Immutable guardrails for protected round6-selected 4-letter HAWK logo assets
  const logoBase = path.resolve(__dirname, "../assets/logo-candidates/round6-selected");
  const logoChecks: Array<{ mode: "dark" | "light"; variant: string; requiredColors: string[] }> = [
    { mode: "dark", variant: "full.svg", requiredColors: ["#D4AF37", "#0A0A0A"] },
    { mode: "dark", variant: "mark.svg", requiredColors: ["#D4AF37", "#0A0A0A"] },
    { mode: "dark", variant: "icon.svg", requiredColors: ["#D4AF37", "#0A0A0A"] },
    { mode: "light", variant: "full.svg", requiredColors: ["#D4AF37", "#141414"] },
    { mode: "light", variant: "mark.svg", requiredColors: ["#D4AF37"] },
    { mode: "light", variant: "icon.svg", requiredColors: ["#D4AF37", "#141414"] },
  ];

  for (const check of logoChecks) {
    const svgPath = path.join(logoBase, check.mode, check.variant);
    if (!fs.existsSync(svgPath)) {
      errors.push(`Missing protected logo asset: assets/logo-candidates/round6-selected/${check.mode}/${check.variant}`);
      continue;
    }
    const content = fs.readFileSync(svgPath, "utf-8").toUpperCase();
    for (const hex of check.requiredColors) {
      if (!content.includes(hex.toUpperCase())) {
        errors.push(`Protected logo asset ${check.mode}/${check.variant} missing expected brand color ${hex}`);
      }
    }
  }

  // Non-avian brand guardrail scan
  errors.push(
    ...scanForForbiddenTerms([
      path.resolve(__dirname, "../tokens"),
      path.resolve(__dirname, "../src"),
      path.resolve(__dirname, "../public/brand"),
      path.resolve(__dirname, "../assets/logo-candidates/round6-selected"),
    ])
  );

  return { pass: errors.length === 0, errors };
}

const result = checkTokens();
if (result.pass) {
  console.log("✅ All 6-theme token validations, WCAG AA checks, achromatic guards, and brand scans passed!");
  process.exit(0);
} else {
  console.error("❌ Token validation failed:");
  for (const err of result.errors) {
    console.error(`  • ${err}`);
  }
  process.exit(1);
}
