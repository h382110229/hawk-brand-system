# HAWK 跨端工程与设计规范（Cross-Platform Guidelines）

## 1. Web Desktop Cockpit / 3-Pane Workbench
- **主工作台结构**：左导航栏（`--layout-sidebar-width: 240px` / 折叠 `64px`）+ 中央主内容区（`--layout-container-max: 1280px`；长文阅读 `--layout-content-max: 768px`）+ 右侧检查器/抽屉（`--layout-drawer-width: 380px`）。
- **防眩光表面层次**：禁止使用大面积 `backdrop-filter: blur`，统一使用实色层级（`background-primary` → `background-secondary` → `surface-elevated` → `surface-overlay`）与 Dark 模式顶部 `1px` 镜面内高光（`--shadow-sm/md/lg`）。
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
