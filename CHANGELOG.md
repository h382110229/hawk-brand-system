# Changelog

All notable changes to `hawk-brand-system` will be documented in this file.

## [0.8.0] - 2026-12-23

### Added
- **Unified 6-Theme DTCG Architecture (`dark` | `light` | `jihuo` | `jihuo-dark` | `xiaohuo` | `xiaohuo-night`)**:
  - Added pure neutral achromatic `tokens/color/jihuo.json` & `tokens/color/jihuo-dark.json` (zero blue cast, `10px` precision radius, brushed titanium & liquid chrome) and lake film `tokens/color/xiaohuo.json` & `tokens/color/xiaohuo-night.json` (`#2F4F4F` / `#101A1B` + `#9FB8AD` dominant, `#E3B23C` subtle dot accent, `18px` radius, serif heading stack).
  - Upgraded `scripts/build-tokens.ts` to emit complete isolated `[data-theme="..."]` CSS variable blocks (preventing inheritance bleed in nested scoped containers) plus `HawkTheme`, `HAWK_THEMES`, and `COLORS_BY_THEME` exports.
  - Upgraded `scripts/check-tokens.ts` with 6-theme semantic key completeness checks, 54 WCAG AA (≥ 4.5:1) contrast checks, achromatic zero-blue guardrails for `jihuo`/`jihuo-dark`, and non-avian brand term scanning.
  - Added `build:tokens` / `check:tokens` script aliases in `package.json`, `AGENTS.md`, and `docs/multi-theme-v070-spec.md`.
- **60fps GPU-Only Motion & Texture Primitives (`src/styles/theme-fx.css`, published to `dist/styles/theme-fx.css`)**:
  - Added `.fx-beam-rail` (liquid-chrome top sweep rail), `.fx-corner-ticks` (8px corner L-ticks snapping inward on hover), `.fx-swiss-grid` (32px coordinate grid scoped to `jihuo`/`jihuo-dark`), `⌖ / ◈` HUD indicators, `.hawk-btn-primary` diagonal sheen, `.fx-ai-progress-bar`, and `xiaohuo` film grain / `lakeLampBreath`.
  - Updated `src/styles/mouse-fx.css` to be driven by `--fx-spotlight-color` and `--fx-beam-color`, with automatic degradation on `@media (hover: none)` and `prefers-reduced-motion: reduce`.
  - Extended `Card` with optional `beam`, `cornerTicks`, and `beamPulse` props (zero `backdrop-filter`).
- **Pure Geometric `H` Identity System (`<HawkLogo />`)**:
  - Standardized all UI `<HawkLogo />` variants (`themed`, `classic`, `full`, `mark`, `icon`) on a pure geometric closed-`<path>` uppercase `H` glyph (zero `<text>`, zero complex interlocking monogram in UI), driven by `--brand-badge-{bg,fg,border,dot}` tokens across all 6 themes.
  - Archived protected source files in `assets/logo-candidates/round6-selected/` and `public/brand/` remain untouched.
- **Upgraded Showcase & Visual Audit**:
  - Upgraded `src/app/page.tsx` with opaque crisp single-row desktop header, 6-theme switcher bar, `Cmd/Ctrl + K` quick theme switching, immersive single-theme / 6-theme side-by-side comparison toggle, beam sweep trigger, and live `X·Y` coordinate HUD (`jihuo`/`jihuo-dark`).
  - Added unit tests (`hawk-logo-theme.test.tsx`, `theme-fx.test.tsx`) and visual audit captures under `deliverables/v070-visual-audit/`.
  - Fixed Tailwind v4 `text-[var(--color-*)]` color-vs-size ambiguity in `Badge.tsx`, `Button.tsx`, and comparison cards by switching to typed `text-hawk-*` utilities.

## [0.7.0] - 2026-12-01

> **Visual breaking change (pre-1.0 minor)**: Light Mode palette and light logo assets are intentionally replaced. Downstream consumers pinned to `#4285F4` / white light-mode backgrounds must migrate; Dark Mode is unaffected.

### Changed
- **Light Mode 统一为 Warm Paper + Deep Bronze Gold（Scheme A）**:
  - `tokens/color/light.json` 从 Google Blue `#4285F4` 迁移至深古铜金 `#9A6B1F`；画布改为暖纸色 `#FAFAF8`、卡片 `#F3F2EE`、控件表面 `#EAE8E1`，并同步更新 text / border / semantic / chart 色板。
  - Primary 按钮使用白字 `#FFFFFF`（`#FFFFFF` on `#9A6B1F` = 4.67:1，WCAG AA）；Dark Mode token 与深色资产保持不变。
  - 新增 `color.text.brand`：Light 为 `#7A5316`（暖纸 5.64:1；Badge 的 12% 铜金染色底色最差 4.86:1，满足小字 AA），用于链接、Outline Button 文字与 Brand Badge；`#9A6B1F` 保留给按钮底色、图标、边框与大字号标题（其暖纸文字对比度仅 4.47:1）。Dark 的 `color.text.brand` 镜像 `#D4AF37`，视觉零变化。
  - 品牌文字改用 Tailwind 语义类 `text-hawk-text-brand`（由 `--color-hawk-text-brand` 映射生成）；对比度回归测试覆盖平铺暖纸/卡片/控件色与 12% 铜金染色后的实际底色。
