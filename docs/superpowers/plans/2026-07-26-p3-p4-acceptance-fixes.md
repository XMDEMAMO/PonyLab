# P3 / P4 Acceptance Fixes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 修正项目分类标题、About 头像名片和桌面博客年份吸顶的第二批验收问题。

**Architecture:** 复用现有 Astro 组件与主题变量，仅调整组件内静态 HTML/CSS。交互验证放入现有 Playwright 测试，测试运行时扩充 DOM，不向正式数据源加入临时条目。

**Tech Stack:** Astro 7、TypeScript、scoped CSS、Vitest、Playwright

## Global Constraints

- 不新增第三批功能或依赖。
- 手机端年份继续使用静态布局。
- About 保留桌面三栏结构并完整显示头像。
- 项目标题适配自动生成的任意分类名称。
- 使用 `apply_patch` 修改文件，并在最新提交态完成统一验证。

---

### Task 1: 修正项目分类标题层级

**Files:**
- Modify: `src/components/projects/ProjectGrid.astro`
- Test: `tests/e2e/showcase.spec.ts`

**Interfaces:**
- Consumes: `ProjectCategoryGroup<ProjectRecord>[]`
- Produces: 不重叠、不裁切且支持长分类换行的 `[data-project-group]` 标题区。

- [ ] **Step 1: 写失败的浏览器测试**

在项目页读取分类标签与 `h2` 的矩形，断言标签底边小于等于标题顶边，并断言标题的 `scrollWidth <= clientWidth`、`scrollHeight <= clientHeight`。

```ts
const headingLayout = await group.evaluate((element) => {
  const label = element.querySelector('header p')!.getBoundingClientRect();
  const title = element.querySelector('h2')! as HTMLElement;
  const rect = title.getBoundingClientRect();
  return {
    separated: label.bottom <= rect.top,
    unclipped: title.scrollWidth <= title.clientWidth && title.scrollHeight <= title.clientHeight,
  };
});
expect(headingLayout).toEqual({ separated: true, unclipped: true });
```

- [ ] **Step 2: 运行测试并确认因当前叠放与裁切失败**

Run: `npm run test:e2e -- tests/e2e/showcase.spec.ts --project=chromium --workers=1 --reporter=list`

- [ ] **Step 3: 改为正常流布局**

移除标题绝对定位与父容器固定最小高度；标题区使用网格间距，`h2` 使用静态定位、可见溢出与安全换行。

- [ ] **Step 4: 重跑 showcase 测试并确认通过**

Run: `npm run test:e2e -- tests/e2e/showcase.spec.ts --project=chromium --workers=1 --reporter=list`

### Task 2: 优化 About 档案名片

**Files:**
- Modify: `src/components/about/AboutProfile.astro`
- Test: `tests/e2e/showcase.spec.ts`

**Interfaces:**
- Consumes: 现有 `author`、`fields`、`status` 和 `socials` props。
- Produces: 尖角、桌面三栏且完整显示头像的 `[data-about-profile]` 档案名片。

- [ ] **Step 1: 写失败的浏览器测试**

给档案根节点增加稳定的 `data-about-profile` 标记，并验证桌面端三列、`borderRadius === '0px'`、头像 `objectFit === 'contain'`，以及图片完整落在头像区域内。

```ts
const profileStyle = await page.locator('[data-about-profile]').evaluate((element) => ({
  columns: getComputedStyle(element).gridTemplateColumns.split(' ').length,
  radius: getComputedStyle(element).borderRadius,
}));
expect(profileStyle).toEqual({ columns: 3, radius: '0px' });
await expect(page.locator('[data-about-profile] img')).toHaveCSS('object-fit', 'contain');
```

- [ ] **Step 2: 运行测试并确认因圆角与 `cover` 失败**

Run: `npm run test:e2e -- tests/e2e/showcase.spec.ts --project=chromium --workers=1 --reporter=list`

- [ ] **Step 3: 调整名片比例与头像显示**

保留三栏，将头像栏提高到约 `1.05fr`，移除强制大高度，设置 `border-radius: 0`；头像使用 `object-fit: contain`、居中显示，并保持 Astro `Image` 优化链路。

- [ ] **Step 4: 重跑 showcase 测试并确认通过**

Run: `npm run test:e2e -- tests/e2e/showcase.spec.ts --project=chromium --workers=1 --reporter=list`

### Task 3: 锁定桌面年份吸顶轨迹

**Files:**
- Modify: `src/components/blog/ArchiveList.astro`
- Test: `tests/e2e/blog.spec.ts`

**Interfaces:**
- Consumes: 动态生成的 `ArchiveYear[]`。
- Produces: 桌面端 `[data-archive-year-marker]` 在年份分组内吸顶，移动端保持静态。

- [ ] **Step 1: 写失败的滚动测试**

测试在浏览器内复制现有文章行形成长年份分组，依次滚动到分组前、中、末端，验证年份标题到达 CSS `top` 后保持，再在分组结束时上移；同时验证 390px 视口下为 `position: static`。

```ts
await page.locator('[data-archive-year] li').first().evaluate((item) => {
  const list = item.parentElement!;
  for (let index = 0; index < 16; index += 1) list.append(item.cloneNode(true));
});
await expect(page.locator('[data-archive-year-marker]')).toHaveCSS('position', 'sticky');
```

- [ ] **Step 2: 运行测试并确认缺少稳定标记或轨迹约束时失败**

Run: `npm run test:e2e -- tests/e2e/blog.spec.ts --project=chromium --workers=1 --reporter=list`

- [ ] **Step 3: 显式定义年份列约束**

为年份标题添加 `data-archive-year-marker`；年份容器使用 `align-self: stretch`，标题使用 `align-self: start`、`height: max-content` 和现有 sticky 偏移。保留 `48rem` 以下的 `position: static`。

- [ ] **Step 4: 重跑博客测试并确认通过**

Run: `npm run test:e2e -- tests/e2e/blog.spec.ts --project=chromium --workers=1 --reporter=list`

### Task 4: 最终验证与提交

**Files:**
- Verify: all modified source, tests, spec, and plan files

**Interfaces:**
- Consumes: Tasks 1-3 的最终提交态。
- Produces: 可构建、无诊断、相关回归通过的验收修正提交。

- [ ] **Step 1: 检查差异与临时数据**

Run: `git diff --check`

- [ ] **Step 2: 运行单元测试和 Astro 检查**

Run: `npm run test:unit`

Run: `npm run check`

- [ ] **Step 3: 运行生产构建和相关 Chromium 回归**

Run: `npm run build`

Run: `npm run test:e2e -- tests/e2e/blog.spec.ts tests/e2e/showcase.spec.ts --project=chromium --workers=2 --reporter=list`

- [ ] **Step 4: 目视检查桌面项目页、About 页与博客吸顶**

在 `http://localhost:4322/PonyLab/` 下检查深浅主题、桌面布局和滚动离场。

- [ ] **Step 5: 提交修正**

```bash
git add docs/superpowers/specs/2026-07-26-p3-p4-acceptance-fixes-design.md docs/superpowers/plans/2026-07-26-p3-p4-acceptance-fixes.md src/components/projects/ProjectGrid.astro src/components/about/AboutProfile.astro src/components/blog/ArchiveList.astro tests/e2e/showcase.spec.ts tests/e2e/blog.spec.ts
git commit -m "fix: polish P3 and P4 responsive layouts"
```

