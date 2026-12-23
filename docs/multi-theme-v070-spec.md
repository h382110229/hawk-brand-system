# HAWK（霍克）品牌系统 v0.7.0 升级规格书：6 主题矩阵 × 极霍动效 × 自适应 H 标识

- **目标仓库**：`D:\AIProject\hawk-brand-system`（建议分支 `feat/multi-theme-v070`）
- **品牌定位**：唯一自有品牌 **Hawk（霍克）**，纯几何字母 `Hawk` / `HAWK` / `H` + 中文音译「霍克」，**严禁任何鹰/鸟类/翅膀/羽毛/利爪元素**。
- **架构目标**：将现有 `dark / light` 二元模式升级为统一 `data-theme` 驱动的 **6 套官方配色模式（3 组气质 × 昼夜成对）**，100% 向下兼容 `dark` 与 `light`，下游应用改一个 `data-theme` 属性即可整套切换配色、字体栈、`H` 徽章色板与专属 60fps 微动效。

## 1. 六主题完整色板矩阵（Single Source of Truth）

所有 6 个文件均存放于 `tokens/color/`，映射到同一套 DTCG 语义键（`bg`、`surface.*`、`border.*`、`text.*`、`accent.*`、`status.*`、`brandBadge.*`、`font.*`、`radius.*`）：

| `data-theme` | 中文名 / 定位 | 画布 / 卡片 / 次表面 | 主强调 / 次强调 | 主字 / 正文 / 次级 | 字体栈 | 专属质感与适用场景 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`dark`**（默认） | 霍克黑金 · Obsidian Gold | `#0A0A0A` / `#141414` / `#181818` | `#D4AF37` / `#39C7B0` | `#F3EFE5` / `#DBD6CA` / `#8E9898` | Inter + Noto Sans SC + JetBrains Mono | 受保护主线暗色、1px 顶部高光、零毛玻璃；监控舱/工作台/主站 |
| **`light`** | 霍克暖纸 · Warm Bronze | `#FAFAF8` / `#FFFFFF` / `#F3F2EE` | `#9A6B1F` / `#0F766E` | `#1E2626` / `#2E3A3A` / `#5C6868` | Inter + Noto Sans SC + JetBrains Mono | 主线暖纸青铜（v0.7.0 方案 A）、WCAG AA；与 `dark` 昼夜配对 |
| **`jihuo`** | 极霍冷白 · Titanium Lab | `#F8FAFC` / `#FFFFFF` / `#F1F5F9` | `#0F172A` / `#475569`（纯无彩色，**零蓝色**） | `#0F172A` / `#1E293B` / `#475569` | Inter + JetBrains Mono | 1px 拉丝钛银边框 `#CBD5E1`、精密角标、瑞士细线网格、液态铬银扫光；极客工具/官网 |
| **`jihuo-dark`** | 极霍暗夜 · Titanium Night | `#0A0B0D` / `#121417` / `#1A1D22` | `#E5E7EB` / `#B8C0CC`（纯无彩色，**零蓝色/零暖色**） | `#F4F5F7` / `#D1D5DB` / `#9CA3AF` | Inter + JetBrains Mono | 深空炭黑 × 液态铬银光泽、精密角标、实时坐标 HUD；AI 网关/终端控制台 |
| **`xiaohuo`** | 小霍湖影 · Lake Film | `#EFECE4` / `#F8F6F0` / `#E4E1D6` | `#2F4F4F`（深湖影主导）/ `#688F84` + `#E3B23C`（仅点缀） | `#1F3333` / `#324442` / `#566966` | Noto Serif SC + Noto Sans SC | 胶片暖纸微颗粒、有机大圆角（18px）、衬线标题；博客/随笔/生活记录 |
| **`xiaohuo-night`** | 小霍夜湖 · Night Lake | `#101A1B` / `#172425` / `#1F3032` | `#9FB8AD`（水滴浅青主导）/ `#E3B23C`（街角暖灯点缀） | `#F2EFE8` / `#D2DBD6` / `#96ABA6` | Noto Serif SC + Noto Sans SC | 深松湖夜底低眩光、银杏暖灯呼吸点缀；夜间长文写作/阅读（Hawknote） |

## 2. `H` 徽章 Logo 自适应配色规范（几何不变、配色共振）

所有主题共用同一纯几何闭合 `<path>` 大写 `H`（禁止改字形、禁止 `<text>`、禁止鹰元素），仅通过 4 个语义 Token 随主题共振：

| `data-theme` | `--brand-badge-bg` | `--brand-badge-fg` (`H`) | `--brand-badge-border` | `--brand-badge-dot`（右下角点） | 设计意图 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `dark` | `#141414` | `#D4AF37` | `rgba(212, 175, 55, 0.36)` | `#39C7B0` | 受保护经典黑金徽章 |
| `light` | `#141414` | `#D4AF37` | `rgba(154, 107, 31, 0.42)` | `#0F766E` | 延续 Unified Black-Gold Badge 锚点 |
| `jihuo` | `#0F172A` | `#F8FAFC` | `#CBD5E1` | `#94A3B8` | 纯中性深曜石 × 冷白钛银 |
| `jihuo-dark` | `#121417` | `#F4F5F7` | `rgba(229, 231, 235, 0.30)` | `#B8C0CC` | 纯无彩色炭黑 × 液态铬银 |
| `xiaohuo` | `#2F4F4F` | `#F8F6F0` | `rgba(47, 79, 79, 0.35)` | `#E3B23C` | 深湖影底 × 暖白 H × 银杏微光点 |
| `xiaohuo-night` | `#172425` | `#9FB8AD` | `rgba(159, 184, 173, 0.34)` | `#E3B23C` | 深松湖夜底 × 水滴浅青 H × 街角暖灯呼吸点 |