- **统一 Black-Gold Logo 徽章**:
  - `assets/logo-candidates/round6-selected/light/{full,mark,icon}.svg` 改为 `#141414` 黑底 + `#D4AF37` 金线，保留完全相同的四字母交织路径与 `viewBox="0 0 1024 1024"`。
  - 重新生成 `light/*.png`（含 `icon-32.png` / `icon-16.png`）并通过 `pnpm brand:sync` 同步至 `public/brand/hawk-*-light.*`。
- **Guardrails、构建产物与验证**:
  - `scripts/check-tokens.ts` 更新 Light 受保护色值与 Logo 校验色；`scripts/build-tokens.ts` 输出版本 `0.7.0` 与 `$metadata.protectedBrandColors.light`。
  - 重新生成 `tokens/tokens.json`、`src/styles/generated-tokens.css`、`src/styles/tailwind-theme.css`、`src/lib/generated-token-data.ts`。
  - 更新 Vitest 断言、浏览器验证脚本（Light 背景期望值 `rgb(250, 250, 248)`）与 README / 跨端规范文档。

## [0.6.0] - 2026-12-01

### Added
- **6 High-Order Token-Driven Components (`src/components/`)**:
  - `Badge`: Semantic status pill with `whitespace-nowrap shrink-0`, `color-mix` tint/border, and optional status dot.
  - `Skeleton`: Loading placeholder (`text`, `rect`, `circle`, multi-line) respecting `prefers-reduced-motion: reduce`.
  - `Drawer`: Adaptive desktop slide-over (`--layout-drawer-width`) and mobile bottom sheet (`max-h-[75dvh]`, safe-area bottom padding) using `--color-surface-overlay` and `--shadow-lg` (zero `backdrop-filter`).
  - `CommandPalette`: Keyboard-first command center with `Cmd/Ctrl + K`, case-insensitive filtering, and `listbox`/`option` navigation.
  - `DiffCard`: AI inline diff review card with semantic added/removed accents, `tabular-nums` line numbers, and `44px` Accept/Reject actions.
  - `Toast`: Non-blocking `Toast` / Async Job Pill with `aria-live="polite"`, optional progress bar, and dismiss button.
- **Barrel Exports & Standalone Library Build (`dist/`)**:
  - Added `src/components/index.ts` and `src/index.ts` barrel exports.
  - Added `tsup` (`tsup.config.ts`) and `pnpm build:lib` to emit ESM, CJS, `.d.ts`, `dist/styles/*.css`, and `dist/tokens.json`.
  - Integrated `pnpm build:lib` into `scripts/validate.sh` and `.github/workflows/ui-foundation-ci.yml`.
- **Interactive Showcase, Unit Tests & Docs**:
  - Added `#phase2-showcase` interactive section in `src/app/page.tsx`.
  - Added Vitest unit tests (`badge.test.tsx`, `skeleton.test.tsx`, `drawer.test.tsx`, `command-palette.test.tsx`, `diff-card.test.tsx`, `toast.test.tsx`).
  - Updated `README.md` and `CHANGELOG.md`.

## [0.5.0] - 2026-11-30

### Added
- **Token Single Source of Truth**:
  - Extended `tokens/color/{dark,light}.json` with anti-glare semantic surfaces (`surface.{elevated,overlay,input}`), subtle/input borders (`border.{subtle,input}`), long-form reading text (`text.reading`), and a 6-series `chart` palette.
  - Extended `tokens/elevation.json` with theme-aware `shadow.{light,dark}.{sm,md,lg}` (Dark mode features `1px` top specular inner highlight, zero `backdrop-filter`).
  - Added `tokens/layout.json` for desktop/mobile layout dimensions and 3-tier density row heights (`36px` / `44px` / `52px`).
  - Extended `tokens/motion.json` with `duration.exit` (`150ms`), `easing.exit`, and `easing.spring`.
- **Token Build & Guardrails**:
  - Updated `scripts/build-tokens.ts` to emit `tokens/tokens.json` (W3C DTCG bundle), `src/styles/generated-tokens.css`, `src/styles/tailwind-theme.css` (`@theme inline`), and `LAYOUT` / `SHADOWS_LIGHT` / `SHADOWS_DARK` in `src/lib/generated-token-data.ts`.
  - Updated `scripts/check-tokens.ts` with immutable guardrails for all 12 protected brand source colors and `round6-selected` 4-letter HAWK logo SVGs.
- **60fps Mouse FX & Component Props**:
  - Added `src/styles/mouse-fx.css` (`.fx-glow`, `.fx-glow-border`, `.fx-grid`, `.fx-crosshair`) and `src/hooks/usePointerTrack.ts` with `requestAnimationFrame` throttling and zero-listener degradation on touch / reduced-motion.
  - Extended `Card` with optional `surface` and `fx` props (100% backward compatible).
- **Security Baseline, Validation Gate & Docs**:
  - Added security headers & CSP baseline in `next.config.ts` (`poweredByHeader: false`).
  - Added `scripts/validate.sh` (`pnpm validate`) and CI drift guard (`git diff --exit-code`) in `.github/workflows/ui-foundation-ci.yml`.
  - Added `src/test/mouse-fx.test.tsx`, `docs/cross-platform-guidelines.md`, and updated `README.md`.
