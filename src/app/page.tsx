"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { HawkLogo } from "@/components/HawkLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { Card } from "@/components/Card";
import { useTheme } from "@/components/ThemeProvider";
import {
  Badge,
  Skeleton,
  Drawer,
  CommandPalette,
  DiffCard,
  Toast,
  type DiffStatus,
} from "@/components";
import {
  HAWK_THEMES,
  COLORS_BY_THEME,
  SPACING,
  RADII,
  ELEVATIONS,
  MOTIONS,
  FONT_SIZES,
  FONT_FAMILIES,
  FONT_WEIGHTS,
  SHADOWS_LIGHT,
  SHADOWS_DARK,
  LAYOUT,
} from "@/lib/generated-token-data";
import { isDarkHawkTheme } from "@/lib/tokens";
import { canEnablePointerTrack } from "@/hooks/usePointerTrack";

type ViewMode = "single" | "compare";

function SectionHeader({
  id,
  title,
  subtitle,
  eyebrow,
}: {
  id: string;
  title: string;
  subtitle: string;
  eyebrow?: string;
}) {
  return (
    <div id={id} className="scroll-mt-24 mb-10">
      {eyebrow && (
        <p className="font-[var(--font-family-code)] text-[var(--font-size-xs)] uppercase tracking-[0.12em] text-[var(--color-text-secondary)] mb-2">
          {eyebrow}
        </p>
      )}
      <h2 className="text-[var(--font-size-3xl)] sm:text-[var(--font-size-4xl)] font-[var(--font-weight-bold)] text-hawk-text-brand mb-2 tracking-[var(--letter-spacing-tight)]">
        {title}
      </h2>
      <p className="text-[var(--color-text-secondary)] text-[var(--font-size-base)] sm:text-[var(--font-size-lg)]">
        {subtitle}
      </p>
    </div>
  );
}

function CoordinateHud({ active }: { active: boolean }) {
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!active || !canEnablePointerTrack()) {
      return;
    }

    let nextX = 0;
    let nextY = 0;

    const flush = () => {
      rafRef.current = null;
      setCoords({ x: nextX, y: nextY });
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      nextX = Math.round(e.clientX);
      nextY = Math.round(e.clientY);
      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(flush);
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [active]);

  if (!active) return null;

  const pad = (n: number) => String(Math.max(0, n)).padStart(4, "0");

  return (
    <div
      aria-label="Pointer coordinate readout"
      className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded-[var(--radius-full)] border border-[var(--color-border-default)] bg-[var(--color-surface-elevated)] font-[var(--font-family-code)] text-[var(--font-size-xs)] tabular-nums text-[var(--color-text-secondary)]"
    >
      <span aria-hidden="true" className="fx-hud-reticle text-[var(--color-text-primary)]">
        ⌖
      </span>
      <span>
        X:{pad(coords.x)} · Y:{pad(coords.y)}
      </span>
      <span aria-hidden="true" className="fx-hud-diamond text-[var(--color-brand-primary)]">
        ◈
      </span>
    </div>
  );
}

