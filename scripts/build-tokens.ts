import * as fs from "fs";
import * as path from "path";

interface TokenValue {
  $value: string | number | number[];
  $type: string;
  $description?: string;
}

interface TokenGroup {
  [key: string]: TokenValue | TokenGroup;
}

export type HawkThemeId =
  | "dark"
  | "light"
  | "jihuo"
  | "jihuo-dark"
  | "xiaohuo"
  | "xiaohuo-night";

interface ThemeMetaConfig {
  id: HawkThemeId;
  file: string;
  name: string;
  nameEn: string;
  group: "hawk" | "jihuo" | "xiaohuo";
  mode: "dark" | "light";
  tagline: string;
  swatches: [string, string, string];
}

const THEME_CONFIGS: ThemeMetaConfig[] = [
  {
    id: "dark",
    file: "color/dark.json",
    name: "霍克黑金",
    nameEn: "Obsidian Gold",
    group: "hawk",
    mode: "dark",
    tagline: "受保护主线暗色 · 1px 顶部高光 · 监控舱/主站",
    swatches: ["#0A0A0A", "#141414", "#D4AF37"],
  },
  {
    id: "light",
    file: "color/light.json",
    name: "霍克暖纸",
    nameEn: "Warm Bronze",
    group: "hawk",
    mode: "light",
    tagline: "暖纸青铜主线 · WCAG AA · 昼夜配对",
    swatches: ["#FAFAF8", "#F3F2EE", "#9A6B1F"],
  },
  {
    id: "jihuo",
    file: "color/jihuo.json",
    name: "极霍冷白",
    nameEn: "Titanium Lab",
    group: "jihuo",
    mode: "light",
    tagline: "纯中性无彩色 · 拉丝钛银边框 · 极客工具",
    swatches: ["#F8F8F8", "#D4D4D8", "#18181B"],
  },
  {
    id: "jihuo-dark",
    file: "color/jihuo-dark.json",
    name: "极霍暗夜",
    nameEn: "Titanium Night",
    group: "jihuo",
    mode: "dark",
    tagline: "深空炭黑 · 液态铬银扫光 · 终端控制台",
    swatches: ["#0A0A0C", "#2A2A30", "#E4E4E7"],
  },
  {
    id: "xiaohuo",
    file: "color/xiaohuo.json",
    name: "小霍湖影",
    nameEn: "Lake Film",
    group: "xiaohuo",
    mode: "light",
    tagline: "深湖影蓝绿 · 胶片暖纸微颗粒 · 随笔/博客",
    swatches: ["#EFECE4", "#E3B23C", "#2F4F4F"],
  },
  {
    id: "xiaohuo-night",
    file: "color/xiaohuo-night.json",
    name: "小霍夜湖",
    nameEn: "Night Lake",
    group: "xiaohuo",
    mode: "dark",
    tagline: "深松湖夜 · 水滴浅青 · 银杏暖灯呼吸",
    swatches: ["#101A1B", "#E3B23C", "#9FB8AD"],
  },
];

function flattenTokens(
  obj: TokenGroup,
  prefix = "",
  skipKeys: Set<string> = new Set()
): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (key.startsWith("$") || skipKeys.has(key)) continue;
    const fullKey = prefix ? `${prefix}-${key}` : key;
    if (typeof value === "object" && value !== null && "$value" in value) {
      const token = value as TokenValue;
      if (Array.isArray(token.$value)) {
        result[fullKey] = `cubic-bezier(${token.$value.join(", ")})`;
      } else {
        result[fullKey] = String(token.$value);
      }
    } else if (typeof value === "object" && value !== null) {
      Object.assign(result, flattenTokens(value as TokenGroup, fullKey));
    }
  }
  return result;
}

function varsToCSS(vars: Record<string, string>, indent = "  "): string {
  return Object.entries(vars)
    .map(([key, value]) => `${indent}--${key}: ${value};`)
    .join("\n");
}

