# HAWK（霍克）Brand System (`v0.8.0`)

个人技术品牌的统一视觉设计系统 — **6 套官方 `data-theme` 配色模式**、Design Token 单一事实源、纯几何 `H` 徽章系统、60fps GPU 动效原语与跨端工程规范。

## 定位与 6 套官方主题速查表

唯一自有品牌 **Hawk（霍克）**，纯几何字母 `Hawk` / `HAWK` / `H` + 中文音译「霍克」。下游应用只需切换根元素 `data-theme` 属性即可整套切换配色、圆角、字体栈、`H` 徽章色板与专属微动效：

| `data-theme` | 中文名 / 定位 | 画布 / 卡片 | 主强调 | 圆角 | 质感与适用场景 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `dark`（默认） | 霍克黑金 · Obsidian Gold | `#0A0A0A` / `#141414` | `#D4AF37` | `16px` | 受保护主线暗色、1px 顶部高光；监控舱/主站 |
| `light` | 霍克暖纸 · Warm Bronze | `#FAFAF8` / `#F3F2EE` | `#9A6B1F` | `16px` | 暖纸青铜主线、WCAG AA；昼夜配对 |
| `jihuo` | 极霍冷白 · Titanium Lab | `#F8F8F8` / `#FFFFFF` | `#18181B` | `10px` | 纯中性无彩色（零蓝）、拉丝钛银、瑞士网格；极客工具 |
| `jihuo-dark` | 极霍暗夜 · Titanium Night | `#0A0A0C` / `#121215` | `#E4E4E7` | `10px` | 深空炭黑、液态铬银扫光、坐标 HUD；终端/AI 网关 |
| `xiaohuo` | 小霍湖影 · Lake Film | `#EFECE4` / `#F8F6F0` | `#2F4F4F` | `18px` | 深湖影蓝绿、衬线标题、胶片颗粒；随笔/博客 |
| `xiaohuo-night` | 小霍夜湖 · Night Lake | `#101A1B` / `#172425` | `#9FB8AD` | `18px` | 深松湖夜、水滴浅青、银杏暖灯呼吸；夜间阅读/写作 |

- **受保护源资产**：`tokens/color/dark.json` / `tokens/color/light.json` 核心源色、`assets/logo-candidates/round6-selected/` 与 `public/brand/` 不可篡改，`pnpm check:tokens` 内置自动守卫（含 54 组 WCAG AA 对比度与 `jihuo` 无蓝色检测）。

## `<HawkLogo />` 纯几何 `H` 标志用法

所有 UI 变体统一共用同一闭合 `<path>` 纯几何大写 `H`（零 `<text>`、零复杂互锁图形），自动跟随 `--brand-badge-{bg,fg,border,dot}` 语义变量：

```tsx
import { HawkLogo } from "hawk-brand-system";

<HawkLogo />                              {/* 默认 themed：6 主题共振 H 徽章 */}
<HawkLogo variant="classic" />            {/* classic：锁定经典黑金 H 徽章 */}
<HawkLogo variant="mark" />               {/* mark：无框极简 H 字形 */}
<HawkLogo variant="icon" width={32} height={32} />
<HawkLogo variant="full" height={40} />   {/* full：H 徽章 + 纯几何路径 HAWK 横版组合 */}
```

### Light Mode 配色（Warm Paper + Deep Bronze Gold）

| Token | 值 | 用途 |
| --- | --- | --- |
| `color.brand.primary` | `#9A6B1F` | 按钮底色 / 图标 / 边框 / 大字号标题（白字对比度 4.67:1；作为文字对暖纸仅 4.47:1，勿用于小字） |
| `color.text.brand` | `#7A5316` | 品牌色小字 / 链接 / 标签（暖纸 5.64:1；Badge 的 12% 铜金染色底色上最差 4.86:1，WCAG AA） |
| `color.background.primary` | `#FAFAF8` | Warm Paper Canvas 主背景 |
| `color.background.secondary` | `#F3F2EE` | Warm Soft Card 卡片背景 |
| `color.background.tertiary` | `#EAE8E1` | Warm Control 控件 / Pill 表面 |
| `color.text.primary` | `#1A1D1E` | 主文字 |
| `color.text.on-primary` | `#FFFFFF` | 深古铜金主按钮上的高对比度白字 |
| `color.border.focus` | `#9A6B1F` | 聚焦边框 |

完整色板（含 semantic / chart / surface / border）以 `tokens/color/light.json` 为唯一事实源。

## 目录结构

