---
layout: page
title: 把设计风格变成可执行的令牌
description: decink 把一种设计风格写成稀疏的、框架无关的令牌文档，再确定性地编译成 Nuxt UI、Element Plus、PrimeVue、TDesign、shadcn-vue 或 Ant Design Vue 主题。18 套设计风格、8 根轴、一份文档、六个框架。
---

<section class="dxl-hero">
<div class="dxl-hero__bg"></div>
<div class="dxl-hero__inner">
<div class="dxl-hero__copy">
<p class="dxl-eyebrow">AI UI 主题设计器 · v0.1</p>
<h1 class="dxl-h1">把设计风格变成<br><em>可执行</em>的令牌</h1>
<p class="dxl-lead">一句话生成一份稀疏令牌文档，再编译成 Nuxt UI、Element Plus、PrimeVue、TDesign、shadcn-vue 或 Ant Design Vue 主题。</p>
<p class="dxl-actions">
<a class="dxl-btn dxl-btn--brand" href="/studio/">打开 Studio</a>
<a class="dxl-btn" href="/zh/styles/">浏览 18 套风格</a>
</p>
<!--@include: ./_data/stats.html-->
</div>
</div>
</section>

<div class="dxl">

<section class="dxl-section">
<h2 class="dxl-h2">18 套设计风格，三个族</h2>
<p class="dxl-text">每个卡片都用该风格自己的令牌渲染，不是截图。</p>
<!--@include: ./_data/styles-grid.html-->
</section>

<section class="dxl-section">
<h2 class="dxl-h2">两个运行时，五个设计体系</h2>
<p class="dxl-text">一份文档，一个框架一个 adapter。</p>
<!--@include: ./_data/frameworks.html-->
</section>

<section class="dxl-section">
<h2 class="dxl-h2">从一句话到一份有界文档</h2>
<ol class="dxl-steps">
<li><strong>意图。</strong>「照瑞士流派，但柔和一点。」</li>
<li><strong>Patch。</strong>只回来要改的字段——过白名单、夹取、对比度修正。</li>
<li><strong>合并。</strong>三十几个字段。可 diff、可回滚、可评审。</li>
<li><strong>编译。</strong>adapter 把该框架的令牌写到沙箱根节点。</li>
</ol>
</section>

<section class="dxl-section">
<h2 class="dxl-h2">一套预设会导出什么</h2>
<!--@include: ./_data/exports.html-->
</section>

<section class="dxl-section">
<h2 class="dxl-h2">它解决什么，不解决什么</h2>
<table class="dxl-table">
<thead>
<tr><th>它解决的</th><th>它不解决的</th></tr>
</thead>
<tbody>
<tr><td><strong>主题与框架解耦</strong>——换 adapter 时文档不变，只重渲染一次</td><td><strong>选型仍是你的决定</strong>：组件质量、SSR 集成、a11y、体积、生态</td></tr>
<tr><td><strong>支持度可查</strong>——每个受控项都标注「精确 / 近似 / 不支持」</td><td><strong>保真度尚未对齐</strong> ⚠️ Nuxt UI 目前是 CSS 变量模拟、阴影标记为「近似」；Element Plus 是真实组件渲染、映射为「精确」</td></tr>
<tr><td><strong>同主题并排对照</strong>——一份文档，两个渲染器</td><td><strong>令牌可迁移，页面不可迁移</strong> ⚠️ 生成页是当前框架的组件文件</td></tr>
</tbody>
</table>
</section>

<section class="dxl-section">
<h2 class="dxl-h2">常见问题</h2>
<div class="dxl-faq">
<div>
<h3>decink 是用 LLM 写 CSS 吗？</h3>
<p>不是。语言层只返回三十几个字段的稀疏 patch，CSS 全部由确定性编译器产出。对比度由代码测量、代码回补。</p>
</div>
<div>
<h3>现在支持哪些框架？</h3>
<p>Nuxt UI v4 与 Element Plus v2，逐受控项映射。React 方向（shadcn/ui、Ant Design v5、MUI v6）是规划中，仓库里还没有 adapter。</p>
</div>
<div>
<h3>模型返回了非法取值会怎样？</h3>
<p>未知字段过不了白名单，超范围数字被夹到边界内，低于 4.5:1 的文字/背景搭配会被逐步推到通过。动作卡片会写明本轮哪些被应用、夹取、修正或拒绝。</p>
</div>
<div>
<h3>Nuxt UI 和 Element Plus 的对比公平吗？</h3>
<p>只在主题维度公平。Nuxt UI 目前用 CSS 变量模拟（阴影标为「近似」），Element Plus 是真实组件渲染、映射为「精确」。</p>
</div>
<div>
<h3>导出的东西能脱离 decink 用吗？</h3>
<p>可以——导出的文档、CSS 变量和框架配置片段都是普通文件，没有运行期依赖。</p>
</div>
<div>
<h3>为什么不让模型直接写 CSS？</h3>
<p>因为那样就没有一个地方可以检查、diff、回滚。七个颜色角色加八根有界轴，一屏能看完；一段生成的样式表不能。</p>
</div>
</div>
</section>

</div>