function extractThemeVars(colorFileData: any): Record<string, string> {
  const vars: Record<string, string> = {};
  const badge = colorFileData.color?.brandBadge;
  if (badge) {
    if (badge.bg?.$value !== undefined) vars["brand-badge-bg"] = String(badge.bg.$value);
    if (badge.fg?.$value !== undefined) vars["brand-badge-fg"] = String(badge.fg.$value);
    if (badge.border?.$value !== undefined) vars["brand-badge-border"] = String(badge.border.$value);
    if (badge.dot?.$value !== undefined) vars["brand-badge-dot"] = String(badge.dot.$value);
  }

  const theme = colorFileData.theme;
  if (theme) {
    if (theme.fx?.spotlight?.$value !== undefined) {
      vars["fx-spotlight-color"] = String(theme.fx.spotlight.$value);
    }
    if (theme.fx?.beam?.$value !== undefined) {
      vars["fx-beam-color"] = String(theme.fx.beam.$value);
    }
    if (theme.fx?.grid?.$value !== undefined) {
      vars["fx-grid-color"] = String(theme.fx.grid.$value);
    }
    if (theme.fx?.grainOpacity?.$value !== undefined) {
      vars["fx-grain-opacity"] = String(theme.fx.grainOpacity.$value);
    }
    if (theme.radius?.card?.$value !== undefined) {
      vars["theme-radius-card"] = String(theme.radius.card.$value);
    }
    if (theme.font?.heading?.$value !== undefined) {
      vars["font-family-heading"] = String(theme.font.heading.$value);
    }
    if (theme.font?.body?.$value !== undefined) {
      vars["font-family-body"] = String(theme.font.body.$value);
    }
  }
  return vars;
}

function loadThemeFiles(tokensDir: string): Record<HawkThemeId, any> {
  const result = {} as Record<HawkThemeId, any>;
  for (const cfg of THEME_CONFIGS) {
    result[cfg.id] = JSON.parse(
      fs.readFileSync(path.join(tokensDir, cfg.file), "utf-8")
    );
  }
  return result;
}

