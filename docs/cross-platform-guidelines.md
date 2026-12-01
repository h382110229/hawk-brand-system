# HAWK 跨端工程与设计规范（Cross-Platform Guidelines）

## 1. Web Desktop Cockpit / 3-Pane Workbench
- **主工作台结构**：左导航栏（`--layout-sidebar-width: 240px` / 折叠 `64px`）+ 中央主内容区（`--layout-container-max: 1280px`；长文阅读 `--layout-content-max: 768px`）+ 右侧检查器/抽屉（`--layout-drawer-width: 380px`）。
- **防眩光表面层次**：禁止使用大面积 `backdrop-filter: blur`，统一使用实色层级（`background-primary` → `background-secondary` → `surface-elevated` → `surface-overlay`）与 Dark 模式顶部 `1px` 镜面内高光（`--shadow-sm/md/lg`）。
- **Light Mode 暖纸色层级**：`background-primary` `#FAFAF8` → `background-secondary` `#F3F2EE` → `background-tertiary` `#EAE8E1` → `surface-elevated` / `surface-overlay` / `surface-input` `#FFFFFF`；主色与聚焦色统一使用 `#9A6B1F`。
- **信息密度**：提供紧凑（`36px`）、标准（`44px`）、宽松（`52px`）三档行高 Token。

## 2. Mobile H5 / PWA 规范
- **拇指热区与触控目标**：所有主要交互控件最小高度不低于 `--layout-row-height: 44px`，顶栏采用 `--layout-header-height-mobile: 48px`。
- **零监听降级**：在 `@media (hover: none)` 环境下，`usePointerTrack` 不绑定任何指针事件，`.fx-*` 样式完全不激活。

## 3. Android Edge-to-Edge 与 WebView 加固
- 适配系统状态栏与导航栏安全区（`env(safe-area-inset-*)`）。
- WebView 加载本地或受信任资源时遵循最小权限原则，禁用不必要的明文传输与调试暴露。

## 4. 60fps 微交互与动效约束
- 入场使用 `--motion-easing-default` / `--motion-easing-spring`（`200ms`–`320ms`），退场使用 `--motion-duration-exit: 150ms` + `--motion-easing-exit`，保持利落不拖沓。
- 严格遵守 `@media (prefers-reduced-motion: reduce)`，关闭非必要动画与指针追踪。

## 5. 安全基线（Next.js Headers & CSP）
- `next.config.ts` 全局禁用 `X-Powered-By`，强制输出：
  - `X-Frame-Options: DENY` & `Content-Security-Policy: frame-ancestors 'none'`
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`

## 6. 双模品牌连续性与对比度基线
- **Dark Mode 不可变**：Hawk Gold `#D4AF37` + Obsidian `#0A0A0A` / `#141414` / `#1E1E1E`，Dark token 与 Logo 资产受 `pnpm tokens:check` 保护。
- **Light Mode（Scheme A）**：Warm Paper Canvas `#FAFAF8` + Deep Bronze Gold `#9A6B1F`；主按钮文字为 `#FFFFFF`（4.67:1，WCAG AA），正文 `#1A1D1E` / `#2E3436`，次要文字 `#5C6366`。品牌色小字必须使用 `color.text.brand` `#7A5316`（暖纸 5.64:1，12% 铜金染色控件底色上 4.86:1；语义类 `text-hawk-text-brand`）；`#9A6B1F` 作暖纸前景仅 4.47:1，仅限按钮底色 / 图标 / 边框 / 大字号标题。
- **统一 Logo 徽章**：`round6-selected/{dark,light}` 与 `public/brand/` 的 full / mark / icon 均为 `#141414` 黑底 + `#D4AF37` 金线，禁止渐变、滤镜或路径变形；深浅模式切换时品牌识别不中断。
- **跨端同步**：Native / WebView / 移动端只消费 `tokens/tokens.json` 或生成的 CSS / TS 产物，不得在端内硬编码旧 `#4285F4` / `#FFFFFF` 背景期望值。
