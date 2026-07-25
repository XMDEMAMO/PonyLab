# 设计改版 P0 现状审计

审计日期：2026-07-25  
执行范围：`docs/design-reference/PLAN.md` 的第一批任务 P0  
基线分支：`codex/ux-fix-theme-home-music`

## 基线

- `npm run test:unit`：30 个测试文件、168 项测试通过。
- `npm run check`：132 个文件，0 error、0 warning、0 hint。
- 开发服务器使用 `astro dev --background` 运行，GitHub Pages 基础路径为 `/PonyLab/`。
- 现有 `docs/design-reference/` 为未跟踪参考资料；本批只读取，不纳入 P0 提交。

## 项目结构与路由

项目继续采用 Astro 静态内容站架构：

- `src/layouts/BaseLayout.astro` 负责全局样式、SEO、页头页脚、客户端路由、主题初始化及浮动控件。
- `src/pages/` 提供首页、博客、文章、项目、关于、归档、分类、标签、RSS 与 404 路由。
- `src/content.config.ts` 与 `src/content/blog/` 提供带 schema 的内容集合；首页文章来自 `getCollection('blog')`，没有维护第二份文章列表。
- `src/config/` 保存站点、首页、主题与分类配置；`src/data/` 保存项目、音乐和兴趣数据。
- 页面主体以静态 `.astro` 组件输出，只在滚动、主题、导航和音乐等必要交互处使用原生客户端脚本。

本批不会改动 Markdown frontmatter、内容 schema、文章路由、RSS、SEO 或 GitHub Pages 基础路径。

## 首页滚动现状

首页由 `HomeScrollScene`、`HomeHeroScene`、`HeroTitle`、`ProfileCard`、`LatestPosts` 和 `SiteStats` 组成。

增强滚动使用一个 260svh 的滚动场景和固定视觉层：

1. 阶段一显示标题、简介和终端打字；滚轮意图累计到阈值后进入阶段二。
2. 阶段二继续复用同一背景图 DOM 节点，播放现有头像与终端名片入场。
3. 阶段三根据滚动进度淡出名片与 Hero，再释放固定区域进入首页内容。

浏览器实测确认：

- 桌面 1280 × 720 下使用 `enhanced` 模式；低高度、低性能设备和减少动效模式走自然流回退。
- 阶段一与阶段二共用背景图节点，阶段切换不发起新的背景图请求。
- 名片在阶段二可交互，退出接近完成时才设置 `inert` 与 `aria-hidden`。
- 当前名片退出区间偏短。一次常规滚动中，名片主体不透明度从 `1` 快速降到约 `0.50`，下一次滚动即变为 `0`；此时最近文章仍在视口下方约 1033px，形成视觉空档。这是 P2 需要修复的“突然消失”。
- `prefers-reduced-motion` 下标题、名片和正文按自然阅读顺序显示，必须保留。

## 主题与持久化

- `BaseLayout` 在首屏渲染前运行 `createThemeBootstrapScript()`，避免先浅后深的闪烁。
- 主题模式为浅色、深色、跟随系统，选择写入 `localStorage`；系统主题变化、页面切换和跨标签页存储事件都会重新应用。
- `HomeHeroScene` 观察 `data-theme` 并只替换同一 `<picture>` 的图片源，符合保留场景结构的要求。
- 当前标题是普通 HTML 文本，只有句点使用强调色；尚未接入浅色/深色双层实心渐变标题。

## 全局组件与样式现状

- `src/styles/tokens.css` 已有基础色彩、间距、容器、圆角、阴影和动效变量，但命名仍以旧的 `bg/surface/page-max/radius-lg` 为主，和 Plan 指定语义没有完全对齐。
- `page-shell` 已承担全站容器职责，可在 P1 增加兼容别名并统一，不需要重写布局系统。
- 阴影仍被文章卡片、统计卡片、项目卡片、About 卡片等普通内容块普遍使用。
- `PostCard`、`ProjectCard`、`HobbyCard` 等仍存在整块 `translateY(-...)` Hover；P1 应移除通用上浮反馈，但保留浮动播放器、返回顶部、滚动进度等定位所需 transform。
- `ThemeController`、首页名片、音乐播放器和移动导航属于允许保留圆角或阴影的重点/浮动容器。
- 全局音乐播放器使用 `transition:persist`，并将曲目索引、进度和音量写入 `localStorage`；本批只审计，不重构播放器。

## P1 / P2 处理清单

### 直接复用

- `BaseLayout.astro` 的主题初始化、SEO、客户端路由和全局外壳。
- `HomeScrollScene.astro` 的三阶段状态机、自然流回退和输入方式。
- `HomeHeroScene.astro` 的响应式图片优化与同节点主题换源。
- `ProfileCard.astro` 的现有尺寸、内容、视觉样式和阶段二入场。
- `getCollection('blog')`、`selectHomePosts()`、`toArticlePath()` 与现有路径工具。

### 定向重构

- `tokens.css`：补齐 Plan 指定的语义变量，并让旧变量映射到新变量，避免大范围破坏现有页面。
- 全站 Hover：删除普通内容卡片的整体上浮与阴影升级，改为颜色、背景带或内部图片缩放。
- `HeroTitle.astro`：在现有标题组件内加入浅色/深色两层可访问 SVG，不复制示例整页。
- `home-scroll.ts`、`HomeScrollScene.astro`、`ProfileCard.astro`：拉长离场并让名片与第三阶段内容交接，保持滚动可逆和无障碍状态一致。
- `LatestPosts.astro`：改成“超大年份 + 无封面文章行 + 查看全部”。
- 新建独立首页入口组件，数据由站点配置与路径工具提供。

### 从首页移除

- `SiteStats` 的统计卡片区；它不属于 Plan 规定的第三阶段内容，也容易形成卡片堆叠感。
- 当前 `HomeSectionTransition` 的装饰分隔条；新版第三阶段将由名片退场和内容入场直接衔接。
- 首页最近文章对通用 `PostCard` 的依赖；博客内页仍保留原组件，本批不提前执行博客页改版。

## 第一批边界

P2 完成后首页只包含保留的前两阶段、最终版渐变标题、原首页名片、最近文章和文章/项目/关于入口。不新增技术线，也不执行博客、项目、About、音乐播放器或页面切换的第二批改版。
