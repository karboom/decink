---
layout: page
title: 为 Vibe Coding 而生的主题设计器
description: decink 是一个 AI UI 主题设计器。用自然语言描述你想要的界面风格，它把改动写进一份框架无关的令牌文档，再编译成 Nuxt UI、Element Plus、PrimeVue、TDesign、shadcn 和 Ant Design Vue 可用的主题文件。
---

<section class="dxl-hero">
<div class="dxl-hero__bg"></div>
<div class="dxl-hero__inner">
<div class="dxl-hero__copy">
<h1 class="dxl-h1">为 Vibe Coding 而生的<br><em>主题设计器</em></h1>
<p class="dxl-lead">描述你想要的界面风格，decink 把它变成你所用框架的主题：一份能 diff、能回滚的令牌文档。UI 生成不再炼丹。</p>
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
<h2 class="dxl-h2">使用流程</h2>
<p class="dxl-text">四步都在浏览器里完成，不需要安装任何东西。</p>
<div class="dx-flow">
<div class="dx-flow__item"><span class="dx-flow__idx">1</span><h3 class="dx-flow__title">选定框架</h3><p class="dx-flow__body">从八个已经支持的框架里选一个，右侧沙箱会渲染这个框架的真实组件。</p></div>
<div class="dx-flow__item"><span class="dx-flow__idx">2</span><h3 class="dx-flow__title">挑一套风格</h3><p class="dx-flow__body">18 套预设各自给出一组基础取值，点一下就能整套套用。</p></div>
<div class="dx-flow__item"><span class="dx-flow__idx">3</span><h3 class="dx-flow__title">微调令牌</h3><p class="dx-flow__body">在控制面板上逐项调整，也可以用一句话让 AI 帮你改。</p></div>
<div class="dx-flow__item"><span class="dx-flow__idx">4</span><h3 class="dx-flow__title">导出主题</h3><p class="dx-flow__body">得到 theme.json、main.css 和框架配置文件，直接放进项目。</p></div>
</div>
</section>

<section class="dxl-section">
<h2 class="dxl-h2">设计风格</h2>
<p class="dxl-text">18 套预设分成三个族：历史流派、产品设计系统和视觉趋势。下面每张卡片都由这套风格自己的令牌实时渲染，所以你看到的圆角、描边、投影和密度，就是框架真正会收到的值。</p>
<!--@include: ./_data/styles-grid.html-->
</section>

<section class="dxl-section">
<h2 class="dxl-h2">支持的框架</h2>
<p class="dxl-text">同一份令牌文档可以编译成八个框架的主题，Vue 侧六个、React 侧两个。每个框架对应一个 adapter，负责把令牌翻译成该框架的变量名。</p>
<!--@include: ./_data/frameworks.html-->
</section>

<section class="dxl-section">
<h2 class="dxl-h2">工作原理</h2>
<p class="dxl-text">上面第 3 步里，模型只负责提出改动，最终的样式由代码算出来。</p>
<ol class="dxl-steps">
<li><strong>提出意图。</strong>你输入一句「照瑞士流派，但柔和一点」。</li>
<li><strong>返回补丁。</strong>模型只给出需要修改的字段，未授权的字段被拒绝，超出范围的数值夹到边界内，对比度不足的部分由代码补足。</li>
<li><strong>合并文档。</strong>结果是一份三十多个字段的令牌文档，可以 diff，也可以回滚。</li>
<li><strong>编译主题。</strong>adapter 把这些字段翻译成当前框架的 CSS 变量和配置。</li>
</ol>
</section>

<section class="dxl-section">
<h2 class="dxl-h2">导出产物</h2>
<!--@include: ./_data/exports.html-->
</section>

<section class="dxl-section">
<h2 class="dxl-h2">能力边界</h2>
<p class="dxl-text">下面区分 decink 负责的部分，和它明确不管的部分。</p>
<table class="dxl-table">
<thead>
<tr><th>decink 负责</th><th>decink 不负责</th></tr>
</thead>
<tbody>
<tr><td>把自然语言描述变成一份令牌文档，再编译成八个框架能用的 CSS 变量和配置。</td><td>替你选框架。组件质量、SSR 支持、无障碍、包体积和生态，需要你自己评估。</td></tr>
<tr><td>逐项标注每个受控项在该框架里是精确映射、近似映射，还是不支持。</td><td>拉平各框架之间的映射精度。例如 Nuxt UI v4 没有 --ui-shadow-* 语义令牌，阴影这一项只能近似。</td></tr>
<tr><td>导出没有运行期依赖的文件；换框架时用同一份文档重新编译。</td><td>让生成的页面跨框架复用。页面是当前框架的组件文件，能带走的是令牌。</td></tr>
</tbody>
</table>
</section>

<section class="dxl-section">
<h2 class="dxl-h2">常见问题</h2>
<div class="dxl-faq">
<div>
<h3>decink 是让大模型直接写 CSS 吗？</h3>
<p>不是。模型只返回一份三十多个字段的改动补丁，CSS 由确定性的编译器生成，文字与背景的对比度由代码计算并补足。</p>
</div>
<div>
<h3>现在支持哪些框架？</h3>
<p>八个。Vue 侧有 Nuxt UI v4、Element Plus v2、PrimeVue v4、TDesign Vue Next、shadcn-vue、Ant Design Vue v4；React 侧有 shadcn/ui 和 Ant Design v5 两个沙箱。React 方向还剩 MUI v6 尚未接入。</p>
</div>
<div>
<h3>模型返回了非法取值会怎样？</h3>
<p>未知字段被白名单拒绝，超出范围的数值夹到边界内，低于 4.5:1 的文字与背景搭配会逐步调整直到通过。每一轮改动都会列出哪些被应用、哪些被夹取、修正或拒绝。</p>
</div>
<div>
<h3>Nuxt UI 和 Element Plus 的效果可以直接比较吗？</h3>
<p>在主题维度上可以。两边渲染的都是真实组件，差别在映射深度：Element Plus 几乎每个受控项都有原生变量，Nuxt UI v4 没有 --ui-shadow-*，这一项是近似值，界面上也如此标注。</p>
</div>
<div>
<h3>导出的文件能脱离 decink 使用吗？</h3>
<p>可以。主题文档、CSS 变量和框架配置都是普通文件，没有运行期依赖。</p>
</div>
<div>
<h3>为什么不让模型直接写 CSS？</h3>
<p>样式散落在几百行 CSS 里时，就没有一个地方可以检查、diff 和回滚。七个颜色角色加八根轴写在一份文档里，一屏就能看完。</p>
</div>
</div>
</section>

</div>
