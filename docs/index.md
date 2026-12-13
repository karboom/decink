---
layout: page
title: The theme designer built for vibe coding
description: decink is an AI UI theme designer. Describe the interface style you want in plain language, and it records the change in a framework-agnostic token document, then compiles it into themes for Nuxt UI, Element Plus, PrimeVue, TDesign, shadcn and Ant Design Vue.
---

<section class="dxl-hero">
<div class="dxl-hero__bg"></div>
<div class="dxl-hero__inner">
<div class="dxl-hero__copy">
<h1 class="dxl-h1">The theme designer<br>built for vibe <em>coding</em></h1>
<p class="dxl-lead">Describe the interface style you want, and decink turns it into a theme for the framework you use: one token document you can diff and roll back. No more prompt alchemy.</p>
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
<h2 class="dxl-h2">How you use it</h2>
<p class="dxl-text">Four steps, all in the browser, with nothing to install.</p>
<div class="dx-flow">
<div class="dx-flow__item"><span class="dx-flow__idx">1</span><h3 class="dx-flow__title">Pick a framework</h3><p class="dx-flow__body">Choose one of the eight supported frameworks. The sandbox renders that framework's real components.</p></div>
<div class="dx-flow__item"><span class="dx-flow__idx">2</span><h3 class="dx-flow__title">Try a style</h3><p class="dx-flow__body">Each of the 18 presets provides a full set of base values, applied with one click.</p></div>
<div class="dx-flow__item"><span class="dx-flow__idx">3</span><h3 class="dx-flow__title">Adjust the tokens</h3><p class="dx-flow__body">Change values in the control panel, or ask for the change in plain language.</p></div>
<div class="dx-flow__item"><span class="dx-flow__idx">4</span><h3 class="dx-flow__title">Export the theme</h3><p class="dx-flow__body">You get theme.json, main.css and a framework config file to drop into your project.</p></div>
</div>
</section>

<section class="dxl-section">
<h2 class="dxl-h2">Design styles</h2>
<p class="dxl-text">The 18 presets fall into three families: historical movements, product design systems and visual trends. Each card below is rendered live from that style's own tokens, so the radius, stroke, shadow and density you see are the values the framework receives.</p>
<!--@include: ./_data/styles-grid.html-->
</section>

<section class="dxl-section">
<h2 class="dxl-h2">Supported frameworks</h2>
<p class="dxl-text">One token document compiles into themes for eight frameworks, six on Vue and two on React. Each framework has an adapter that translates the tokens into its own variable names.</p>
<!--@include: ./_data/frameworks.html-->
</section>

<section class="dxl-section">
<h2 class="dxl-h2">How it works</h2>
<p class="dxl-text">In the third step the model only proposes a change; the styling itself is computed by code.</p>
<ol class="dxl-steps">
<li><strong>You describe the intent.</strong> For example, "Swiss, but a bit softer."</li>
<li><strong>The model returns a patch.</strong> It contains only the fields that change. Unknown fields are rejected, numbers outside the allowed range are clamped, and colours that fail the contrast check are corrected.</li>
<li><strong>The patch is merged.</strong> The result is a document with about 30 fields, which you can diff and roll back.</li>
<li><strong>The adapter compiles it.</strong> Those fields become CSS variables and configuration for the current framework.</li>
</ol>
</section>

<section class="dxl-section">
<h2 class="dxl-h2">What you export</h2>
<!--@include: ./_data/exports.html-->
</section>

<section class="dxl-section">
<h2 class="dxl-h2">Limits</h2>
<p class="dxl-text">The table separates what decink takes responsibility for from what it leaves alone.</p>
<table class="dxl-table">
<thead>
<tr><th>What decink does</th><th>What decink does not do</th></tr>
</thead>
<tbody>
<tr><td>Turn a description into a token document, then compile it into CSS variables and configuration for eight frameworks.</td><td>Choose a framework for you. Component quality, SSR support, accessibility, bundle size and ecosystem still need your own evaluation.</td></tr>
<tr><td>Record, control by control, whether a framework maps a value exactly, approximately, or not at all.</td><td>Level out the differences between frameworks. Nuxt UI v4 has no --ui-shadow-* tokens, so its shadows stay approximate.</td></tr>
<tr><td>Export files that have no runtime dependency, and recompile the same document when you change framework.</td><td>Make generated pages portable. A page is a component file for the current framework; only the tokens carry over.</td></tr>
</tbody>
</table>
</section>

<section class="dxl-section">
<h2 class="dxl-h2">FAQ</h2>
<div class="dxl-faq">
<div>
<h3>Does decink write CSS with a language model?</h3>
<p>No. The model returns a patch of about 30 fields, the CSS comes from a deterministic compiler, and text and background pairs are checked and corrected in code.</p>
</div>
<div>
<h3>Which frameworks are supported today?</h3>
<p>Eight. On Vue: Nuxt UI v4, Element Plus v2, PrimeVue v4, TDesign Vue Next, shadcn-vue and Ant Design Vue v4. On React: shadcn/ui and Ant Design v5 sandboxes. MUI v6 is the remaining planned React target.</p>
</div>
<div>
<h3>What happens if the model returns an invalid value?</h3>
<p>Unknown fields fail the whitelist, numbers outside the allowed range are clamped, and text and background pairs below 4.5:1 are adjusted until they pass. Each round reports which values were applied, clamped, corrected or rejected.</p>
</div>
<div>
<h3>Can I compare Nuxt UI and Element Plus results directly?</h3>
<p>On the theme axis, yes. Both render real components; the difference is mapping depth. Element Plus has a native variable for nearly every control, while Nuxt UI v4 has no --ui-shadow-* token, so its shadows are approximate and are labelled as such.</p>
</div>
<div>
<h3>Can I use the exported files without decink?</h3>
<p>Yes. The theme document, the CSS variables and the framework configuration are plain files with no runtime dependency.</p>
</div>
<div>
<h3>Why not let the model write the CSS?</h3>
<p>Once styling is spread across a few hundred lines of CSS, there is no single place to review, diff or roll back. Seven colour roles and eight axes fit on one screen when they are written as tokens; a generated stylesheet does not.</p>
</div>
</div>
</section>

</div>