function generateCSS() {
  const tokensDir = path.resolve(__dirname, "../tokens");
  const themes = loadThemeFiles(tokensDir);

  const typography = JSON.parse(
    fs.readFileSync(path.join(tokensDir, "typography.json"), "utf-8")
  );
  const spacing = JSON.parse(
    fs.readFileSync(path.join(tokensDir, "spacing.json"), "utf-8")
  );
  const radius = JSON.parse(
    fs.readFileSync(path.join(tokensDir, "radius.json"), "utf-8")
  );
  const motion = JSON.parse(
    fs.readFileSync(path.join(tokensDir, "motion.json"), "utf-8")
  );
  const elevation = JSON.parse(
    fs.readFileSync(path.join(tokensDir, "elevation.json"), "utf-8")
  );
  const breakpoint = JSON.parse(
    fs.readFileSync(path.join(tokensDir, "breakpoint.json"), "utf-8")
  );
  const layout = JSON.parse(
    fs.readFileSync(path.join(tokensDir, "layout.json"), "utf-8")
  );

  // Typography, spacing, radius, motion, elevation, breakpoint, layout
  const fontFamilyVars = flattenTokens(typography.fontFamily, "font-family");
  const fontSizeVars = flattenTokens(typography.fontSize, "font-size");
  const fontWeightVars = flattenTokens(typography.fontWeight, "font-weight");
  const lineHeightVars = flattenTokens(typography.lineHeight, "line-height");
  const letterSpacingVars = flattenTokens(typography.letterSpacing, "letter-spacing");
  const spacingVars = flattenTokens(spacing.spacing, "spacing");
  const radiusVars = flattenTokens(radius.radius, "radius");
  const motionDurationVars = flattenTokens(motion.duration, "motion-duration");
  const motionEasingVars = flattenTokens(motion.easing, "motion-easing");
  const elevationVars = flattenTokens(elevation.elevation, "elevation");
  const lightShadowVars = elevation.shadow?.light
    ? flattenTokens(elevation.shadow.light, "shadow")
    : {};
  const darkShadowVars = elevation.shadow?.dark
    ? flattenTokens(elevation.shadow.dark, "shadow")
    : {};
  const breakpointVars = flattenTokens(breakpoint.breakpoint, "breakpoint");
  const layoutVars = flattenTokens(layout.layout, "layout");

  const nonColorVars: Record<string, string> = {
    ...fontFamilyVars,
    ...fontSizeVars,
    ...fontWeightVars,
    ...lineHeightVars,
    ...letterSpacingVars,
    ...spacingVars,
    ...radiusVars,
    ...motionDurationVars,
    ...motionEasingVars,
    ...elevationVars,
    ...breakpointVars,
    ...layoutVars,
  };

  const skipBrandBadge = new Set(["brandBadge"]);
  const themeColorVars: Record<HawkThemeId, Record<string, string>> = {} as Record<
    HawkThemeId,
    Record<string, string>
  >;
  const themeExtraVars: Record<HawkThemeId, Record<string, string>> = {} as Record<
    HawkThemeId,
    Record<string, string>
  >;

  for (const cfg of THEME_CONFIGS) {
    themeColorVars[cfg.id] = flattenTokens(themes[cfg.id].color, "color", skipBrandBadge);
    themeExtraVars[cfg.id] = extractThemeVars(themes[cfg.id]);
  }

  // Light is base (:root, [data-theme="light"]) for backward compatibility
  const lightBlock: Record<string, string> = {
    ...themeColorVars["light"],
    ...themeExtraVars["light"],
    ...lightShadowVars,
    ...nonColorVars,
  };

  // Output FULL token set per theme (not diff) so nested scoped [data-theme] containers
  // (e.g., 6-theme side-by-side comparison cards) never inherit mismatched variables from <html>.
  const themeBlocks: string[] = [];
  for (const cfg of THEME_CONFIGS) {
    if (cfg.id === "light") continue;
    const shadows = cfg.mode === "dark" ? darkShadowVars : lightShadowVars;
    const fullThemeVars: Record<string, string> = {
      ...themeColorVars[cfg.id],
      ...themeExtraVars[cfg.id],
      ...shadows,
    };
    const selector =
      cfg.id === "dark"
        ? `[data-theme="dark"],\n.dark`
        : `[data-theme="${cfg.id}"]`;
    themeBlocks.push(`${selector} {\n${varsToCSS(fullThemeVars)}\n}`);
  }

  // Dark diff for prefers-color-scheme: dark fallback (only when no explicit data-theme is set)
  const darkCandidate: Record<string, string> = {
    ...themeColorVars["dark"],
    ...themeExtraVars["dark"],
    ...darkShadowVars,
  };
  const darkDiff: Record<string, string> = {};
  for (const [k, v] of Object.entries(darkCandidate)) {
    if (lightBlock[k] !== v) {
      darkDiff[k] = v;
    }
  }

  const css = `/* Auto-generated by build-tokens.ts — DO NOT EDIT */
/* Generated from tokens/*.json (6-theme v0.7.0 architecture) */

:root,
[data-theme="light"] {
${varsToCSS(lightBlock)}
}

${themeBlocks.join("\n\n")}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]):not([data-theme="jihuo"]):not([data-theme="xiaohuo"]) {
${varsToCSS(darkDiff, "    ")}
  }
}
`;

  const outDir = path.resolve(__dirname, "../src/styles");
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }
  fs.writeFileSync(path.join(outDir, "generated-tokens.css"), css);
  console.log("✅ Generated: src/styles/generated-tokens.css");
}

function generateTailwindTheme() {
  const tokensDir = path.resolve(__dirname, "../tokens");
  const darkColors = JSON.parse(
    fs.readFileSync(path.join(tokensDir, "color/dark.json"), "utf-8")
  );
  const colorVars = flattenTokens(darkColors.color, "color", new Set(["brandBadge"]));

  const colorMappings = Object.keys(colorVars)
    .map((key) => `  --color-hawk-${key.replace(/^color-/, "")}: var(--${key});`)
    .join("\n");

  const themeCSS = `/* Auto-generated by build-tokens.ts — DO NOT EDIT */
/* Tailwind CSS v4 @theme inline semantic bridge */

@theme inline {
  /* HAWK Brand & Semantic Colors */
${colorMappings}

  /* Theme-adaptive H Badge Tokens */
  --color-hawk-brand-badge-bg: var(--brand-badge-bg);
  --color-hawk-brand-badge-fg: var(--brand-badge-fg);
  --color-hawk-brand-badge-border: var(--brand-badge-border);
  --color-hawk-brand-badge-dot: var(--brand-badge-dot);

  /* Theme-aware Shadows */
  --shadow-hawk-sm: var(--shadow-sm);
  --shadow-hawk-md: var(--shadow-md);
  --shadow-hawk-lg: var(--shadow-lg);

  /* Layout & Density Spacing */
  --spacing-sidebar: var(--layout-sidebar-width);
  --spacing-sidebar-collapsed: var(--layout-sidebar-collapsed-width);
  --spacing-header: var(--layout-header-height);
  --spacing-header-mobile: var(--layout-header-height-mobile);
  --spacing-drawer: var(--layout-drawer-width);
  --spacing-row-compact: var(--layout-row-height-compact);
  --spacing-row: var(--layout-row-height);
  --spacing-row-comfortable: var(--layout-row-height-comfortable);

  /* Motion Curves */
  --ease-hawk-default: var(--motion-easing-default);
  --ease-hawk-exit: var(--motion-easing-exit);
  --ease-hawk-spring: var(--motion-easing-spring);
}
`;

  const outDir = path.resolve(__dirname, "../src/styles");
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }
  fs.writeFileSync(path.join(outDir, "tailwind-theme.css"), themeCSS);
  console.log("✅ Generated: src/styles/tailwind-theme.css");
}