```
hawk-brand-system/
├── assets/logo-candidates/round6-selected/ # 受保护四字母交织 Logo 源资产
├── docs/
│   ├── brand-brief.md                      # 品牌简报
│   └── cross-platform-guidelines.md        # 跨端工程与安全基线规范
├── scripts/
│   ├── build-tokens.ts                     # 生成 DTCG bundle / CSS / Tailwind v4 / TS 数据
│   ├── check-tokens.ts                     # Token 与品牌源资产不可变守卫
│   ├── brand-sync.ts                       # 品牌资产同步
│   └── validate.sh                         # 一键全量校验脚本
├── src/
│   ├── components/                         # Button, Input, Card (支持 surface / fx)
│   ├── hooks/usePointerTrack.ts            # 60fps rAF 节流指针追踪 Hook
│   ├── lib/generated-token-data.ts         # 自动生成的 TS Token 数据
│   └── styles/
│       ├── generated-tokens.css            # 自动生成的主题 CSS 变量
│       ├── tailwind-theme.css              # Tailwind CSS v4 @theme inline 映射桥
│       └── mouse-fx.css                    # 60fps Mouse FX 工具类（零 backdrop-filter）
├── tokens/
│   ├── color/{dark,light}.json             # 含 surface / border / text.reading / chart 色板
│   ├── elevation.json                      # elevation.* + 双模 shadow.{light,dark}.{sm,md,lg}
│   ├── layout.json                         # 侧边栏/顶栏/容器/抽屉/三档行高
│   ├── motion.json                         # 含 exit 与 spring 曲线
│   └── tokens.json                         # 聚合 W3C DTCG 单文件包
├── CHANGELOG.md
└── package.json
```

## 60fps Mouse FX 使用方式

`Card` 支持可选 `surface`（`"default" | "elevated" | "overlay"`）与 `fx`（`"none" | "glow" | "glow-border" | "grid" | "crosshair"`）属性：

```tsx
<Card surface="elevated" fx="glow-border">
  Content
</Card>
```

或直接使用 `usePointerTrack` Hook 配合 `.fx-glow` / `.fx-glow-border` / `.fx-grid` / `.fx-crosshair` 类名。在触屏端（`hover: none`）与 `prefers-reduced-motion: reduce` 下自动零监听降级。

## 下游消费方式

```css
/* 全局样式入口（按顺序引入） */
@import "hawk-brand-system/styles/generated-tokens.css";
@import "hawk-brand-system/styles/mouse-fx.css";
@import "hawk-brand-system/styles/theme-fx.css";
```

```tsx
// Card 可选启用液态铬银扫光细线 (.fx-beam-rail) 与精密四角刻度咬合 (.fx-corner-ticks)
<Card surface="elevated" fx="glow-border" beam cornerTicks>
  Content
</Card>
```

- **W3C DTCG 聚合包**：`tokens/tokens.json`（含 6 套主题与元数据）
- **CSS 变量**：`dist/styles/generated-tokens.css`（完整独立 `[data-theme="..."]` 变量块，支持嵌套隔离）
- **60fps 主题动效原语**：`dist/styles/theme-fx.css`（零毛玻璃，自动降级于 `hover: none` 与 `prefers-reduced-motion: reduce`）
- **Tailwind CSS v4**：`dist/styles/tailwind-theme.css`（`@theme inline` 映射 `--color-hawk-*`、`--shadow-hawk-*`、`--spacing-sidebar`、`--ease-hawk-*`）
- **TypeScript 数据**：`src/lib/generated-token-data.ts`（导出 `HawkTheme`、`HAWK_THEMES`、`COLORS_BY_THEME`）

## 本地全量校验

```bash
pnpm validate
```

依次执行：`tokens:check` → `tokens:build` → `git diff --exit-code` 零漂移校验 → `brand:sync` → `lint` → `test` → `build:lib` → `build`。

## Phase 2 High-Order Components & Standalone Library (`v0.6.0`)

### 新增高阶组件 (`src/components/`)

- `Badge`: 非换行语义状态徽章（`default` / `brand` / `success` / `warning` / `error` / `info`，支持 `sm` / `md` 与 `dot` 状态点）。
- `Skeleton`: Token 驱动的加载骨架屏（`text` / `rect` / `circle`，支持多行与 `prefers-reduced-motion: reduce` 降级）。
- `Drawer`: 跨端自适应抽屉（桌面端 `>= 768px` 右侧滑出 `380px`，移动端 `< 768px` 底部 Sheet，支持 `Escape` 与遮罩关闭）。
- `CommandPalette`: 全局命令面板（支持 `Cmd/Ctrl + K` 快捷键、实时过滤与 `ArrowDown`/`ArrowUp`/`Enter`/`Escape` 键盘导航）。
- `DiffCard`: AI 内联代码 Diff 评审卡片（语义增删行高亮、等宽 `tabular-nums` 行号、44px 触控 `Accept` / `Reject` 操作）。
- `Toast`: 非阻塞异步任务通知与进度条（`role="status"`、`aria-live="polite"`、支持 `inline` / `bottom-right` 定位）。

### Barrel 导出与独立库构建 (`dist/`)

```bash
pnpm build:lib
```

通过 `tsup` 构建独立组件库产物至 `dist/`：
- `src/components/index.ts` 与 `src/index.ts` 统一导出全部组件、Hooks（`usePointerTrack`）与 Token 工具。
- 产物包含 ESM (`dist/index.js`)、CJS (`dist/index.cjs`)、TypeScript 声明 (`dist/index.d.ts`)、样式文件 (`dist/styles/*.css`) 与 DTCG Token Bundle (`dist/tokens.json`)。

## License

Private — 个人项目，未经授权禁止使用。
