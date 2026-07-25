# PonyLab 第一轮体验修复报告

日期：2026-07-24  
分支：`codex/ux-fix-theme-home-music`  
基线：`main`（`f3d6cac`）

## 已修复缺陷

### 1. 深色主题在 ClientRouter 导航后恢复浅色

根因是服务端页面固定输出默认主题属性，而主题恢复逻辑只在完整加载时执行。ClientRouter 交换文档后，新页面属性覆盖了当前状态；旧控制器脚本也没有形成统一、幂等的跨页生命周期。

修复后由 `src/utils/theme-bootstrap.ts` 提供唯一主题入口：

- `applyThemeMode(mode, persist)` 统一更新 `data-theme-mode`、`data-theme`、`theme-color` 和控制器状态；
- `applyStoredTheme()` 统一读取并校验本地选择；
- 首次 HTML 解析、`astro:after-swap`、`astro:page-load`、系统主题变化和跨标签页 storage 变化均复用同一实现；
- 全局单例只绑定一套监听器，主题按钮使用事件委托，不保留被替换的旧按钮引用。

### 2. 首页名片进入第三阶段时突然消失

根因是旧状态只有名片进入和主视觉退出，进入阶段三时立即切换为不可用状态，没有独立的名片退出进度。

修复后滚动状态增加 `profileExit` 与 `contentEnter`：

- `0.68—0.86` 驱动名片和头像连续、可逆地收起；
- 名片向头像方向轻移并缩小，头像轻微错峰，透明度连续下降；
- 背景图片不参与位移、缩放、滤镜或换图；
- `profileExit < 0.95` 时继续保留交互与可访问性，完成后才设置 `inert` 和 `aria-hidden`；
- 反向滚动使用同一进度函数自然恢复；
- reduced motion、低性能设备和低高度横屏继续使用自然流降级。

### 3. 320px 经典滚动条环境出现横向溢出

人工预览发现 `body { min-width: 20rem }` 会在纵向滚动条占据布局宽度时强制产生约 15px 横向溢出。已改为 `min-width: 0`，保持 320px 与高倍缩放下的响应式收缩能力。

## 视觉增强

### 音乐入口

收起入口升级为迷你音乐卡片：

- 桌面端显示封面、名称、播放状态和展开提示；
- 移动端收敛为不小于 48px 的明确音乐入口；
- 区分未播放、加载中、播放中、暂停和加载失败；
- 播放中显示轻量均衡器，首次访问显示一次性提示；
- 聚焦、点击或约 4.8 秒后停止提示，并写入 `ponylab-music-hint-seen`；
- reduced motion 下禁用循环提示和均衡器动画；
- 保留唯一 `<audio>`、`transition:persist`、跨页续播、状态恢复和用户主动播放限制。

### 浮动控件布局

新增少量全局变量统一安全间距：

- `--floating-edge-gap`
- `--floating-control-gap`
- `--floating-safe-bottom`
- `--music-player-collapsed-height`

播放器展开时临时隐藏返回顶部和右侧进度控件；移动端返回顶部位于播放器上方；页脚预留底部空间。没有引入新的 Overlay 框架。

## 测试覆盖补充

### Theme E2E

- 深色模式按“首页 → 博客 → 文章 → 项目 → 关于 → 首页”循环三次；
- 每一步验证两个 dataset、`theme-color` 和按钮状态；
- 覆盖历史前进/后退、导航后按钮循环、系统主题变化和跨标签页 storage 同步；
- 监听 `astro:after-swap`，确认没有短暂恢复为浅色。

### 首页动画

- Unit：`profileExit`/`contentEnter` 钳制、单调性、正反向一致、边界连续和无不可见空档；
- E2E：桌面/移动、light/dark 在 0.62、0.70、0.76、0.82、0.88 采样；
- 逐点验证头像/名片的 opacity、transform、`inert`、`aria-hidden` 与反向恢复。

### 音乐和浮动控件

- 验证入口尺寸、文案、状态、一次性提示、reduced motion 和加载失败；
- 验证 320、390、768、1440px 的视口边界、展开面板、页脚和控件不重叠；
- 原有唯一音频实例、跨页播放、刷新暂停与故障降级测试继续保留。

### ClientRouter 生命周期

新增连续回归路径，覆盖首页滚动和终端、博客搜索、文章目录和复制、项目筛选、移动导航、返回首页重新初始化、生命周期注册表稳定和唯一音频实例。实际发现并修复的生命周期缺陷只有主题；其余组件没有为本轮做无关重写。

为降低 Windows 本地双浏览器并行时的时序抖动，本地 Playwright worker 上限设为 4；CI 仍保持单 worker 与重试策略。

## 验证结果

```text
npm run validate:content  通过：1 个 Markdown 文件
npm run check             通过：132 个文件，0 error / 0 warning / 0 hint
npm run test:unit         通过：30 个文件，168/168 tests
npm run build             通过：14 pages，Pagefind zh-cn 索引 1 page / 205 words
npm run test:e2e          通过：166/166 tests，Chromium + Firefox
git diff --check          通过
```

Firefox 在受限文件沙箱内无法创建内容子进程；使用同一代码和命令在沙箱外运行后，完整 Firefox 测试通过。这是本机进程权限限制，不是站点失败。

Production preview 人工检查覆盖：

- 1440×900 light/dark 的首页、名片稳定态、阶段三收起衔接和音乐入口；
- 390×844 light/dark 的首页构图、入口尺寸和横向溢出；
- 320×720 播放器展开边界。该检查发现并修复了经典滚动条下的 `body` 最小宽度问题；修复后的 320px 边界由 Chromium 与 Firefox 完整 E2E 再次验证；
- 连续跨页测试记录 0 个非预期 console error；主动模拟 Pagefind/音频失败的测试除外。

## 未修改的功能边界

- 未移除或替换 ClientRouter；
- 未改变 GitHub Pages 的 `site`、`base`、`trailingSlash` 或文章 slug；
- 未移动、缩放、模糊、拆分或动态更换首页背景图；
- 未引入动画框架、UI 框架、状态库或新依赖；
- 未自动播放音频，未改变播放列表数据与内容占位信息；
- 未重构文章、搜索、项目数据架构；
- 未修改部署工作流；
- 本分支未合并到 `main`。

## 修改文件

- 主题：`src/utils/theme-bootstrap.ts`、`src/layouts/BaseLayout.astro`、`src/components/global/ThemeController.astro`
- 首页：`src/utils/home-scroll.ts`、`src/components/home/HomeScrollScene.astro`、`src/components/home/ProfileCard.astro`、`src/pages/index.astro`
- 音乐与浮层：`src/components/global/GlobalMusicPlayer.astro`、`BackToTop.astro`、`ScrollProgressControl.astro`、`SiteFooter.astro`、`src/styles/tokens.css`、`src/styles/global.css`
- 测试：`tests/unit/home-scroll.test.ts`、`tests/e2e/theme.spec.ts`、`home-scroll.spec.ts`、`music-router.spec.ts`、`floating-controls.spec.ts`、`client-lifecycle.spec.ts`、`playwright.config.ts`
