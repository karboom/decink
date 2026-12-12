---
layout: page
title: Design styles, as executable tokens
description: decink turns a design style into a sparse, framework-agnostic token document and compiles it deterministically into Nuxt UI, Element Plus, PrimeVue, TDesign, shadcn-vue or Ant Design Vue. 18 design styles, 8 axes, one document, six frameworks.
---

<section class="dxl-hero">
<div class="dxl-hero__bg"></div>
<div class="dxl-hero__inner">
<div class="dxl-hero__copy">
<p class="dxl-eyebrow">AI UI theme designer · v0.1</p>
<h1 class="dxl-h1">Design styles,<br>as <em>executable</em> tokens</h1>
<p class="dxl-lead">A sentence becomes a sparse token document, then a Nuxt UI, Element Plus, PrimeVue, TDesign, shadcn-vue or Ant Design Vue theme.</p>
<p class="dxl-actions">
<a class="dxl-btn dxl-btn--brand" href="/studio/">Open the studio</a>
<a class="dxl-btn" href="/styles/">Browse the 18 styles</a>
</p>
<!--@include: ./_data/stats.html-->
</div>
</div>
</section>

<div class="dxl">

<section class="dxl-section">
<h2 class="dxl-h2">18 design styles, three families</h2>
<p class="dxl-text">Every card is rendered from that style's own tokens, not a screenshot.</p>
<!--@include: ./_data/styles-grid.html-->
</section>

<section class="dxl-section">
<h2 class="dxl-h2">Two runtimes, five design systems</h2>
<p class="dxl-text">One document, one adapter per framework.</p>
<!--@include: ./_data/frameworks.html-->
</section>

<section class="dxl-section">
<h2 class="dxl-h2">From one sentence to a bounded document</h2>
<ol class="dxl-steps">
<li><strong>Intent.</strong> "Swiss, but a bit softer."</li>
<li><strong>Patch.</strong> Only the changed fields come back — whitelisted, clamped, contrast-checked.</li>
<li><strong>Merge.</strong> About 30 fields. Diffable, reversible, reviewable.</li>
<li><strong>Compile.</strong> The adapter writes that framework's tokens to the sandbox root.</li>
</ol>
</section>

<section class="dxl-section">
<h2 class="dxl-h2">What one preset exports</h2>
<!--@include: ./_data/exports.html-->
</section>

<section class="dxl-section">
<h2 class="dxl-h2">What it solves — and what it does not</h2>
<table class="dxl-table">
<thead>
<tr><th>It solves</th><th>It does not solve</th></tr>
</thead>
<tbody>
<tr><td><strong>Style decoupled from framework</strong> — switching adapters keeps the document, only re-renders</td><td><strong>Selection is still yours</strong>: component quality, SSR integration, a11y, bundle size, ecosystem</td></tr>
<tr><td><strong>Support is queryable</strong> — every control is marked exact, approximate or unsupported</td><td><strong>Fidelity is not aligned yet</strong> ⚠️ Nuxt UI runs as a CSS-variable simulation with shadow marked approximate; Element Plus renders real components. Comparison is valid on the theme axis only</td></tr>
<tr><td><strong>Same theme, side by side</strong> — one document, two renderers</td><td><strong>Tokens migrate, pages don't</strong> ⚠️ A generated page is a component file for the current framework</td></tr>
</tbody>
</table>
</section>

<section class="dxl-section">
<h2 class="dxl-h2">FAQ</h2>
<div class="dxl-faq">
<div>
<h3>Does decink write CSS with an LLM?</h3>
<p>No. The language layer returns a sparse patch of about 30 fields; all CSS comes from a deterministic compiler. Contrast is measured and corrected in code.</p>
</div>
<div>
<h3>Which frameworks are supported today?</h3>
<p>Nuxt UI v4 and Element Plus v2, mapped control by control. React targets — shadcn/ui, Ant Design v5, MUI v6 — are planned and have no adapter yet.</p>
</div>
<div>
<h3>What happens if an invalid value comes back?</h3>
<p>Unknown fields fail the whitelist, out-of-range numbers are clamped, and text/background pairs below 4.5:1 are stepped until they pass. The action card lists what was applied, clamped, corrected or rejected.</p>
</div>
<div>
<h3>Is the Nuxt UI vs Element Plus comparison fair?</h3>
<p>Only on the theme axis. Nuxt UI is simulated with CSS variables (shadow marked approximate); Element Plus renders real components with an exact mapping.</p>
</div>
<div>
<h3>Can I use the output without decink?</h3>
<p>Yes — the document, the CSS variables and the framework config snippet are plain files with no runtime dependency.</p>
</div>
<div>
<h3>Why not let the model write the CSS?</h3>
<p>Because then there is no single place to check, diff or roll back. Seven colour roles and eight bounded axes fit on one screen; a generated stylesheet does not.</p>
</div>
</div>
</section>

</div>