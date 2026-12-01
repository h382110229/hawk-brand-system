"use client";

import { useState } from "react";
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
  COLORS_DARK,
  COLORS_LIGHT,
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

function SectionHeader({ id, title, subtitle }: { id: string; title: string; subtitle: string }) {
  return (
    <div id={id} className="scroll-mt-20 mb-12">
      <h2
        className="text-[var(--font-size-4xl)] font-[var(--font-weight-bold)] text-[var(--color-brand-primary,var(--color-text-primary))] mb-2"
      >
        {title}
      </h2>
      <p className="text-[var(--color-text-secondary)] text-[var(--font-size-lg)]">
        {subtitle}
      </p>
    </div>
  );
}

export default function Home() {
  const { resolved } = useTheme();
  const colors = resolved === "dark" ? COLORS_DARK : COLORS_LIGHT;
  const shadows = resolved === "dark" ? SHADOWS_DARK : SHADOWS_LIGHT;

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [diffStatus, setDiffStatus] = useState<DiffStatus>("pending");
  const [toastOpen, setToastOpen] = useState(true);
  const [toastProgress, setToastProgress] = useState(68);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header
        className="sticky top-0 z-100 flex items-center justify-between py-3 px-8 bg-[var(--color-background-primary)] border-b border-[var(--color-border-default)] backdrop-blur-[12px]"
      >
        <div className="flex items-center gap-3">
          <HawkLogo variant="mark" width={36} height={36} />
          <span
            className="font-[var(--font-family-heading)] font-[var(--font-weight-bold)] text-[var(--font-size-lg)] tracking-[var(--letter-spacing-wide)]"
          >
            HAWK
          </span>
        </div>
        <nav className="flex gap-3 sm:gap-6 items-center flex-wrap">
          {["Logo", "Color", "Typography", "Tokens", "Components", "Input", "Card"].map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase()}`}
              className="text-[var(--color-text-secondary)] no-underline text-[var(--font-size-xs)] sm:text-[var(--font-size-sm)] transition-colors duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-default)] hover:text-[var(--color-text-primary)]"
            >
              {item}
            </a>
          ))}
          <ThemeToggle />
        </nav>
      </header>

      {/* Hero */}
      <section className="flex flex-col items-center justify-center min-h-[70vh] text-center py-16 px-8">
        <HawkLogo variant="full" width={320} height={320} />
        <h1
          className="font-[var(--font-family-logo,var(--font-family-heading))] text-[var(--font-size-4xl)] font-[var(--font-weight-bold)] tracking-[var(--letter-spacing-wide)] mt-8 text-[var(--color-brand-primary,var(--color-text-primary))]"
        >
          HAWK
        </h1>
        <p
          className="text-[var(--font-size-xl)] text-[var(--color-text-secondary)] mt-4 max-w-[480px]"
        >
          A personal technology identity system.
        </p>
        <p
          className="text-[var(--font-size-lg)] text-[var(--color-text-disabled)] mt-3 tracking-[var(--letter-spacing-wide)]"
        >
          轻奢 · 现代 · 智能
        </p>
      </section>

      <main className="max-w-[1200px] mx-auto px-8 pb-24">
        {/* Logo System */}
        <section id="logo" className="pt-16">
          <SectionHeader
            id="logo-heading"
            title="Logo System"
            subtitle="Primary brand marks in dark and light modes"
          />

          <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-6 mb-12">
            {(["full", "mark", "icon"] as const).map((variant) => (
              <div
                key={variant}
                className="p-8 rounded-[var(--radius-lg)] border border-[var(--color-border-default)] bg-[var(--color-background-secondary)] text-center"
              >
                <HawkLogo variant={variant} width={128} height={128} />
                <p
                  className="mt-4 font-[var(--font-family-code)] text-[var(--font-size-sm)] text-[var(--color-text-secondary)]"
                >
                  {variant}
                </p>
              </div>
            ))}
          </div>

          <div
            className="p-6 rounded-[var(--radius-lg)] bg-[var(--color-background-secondary)] border border-[var(--color-border-default)]"
          >
            <h3 className="mb-4 text-[var(--font-size-xl)]">
              Logo Rules
            </h3>
            <div
              className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4"
            >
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
                  No gradients · No shadows · No 3D · No rotation · No stretching
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Color Palette */}
        <section id="color" className="pt-16">
          <SectionHeader
            id="color-heading"
            title="Color Palette"
            subtitle={`${resolved === "dark" ? "Dark" : "Light"} mode tokens`}
          />

          <div
            className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4"
          >
            {colors.map((c) => (
              <div
                key={c.name}
                className="rounded-[var(--radius-md)] overflow-hidden border border-[var(--color-border-default)]"
              >
                <div
                  className="h-20"
                  style={{
                    background: c.hex,
                    border:
                      c.hex === "#FFFFFF" ||
                      c.hex === "#FAFAF8" ||
                      c.hex === "#0A0A0A"
                      ? "1px solid var(--color-border-default)"
                      : "none",
                  }}
                />
                <div className="p-3 bg-[var(--color-background-secondary)]">
                  <p className="font-[var(--font-family-code)] text-[var(--font-size-sm)]">
                    {c.name}
                  </p>
                  <p className="text-[var(--color-text-secondary)] text-[var(--font-size-xs)]">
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

          {/* Font Families */}
          <div className="mb-12">
            <h3 className="mb-6 text-[var(--font-size-2xl)]">
              Font Families
            </h3>
            {FONT_FAMILIES.map((f) => (
              <div
                key={f.name}
                className="p-6 mb-4 rounded-[var(--radius-md)] bg-[var(--color-background-secondary)] border border-[var(--color-border-default)]"
              >
                <p
                  className="text-[var(--font-size-2xl)] mb-2"
                  style={{ fontFamily: f.value }}
                >
                  {f.value} — The quick brown fox
                </p>
                <p className="text-[var(--color-text-secondary)] text-[var(--font-size-sm)]">
                  {f.name} · {f.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Font Sizes */}
          <div className="mb-12">
            <h3 className="mb-6 text-[var(--font-size-2xl)]">
              Font Sizes
            </h3>
            {FONT_SIZES.map((s) => (
              <div
                key={s.name}
                className="flex items-baseline gap-4 py-3 border-b border-[var(--color-border-default)]"
              >
                <span
                  className="font-[var(--font-family-code)] text-[var(--font-size-sm)] text-[var(--color-text-secondary)] min-w-12"
                >
                  {s.name}
                </span>
                <span style={{ fontSize: s.value }}>{s.value}</span>
              </div>
            ))}
          </div>

          {/* Font Weights */}
          <div className="mb-12">
            <h3 className="mb-6 text-[var(--font-size-2xl)]">
              Font Weights
            </h3>
            {FONT_WEIGHTS.map((w) => (
              <div
                key={w.name}
                className="flex items-baseline gap-4 py-3 border-b border-[var(--color-border-default)]"
              >
                <span
                  className="font-[var(--font-family-code)] text-[var(--font-size-sm)] text-[var(--color-text-secondary)] min-w-20"
                >
                  {w.name} ({w.value})
                </span>
                <span style={{ fontWeight: w.value, fontSize: "var(--font-size-xl)" }}>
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

          {/* Spacing */}
          <div className="mb-12">
            <h3 className="mb-6 text-[var(--font-size-2xl)]">
              Spacing
            </h3>
            <div className="flex flex-col gap-2">
              {SPACING.map((s) => (
                <div
                  key={s.name}
                  className="flex items-center gap-4"
                >
                  <span
                    className="font-[var(--font-family-code)] text-[var(--font-size-sm)] text-[var(--color-text-secondary)] min-w-8"
                  >
                    {s.name}
                  </span>
                  <div
                    className="h-6 bg-[var(--color-brand-primary,#D4AF37)] rounded-[var(--radius-sm)] opacity-80"
                    style={{ width: s.value }}
                  />
                  <span
                    className="font-[var(--font-family-code)] text-[var(--font-size-xs)] text-[var(--color-text-disabled)]"
                  >
                    {s.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Radius */}
          <div className="mb-12">
            <h3 className="mb-6 text-[var(--font-size-2xl)]">
              Border Radius
            </h3>
            <div className="flex flex-wrap gap-6">
              {RADII.map((r) => (
                <div key={r.name} className="text-center">
                  <div
                    className="w-20 h-20 bg-[var(--color-brand-primary,#D4AF37)] opacity-30 border-2 border-[var(--color-brand-primary,#D4AF37)]"
                    style={{ borderRadius: r.value }}
                  />
                  <p
                    className="font-[var(--font-family-code)] text-[var(--font-size-sm)] mt-2"
                  >
                    {r.name}
                  </p>
                  <p
                    className="font-[var(--font-family-code)] text-[var(--font-size-xs)] text-[var(--color-text-disabled)]"
                  >
                    {r.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Elevation */}
          <div className="mb-12">
            <h3 className="mb-6 text-[var(--font-size-2xl)]">
              Elevation
            </h3>
            <div className="flex flex-wrap gap-6">
              {ELEVATIONS.map((e) => (
                <div key={e.name} className="text-center">
                  <div
                    className="w-[120px] h-20 bg-[var(--color-background-secondary)] rounded-[var(--radius-md)] border border-[var(--color-border-default)]"
                    style={{ boxShadow: e.value === "none" ? "none" : e.value }}
                  />
                  <p
                    className="font-[var(--font-family-code)] text-[var(--font-size-sm)] mt-2"
                  >
                    {e.name}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Motion */}
          <div className="mb-12">
            <h3 className="mb-6 text-[var(--font-size-2xl)]">
              Motion
            </h3>
            <div className="flex flex-wrap gap-6">
              {MOTIONS.map((m) => (
                <div key={m.name} className="text-center">
                  <div
                    className="w-20 h-20 bg-[var(--color-brand-primary,#D4AF37)] rounded-[var(--radius-md)] opacity-30 hover:opacity-100"
                    style={{ transition: `opacity ${m.value} ease` }}
                  />
                  <p
                    className="font-[var(--font-family-code)] text-[var(--font-size-sm)] mt-2"
                  >
                    {m.name}
                  </p>
                  <p
                    className="font-[var(--font-family-code)] text-[var(--font-size-xs)] text-[var(--color-text-disabled)]"
                  >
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

          {/* Button Variants */}
          <div className="mb-12">
            <h3 className="mb-6 text-[var(--font-size-2xl)]">
              Button Variants
            </h3>
            <div className="flex flex-wrap gap-4 items-center">
              <Button variant="primary">Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
            </div>
          </div>

          {/* Button Sizes */}
          <div className="mb-12">
            <h3 className="mb-6 text-[var(--font-size-2xl)]">
              Button Sizes
            </h3>
            <div className="flex flex-wrap gap-4 items-center">
              <Button size="sm">Small</Button>
              <Button size="md">Medium</Button>
              <Button size="lg">Large</Button>
            </div>
          </div>

          {/* Button States */}
          <div className="mb-12">
            <h3 className="mb-6 text-[var(--font-size-2xl)]">
              Button States
            </h3>
            <div className="flex flex-wrap gap-4 items-center">
              <Button>Default</Button>
              <Button disabled>Disabled</Button>
              <Button loading>Loading</Button>
              <Button variant="outline" loading>
                Loading Outline
              </Button>
            </div>
          </div>

          {/* Button with different text lengths */}
          <div className="mb-12">
            <h3 className="mb-6 text-[var(--font-size-2xl)]">
              Button Text Lengths
            </h3>
            <div className="flex flex-wrap gap-4 items-center">
              <Button>OK</Button>
              <Button>Submit</Button>
              <Button>Save Changes</Button>
              <Button variant="secondary">
                Continue to Next Step
              </Button>
            </div>
          </div>

          {/* Full Width */}
          <div className="mb-12">
            <h3 className="mb-6 text-[var(--font-size-2xl)]">
              Full Width
            </h3>
            <Button fullWidth>Full Width Button</Button>
          </div>
        </section>

        {/* Input */}
        <section id="input" className="pt-16">
          <SectionHeader
            id="input-heading"
            title="Input"
            subtitle="Text input with label, description, and error support"
          />

          {/* Input Sizes */}
          <div className="mb-12">
            <h3 className="mb-6 text-[var(--font-size-2xl)]">
              Input Sizes
            </h3>
            <div className="flex flex-col gap-6 max-w-[480px]">
              <Input label="Small" size="sm" placeholder="sm input" />
              <Input label="Medium" size="md" placeholder="md input" />
              <Input label="Large" size="lg" placeholder="lg input" />
            </div>
          </div>

          {/* Input States */}
          <div className="mb-12">
            <h3 className="mb-6 text-[var(--font-size-2xl)]">
              Input States
            </h3>
            <div className="flex flex-col gap-6 max-w-[480px]">
              <Input label="Default" placeholder="Enter text" />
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
              <Input
                label="Description + Error"
                description="Enter your email address"
                error="Invalid email format"
                placeholder="Both description and error"
              />
              <Input
                label="Disabled"
                disabled
                placeholder="Disabled input"
              />
              <Input
                label="Read Only"
                readOnly
                value="Read only value"
              />
              <Input label="Required" required placeholder="Required field" />
            </div>
          </div>
        </section>

        {/* Card */}
        <section id="card" className="pt-16">
          <SectionHeader
            id="card-heading"
            title="Card"
            subtitle="Container component for grouping related content"
          />

          {/* Card Variants */}
          <div className="mb-12">
            <h3 className="mb-6 text-[var(--font-size-2xl)]">
              Card Variants
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card variant="elevated">
                <p className="text-[var(--color-text-primary)]">
                  <strong>Elevated</strong> — Default variant with subtle shadow
                  for depth hierarchy.
                </p>
              </Card>
              <Card variant="outlined">
                <p className="text-[var(--color-text-primary)]">
                  <strong>Outlined</strong> — Border-only variant with no shadow
                  for flatter layouts.
                </p>
              </Card>
            </div>
          </div>

          {/* Card Padding */}
          <div className="mb-12">
            <h3 className="mb-6 text-[var(--font-size-2xl)]">
              Card Padding
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card padding="md">
                <p className="text-[var(--color-text-primary)]">
                  <strong>Medium padding</strong> — 16px internal spacing for
                  compact layouts.
                </p>
              </Card>
              <Card padding="lg">
                <p className="text-[var(--color-text-primary)]">
                  <strong>Large padding</strong> — 24px internal spacing for
                  comfortable reading.
                </p>
              </Card>
            </div>
          </div>

          {/* Card with Header and Footer */}
          <div className="mb-12">
            <h3 className="mb-6 text-[var(--font-size-2xl)]">
              Card Composition
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card
                header={
                  <h4 className="text-[var(--font-size-lg)] font-[var(--font-weight-semibold)] text-[var(--color-text-primary)]">
                    Project Alpha
                  </h4>
                }
                footer={
                  <div className="flex gap-3">
                    <Button size="sm" variant="primary">View</Button>
                    <Button size="sm" variant="ghost">Dismiss</Button>
                  </div>
                }
              >
                <p className="text-[var(--color-text-secondary)]">
                  A demonstration of Card with header, content, and footer
                  composition slots working together.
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
                  Outlined variant with header only. Footer is optional — Card
                  adapts to the content structure you provide.
                </p>
              </Card>
            </div>
          </div>

          {/* Card Grid */}
          <div className="mb-12">
            <h3 className="mb-6 text-[var(--font-size-2xl)]">
              Card Grid
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { title: "Engineering", desc: "Infrastructure, CI/CD, and deployment pipelines." },
                { title: "Design", desc: "Brand identity, tokens, and visual systems." },
                { title: "Research", desc: "Exploration, prototyping, and validation." },
              ].map((item) => (
                <Card
                  key={item.title}
                  padding="md"
                  header={
                    <h4 className="text-[var(--font-size-base)] font-[var(--font-weight-semibold)] text-[var(--color-text-primary)]">
                      {item.title}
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
        </section>

        {/* v0.5.0 Showcase */}
        <section id="v050-showcase" className="pt-16">
          <SectionHeader
            id="v050-showcase-heading"
            title="v0.5.0 Engineering Showcase"
            subtitle="60fps Mouse FX, anti-glare surfaces, dark specular shadows, chart palette, and layout scale"
          />

          {/* 1. Interactive Mouse FX Playground */}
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

          {/* 2. Surface & Dark Specular Shadow Comparison */}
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

          {/* 3. Chart Palette Preview */}
          <div className="mb-12">
            <h3 className="mb-6 text-[var(--font-size-2xl)]">
              Chart Palette
            </h3>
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

          {/* 4. Layout & Density Scale */}
          <div className="mb-12">
            <h3 className="mb-6 text-[var(--font-size-2xl)]">
              Layout &amp; Density Scale
            </h3>
            <div className="space-y-3">
              {LAYOUT.map((item) => {
                const numericPx = parseInt(item.value, 10) || 0;
                const widthPct = Math.min(100, Math.max(4, Math.round((numericPx / 1280) * 100)));
                return (
                  <div
                    key={item.name}
                    className="flex items-center gap-4 rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-elevated)] px-4 py-2"
                  >
                    <span className="w-56 shrink-0 font-[var(--font-family-code)] text-[var(--font-size-xs)] text-[var(--color-text-primary)]">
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

        {/* Phase 2 Showcase (v0.6.0) */}
        <section id="phase2-showcase" className="pt-16">
          <SectionHeader
            id="phase2-showcase-heading"
            title="Phase 2 High-Order Components"
            subtitle="v0.6.0 — Badge, Skeleton, adaptive Drawer, CommandPalette, DiffCard, and Toast / AsyncJobPill"
          />

          {/* Interactive Overlays */}
          <div className="mb-12">
            <h3 className="mb-4 text-[var(--font-size-2xl)]">
              Interactive Overlays
            </h3>
            <div className="flex flex-wrap gap-4">
              <Button
                variant="primary"
                onClick={() => setPaletteOpen(true)}
              >
                Open Command Palette (Cmd/Ctrl + K)
              </Button>
              <Button
                variant="secondary"
                onClick={() => setDrawerOpen(true)}
              >
                Open Adaptive Drawer
              </Button>
            </div>
          </div>

          {/* Badges & Skeleton */}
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
                <Badge variant="brand" dot>Brand</Badge>
                <Badge variant="success" dot>Success</Badge>
                <Badge variant="warning" dot>Warning</Badge>
                <Badge variant="error" dot>Error</Badge>
                <Badge variant="info" size="sm">Info SM</Badge>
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

          {/* DiffCard */}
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
              title="Enable token-driven surface overlay"
              filePath="src/components/Drawer.tsx"
              status={diffStatus}
              onAccept={() => setDiffStatus("accepted")}
              onReject={() => setDiffStatus("rejected")}
              lines={[
                { type: "context", lineNumber: 42, content: "const panelClasses = cn(" },
                { type: "removed", lineNumber: 43, content: '  "backdrop-blur-md bg-black/40",' },
                { type: "added", lineNumber: 43, content: '  "bg-[var(--color-surface-overlay)] shadow-[var(--shadow-lg)]",' },
                { type: "context", lineNumber: 44, content: ");" },
              ]}
            />
          </div>

          {/* Toast / Async Job Pill */}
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
              title="Building HAWK Library Bundle"
              description="Generating ESM, CJS, and TypeScript declarations..."
              status={toastProgress >= 100 ? "success" : "running"}
              progress={toastProgress}
              onDismiss={() => setToastOpen(false)}
            />
          </div>

          <CommandPalette
            open={paletteOpen}
            onOpenChange={setPaletteOpen}
            items={[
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
              {
                id: "show-toast",
                group: "Status",
                label: "Show Async Job Toast",
                keywords: ["notification", "progress"],
                onSelect: () => setToastOpen(true),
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
        </section>
      </main>

      {/* Footer */}
      <footer
        className="text-center py-8 border-t border-[var(--color-border-default)] text-[var(--color-text-secondary)] text-[var(--font-size-sm)]"
      >
        HAWK Brand System · Gate HAWK-UI-Component-03
      </footer>
    </div>
  );
}
