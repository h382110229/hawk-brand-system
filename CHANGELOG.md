# Changelog

All notable changes to `hawk-brand-system` will be documented in this file.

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