function generateDTCGBundle() {
  const tokensDir = path.resolve(__dirname, "../tokens");
  const themes = loadThemeFiles(tokensDir);

  const typography = JSON.parse(
    fs.readFileSync(path.join(tokensDir, "typography.json"), "utf-8")
  );
  const spacing = JSON.parse(
    fs.readFileSync(path.join(tokensDir, "spacing.json"), "utf-8")
  );
  const radius = JSON.parse(
    fs.readFileSync(path.join(tokensDir, "radius.json"), "utf-8")
  );
  const motion = JSON.parse(
    fs.readFileSync(path.join(tokensDir, "motion.json"), "utf-8")
  );
  const elevation = JSON.parse(
    fs.readFileSync(path.join(tokensDir, "elevation.json"), "utf-8")
  );
  const breakpoint = JSON.parse(
    fs.readFileSync(path.join(tokensDir, "breakpoint.json"), "utf-8")
  );
  const layout = JSON.parse(
    fs.readFileSync(path.join(tokensDir, "layout.json"), "utf-8")
  );

  const colorBundle: Record<string, unknown> = {};
  const themeBundle: Record<string, unknown> = {};
  for (const cfg of THEME_CONFIGS) {
    colorBundle[cfg.id] = themes[cfg.id].color;
    themeBundle[cfg.id] = themes[cfg.id].theme || {};
  }

  const bundle = {
    $schema: "https://design-tokens.github.io/community-group/format/",
    $description: "HAWK Design System — Aggregated W3C DTCG Token Bundle (6 Themes)",
    $version: "0.7.0",
    $metadata: {
      version: "0.7.0",
      themes: THEME_CONFIGS.map((t) => t.id),
      protectedBrandColors: {
        dark: { primary: "#D4AF37", background: "#0A0A0A" },
        light: { primary: "#9A6B1F", background: "#FAFAF8" },
      },
    },
    color: colorBundle,
    theme: themeBundle,
    typography: {
      fontFamily: typography.fontFamily,
      fontSize: typography.fontSize,
      fontWeight: typography.fontWeight,
      lineHeight: typography.lineHeight,
      letterSpacing: typography.letterSpacing,
    },
    spacing: spacing.spacing,
    radius: radius.radius,
    motion: {
      duration: motion.duration,
      easing: motion.easing,
    },
    elevation: elevation.elevation,
    shadow: elevation.shadow,
    breakpoint: breakpoint.breakpoint,
    layout: layout.layout,
  };

  fs.writeFileSync(
    path.join(tokensDir, "tokens.json"),
    JSON.stringify(bundle, null, 2) + "\n"
  );
  console.log("✅ Generated: tokens/tokens.json");
}

