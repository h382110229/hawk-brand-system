# HAWK（霍克）品牌设计系统 — Agent 执行红线与协作规范

本仓库（`D:\AIProject\hawk-brand-system`）是自有个人品牌 **Hawk（霍克）** 的唯一统一 UI 设计系统与组件库（Single Source of Truth）。任何 AI Agent（包括 Antigravity）在迭代本仓库时，必须严格遵守以下不可突破红线。

## 1. 不可突破的品牌红线（NON-NEGOTIABLE）

1. **不是鹰牌！严格限定纯字母 `Hawk` / `HAWK` 与中文「霍克」**
   - 品牌本体严格限定为纯几何字母 `Hawk` / `HAWK`（单字母几何标志 `H`、四字母几何互锁 `HAWK`）与中文音译「霍克」。
   - **严禁**在任何 Logo、SVG 路径、图标、插画、动效隐喻、注释、测试文案或文档中引入任何老鹰、飞禽、鸟类、翅膀、羽毛、利爪等元素或关键词（包括 `eagle`、`bird`、`wing`、`feather`、`talon`、`鹰`）。
2. **统一品牌归属（不拆分子品牌）**
   - `dark`、`light`、`jihuo`、`jihuo-dark`、`xiaohuo`、`xiaohuo-night` 全部归属唯一自有品牌 **Hawk（霍克）**，是霍克品牌的 **6 套官方 `data-theme` 配色模式**（3 组气质 × 昼夜成对）。
3. **受保护资产不得破坏**
   - `tokens/color/dark.json` 中的主品牌暗色源值（`#D4AF37` / `#E8D48B` / `#B8941E`、`#0A0A0A` / `#141414` / `#1E1E1E`）受保护，禁止随意篡改。
   - `public/brand/` 与 `assets/logo-candidates/round6-selected/` 中的受保护纯几何 Logo 源文件不得删除或替换。
4. **`H` 徽章图标：几何不变、配色共振**
   - 所有 6 套主题共享同一闭合 `<path>` 纯几何大写 `H` 字形（绝不改形状、绝不用 `<text>`），仅通过语义变量 `--brand-badge-bg` / `--brand-badge-fg` / `--brand-badge-border` / `--brand-badge-dot` 随主题适配配色。
5. **性能与无障碍红线**
   - 禁止在工作区卡片滥用 GPU 高开销的 `backdrop-filter: blur`。
   - 所有 Mouse FX、液态铬银扫光、坐标追踪必须在 `@media (hover: none)` 与 `prefers-reduced-motion: reduce` 下自动禁用或静态降级。
   - 6 套主题的正文、次级文字与主按钮均须满足 WCAG AA 对比度。
   - `jihuo` 与 `jihuo-dark` 为**纯中性无彩色金属体系**，严禁引入蓝色或高饱和霓虹色。

## 2. 详细架构与迭代规格

- v0.7.0 6 主题整合、动效原语与 `H` 图标共振方案完整规范：`docs/multi-theme-v070-spec.md`
- 交互式 6 主题对比预览参考：`deliverables/hawk-6-theme-preview.html`

## 3. 提交前强制验收命令

每次改动完成后，必须依次运行并全部通过：

```bash
pnpm build:tokens
pnpm check:tokens
pnpm build:lib
pnpm validate
```
