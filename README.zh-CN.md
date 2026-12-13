# decink

<p align="center">
  <strong>AI UI 主题设计器 · v1.0</strong><br/>
  <sub>自然语言 → 设计令牌 → 八个框架的主题</sub>
</p>

<p align="center">
  <a href="./README.md">English</a> · <strong>简体中文</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Vue-3.x-42b883?logo=vue.js&logoColor=white" alt="Vue 3"/>
  <img src="https://img.shields.io/badge/React-18.x-61dafb?logo=react&logoColor=black" alt="React 18"/>
  <img src="https://img.shields.io/badge/TypeScript-5.7-3178c6?logo=typescript&logoColor=white" alt="TypeScript"/>
  <a href="./CHANGELOG.md"><img src="https://img.shields.io/badge/version-1.0.0-blue" alt="版本 1.0.0"/></a>
  <a href="https://github.com/karboom/decink/actions/workflows/ci.yml"><img src="https://github.com/karboom/decink/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI 状态"/></a>
  <a href="https://decink.karboom.me/studio/"><img src="https://img.shields.io/badge/studio-open-646cff" alt="打开 Studio"/></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-green" alt="License"/></a>
</p>

<p align="center">
  <a href="https://decink.karboom.me/zh/">文档</a> ·
  <a href="https://decink.karboom.me/zh/styles/">18 套设计风格</a> ·
  <a href="https://decink.karboom.me/studio/">Studio</a>
</p>

---

## 它是什么

AI 生成界面时，「描述想要的效果」和「框架能用的主题文件」之间缺一层可以被检查的东西。decink 补的是这一层：你用自然语言描述界面风格，改动写进一份框架无关的令牌文档，再由代码编译成具体框架的 CSS 变量和配置。

模型只负责提出改动，样式由代码生成。所以每次改动能 diff、能回滚，导出物是可以直接提交进仓库的普通文件。

在线试用：<https://decink.karboom.me/studio/>（选样式、调参数和导出全程可在浏览器里完成，不需要安装）。

## 快速开始

```bash
git clone https://github.com/karboom/decink.git && cd decink
npm install
npm run dev          # http://localhost:5173
```

进入 studio 后先选框架：左侧调主题，右侧沙箱渲染这个框架的真实组件，顶部下拉可以随时热切框架。AI 对话需要在「设置」里填一个 OpenAI 兼容端点（Base URL / Key / 模型 / 温度），不接端点时控制面板、预览和导出照常可用。

## 核心机制

- **一份令牌文档是唯一事实源。** `ThemeDoc` 只有七个颜色角色和八根轴（圆角、描边、投影性格、阴影量级、材质、密度、字体、动效），几十个语义令牌由它推导出来。
- **模型产 patch，代码产 CSS。** 返回的改动先过校验：未知字段拒绝，越界数值夹到边界内，低于 4.5:1 的文字与背景搭配由代码补足对比度。
- **每个框架一个 adapter。** 它声明这个框架支持哪些受控项，并把令牌翻译成框架自己的变量名，每一项标注精确映射、近似映射或不支持。
- **主题和页面分开。** 主题只作用于根节点的令牌，不写进组件，所以页面被反复重写时主题不会被冲掉。

## 支持的框架

| 框架 | 运行时 | 令牌词汇 |
|---|---|---|
| Nuxt UI v4 | Vue 3 | `--ui-*` |
| Element Plus v2 | Vue 3 | `--el-*`（含 light / dark 色阶派生） |
| PrimeVue v4 | Vue 3 | `--p-*`，可导出 `definePreset` |
| TDesign Vue Next | Vue 3 | `--td-*`（含组件密度） |
| shadcn-vue | Vue 3 | 裸 HSL 三元组 |
| Ant Design Vue v4 | Vue 3 | ConfigProvider token 对象 |
| shadcn/ui | React 18 | 与 shadcn-vue 同一套令牌契约 |
| Ant Design v5 | React 18 | 与 ant-design-vue 共用 token 计算 |

MUI v6 是 React 侧剩下的目标，尚未接入。逐受控项的支持度见文档站。

## 设计风格