> 说明：静态导出文件（`public/brand/`）仍保留受保护的经典黑金基准资产；Web/React 组件 `<HawkLogo />` 默认支持 `variant="themed" | "classic"`（默认 `themed` 读取上述 CSS 变量，保证与所在主题完全融合）。

## 3. 60fps 主题专属动效原语（重点整合极霍动效）

全部动效仅操作 GPU 合成属性（`transform` / `opacity`），并在 `@media (prefers-reduced-motion: reduce)` 下自动禁用：

1. **极霍精密动效（`jihuo` / `jihuo-dark` 默认激活，可作为可选 class 复用）**：
   - **液态铬银扫光细线（`.fx-beam-rail`）**：顶栏与卡片顶部 `1.5px` 扫光轨，以 `cubic-bezier(0.22, 1, 0.36, 1)` 周期性（`4.8s–5.6s`）一闪而过，卡片 `:hover` 时立刻触发一次 `1.35s` 瞬态掠过，绝不压在文字下方。
   - **精密四角刻度咬合（`.fx-corner-ticks`）**：卡片四角 `8px` 极细刻度线，`:hover` 时向内收缩 `2px` 并提亮至 `var(--text-primary)`。
   - **极细瑞士坐标背景网格**：`32px × 32px` 极淡底格 + 顶部径向淡出遮罩，营造实验室秩序感。
   - **实时坐标 HUD & 未知几何微符号（`⌖` / `◈`）**：复用 `usePointerTrack` 的 `rAF` 节流回调，输出 `X:0000 · Y:0000` 等宽坐标，`⌖` 缓慢自转（`14s linear`），`◈` 低频瞬态脉冲（`3.6s`）。
2. **全主题通用微动效**：
   - **主按钮斜向金属流光（`.btn-primary::after`）**：`:hover` 时 `560ms` 斜向流光掠过 + `-1px` 微抬升，`:active` 弹簧按压 `scale(0.97)`。
   - **光标聚光灯（`mouse-fx.css`）**：光晕色改由 `--fx-spotlight-color` 驱动，自动匹配 6 套主题；`@media (hover: none)` 零监听。
   - **AI 优先进度条流光**：`2.8s` 细腻高光扫过，替代旋转菊花。
3. **小霍夜湖专属点缀（`xiaohuo-night`）**：
   - 右下角银杏暖灯状态点 `3.4s` 柔和呼吸微光（`lakeLampBreath`），配合极轻 `0.035` 胶片暖纸微颗粒。

## 4. Antigravity 分阶段落地清单

### Phase 1：DTCG Token 管线与护栏升级
1. 在 `tokens/color/` 下校准 `light.json`（暖纸青铜），并新增 `jihuo.json`、`jihuo-dark.json`、`xiaohuo.json`、`xiaohuo-night.json`（包含 `brandBadge` 4 键）。
2. 升级 `scripts/build-tokens.ts`：
   - 保持 `:root` / `.dark` 与 `[data-theme="light"]` 向下兼容。
   - 生成全部 6 套 `[data-theme="..."]` CSS 变量块至 `src/styles/generated-tokens.css`、`src/styles/tailwind-theme.css`、`tokens/tokens.json`、`src/lib/generated-token-data.ts`。
   - 导出 `export type HawkTheme = 'dark' | 'light' | 'jihuo' | 'jihuo-dark' | 'xiaohuo' | 'xiaohuo-night'` 与 `HAWK_THEMES` 元数据数组。
3. 升级 `scripts/check-tokens.ts`：
   - 保留 `dark.json` 受保护源色与 Logo 校验。
   - 新增 6 主题语义键完整性校验、WCAG AA 正文对比度校验、`jihuo` / `jihuo-dark` 无蓝色校验、以及仓库 SVG/文案「非鹰牌」禁用词扫描。

### Phase 2：动效 CSS 原语与组件适配
1. 在 `src/styles/` 新增 `theme-fx.css`（承载 `.fx-beam-rail`、`.fx-corner-ticks`、极霍坐标网格、按钮斜向流光、小霍胶片微颗粒与夜灯呼吸），并更新 `src/styles/mouse-fx.css` 由 `--fx-spotlight-color` 驱动。
2. 升级 `<HawkLogo />` / 品牌徽章组件支持 `variant="themed" | "classic"`，默认跟随 `--brand-badge-*` 切换颜色，保持纯几何 `H` / `HAWK` 闭合 `<path>` 不变。
3. 升级 `Card` 支持 `beam` / `cornerTicks` 属性（在 `jihuo` / `jihuo-dark` 下可自动启用），并确保 `tsup.config.ts` 将新样式与类型完整打包进 `dist/`。

### Phase 3：Showcase 6 主题切换器与 CI 验收
1. 参照 `deliverables/hawk-6-theme-preview.html`，在 `src/app/page.tsx` 顶部接入 6 主题切换器 + `Cmd/Ctrl + K` 快捷切主题 + 6 屏对比视图。
2. 补齐 6 主题 Token、对比度与 Logo 主题共振单测。
3. 运行全量验收并确保全绿：
   - `pnpm build:tokens`
   - `pnpm check:tokens`
   - `pnpm build:lib`
   - `pnpm validate`
