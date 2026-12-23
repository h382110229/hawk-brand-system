import { describe, it, expect } from "vitest";
import * as fs from "fs";
import * as path from "path";
import { execSync } from "child_process";

const TOKENS_DIR = path.resolve(__dirname, "../../tokens");
const CSS_FILE = path.resolve(__dirname, "../../src/styles/generated-tokens.css");
const PAGE_FILE = path.resolve(__dirname, "../../src/app/page.tsx");

interface TokenValue {
  $value: string | number;
  $type: string;
  $description?: string;
}

interface TokenGroup {
  [key: string]: TokenValue | TokenGroup;
}

function readJson(file: string): TokenGroup {
  return JSON.parse(fs.readFileSync(path.join(TOKENS_DIR, file), "utf-8"));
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

/** Approximate the sRGB result of color-mix(in srgb, foreground p%, background). */
function mixHex(fg: string, bg: string, p: number): string {
  const channels = [1, 3, 5].map((start) => {
    const f = parseInt(fg.slice(start, start + 2), 16);
    const b = parseInt(bg.slice(start, start + 2), 16);
    return Math.round(f * p + b * (1 - p)).toString(16).padStart(2, "0");
  });
  return `#${channels.join("")}`;
}

function findTodoValues(obj: TokenGroup, p = ""): string[] {
  const errors: string[] = [];
  for (const [key, value] of Object.entries(obj)) {
    if (key.startsWith("$")) continue;
    const fp = p ? `${p}.${key}` : key;
    if (typeof value === "object" && value !== null) {
      if ("$value" in value) {
        if (String((value as TokenValue).$value).includes("#TODO")) {
          errors.push(fp);
        }
      } else {
        errors.push(...findTodoValues(value as TokenGroup, fp));
      }
    }
  }
  return errors;
}

function checkColors(obj: TokenGroup, parentKey = ""): void {
  const hex = /^#[0-9A-Fa-f]{6}$/;
  const rgba = /^rgba\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*(?:0|1|0?\.\d+)\s*\)$/;
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = parentKey ? `${parentKey}.${key}` : key;
    if (typeof value === "object" && value !== null) {
      if ("$value" in value && (value as TokenValue).$type === "color") {
        const val = String((value as TokenValue).$value);
        if (fullKey.includes("brandBadge.border")) {
          expect(val).toMatch(rgba);
        } else {
          expect(val).toMatch(hex);
        }
      } else if (!("$value" in value)) {
        checkColors(value as TokenGroup, fullKey);
      }
    }
  }
}

describe("Token validation", () => {
  const files = [
    "color/dark.json",
    "color/light.json",
    "color/jihuo.json",
    "color/jihuo-dark.json",
    "color/xiaohuo.json",
    "color/xiaohuo-night.json",
    "typography.json",
    "spacing.json",
    "radius.json",
    "motion.json",
    "elevation.json",
    "breakpoint.json",
    "layout.json",
  ];

  it.each(files)("%s has no #TODO values", (file) => {
    const data = readJson(file);
    const todos = findTodoValues(data);
    expect(todos).toEqual([]);
  });

  it("dark colors have valid hex format", () => {
    const data = readJson("color/dark.json");
    const colorGroup = data.color as TokenGroup;
    checkColors(colorGroup);
  });

  it("light colors have valid hex format", () => {
    const data = readJson("color/light.json");
    const colorGroup = data.color as TokenGroup;
    checkColors(colorGroup);
  });

  it("elevation has no embossed token", () => {
    const data = readJson("elevation.json");
    const elevationGroup = data.elevation as TokenGroup;
    expect(elevationGroup.embossed).toBeUndefined();
  });

  it("spacing tokens have px units", () => {
    const data = readJson("spacing.json");
    const spacingGroup = data.spacing as TokenGroup;
    for (const [, token] of Object.entries(spacingGroup)) {
      if (typeof token === "object" && token !== null && "$value" in token) {
        expect(String((token as TokenValue).$value)).toMatch(/px$/);
      }
    }
  });

  it("radius tokens have px units", () => {
    const data = readJson("radius.json");
    const radiusGroup = data.radius as TokenGroup;
    for (const [, token] of Object.entries(radiusGroup)) {
      if (typeof token === "object" && token !== null && "$value" in token) {
        expect(String((token as TokenValue).$value)).toMatch(/px$/);
      }
    }
  });
});

