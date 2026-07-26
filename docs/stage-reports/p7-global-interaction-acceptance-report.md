# PonyLab P5–P7 全局交互验收报告

日期：2026-07-26  
分支：`codex/ux-fix-theme-home-music`

## 交付范围

- P5：将音乐播放器重构为单一持久实例，接入 `17 / 椎名林檎` 本地曲目与封面；保存曲目、进度、音量、静音和展开状态；刷新后恢复状态但不自动播放。
- P6：继续使用 Astro `ClientRouter` 和 `transition:persist`，增加离场、粉蓝双色幕、入场动画及 `prefers-reduced-motion` 降级。
- P7：回归构建、响应式、主题、搜索、音乐、路由、SEO 和 GitHub Pages，并修复过渡期间重复导航造成的历史竞态。

## 自动化验收

- `npm run check`：137 个文件，0 error / 0 warning / 0 hint。
- `npm run test:unit`：34 个文件，186/186 tests。
- `npm run build`：10 个静态页面、Sitemap、RSS 与 Pagefind 索引生成通过；内容路径校验 1 个 Markdown 文件。
- Chromium E2E：94/94 tests，覆盖首页多断点、主题和历史、博客联合搜索与筛选、项目与 About、音乐持久播放、页面过渡、SEO、404 和 GitHub Pages base path。
- `git diff --check`：通过。
- Firefox E2E：本机 Playwright Firefox 运行时在空白页 `newPage()` 阶段失败；强制重装 116.8 MiB 的同版本浏览器后，最小 `firefox.launch() → browser.newPage()` 仍可独立复现，因此未将其误记为站点断言失败。CI 工作流会在 Ubuntu runner 上重新安装 Chromium 与 Firefox 并运行完整套件。

## 验收修复

- 色幕活动时接管指针事件，避免用户连续点击持久导航叠加路由请求；进入 `idle` 后恢复透传。
- 历史导航测试改为等待持久过渡壳回到 `idle`，不再把监听器 Promise 绑定到即将被替换的文档执行上下文。
- 删除不再引用的两首占位 WAV 和对应生成脚本，发布目录只保留当前歌单使用的 MP3。

## 发布边界与遗留项

- 未改动 Astro 的 `site`、`base`、`trailingSlash`、Sitemap、RSS 或 GitHub Pages 部署结构。
- 没有强制自动播放；首次播放仍必须由用户操作触发。
- 音频由用户提供；公开部署前仍应由仓库所有者确认音乐文件的网络分发权利。
- 本分支未推送、未创建 PR，也未合并到 `main`。