function generateTS() {
  const tokensDir = path.resolve(__dirname, "../tokens");
  const themes = loadThemeFiles(tokensDir);

  const typography = JSON.parse(
    fs.readFileSync(path.join(tokensDir, "typography.json"), "utf-8")
  );
  const spacing = JSON.parse(
    fs.readFileSync(path.join(tokensDir, "spacing.json"), "utf-8")
  );
  const radius = JSON.parse(
    fs.readFileSync(path.join(tokensDir, "radius.json"), "utf-8")
  );
  const motion = JSON.parse(
    fs.readFileSync(path.join(tokensDir, "motion.json"), "utf-8")
  );
  const elevation = JSON.parse(
    fs.readFileSync(path.join(tokensDir, "elevation.json"), "utf-8")
  );
  const layout = JSON.parse(
    fs.readFileSync(path.join(tokensDir, "layout.json"), "utf-8")
  );

  function buildColorArray(
    colorData: any
  ): Array<{ name: string; hex: string; desc: string }> {
    const result: Array<{ name: string; hex: string; desc: string }> = [];
    function walk(obj: any, prefix = "") {
      for (const [key, value] of Object.entries(obj)) {
        if (key.startsWith("$")) continue;
        const fullKey = prefix ? `${prefix}.${key}` : key;
        if (typeof value === "object" && value !== null && "$value" in value) {
          const token = value as any;
          result.push({
            name: fullKey,
            hex: String(token.$value),
            desc: token.$description || "",
          });
        } else if (typeof value === "object" && value !== null) {
          walk(value, fullKey);
        }
      }
    }
    walk(colorData.color);
    return result;
  }

  const colorArrays: Record<HawkThemeId, Array<{ name: string; hex: string; desc: string }>> =
    {} as Record<HawkThemeId, Array<{ name: string; hex: string; desc: string }>>;
  for (const cfg of THEME_CONFIGS) {
    colorArrays[cfg.id] = buildColorArray(themes[cfg.id]);
  }

  const spacingArray = Object.entries(spacing.spacing)
    .filter(([k]) => !k.startsWith("$"))
    .map(([k, v]) => ({
      name: k,
      value: (v as any).$value as string,
      cssVar: `--spacing-${k}`,
    }));

  const radiusArray = Object.entries(radius.radius)
    .filter(([k]) => !k.startsWith("$"))
    .map(([k, v]) => ({
      name: k,
      value: (v as any).$value as string,
      cssVar: `--radius-${k}`,
    }));

  const elevationArray = Object.entries(elevation.elevation)
    .filter(([k]) => !k.startsWith("$"))
    .map(([k, v]) => ({
      name: k,
      value: (v as any).$value as string,
      cssVar: `--elevation-${k}`,
    }));

  const motionArray = Object.entries(motion.duration)
    .filter(([k]) => !k.startsWith("$"))
    .map(([k, v]) => ({
      name: k,
      value: (v as any).$value as string,
      cssVar: `--motion-duration-${k}`,
    }));

  const fontSizeArray = Object.entries(typography.fontSize)
    .filter(([k]) => !k.startsWith("$"))
    .map(([k, v]) => ({
      name: k,
      value: (v as any).$value as string,
      cssVar: `--font-size-${k}`,
    }));

  const fontFamilyArray = Object.entries(typography.fontFamily)
    .filter(([k]) => !k.startsWith("$"))
    .map(([k, v]) => ({
      name: k,
      value: (v as any).$value as string,
      desc: (v as any).$description || "",
      cssVar: `--font-family-${k}`,
    }));

  const fontWeightArray = Object.entries(typography.fontWeight)
    .filter(([k]) => !k.startsWith("$"))
    .map(([k, v]) => ({
      name: k,
      value: (v as any).$value as number,
      cssVar: `--font-weight-${k}`,
    }));

  const layoutArray = Object.entries(layout.layout)
    .filter(([k]) => !k.startsWith("$"))
    .map(([k, v]) => ({
      name: k,
      value: (v as any).$value as string,
      cssVar: `--layout-${k}`,
    }));

  const shadowsLightArray = Object.entries(elevation.shadow?.light || {})
    .filter(([k]) => !k.startsWith("$"))
    .map(([k, v]) => ({
      name: k,
      value: (v as any).$value as string,
      cssVar: `--shadow-${k}`,
    }));

  const shadowsDarkArray = Object.entries(elevation.shadow?.dark || {})
    .filter(([k]) => !k.startsWith("$"))
    .map(([k, v]) => ({
      name: k,
      value: (v as any).$value as string,
      cssVar: `--shadow-${k}`,
    }));

  const themeMetaExport = THEME_CONFIGS.map((cfg) => ({
    id: cfg.id,
    name: cfg.name,
    nameEn: cfg.nameEn,
    group: cfg.group,
    mode: cfg.mode,
    tagline: cfg.tagline,
    swatches: cfg.swatches,
  }));

  const ts = `/* Auto-generated by build-tokens.ts — DO NOT EDIT */
/* Generated from tokens/*.json (6-theme v0.7.0 architecture) */

export type HawkTheme =
  | "dark"
  | "light"
  | "jihuo"
  | "jihuo-dark"
  | "xiaohuo"
  | "xiaohuo-night";

export interface HawkThemeMeta {
  id: HawkTheme;
  name: string;
  nameEn: string;
  group: "hawk" | "jihuo" | "xiaohuo";
  mode: "dark" | "light";
  tagline: string;
  swatches: [string, string, string];
}

export interface ColorToken {
  name: string;
  hex: string;
  desc: string;
}

export interface SpacingToken {
  name: string;
  value: string;
  cssVar: string;
}

export interface RadiusToken {
  name: string;
  value: string;
  cssVar: string;
}

export interface ElevationToken {
  name: string;
  value: string;
  cssVar: string;
}

export interface MotionToken {
  name: string;
  value: string;
  cssVar: string;
}

export interface FontSizeToken {
  name: string;
  value: string;
  cssVar: string;
}

export interface FontFamilyToken {
  name: string;
  value: string;
  desc: string;
  cssVar: string;
}

export interface FontWeightToken {
  name: string;
  value: number;
  cssVar: string;
}

export interface LayoutToken {
  name: string;
  value: string;
  cssVar: string;
}

export interface ShadowToken {
  name: string;
  value: string;
  cssVar: string;
}

export const HAWK_THEMES: HawkThemeMeta[] = ${JSON.stringify(themeMetaExport, null, 2)};

export const COLORS_DARK: ColorToken[] = ${JSON.stringify(colorArrays["dark"], null, 2)};

export const COLORS_LIGHT: ColorToken[] = ${JSON.stringify(colorArrays["light"], null, 2)};

export const COLORS_JIHUO: ColorToken[] = ${JSON.stringify(colorArrays["jihuo"], null, 2)};

export const COLORS_JIHUO_DARK: ColorToken[] = ${JSON.stringify(colorArrays["jihuo-dark"], null, 2)};

export const COLORS_XIAOHUO: ColorToken[] = ${JSON.stringify(colorArrays["xiaohuo"], null, 2)};

export const COLORS_XIAOHUO_NIGHT: ColorToken[] = ${JSON.stringify(colorArrays["xiaohuo-night"], null, 2)};

export const COLORS_BY_THEME: Record<HawkTheme, ColorToken[]> = {
  dark: COLORS_DARK,
  light: COLORS_LIGHT,
  jihuo: COLORS_JIHUO,
  "jihuo-dark": COLORS_JIHUO_DARK,
  xiaohuo: COLORS_XIAOHUO,
  "xiaohuo-night": COLORS_XIAOHUO_NIGHT,
};

export const SPACING: SpacingToken[] = ${JSON.stringify(spacingArray, null, 2)};

export const RADII: RadiusToken[] = ${JSON.stringify(radiusArray, null, 2)};

export const ELEVATIONS: ElevationToken[] = ${JSON.stringify(elevationArray, null, 2)};

export const MOTIONS: MotionToken[] = ${JSON.stringify(motionArray, null, 2)};

export const FONT_SIZES: FontSizeToken[] = ${JSON.stringify(fontSizeArray, null, 2)};

export const FONT_FAMILIES: FontFamilyToken[] = ${JSON.stringify(fontFamilyArray, null, 2)};

export const FONT_WEIGHTS: FontWeightToken[] = ${JSON.stringify(fontWeightArray, null, 2)};

export const LAYOUT: LayoutToken[] = ${JSON.stringify(layoutArray, null, 2)};

export const SHADOWS_LIGHT: ShadowToken[] = ${JSON.stringify(shadowsLightArray, null, 2)};

export const SHADOWS_DARK: ShadowToken[] = ${JSON.stringify(shadowsDarkArray, null, 2)};
`;

  const outDir = path.resolve(__dirname, "../src/lib");
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }
  fs.writeFileSync(path.join(outDir, "generated-token-data.ts"), ts);
  console.log("✅ Generated: src/lib/generated-token-data.ts");
}

generateCSS();
generateTailwindTheme();
generateDTCGBundle();
generateTS();