`src/host/themePresets.ts` 收录 18 套设计语言，分三族：

- **历史流派**：瑞士国际主义、包豪斯、装饰艺术、北欧、侘寂、孟菲斯、千禧 Y2K
- **产品设计系统**：Apple HIG、Material 3、Fluent 2、IBM Carbon、Stripe、Linear、Vercel Geist
- **视觉趋势**：玻璃拟态、新粗野主义、新拟态、便当格

每套预设是一组完整的轴取值（描边、投影性格、材质、密度、字体、缓动），不是换一张色板。逐套的取值和对比度实测在 <https://decink.karboom.me/zh/styles/>。

## 导出

`compile()` 产出三类普通文件，没有运行期依赖，也不需要构建插件：

- `theme.json`：令牌文档本身，只含种子与轴的取值
- `main.css`：该框架的全部语义变量，含暗色区块
- 框架配置片段：Nuxt UI 是 `app.config.ts`，Element Plus 是 `theme.scss`，shadcn 是 `globals.css`，PrimeVue / TDesign / Ant Design 各有一份

## 开发

```bash
npm run dev          # studio，http://localhost:5173
npm run build        # 产物输出到 dist/
npm run preview      # 预览生产构建
npm run typecheck    # tsc --noEmit —— vite build 只剥类型、不做检查
npm test             # 单元测试：不联网、不需要密钥
npm run docs:dev     # 文档站，http://localhost:5174
npm run docs:build
```

涉及 AI 的测试走真实端点，缺少密钥即失败（不会跳过）：

```bash
AI_KEY=sk-... npm run test:ai     # 可选 AI_BASE_URL、AI_MODEL，默认 qwen3.8-flash
```

CI（`.github/workflows/ci.yml`）在每次 push 与 PR 上跑类型检查、单元测试和两端构建；AI 套件只有在仓库配置了 `AI_KEY` secret 时才执行。

## 发布

发布仍然手动：`bash deploy/make_product.sh` 构建 studio 与文档站，各自传到自己的前缀（凭证在 `local.env`，已被 gitignore）。加 `S3_DRY_RUN=1` 只构建不写。社交卡片由 `bash deploy/make_og.sh` 从 `deploy/og/card.html` 渲染，产出的 PNG 一并提交——文档站构建只 copy `docs/public`，不会重画。

## 边界

- 框架选型仍然由你判断。组件质量、SSR 支持、无障碍、包体积和生态都不在令牌的交集模型里。
- 八个框架的映射精度不同。Element Plus 几乎每一项都有原生变量，Nuxt UI v4 没有 `--ui-shadow-*`，阴影只能近似，界面上也如此标注。
- 能跨框架带走的是令牌，不是页面。生成的页面是当前框架的组件文件。
- Key 存在浏览器里只适合本地和个人使用；共享或生产环境请改走服务端代理，浏览器直连还要求目标端点允许 CORS。

## 项目结构

```
src/core           令牌文档（IR）、校验 schema、派生、颜色与对比度
src/adapter        八个框架各自的 manifest / compile / runtimeApply
src/ai             端点客户端、patch 护栏、页面装配、离线规则引擎
src/preview        Vue 侧六个沙箱：组件墙、预制业务页、自定义画布
src/preview-react  React 侧两个沙箱
src/host           studio 界面：控制面板、对话、导出、设置、18 套预设
src/i18n           中英字典与取词封装
docs               文档站（VitePress，构建时从 adapter 反向生成框架表与风格卡）
```

## 参与

v1.0 把三样东西视为公开契约：令牌文档（`ThemeDoc`，`version: 1`）、adapter 接口、以及导出的文件。改动其中任何一项就是主版本号。[issue](https://github.com/karboom/decink/issues) 与 [PR](https://github.com/karboom/decink/pulls) 都欢迎。改动前建议先开 issue 讨论范围，PR 保持单点变更，并让 `npm run typecheck && npm test` 保持绿色。新增一个设计体系等于新增一个 adapter。版本记录见 [CHANGELOG.md](./CHANGELOG.md)。

## 许可证

[Apache-2.0](./LICENSE)
