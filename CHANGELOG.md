# Changelog

All notable changes to decink are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the version numbers
follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## What 1.0 treats as the public surface

Three things are contracts from this release on. Changing any of them in a
backwards-incompatible way means a major version:

1. **The token document** — `ThemeDoc` (`version: 1`) in `src/core/ir.ts`: its roles,
   axes and value ranges, and what `validate`/`clamp` accept.
2. **The adapter contract** — `src/adapter/types.ts`: a capability manifest, a
   `compile()` result and a `runtimeApply()` step. Adding a design system means adding
   an adapter, never editing the IR towards one framework.
3. **The exported files** — `theme.json`, `main.css` and the per-framework
   configuration snippet, which are meant to be committed into a real project.

Saved state is part of (1): documents without `version: 1` are discarded rather than
guessed at, and `src/storage.ts` migrates keys from earlier prefixes.

## [1.0.0] - 2026-12-13

First tagged release. Everything before this was untagged development on `main`;
the hosted studio and documentation site at `decink.karboom.me` are built from this tag.

### Added

- **Token document (IR)** — seven colour roles and eight axes (radius, stroke,
  elevation character, shadow scale, surface material, density, type, motion) in
  `src/core/ir.ts`, with a valibot schema, range clamping and a derived semantic
  token layer in `src/core/theme-derive.ts`.
- **Contrast repair in code** — `src/core/contrast.ts` measures text against its
  surface and corrects pairs below WCAG AA 4.5:1; the model is never asked to judge
  contrast.
- **Eight adapters** — Nuxt UI v4, Element Plus v2, PrimeVue v4, TDesign Vue Next,
  shadcn-vue and Ant Design Vue v4 on Vue 3, plus shadcn/ui and Ant Design 5 on
  React 18. Each declares its controls and marks them exact, approximate or
  unsupported, and translates the shared token layer into its own vocabulary
  (`--ui-*`, `--el-*`, `--p-*`, `--td-*`, bare HSL triplets, ConfigProvider tokens).
- **Deterministic export** — `compile()` writes `theme.json`, `main.css` and a
  framework configuration snippet, with the file name each library expects; the
  studio bundles them into a `.zip` without a zip dependency (`src/host/zip.ts`).
- **Isolated preview** — each framework runs in its own iframe entry, so six Vue
  runtimes and two React ones coexist without sharing a document. The component
  wall, nine prepared business pages and the custom canvas all re-render from the
  same document.
- **18 design-language presets** in three families (historical movements, product
  design systems, visual trends). A preset patches every axis at once, so switching
  styles changes more than the accent colour.
- **AI chat** — a LangGraph flow that either proposes an IR patch (validated,
  clamped, contrast-checked, then merged) or generates a page template in the
  active framework's syntax. Image input is supported; no mock responses are
  produced when no endpoint is configured, and the offline rule engine has to be
  switched on explicitly.
- **Bilingual interface** — English and Chinese dictionaries in a Vue-free module
  (`src/i18n`), covering the host UI, control labels, presets and dialogs, with the
  choice persisted.
- **Documentation site** — VitePress with tables and style cards generated from the
  adapter manifests at build time (`docs/.vitepress/plugins/theme-data.ts`), so the
  published support levels cannot drift from the code; hreflang alternates, sitemap,
  JSON-LD, locale detection on first visit, and Open Graph cards.
- **Release tooling** — `deploy/make_product.sh` builds and uploads both sites in one
  run, `deploy/upload_s3.sh` keeps the cache semantics in a single place (long-lived
  assets, `no-cache` HTML), `deploy/install_tools.sh` pins and self-verifies the CLIs,
  and `deploy/make_og.sh` renders the social cards.
- **CI** — `.github/workflows/ci.yml` runs the typecheck, the unit tests and both
  builds on every push and pull request, asserts the `/studio/` asset prefix and the
  presence of the OG tags, and runs the live-model suite only when `AI_KEY` is set.

### Changed

- `npm test` now covers the offline suite; `npm run test:ai` is the explicit way to
  reach a real endpoint, and `npm run typecheck` was added because `vite build` strips
  types without checking them.

### Known limits carried into 1.x

- MUI v6 is the remaining planned adapter; the docs list it as planned and nothing
  else.
- Mapping depth differs per framework: Nuxt UI v4 has no `--ui-shadow-*` tokens, so its
  shadows stay approximate and are labelled as such.
- Keeping an API key in the browser suits local and personal use; shared or production
  setups need a server-side proxy, and direct requests require the endpoint to allow CORS.
- Tokens migrate between frameworks, generated pages do not.

## [0.1.0] - pre-release

Development line from the initial framework-agnostic IR through the React sandboxes.
Never tagged, never published; kept here only so `v1.0.0` has a floor.
