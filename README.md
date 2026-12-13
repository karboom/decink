# decink

<p align="center">
  <strong>AI UI theme designer · v0.1 (MVP)</strong><br/>
  <sub>Natural language → design tokens → themes for eight frameworks</sub>
</p>

<p align="center">
  <strong>English</strong> · <a href="./README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Vue-3.x-42b883?logo=vue.js&logoColor=white" alt="Vue 3"/>
  <img src="https://img.shields.io/badge/React-18.x-61dafb?logo=react&logoColor=black" alt="React 18"/>
  <img src="https://img.shields.io/badge/TypeScript-5.7-3178c6?logo=typescript&logoColor=white" alt="TypeScript"/>
  <a href="https://decink.karboom.me/studio/"><img src="https://img.shields.io/badge/studio-open-646cff" alt="Open the studio"/></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-green" alt="License"/></a>
</p>

<p align="center">
  <a href="https://decink.karboom.me/">Docs</a> ·
  <a href="https://decink.karboom.me/zh/">中文文档</a> ·
  <a href="https://decink.karboom.me/studio/">Studio</a> ·
  <a href="https://decink.karboom.me/styles/">18 design styles</a>
</p>

---

## What it is

When AI generates UI, a layer is missing between "describe what you want" and "theme files the framework can use". decink is that layer. You describe the interface style in natural language, the change is recorded in a framework-agnostic token document, and code compiles it into CSS variables and configuration for the framework you use.

The model proposes changes and the code produces the styling, which makes every change diffable and revertible. The exported files are plain text you can commit.

Try it in the browser: <https://decink.karboom.me/studio/>. Browsing styles, adjusting tokens and exporting all work offline, with nothing to install.

## Quick start

```bash
git clone https://github.com/karboom/decink.git && cd decink
npm install
npm run dev          # http://localhost:5173
```

Pick a framework first. The left panel edits the theme, the right sandbox renders that framework's real components, and the top bar switches framework at any time without losing the document. The AI chat needs an OpenAI-compatible endpoint under Settings (base URL, key, model, temperature); everything else works without one.

## How it works

- **One token document is the source of truth.** `ThemeDoc` holds seven colour roles and eight axes (radius, stroke, elevation character, shadow scale, material, density, type, motion). The semantic tokens are derived from those values.
- **The model returns a patch, the code returns CSS.** Each change is validated first: unknown fields are rejected, numbers outside the allowed range are clamped, and text and background pairs below 4.5:1 are corrected.
- **Each framework has an adapter.** It declares which controls that framework supports and translates the tokens into its variable names, marking every control as exact, approximate or unsupported.
- **Themes and pages are separate.** The theme applies to the tokens at the root and never inside components, so regenerating a page does not erase the theme.

## Supported frameworks

| Framework | Runtime | Token vocabulary |
|---|---|---|
| Nuxt UI v4 | Vue 3 | `--ui-*` |
| Element Plus v2 | Vue 3 | `--el-*`, with light / dark scale derivation |
| PrimeVue v4 | Vue 3 | `--p-*`, exportable as `definePreset` |
| TDesign Vue Next | Vue 3 | `--td-*`, including component density |
| shadcn-vue | Vue 3 | bare HSL triplets |
| Ant Design Vue v4 | Vue 3 | ConfigProvider token object |
| shadcn/ui | React 18 | same token contract as shadcn-vue |
| Ant Design v5 | React 18 | token calculation shared with ant-design-vue |

MUI v6 is the remaining React target. Control-by-control support levels are listed in the documentation.

## Design styles

`src/host/themePresets.ts` ships 18 design languages in three families:

- **Movements**: Swiss International Style, Bauhaus, Art Deco, Nordic, Wabi-sabi, Memphis, Y2K
- **Product design systems**: Apple HIG, Material 3, Fluent 2, IBM Carbon, Stripe, Linear, Vercel Geist
- **Trends**: Glassmorphism, Neobrutalism, Neumorphism, Bento

A preset sets every axis (stroke, elevation character, material, density, type, easing) at once, so switching styles changes more than the accent colour. Exact values and measured contrast for each style are at <https://decink.karboom.me/styles/>.

## What you export

`compile()` writes three kinds of plain file, with no runtime dependency and no build plugin:

- `theme.json`: the token document, containing only the seeds and axis values
- `main.css`: every semantic variable for that framework, dark block included
- a configuration snippet for the framework: `app.config.ts` for Nuxt UI, `theme.scss` for Element Plus, `globals.css` for shadcn, and its own file for PrimeVue, TDesign and Ant Design

## Development

```bash
npm run dev          # studio, http://localhost:5173
npm run build        # output in dist/
npm run preview      # serve the production build
npm test             # unit tests
npm run docs:dev     # documentation site, http://localhost:5174
npm run docs:build
```

Tests that cover the AI features call a real endpoint and fail when the key is missing instead of skipping:

```bash
AI_KEY=sk-... npm test     # optional: AI_BASE_URL, AI_MODEL (default qwen3.8-flash)
```

## Limits

- Choosing a framework stays your decision. Component quality, SSR support, accessibility, bundle size and ecosystem sit outside what the tokens describe.
- Mapping depth differs between frameworks. Element Plus has a native variable for nearly every control, while Nuxt UI v4 has no `--ui-shadow-*` token, so its shadows are approximate and labelled as such.
- Tokens migrate, pages do not. A generated page is a component file for the current framework.
- Keeping the API key in the browser suits local and personal use. Shared or production setups need a server-side proxy, and direct browser requests require the endpoint to allow CORS.

## Project structure

```
src/core           token document (IR), validation schema, derivation, colour and contrast
src/adapter        manifest, compile and runtimeApply for each of the eight frameworks
src/ai             endpoint client, patch guards, page assembly, offline rule engine
src/preview        six Vue sandboxes: component wall, prepared pages, custom canvas
src/preview-react  the two React sandboxes
src/host           the studio: control panel, chat, export, settings, 18 presets
src/i18n           English and Chinese dictionaries with a lookup wrapper
docs               documentation site (VitePress; framework tables and style cards are generated from the adapters at build time)
```

## Contributing

The project is at MVP stage. [Issues](https://github.com/karboom/decink/issues) and [pull requests](https://github.com/karboom/decink/pulls) are welcome. Please open an issue before a large change and keep pull requests single-purpose. Adding a design system means adding an adapter.

## License

[Apache-2.0](./LICENSE)
