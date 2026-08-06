# 给 Codex 的执行说明

当前仓库中已经加入 `docs/design-reference/`，其中包含 PonyLab 改版的最终示例页面和实施 Plan。

请按以下顺序工作：

1. 阅读：
   - `docs/design-reference/PLAN.md`
   - `docs/design-reference/README.md`
   - `docs/design-reference/REFERENCE_MAP.md`

2. 实际运行并浏览：
   - `index.html`
   - `blog.html`
   - `projects.html`
   - `about.html`

3. 审计当前 Astro 项目：
   - 路由与 Layout；
   - 首页第一、第二阶段滚动实现；
   - 主题系统；
   - 博客内容集合与 Tag；
   - 项目和 About 数据；
   - 音乐播放器；
   - 页面过渡；
   - 响应式和 GitHub Pages 配置。

4. 在修改代码前，先输出：
   - 当前实现与示例设计的差异；
   - 示例功能到正式组件的映射表；
   - 将复用、重构、删除和新增的文件；
   - 按 P0–P7 划分的实施顺序；
   - 主要风险与回滚方式。

5. 等待确认后再开始编码。

执行约束：

- 示例只作为视觉与交互参考，不是生产代码。
- 必须复用当前 Astro 的内容、组件、变量和路由。
- 首页第一、第二阶段以及首页原有名片不得被示例中的占位实现替换。
- About 页使用大型档案名片。
- 博客必须包含搜索和 Tag 联合筛选。
- 项目不得使用封面，不得加入技术线。
- 全站音乐播放器和页面切换必须保持连续。
- 删除通用卡片上浮 Hover。
- 支持深浅主题、移动端、键盘操作和减少动态设置。
- 每个阶段独立提交并附验收说明。
