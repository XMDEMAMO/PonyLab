# PonyLab 最终设计参考包

这个文件夹用于交给 Codex 读取和浏览。

## 文件

- `PLAN.md`：完整实施 Plan 和验收标准。
- `CODEX_PROMPT.md`：可直接发送给 Codex 的执行说明。
- `REFERENCE_MAP.md`：示例页面和参考截图说明。
- `index.html`：最终首页示例。
- `blog.html`：最终博客页示例。
- `projects.html`：最终项目页示例。
- `about.html`：最终 About 页示例。
- `references/`：用户确认过的布局和标题参考截图。

## 使用方式

1. 把整个文件夹放入项目仓库，例如：

```text
docs/design-reference/
```

2. 让 Codex 先阅读 `PLAN.md`、`README.md` 和 `REFERENCE_MAP.md`。
3. 让 Codex 在浏览器里逐页打开四个 HTML。
4. 再让 Codex检查当前 Astro 项目的真实实现。
5. 先输出代码映射和分阶段执行方案，确认后再修改。

## 重要边界

- 示例表达的是最终布局、动效和视觉方向。
- 示例中的人物图、背景图、音乐和文字属于占位内容。
- 正式实现必须使用项目已有真实素材、内容数据和 Astro 架构。
- 禁止直接把整份示例 HTML/CSS 粗暴复制进项目。
- 首页第一、第二阶段和首页原有名片以当前网站为准。
- About 页才使用大型三栏档案名片。
