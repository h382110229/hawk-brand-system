# Changelog

All notable changes to `hawk-brand-system` will be documented in this file.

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