export default function Home() {
  const { resolved, setTheme } = useTheme();
  const isDark = isDarkHawkTheme(resolved);
  const isJihuo = resolved === "jihuo" || resolved === "jihuo-dark";
  const currentMeta =
    HAWK_THEMES.find((t) => t.id === resolved) ?? HAWK_THEMES[0];
  const colors = COLORS_BY_THEME[resolved] ?? COLORS_BY_THEME.dark;
  const shadows = isDark ? SHADOWS_DARK : SHADOWS_LIGHT;

  const [viewMode, setViewMode] = useState<ViewMode>("single");
  const [beamPulse, setBeamPulse] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [diffStatus, setDiffStatus] = useState<DiffStatus>("pending");
  const [toastOpen, setToastOpen] = useState(true);
  const [toastProgress, setToastProgress] = useState(68);

  const pulseTimerRef = useRef<number | null>(null);
  const triggerBeamSweep = useCallback(() => {
    setBeamPulse(false);
    if (pulseTimerRef.current !== null) {
      window.clearTimeout(pulseTimerRef.current);
    }
    window.requestAnimationFrame(() => {
      setBeamPulse(true);
      pulseTimerRef.current = window.setTimeout(() => {
        setBeamPulse(false);
        pulseTimerRef.current = null;
      }, 1350);
    });
  }, []);

  useEffect(() => {
    return () => {
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
      }
    };
  }, []);

  return (
    <div className="min-h-screen relative">
      {/* Subtle ambient background layers (pure CSS, zero backdrop-filter, pointer-events: none) */}
      <div aria-hidden="true" className="fx-swiss-grid-mask" />
      <div aria-hidden="true" className="fx-lake-grain" />

      {/* Header — opaque crisp surface, zero backdrop-filter */}
      <header
        data-beam-pulse={beamPulse ? "true" : undefined}
        className={`sticky top-0 z-100 bg-[var(--color-background-primary)] border-b border-[var(--color-border-default)] ${
          isJihuo || beamPulse ? "fx-beam-rail fx-beam-rail-bottom" : ""
        }`}
      >
        {(isJihuo || beamPulse) && (
          <span aria-hidden="true" className="fx-beam-rail-line" />
        )}
        <div className="max-w-[1400px] mx-auto flex flex-wrap xl:flex-nowrap items-center justify-between gap-3 py-3 px-4 sm:px-8">
          <div className="flex items-center gap-3 shrink-0">
            <HawkLogo variant="themed" width={34} height={34} />
            <div className="flex flex-col leading-tight">
              <span className="font-[var(--font-family-heading)] font-[var(--font-weight-bold)] text-[var(--font-size-base)] tracking-[var(--letter-spacing-wide)]">
                HAWK
              </span>
              <span className="font-[var(--font-family-code)] text-[10px] text-[var(--color-text-secondary)]">
                霍克 · v0.8.0
              </span>
            </div>
          </div>

          <nav className="flex gap-3 sm:gap-5 items-center flex-wrap shrink-0">
            {["Logo", "Color", "Typography", "Tokens", "Components", "Input", "Card"].map(
              (item) => (
                <a
                  key={item}
                  href={`#${item.toLowerCase()}`}
                  onClick={() => {
                    if (viewMode === "compare") setViewMode("single");
                  }}
                  className="text-[var(--color-text-secondary)] no-underline text-xs sm:text-sm transition-colors duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-default)] hover:text-[var(--color-text-primary)]"
                >
                  {item}
                </a>
              )
            )}
          </nav>

          <div className="w-full xl:w-auto flex items-center justify-start sm:justify-between xl:justify-end gap-2 shrink-0">
            <ThemeToggle compact />
          </div>
        </div>
      </header>

      {/* Main content container above background masks */}
      <div className="relative z-10">
        {/* Hero */}
        <section className="max-w-[1200px] mx-auto flex flex-col items-center justify-center min-h-[58vh] text-center py-14 px-4 sm:px-8">
          <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
            <Badge variant="brand" dot>
              {currentMeta.name} · {currentMeta.nameEn}
            </Badge>
            <CoordinateHud active={isJihuo} />
          </div>

          <div className="flex items-center justify-center mb-6">
            <HawkLogo variant="themed" width={96} height={96} />
          </div>

          <h1 className="font-[var(--font-family-heading)] text-[2.5rem] sm:text-[3.25rem] font-bold tracking-[var(--letter-spacing-wide)] text-hawk-text-brand leading-none">
            HAWK
          </h1>
          <p className="text-[var(--font-size-lg)] sm:text-[var(--font-size-xl)] text-[var(--color-text-secondary)] mt-3 max-w-[520px]">
            A personal technology identity system.
          </p>
          <p className="text-[var(--font-size-base)] sm:text-[var(--font-size-lg)] text-[var(--color-text-secondary)] mt-2 tracking-[var(--letter-spacing-wide)]">
            轻奢 · 现代 · 智能
          </p>
          <p className="font-[var(--font-family-code)] text-[var(--font-size-xs)] text-[var(--color-text-secondary)] mt-4">
            {currentMeta.tagline}
          </p>

          {/* Interactive Workbench Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
            <Button
              variant={viewMode === "single" ? "primary" : "secondary"}
              size="sm"
              onClick={() => setViewMode("single")}
            >
              沉浸单主题
            </Button>
            <Button
              variant={viewMode === "compare" ? "primary" : "secondary"}
              size="sm"
              onClick={() => setViewMode("compare")}
            >
              6 主题同屏对比
            </Button>
            <Button variant="outline" size="sm" onClick={triggerBeamSweep}>
              触发扫光
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setPaletteOpen(true)}>
              快捷键 ⌘K
            </Button>
          </div>
        </section>

        {/* 6-Theme Side-by-Side Comparison View */}
        {viewMode === "compare" && (
          <section
            id="theme-matrix"
            aria-label="6-Theme Side-by-Side Comparison"
            className="max-w-[1320px] mx-auto px-4 sm:px-8 pb-20"
          >
            <SectionHeader
              id="theme-matrix-heading"
              eyebrow="Unified Single Brand · 3 Groups × Day/Night"
              title="6 主题同屏对比矩阵"
              subtitle="全部 6 套官方 data-theme 共享纯几何 H 徽章与统一语义 Token，一键切换配色、圆角、字体与微动效。"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {HAWK_THEMES.map((t) => {
                const isCardJihuo = t.group === "jihuo";
                const isActive = resolved === t.id;
                return (
                  <div
                    key={t.id}
                    data-theme={t.id}
                    className="rounded-[var(--theme-radius-card,16px)] bg-[var(--color-background-primary)] text-[var(--color-text-primary)] p-5 border border-[var(--color-border-default)] transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <Card
                      surface="elevated"
                      padding="md"
                      beam={isCardJihuo || beamPulse}
                      cornerTicks={isCardJihuo}
                      beamPulse={beamPulse}
                      header={
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <HawkLogo variant="themed" width={36} height={36} />
                            <div className="min-w-0">
                              <h3 className="font-[var(--font-family-heading)] text-base font-bold text-hawk-text-primary truncate">
                                {t.name}
                              </h3>
                              <p className="font-[var(--font-family-code)] text-[11px] text-hawk-text-secondary truncate">
                                data-theme=&quot;{t.id}&quot;
                              </p>
                            </div>
                          </div>
                          {isActive ? (
                            <Badge variant="brand" size="sm" dot>
                              当前
                            </Badge>
                          ) : (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setTheme(t.id)}
                            >
                              应用
                            </Button>
                          )}
                        </div>
                      }
                      footer={
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            {t.swatches.map((hex) => (
                              <span
                                key={hex}
                                title={hex}
                                className="inline-block h-4 w-4 rounded-[var(--radius-full)] border border-black/15"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </div>
                          <span className="font-[var(--font-family-code)] text-[11px] text-hawk-text-secondary">
                            {t.mode} · {t.nameEn}
                          </span>
                        </div>
                      }
                    >
                      <p className="text-sm text-hawk-text-reading mb-3 leading-relaxed">
                        {t.tagline}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mb-4">
                        <Badge variant="brand" size="sm" dot>
                          Brand
                        </Badge>
                        <Badge variant="success" size="sm">
                          AA Pass
                        </Badge>
                        <Badge variant="info" size="sm">
                          {t.group}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => setTheme(t.id)}
                        >
                          主要按钮
                        </Button>
                        <Button variant="secondary" size="sm">
                          次级操作
                        </Button>
                      </div>
                    </Card>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Single-Theme Deep Specification View */}
        <main className="max-w-[1200px] mx-auto px-4 sm:px-8 pb-24">
          {/* Logo System */}
          <section id="logo" className="pt-16">
            <SectionHeader
              id="logo-heading"
              eyebrow="Pure Geometric Identity · Unified 6-Theme System"
              title="Logo System"
              subtitle="Primary geometric HAWK marks and theme-adaptive H badge resonance"
            />

            <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-6 mb-12">
              <Card
                surface="default"
                padding="lg"
                beam={isJihuo || beamPulse}
                cornerTicks={isJihuo}
                beamPulse={beamPulse}
                className="text-center"
              >
                <div className="flex justify-center">
                  <HawkLogo variant="themed" width={96} height={96} />
                </div>
                <p className="mt-4 font-[var(--font-family-code)] text-[var(--font-size-sm)] text-[var(--color-text-primary)]">
                  themed (default)
                </p>
                <p className="mt-1 text-[var(--font-size-xs)] text-[var(--color-text-secondary)]">
                  Follows --brand-badge-*
                </p>
              </Card>

              <Card
                surface="default"
                padding="lg"
                beam={isJihuo || beamPulse}
                cornerTicks={isJihuo}
                beamPulse={beamPulse}
                className="text-center"
              >
                <div className="flex justify-center">
                  <HawkLogo variant="classic" width={96} height={96} />
                </div>
                <p className="mt-4 font-[var(--font-family-code)] text-[var(--font-size-sm)] text-[var(--color-text-primary)]">
                  classic
                </p>
                <p className="mt-1 text-[var(--font-size-xs)] text-[var(--color-text-secondary)]">
                  Protected Obsidian Gold
                </p>
              </Card>

              {(["full", "mark", "icon"] as const).map((variant) => (
                <Card
                  key={variant}
                  surface="default"
                  padding="lg"
                  className="text-center"
                >
                  <div className="flex justify-center items-center h-[96px]">
                    <HawkLogo
                      variant={variant}
                      width={variant === "full" ? 180 : 96}
                      height={variant === "full" ? 64 : 96}
                    />
                  </div>
                  <p className="mt-4 font-[var(--font-family-code)] text-[var(--font-size-sm)] text-[var(--color-text-secondary)]">
                    {variant}
                  </p>
                </Card>
              ))}
            </div>

            <div className="p-6 rounded-[var(--theme-radius-card,var(--radius-lg))] bg-[var(--color-background-secondary)] border border-[var(--color-border-default)]">
              <h3 className="mb-4 text-[var(--font-size-xl)]">Logo Rules</h3>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4">
                <div>
                  <p className="font-[var(--font-weight-semibold)] mb-1">
                    Minimum Sizes
                  </p>
                  <p className="text-[var(--color-text-secondary)] text-[var(--font-size-sm)]">
                    Full: 120px · Mark: 32px · Icon: 16px
                  </p>
                </div>
                <div>
                  <p className="font-[var(--font-weight-semibold)] mb-1">
                    Safe Area
                  </p>
                  <p className="text-[var(--color-text-secondary)] text-[var(--font-size-sm)]">
                    1× stroke-width clearance on all sides
                  </p>
                </div>
                <div>
                  <p className="font-[var(--font-weight-semibold)] mb-1">
                    Prohibited Uses
                  </p>
                  <p className="text-[var(--color-text-secondary)] text-[var(--font-size-sm)]">
                    Pure geometric letters only · No &lt;text&gt; · No gradients · No distortion
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Color Palette */}
          <section id="color" className="pt-16">
            <SectionHeader
              id="color-heading"
              eyebrow={`Active Theme: ${currentMeta.id}`}
              title="Color Palette"
              subtitle={`${currentMeta.name} (${currentMeta.nameEn}) — ${currentMeta.mode} mode tokens`}
            />

            <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
              {colors.map((c) => (
                <div
                  key={c.name}
                  className="rounded-[var(--radius-md)] overflow-hidden border border-[var(--color-border-default)]"
                >
                  <div
                    className="h-20"
                    style={{
                      background: c.hex,
                      borderBottom: "1px solid var(--color-border-subtle)",
                    }}
                  />
                  <div className="p-3 bg-[var(--color-background-secondary)]">
                    <p className="font-[var(--font-family-code)] text-[var(--font-size-sm)]">
                      {c.name}
                    </p>
                    <p className="text-[var(--color-text-secondary)] text-[var(--font-size-xs)] break-all">
                      {c.hex} · {c.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Typography */}
          <section id="typography" className="pt-16">
            <SectionHeader
              id="typography-heading"
              title="Typography"
              subtitle="Font families, sizes, weights, and line heights"
            />

            <div className="mb-12">
              <h3 className="mb-6 text-[var(--font-size-2xl)]">Font Families</h3>
              {FONT_FAMILIES.map((f) => (
                <div
                  key={f.name}
                  className="p-6 mb-4 rounded-[var(--radius-md)] bg-[var(--color-background-secondary)] border border-[var(--color-border-default)]"
                >
                  <p
                    className="text-[var(--font-size-xl)] sm:text-[var(--font-size-2xl)] mb-2 break-words"
                    style={{ fontFamily: `var(${f.cssVar})` }}
                  >
                    霍克品牌设计系统 — The quick brown fox 012345
                  </p>
                  <p className="text-[var(--color-text-secondary)] text-[var(--font-size-sm)] font-[var(--font-family-code)]">
                    {f.name} · {f.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="mb-12">
              <h3 className="mb-6 text-[var(--font-size-2xl)]">Font Sizes</h3>
              {FONT_SIZES.map((s) => (
                <div
                  key={s.name}
                  className="flex items-baseline gap-4 py-3 border-b border-[var(--color-border-default)]"
                >
                  <span className="font-[var(--font-family-code)] text-[var(--font-size-sm)] text-[var(--color-text-secondary)] min-w-12">
                    {s.name}
                  </span>
                  <span style={{ fontSize: s.value }}>{s.value}</span>
                </div>
              ))}
            </div>

            <div className="mb-12">
              <h3 className="mb-6 text-[var(--font-size-2xl)]">Font Weights</h3>
              {FONT_WEIGHTS.map((w) => (
                <div
                  key={w.name}
                  className="flex items-baseline gap-4 py-3 border-b border-[var(--color-border-default)]"
                >
                  <span className="font-[var(--font-family-code)] text-[var(--font-size-sm)] text-[var(--color-text-secondary)] min-w-28">
                    {w.name} ({w.value})
                  </span>
                  <span
                    style={{
                      fontWeight: w.value,
                      fontSize: "var(--font-size-xl)",
                    }}
                  >
                    Aa Bb Cc 012
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Foundation Tokens */}
          <section id="tokens" className="pt-16">
            <SectionHeader
              id="tokens-heading"
              title="Foundation Tokens"
              subtitle="Spacing, radius, elevation, and motion"
            />

            <div className="mb-12">
              <h3 className="mb-6 text-[var(--font-size-2xl)]">Spacing</h3>
              <div className="flex flex-col gap-2">
                {SPACING.map((s) => (
                  <div key={s.name} className="flex items-center gap-4">
                    <span className="font-[var(--font-family-code)] text-[var(--font-size-sm)] text-[var(--color-text-secondary)] min-w-8">
                      {s.name}
                    </span>
                    <div
                      className="h-6 bg-[var(--color-brand-primary,#D4AF37)] rounded-[var(--radius-sm)] opacity-80"
                      style={{ width: s.value }}
                    />
                    <span className="font-[var(--font-family-code)] text-[var(--font-size-xs)] text-[var(--color-text-disabled)]">
                      {s.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-12">
              <h3 className="mb-6 text-[var(--font-size-2xl)]">Border Radius</h3>
              <div className="flex flex-wrap gap-6">
                {RADII.map((r) => (
                  <div key={r.name} className="text-center">
                    <div
                      className="w-20 h-20 bg-[var(--color-brand-primary,#D4AF37)] opacity-30 border-2 border-[var(--color-brand-primary,#D4AF37)]"
                      style={{ borderRadius: r.value }}
                    />
                    <p className="font-[var(--font-family-code)] text-[var(--font-size-sm)] mt-2">
                      {r.name}
                    </p>
                    <p className="font-[var(--font-family-code)] text-[var(--font-size-xs)] text-[var(--color-text-disabled)]">
                      {r.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-12">
              <h3 className="mb-6 text-[var(--font-size-2xl)]">Elevation</h3>
              <div className="flex flex-wrap gap-6">
                {ELEVATIONS.map((e) => (
                  <div key={e.name} className="text-center">
                    <div
                      className="w-[120px] h-20 bg-[var(--color-background-secondary)] rounded-[var(--radius-md)] border border-[var(--color-border-default)]"
                      style={{ boxShadow: e.value === "none" ? "none" : e.value }}
                    />
                    <p className="font-[var(--font-family-code)] text-[var(--font-size-sm)] mt-2">
                      {e.name}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-12">
              <h3 className="mb-6 text-[var(--font-size-2xl)]">Motion</h3>
              <div className="flex flex-wrap gap-6">
                {MOTIONS.map((m) => (
                  <div key={m.name} className="text-center">
                    <div
                      className="w-20 h-20 bg-[var(--color-brand-primary,#D4AF37)] rounded-[var(--radius-md)] opacity-30 hover:opacity-100"
                      style={{ transition: `opacity ${m.value} ease` }}
                    />
                    <p className="font-[var(--font-family-code)] text-[var(--font-size-sm)] mt-2">
                      {m.name}
                    </p>
                    <p className="font-[var(--font-family-code)] text-[var(--font-size-xs)] text-[var(--color-text-disabled)]">
                      {m.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Components — Button */}
          <section id="components" className="pt-16">
            <SectionHeader
              id="components-heading"
              title="Components"
              subtitle="Reusable UI components built on foundation tokens"
            />

            <div className="mb-12">
              <h3 className="mb-6 text-[var(--font-size-2xl)]">Button Variants</h3>
              <div className="flex flex-wrap gap-4 items-center">
                <Button variant="primary">Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
              </div>
            </div>

            <div className="mb-12">
              <h3 className="mb-6 text-[var(--font-size-2xl)]">Button Sizes</h3>
              <div className="flex flex-wrap gap-4 items-center">
                <Button size="sm">Small</Button>
                <Button size="md">Medium</Button>
                <Button size="lg">Large</Button>
              </div>
            </div>

            <div className="mb-12">
              <h3 className="mb-6 text-[var(--font-size-2xl)]">Button States</h3>
              <div className="flex flex-wrap gap-4 items-center">
                <Button>Default</Button>
                <Button disabled>Disabled</Button>
                <Button loading>Loading</Button>
                <Button variant="outline" loading>
                  Loading Outline
                </Button>
              </div>
            </div>
          </section>

          {/* Input */}
          <section id="input" className="pt-16">
            <SectionHeader
              id="input-heading"
              title="Input"
              subtitle="Text input with label, description, and error support"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="flex flex-col gap-6">
                <Input label="Small" size="sm" placeholder="sm input" />
                <Input label="Medium" size="md" placeholder="md input" />
                <Input label="Large" size="lg" placeholder="lg input" />
              </div>
              <div className="flex flex-col gap-6">
                <Input
                  label="With Description"
                  description="This is a helper text"
                  placeholder="With description"
                />
                <Input
                  label="With Error"
                  error="This field is required"
                  placeholder="Error state"
                />
                <Input label="Disabled" disabled placeholder="Disabled input" />
              </div>
            </div>
          </section>

          {/* Card */}
          <section id="card" className="pt-16">
            <SectionHeader
              id="card-heading"
              title="Card"
              subtitle="Container component with optional liquid-chrome beam rail and corner ticks"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Card
                variant="elevated"
                beam
                cornerTicks
                beamPulse={beamPulse}
                header={
                  <h4 className="text-[var(--font-size-lg)] font-[var(--font-weight-semibold)] text-[var(--color-text-primary)]">
                    Precision FX Card
                  </h4>
                }
                footer={
                  <div className="flex gap-3">
                    <Button size="sm" variant="primary" onClick={triggerBeamSweep}>
                      Trigger Beam
                    </Button>
                    <Button size="sm" variant="ghost">
                      Dismiss
                    </Button>
                  </div>
                }
              >
                <p className="text-[var(--color-text-secondary)]">
                  Includes top 1.5px .fx-beam-rail sweep and 8px .fx-corner-ticks
                  snapping inward on hover. GPU-only compositing.
                </p>
              </Card>

              <Card
                variant="outlined"
                header={
                  <h4 className="text-[var(--font-size-lg)] font-[var(--font-weight-semibold)] text-[var(--color-text-primary)]">
                    System Status
                  </h4>
                }
              >
                <p className="text-[var(--color-text-secondary)]">
                  Outlined variant with header only. Radius adapts automatically
                  to --theme-radius-card across all 6 themes.
                </p>
              </Card>
            </div>
          </section>

          {/* v0.5.0 Showcase */}
          <section id="v050-showcase" className="pt-16">
            <SectionHeader
              id="v050-showcase-heading"
              title="60fps Motion & Surfaces"
              subtitle="Mouse FX driven by --fx-spotlight-color, specular shadows, chart palette, and layout scale"
            />

            <div className="mb-12">
              <h3 className="mb-6 text-[var(--font-size-2xl)]">
                Interactive Mouse FX Playground
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {(
                  [
                    { fx: "glow", label: "fx-glow", desc: "Radial spotlight fill" },
                    { fx: "glow-border", label: "fx-glow-border", desc: "1px spotlight border" },
                    { fx: "grid", label: "fx-grid", desc: "Masked micro-grid" },
                    { fx: "crosshair", label: "fx-crosshair", desc: "GPU-composited axes" },
                  ] as const
                ).map((item) => (
                  <Card
                    key={item.fx}
                    surface="elevated"
                    fx={item.fx}
                    beam={isJihuo}
                    cornerTicks={isJihuo}
                    beamPulse={beamPulse}
                    padding="md"
                    header={
                      <h4 className="font-[var(--font-family-code)] text-[var(--font-size-base)] font-[var(--font-weight-semibold)] text-[var(--color-text-primary)]">
                        {item.label}
                      </h4>
                    }
                  >
                    <p className="text-[var(--color-text-secondary)] text-[var(--font-size-sm)]">
                      {item.desc}
                    </p>
                  </Card>
                ))}
              </div>
            </div>

            <div className="mb-12">
              <h3 className="mb-6 text-[var(--font-size-2xl)]">
                Surface &amp; Specular Shadow Comparison
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {shadows.map((s, idx) => (
                  <Card
                    key={s.name}
                    variant="outlined"
                    surface={idx === 2 ? "overlay" : "elevated"}
                    padding="md"
                    style={{ boxShadow: `var(${s.cssVar})` }}
                    header={
                      <h4 className="font-[var(--font-family-code)] text-[var(--font-size-base)] font-[var(--font-weight-semibold)] text-[var(--color-text-primary)]">
                        shadow-{s.name}
                      </h4>
                    }
                  >
                    <p className="text-[var(--color-text-secondary)] text-[var(--font-size-sm)] mb-2">
                      {idx === 2 ? "surface-overlay" : "surface-elevated"}
                    </p>
                    <p className="font-[var(--font-family-code)] text-[var(--font-size-xs)] text-[var(--color-text-disabled)] break-all">
                      {s.value}
                    </p>
                  </Card>
                ))}
              </div>
            </div>

            <div className="mb-12">
              <h3 className="mb-6 text-[var(--font-size-2xl)]">Chart Palette</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div
                    key={n}
                    className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] p-3"
                  >
                    <div
                      className="h-8 w-full rounded-[var(--radius-sm)] mb-2"
                      style={{ backgroundColor: `var(--color-chart-${n})` }}
                    />
                    <span className="font-[var(--font-family-code)] text-[var(--font-size-xs)] text-[var(--color-text-secondary)]">
                      chart-{n}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-12">
              <h3 className="mb-6 text-[var(--font-size-2xl)]">
                Layout &amp; Density Scale
              </h3>
              <div className="space-y-3">
                {LAYOUT.map((item) => {
                  const numericPx = parseInt(item.value, 10) || 0;
                  const widthPct = Math.min(
                    100,
                    Math.max(4, Math.round((numericPx / 1280) * 100))
                  );
                  return (
                    <div
                      key={item.name}
                      className="flex items-center gap-4 rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] px-4 py-2"
                    >
                      <span className="w-40 sm:w-56 shrink-0 font-[var(--font-family-code)] text-[var(--font-size-xs)] text-[var(--color-text-primary)] truncate">
                        {item.name}
                      </span>
                      <div className="flex-1 h-2 rounded-[var(--radius-full)] bg-[var(--color-background-tertiary)] overflow-hidden">
                        <div
                          className="h-full rounded-[var(--radius-full)] bg-[var(--color-brand-primary)]"
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                      <span className="w-16 text-right font-[var(--font-family-code)] text-[var(--font-size-xs)] text-[var(--color-text-secondary)]">
                        {item.value}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Phase 2 Showcase */}
          <section id="phase2-showcase" className="pt-16">
            <SectionHeader
              id="phase2-showcase-heading"
              title="Phase 2 High-Order Components"
              subtitle="Badge, Skeleton, adaptive Drawer, CommandPalette (⌘K theme switcher), DiffCard, and Toast"
            />

            <div className="mb-12">
              <div className="flex flex-wrap gap-4">
                <Button variant="primary" onClick={() => setPaletteOpen(true)}>
                  Open Command Palette (Cmd/Ctrl + K)
                </Button>
                <Button variant="secondary" onClick={() => setDrawerOpen(true)}>
                  Open Adaptive Drawer
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
              <Card
                surface="elevated"
                header={
                  <h3 className="text-[var(--font-size-lg)] font-[var(--font-weight-semibold)] text-[var(--color-text-primary)]">
                    Badge Variants
                  </h3>
                }
              >
                <div className="flex flex-wrap gap-3">
                  <Badge variant="default">Default</Badge>
                  <Badge variant="brand" dot>
                    Brand
                  </Badge>
                  <Badge variant="success" dot>
                    Success
                  </Badge>
                  <Badge variant="warning" dot>
                    Warning
                  </Badge>
                  <Badge variant="error" dot>
                    Error
                  </Badge>
                  <Badge variant="info" size="sm">
                    Info SM
                  </Badge>
                </div>
              </Card>

              <Card
                surface="elevated"
                header={
                  <h3 className="text-[var(--font-size-lg)] font-[var(--font-weight-semibold)] text-[var(--color-text-primary)]">
                    Skeleton Loading Preview
                  </h3>
                }
              >
                <div className="flex items-start gap-4">
                  <Skeleton variant="circle" width={40} height={40} />
                  <div className="flex-1 space-y-3">
                    <Skeleton variant="text" lines={3} label="Loading content" />
                    <Skeleton variant="rect" height={48} />
                  </div>
                </div>
              </Card>
            </div>

            <div className="mb-12">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <h3 className="text-[var(--font-size-2xl)]">
                  AI Inline Diff Review
                </h3>
                {diffStatus !== "pending" && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDiffStatus("pending")}
                  >
                    Reset Diff State
                  </Button>
                )}
              </div>
              <DiffCard
                title="Enable 6-theme token-driven surface overlay"
                filePath="src/components/Card.tsx"
                status={diffStatus}
                onAccept={() => setDiffStatus("accepted")}
                onReject={() => setDiffStatus("rejected")}
                lines={[
                  { type: "context", lineNumber: 42, content: "const cardClasses = cn(" },
                  { type: "removed", lineNumber: 43, content: '  "backdrop-blur-md bg-black/40",' },
                  { type: "added", lineNumber: 43, content: '  "bg-[var(--color-surface-elevated)] fx-beam-rail fx-corner-ticks",' },
                  { type: "context", lineNumber: 44, content: ");" },
                ]}
              />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <h3 className="text-[var(--font-size-2xl)]">
                  Toast &amp; Async Job Pill
                </h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setToastOpen((prev) => !prev)}
                >
                  {toastOpen ? "Hide Toast" : "Show Toast"}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setToastProgress((prev) => (prev >= 100 ? 25 : prev + 25))
                  }
                >
                  Advance Progress ({toastProgress}%)
                </Button>
              </div>
              <Toast
                open={toastOpen}
                title="Building HAWK v0.8.0 Token Bundle"
                description="6 themes compiled with WCAG AA & achromatic verification..."
                status={toastProgress >= 100 ? "success" : "running"}
                progress={toastProgress}
                onDismiss={() => setToastOpen(false)}
              />
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="text-center py-8 border-t border-[var(--color-border-default)] text-[var(--color-text-secondary)] text-[var(--font-size-sm)]">
          HAWK（霍克）Brand System · v0.8.0 Unified 6-Theme Architecture
        </footer>
      </div>

      {/* Global Command Palette (with 6-Theme Quick Switcher) */}
      <CommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        placeholder="Search themes, views, or actions..."
        items={[
          ...HAWK_THEMES.map((t, idx) => ({
            id: `theme-${t.id}`,
            group: "Theme",
            label: `Switch to ${t.name} (${t.id})`,
            shortcut: String(idx + 1),
            keywords: [t.id, t.name, t.nameEn, t.group, t.mode],
            onSelect: () => setTheme(t.id),
          })),
          {
            id: "toggle-view",
            group: "View",
            label:
              viewMode === "compare"
                ? "Switch to Immersive Single Theme"
                : "Switch to 6-Theme Side-by-Side Comparison",
            shortcut: "V",
            keywords: ["compare", "matrix", "grid", "single"],
            onSelect: () =>
              setViewMode((prev) => (prev === "compare" ? "single" : "compare")),
          },
          {
            id: "trigger-sweep",
            group: "Motion",
            label: "Trigger Liquid Chrome Beam Sweep",
            shortcut: "B",
            keywords: ["beam", "sweep", "flash", "motion"],
            onSelect: triggerBeamSweep,
          },
          {
            id: "open-drawer",
            group: "Overlay",
            label: "Open Adaptive Drawer",
            shortcut: "D",
            keywords: ["sheet", "panel"],
            onSelect: () => setDrawerOpen(true),
          },
          {
            id: "accept-diff",
            group: "Review",
            label: "Accept Sample Diff",
            keywords: ["diff", "approve"],
            onSelect: () => setDiffStatus("accepted"),
          },
        ]}
      />

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="HAWK Adaptive Drawer"
        description="Slide-over panel on desktop (>= 768px) and bottom sheet on mobile."
        footer={
          <div className="flex justify-end">
            <Button variant="primary" onClick={() => setDrawerOpen(false)}>
              Done
            </Button>
          </div>
        }
      >
        <p className="text-[var(--font-size-sm)] text-[var(--color-text-secondary)]">
          Built with --color-surface-overlay, --shadow-lg, and zero backdrop-filter.
        </p>
      </Drawer>
    </div>
  );
}
