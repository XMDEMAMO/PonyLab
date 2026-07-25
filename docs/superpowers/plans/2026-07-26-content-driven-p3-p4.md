# PonyLab 第二批内容驱动改版实施计划

> 执行范围仅包含设计参考 Plan 的 P3、P4 与“内容驱动与自动生成要求”。

## 模块一：博客归档与统一文章数据流

涉及文件：

- `src/utils/blog.ts`
- `src/components/blog/BlogExplorer.astro`
- `src/components/blog/ArchiveList.astro`
- `src/components/blog/TagFilter.astro`
- `src/pages/blog/index.astro`
- `src/pages/archive.astro`
- `src/pages/index.astro`
- `tests/unit/blog.test.ts`
- `tests/e2e/blog.spec.ts`

实施步骤：

1. 先补单元测试，覆盖下一年份、全新 Tag、大小写去重、联合搜索、超过一页文章和空年份隐藏。
2. 从同一份已发布文章集合派生轻量搜索索引、Tag 统计、年份归档和首页最近文章。
3. 将博客主列表重做为无封面的年份归档行，客户端在搜索、Tag 与分页后重新计算可见年份。
4. 保留 URL 状态、结果数、空状态、`/` 聚焦与 `Esc` 清空；Tag 较多时提供可展开的自动换行区域。
5. 运行博客单元测试与相关 Chromium E2E 后提交。

## 模块二：项目数据化索引

涉及文件：

- `src/types/showcase.ts`
- `src/data/projects.ts`
- `src/utils/projects.ts`
- `src/components/projects/ProjectCard.astro`
- `src/components/projects/ProjectGrid.astro`
- `src/components/projects/ProjectFilter.astro`
- `src/pages/projects.astro`
- `tests/unit/projects.test.ts`
- `tests/e2e/showcase.spec.ts`

实施步骤：

1. 先补单元测试，覆盖新分类自动出现、按显式 order 排序、日期或名称回退，以及超过一行的项目集合。
2. 用开放的 `category` 字段替换固定项目类型联合类型，分类标签直接从项目数据提取。
3. 将页面重做为“大型分类标题 + 响应式三列文字索引”，移除封面、卡片阴影和上浮。
4. 筛选逻辑按自动生成的分类工作，并保留无 JavaScript 时的完整内容。
5. 运行项目单元测试与相关 Chromium E2E 后提交。

## 模块三：About 档案、时间线与统一展柜

涉及文件：

- `src/config/about.ts`
- `src/data/hobbies.ts`
- `src/components/about/AboutProfile.astro`
- `src/components/about/Timeline.astro`
- `src/components/about/HobbyShowcase.astro`
- `src/components/about/HobbyCard.astro`
- `src/pages/about.astro`
- `tests/e2e/showcase.spec.ts`

实施步骤：

1. 把当前状态并入三栏档案名片右栏，保留首页原有小名片不动。
2. 从配置数据渲染简洁年份时间线。
3. 把分组卡片墙合并为单一响应式网格，并加入全部、作品、角色、游戏、番剧筛选。
4. 验证键盘操作、无 JavaScript可读性和窄屏无横向溢出后提交。

## 最终验证

1. 运行全部单元测试、`astro check`、生产构建。
2. 用测试中生成的内存数据验证新年份、新 Tag、新项目分类、超过一行项目与超过一页文章；不在正式内容目录留下测试条目。
3. 运行相关 Chromium E2E，并在 390、768、1440 像素宽度做页面视觉与响应式检查。
4. 确认 `docs/design-reference/` 未被修改或提交，不执行 P5 及后续第三批工作。
