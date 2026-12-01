# HAWK Brand System (`v0.5.0`)

个人技术品牌的视觉设计系统 — Design Token 单一事实源、受保护品牌资产、60fps Mouse FX、组件原语与跨端工程规范。

## 定位与受保护品牌资产

**轻奢 · 现代 · 智能**

品牌名 **HAWK**，以四字母几何交织为核心视觉元素，双色彩模式并存：
- **Dark Mode**：`#D4AF37`（Hawk Gold） / `#0A0A0A`（Obsidian）
- **Light Mode**：`#4285F4`（Hawk Blue） / `#FFFFFF`（Pure White）
- **受保护 Logo 资产**：`assets/logo-candidates/round6-selected/{dark,light}/{full,mark,icon}.svg` 及 `public/brand/` 不可变更，`pnpm tokens:check` 内置不可变校验守卫。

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

- **W3C DTCG 聚合包**：`tokens/tokens.json`
- **CSS 变量**：`src/styles/generated-tokens.css`
- **Tailwind CSS v4**：`src/styles/tailwind-theme.css`（`@theme inline` 映射 `--color-hawk-*`、`--shadow-hawk-*`、`--spacing-sidebar`、`--ease-hawk-*`）
- **TypeScript 数据**：`src/lib/generated-token-data.ts`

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
