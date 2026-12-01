import * as fs from "fs";
import * as path from "path";

interface CheckResult {
  pass: boolean;
  errors: string[];
}

const COLOR_RE = /^#[0-9A-Fa-f]{6}$/;
const DIMENSION_RE = /^-?[0-9.]+(px|rem|em|%)$/;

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

function validateColors(obj: any, pathStr = ""): string[] {
  const errors: string[] = [];
  for (const [key, value] of Object.entries(obj)) {
    if (key.startsWith("$")) continue;
    const fullPath = pathStr ? `${pathStr}.${key}` : key;
    if (typeof value === "object" && value !== null) {
      if ("$value" in value && "$type" in value) {
        const token = value as any;
        if (token.$type === "color" && typeof token.$value === "string") {
          if (!COLOR_RE.test(token.$value)) {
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

function checkTokens(): CheckResult {
  const errors: string[] = [];
  const tokensDir = path.resolve(__dirname, "../tokens");

  const requiredFiles = [
    "color/dark.json",
    "color/light.json",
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

    // Check for #TODO
    errors.push(...findTodoValues(data, file));

    // Check colors
    errors.push(...validateColors(data, file));

    // Check dimensions
    errors.push(...validateDimensions(data, file));

    // Check duplicates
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

  function getNestedValue(obj: any, dotPath: string): unknown {
    return dotPath.split(".").reduce((acc, part) => (acc && typeof acc === "object" ? acc[part] : undefined), obj)?.$value;
  }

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

  return { pass: errors.length === 0, errors };
}

const result = checkTokens();
if (result.pass) {
  console.log("✅ All token validations passed!");
  process.exit(0);
} else {
  console.error("❌ Token validation failed:");
  for (const err of result.errors) {
    console.error(`  • ${err}`);
  }
  process.exit(1);
}
