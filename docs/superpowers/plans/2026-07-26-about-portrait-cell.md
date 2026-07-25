# About Portrait Cell Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将 About 档案中的头像拆成无空白的独立正方形卡片。

**Architecture:** 保留 `AboutProfile.astro` 的静态 Astro 结构和图片管线，只调整其 scoped CSS。外层变为透明布局网格，三个子区块各自承担边框和背景。

**Tech Stack:** Astro 7、scoped CSS、Playwright

## Global Constraints

- 只修改 About 档案布局及相应测试。
- 保持零客户端 JavaScript。
- 不提交 `docs/design-reference/`。

---

### Task 1: 独立头像格

**Files:**
- Modify: `src/components/about/AboutProfile.astro`
- Test: `tests/e2e/showcase.spec.ts`

**Interfaces:**
- Consumes: `[data-about-profile]` 与 `.about-dossier__portrait` 现有标记。
- Produces: 桌面三列中独立的 1:1 头像卡片。

- [ ] **Step 1: Write the failing test**

在现有桌面档案测试中读取头像格和身份面板的矩形，断言头像宽高比接近 `1`，且头像格高度小于身份面板高度。

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test:e2e -- tests/e2e/showcase.spec.ts --project=chromium --workers=1 --reporter=list --grep "independent square portrait"`

Expected: FAIL，因为当前头像格被拉伸到整行高度。

- [ ] **Step 3: Write minimal implementation**

将外层边框、背景与阴影移到身份和状态面板；为头像设置 `aspect-ratio: 1`、`align-self: start`、独立边框与表面背景，并移除移动端固定最小高度。

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run build:astro`，随后重复 Step 2 命令。

Expected: PASS。

- [ ] **Step 5: Verify and commit**

Run: `npm run check`、`npm run build`、相关 Chromium E2E；在桌面浏览器检查 About 页面后提交组件、测试和本计划文档。