describe("CSS variable namespacing", () => {
  it("generated CSS has no duplicate variable names within same selector", () => {
    const css = fs.readFileSync(CSS_FILE, "utf-8");
    // Split into selector blocks and check each block independently
    const blocks = css.split(/(?=\[data-theme|@media|:root)/);
    for (const block of blocks) {
      const varRegex = /--([a-zA-Z0-9-]+)\s*:/g;
      const names = new Set<string>();
      const duplicates: string[] = [];
      let match;
      while ((match = varRegex.exec(block)) !== null) {
        const name = match[1];
        if (names.has(name)) {
          duplicates.push(name);
        }
        names.add(name);
      }
      if (duplicates.length > 0) {
        expect.fail(`Duplicates in block: ${duplicates.join(", ")}`);
      }
    }
  });

  it("no bare --sm, --md, --lg, --none without namespace", () => {
    const css = fs.readFileSync(CSS_FILE, "utf-8");
    const bareNames = ["--sm:", "--md:", "--lg:", "--none:", "--0:", "--1:", "--2:", "--3:", "--4:", "--6:", "--8:", "--12:", "--16:", "--24:", "--32:"];
    for (const bare of bareNames) {
      // Allow --breakpoint-sm, --radius-md, etc. but not bare --sm
      const regex = new RegExp(`(?<![a-zA-Z-])${bare.replace(":", "\\s*:")}`, "gm");
      const matches = css.match(regex);
      if (matches) {
        expect.fail(`Found bare variable ${bare} in generated CSS`);
      }
    }
  });

  it("all var(--...) references in page.tsx exist in generated CSS", () => {
    const page = fs.readFileSync(PAGE_FILE, "utf-8");
    const css = fs.readFileSync(CSS_FILE, "utf-8");

    // Extract all var(--xxx) references from page.tsx
    const varRefRegex = /var\(--([a-zA-Z0-9-]+)[,)]/g;
    const refs = new Set<string>();
    let match;
    while ((match = varRefRegex.exec(page)) !== null) {
      refs.add(match[1]);
    }

    // Extract all defined variable names from CSS
    const varDefRegex = /--([a-zA-Z0-9-]+)\s*:/g;
    const defined = new Set<string>();
    while ((match = varDefRegex.exec(css)) !== null) {
      defined.add(match[1]);
    }

    // Check each reference exists
    const missing: string[] = [];
    for (const ref of [...refs]) {
      if (!defined.has(ref)) {
        missing.push(ref);
      }
    }
    expect(missing).toEqual([]);
  });

  it("no #TODO values in generated CSS", () => {
    const css = fs.readFileSync(CSS_FILE, "utf-8");
    expect(css).not.toContain("#TODO");
  });

  it("all CSS variable names have namespace prefix", () => {
    const css = fs.readFileSync(CSS_FILE, "utf-8");
    const varDefRegex = /--([a-zA-Z0-9-]+)\s*:/g;
    const validPrefixes = [
      "color-", "font-family-", "font-size-", "font-weight-",
      "line-height-", "letter-spacing-", "spacing-", "radius-",
      "motion-duration-", "motion-easing-", "elevation-", "breakpoint-",
      "layout-", "shadow-", "brand-badge-", "fx-", "theme-",
    ];
    const unnamespaced: string[] = [];
    let match;
    while ((match = varDefRegex.exec(css)) !== null) {
      const name = match[1];
      const hasPrefix = validPrefixes.some((p) => name.startsWith(p));
      if (!hasPrefix) {
        unnamespaced.push(name);
      }
    }
    expect(unnamespaced).toEqual([]);
  });

  it("generate twice produces identical output", () => {
    const css1 = fs.readFileSync(CSS_FILE, "utf-8");
    // Re-run the build script
    // execSync imported at top level
    execSync("npx tsx scripts/build-tokens.ts", {
      cwd: path.resolve(__dirname, "../.."),
      stdio: "pipe",
    });
    const css2 = fs.readFileSync(CSS_FILE, "utf-8");
    expect(css1).toBe(css2);
  });

  it("preserves protected dark and light brand source colors", () => {
    const dark = readJson("color/dark.json").color as Record<string, Record<string, TokenValue>>;
    expect(dark.brand.primary.$value).toBe("#D4AF37");
    expect(dark.brand["primary-light"].$value).toBe("#E8D48B");
    expect(dark.brand["primary-dark"].$value).toBe("#B8941E");
    expect(dark.background.primary.$value).toBe("#0A0A0A");
    expect(dark.background.secondary.$value).toBe("#141414");
    expect(dark.background.tertiary.$value).toBe("#1E1E1E");
    expect(dark.text.brand.$value).toBe("#D4AF37");

    const light = readJson("color/light.json").color as Record<string, Record<string, TokenValue>>;
    expect(light.brand.primary.$value).toBe("#9A6B1F");
    expect(light.brand["primary-light"].$value).toBe("#B6822B");
    expect(light.brand["primary-dark"].$value).toBe("#7A5316");
    expect(light.background.primary.$value).toBe("#FAFAF8");
    expect(light.background.secondary.$value).toBe("#F3F2EE");
    expect(light.background.tertiary.$value).toBe("#EAE8E1");
    expect(light.text.brand.$value).toBe("#7A5316");
  });

  it("light brand text and on-primary button text meet WCAG AA on real surfaces", () => {
    const light = readJson("color/light.json").color as Record<string, Record<string, TokenValue>>;
    const brandText = String(light.text.brand.$value);
    const onPrimary = String(light.text["on-primary"].$value);
    const primary = String(light.brand.primary.$value);
    const canvas = String(light.background.primary.$value);
    const card = String(light.background.secondary.$value);
    const control = String(light.background.tertiary.$value);

    // #9A6B1F on #FAFAF8 is 4.47:1 — unsuitable for small text.
    // text.brand uses a deeper bronze so links / labels reach AA.
    expect(contrastRatio(brandText, canvas)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(brandText, card)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(brandText, control)).toBeGreaterThanOrEqual(4.5);

    // Badge brand uses a 12% bronze tint background; check the composited color
    // over each light surface, not just the flat canvas.
    for (const surface of [canvas, card, control, String(light.surface.elevated.$value)]) {
      expect(contrastRatio(brandText, mixHex(primary, surface, 0.12))).toBeGreaterThanOrEqual(4.5);
    }

    // Outline button hover/active fills with primary and switches to on-primary text.
    expect(contrastRatio(onPrimary, primary)).toBeGreaterThanOrEqual(4.5);
  });

  it("dark text.error meets WCAG AA on dark primary, secondary, and tertiary backgrounds", () => {
    const dark = readJson("color/dark.json").color as Record<
      string,
      Record<string, TokenValue>
    >;
    const errorText = String(dark.text.error.$value);

    for (const surface of ["primary", "secondary", "tertiary"] as const) {
      const background = String(dark.background[surface].$value);
      expect(contrastRatio(errorText, background)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("dark theme shadows include 1px top specular inner highlight without backdrop-filter", () => {
    const elevation = readJson("elevation.json") as {
      shadow: { dark: Record<string, TokenValue> };
    };
    expect(elevation.shadow.dark.sm.$value).toContain("inset 0 1px 0");
    expect(elevation.shadow.dark.md.$value).toContain("inset 0 1px 0");
    expect(elevation.shadow.dark.lg.$value).toContain("inset 0 1px 0");
  });

  it("motion includes exit duration and exit/spring easing curves", () => {
    const motion = readJson("motion.json") as unknown as {
      duration: Record<string, TokenValue>;
      easing: Record<string, { $value: number[] }>;
    };
    expect(motion.duration.exit.$value).toBe("150ms");
    expect(motion.easing.exit.$value).toEqual([0.4, 0, 1, 1]);
    expect(motion.easing.spring.$value).toEqual([0.22, 1, 0.36, 1]);
  });

  it("generates aggregated DTCG tokens.json and Tailwind v4 tailwind-theme.css", () => {
    const bundlePath = path.resolve(TOKENS_DIR, "tokens.json");
    const tailwindThemePath = path.resolve(__dirname, "../../src/styles/tailwind-theme.css");
    expect(fs.existsSync(bundlePath)).toBe(true);
    expect(fs.existsSync(tailwindThemePath)).toBe(true);

    const bundle = JSON.parse(fs.readFileSync(bundlePath, "utf-8"));
    expect(bundle.$version).toBe("0.7.0");
    expect(bundle.$metadata.version).toBe("0.7.0");
    expect(bundle.$metadata.protectedBrandColors.light).toEqual({
      primary: "#9A6B1F",
      background: "#FAFAF8",
    });
    expect(bundle.layout).toBeDefined();
    expect(bundle.shadow).toBeDefined();

    const tailwindTheme = fs.readFileSync(tailwindThemePath, "utf-8");
    expect(tailwindTheme).toContain("@theme inline");
    expect(tailwindTheme).toContain("--color-hawk-brand-primary");
    expect(tailwindTheme).toContain("--shadow-hawk-sm");
    expect(tailwindTheme).toContain("--spacing-sidebar");
    expect(tailwindTheme).toContain("--ease-hawk-spring");
  });
});
