# theme-preview · v0.1（MVP 首版）

AI 主题设计器的**首个可运行版本**，对应 `REQUIREMENTS.md` 的最小闭环（M0–M2 + 规则版 M3）。

> AI 生成 UI 时，意图（自然语言）与实现（框架配置 / CSS）之间隔着一层**可执行、可审计的设计令牌**。这个项目做的就是这一层。

- 框架无关 IR（`ThemeDoc`）为唯一真源
- **双框架**：Nuxt UI（CSS 变量模拟）+ Element Plus（真实组件渲染）；运行中可随时在顶栏「框架」下拉切换，IR 不变、沙箱即时重渲染
- **按设计体系映射多种 design token**：同一份框架无关 IR，按目标体系映射到各自的令牌词汇（`--ui-*` / `--el-*`）+ 统一语义层（`--app-*`），换体系只需换 adapter
- Schema 驱动的控制面板（由 adapter `capabilities` 自动生成）
- 隔离 iframe 预览（组件墙 Gallery + 预制业务页面 + 「自定义」画布，随主题实时刷新）；组件墙是三列瀑布流，7 个业务场景共 26 个贴片（表单/好友/消息/搜索筛选/任务日程/交易/数据），一片就是一段能看懂的场景片段
- 滚动条统一成细条 + 透明轨道，颜色跟随主题文字色（暗色自动反转），Chromium 与 Firefox 双兼容
- 9 个预制业务页面（登录/仪表盘/列表/AI 对话/社区首页/电商/定价/审批流）+ 1 个「自定义」空白模板，按接近真实页面的内容密度搭建（侧栏、筛选、卡片网格、对比表、评论等），自带交互与自动演示；顶栏「动画 / 重放」控制区可开关过渡并重放当前页面演示
- 「自定义」画布渲染 AI 生成的**当前框架**静态模板（`<template>` + `<style>`，`<script>` 剥离），按框架分别保存在浏览器本地，切框架互不污染
- 控制面板顶部提供预设主题（默认蓝 / 科技靛 / 极简黑白 / 活力橙 / 森林绿 / 玫瑰紫）
- 可配置项覆盖 色彩 / 背景与边框 / 形状 / 阴影 / 排版 / 动效（约 21 项），分区域可折叠；不再显示 `--ui-*` / `--el-*` 属性名
- 中英双语（顶栏 🌐 切换，localStorage 持久化）；覆盖宿主 UI、分组/字段名、预设标签与对话框
- 确定性导出：`theme.json` / `main.css` / `app.config.ts` 片段
- 本地持久化（刷新保持）
- 侧栏「AI 对话」：多轮对话形式，一轮可同时做两件事 —— ① 自然语言 → IR patch → 校验 / 夹取 / 对比度 → 合并；② 生成当前框架的页面模板并渲染到「自定义」。未配置端点时只提示去「设置」接入，不产出 mock 结果（离线规则引擎需在对话里显式开启，仅用于演示）

## 为什么用设计令牌

AI 的输出是概率性的，而主题落到项目里需要确定性。这个项目把两件事分开：模型只负责产 patch，落地交给代码。

- **AI 只产 IR patch，不产最终 CSS**。稀疏 IR（`core/ir.ts`）+ valibot 白名单（`core/schema.ts`）+ `ai/sanitize.ts`（拒绝未知键 / clamp / 对比度回补）把模型输出的不确定性关在 IR 边界内：可复现、可撤销、可做 golden 测试。WCAG 对比度由 `core/contrast.ts` 用代码计算，不问模型。
- **有界状态才可审阅**。一份 `ThemeDoc` 约 20 个字段，而 LLM 直接吐的 CSS 动辄数百行。人审意图、机器审合法性，回滚粒度也细得多。
- **Capability Manifest 就是 agent 的 tool schema**。`adapter/types.ts` 的 `capabilities` 同时驱动控制面板 UI、AI prompt 可用字段、编译映射：类型化、有界、幂等（dotted-path `set`）。Agent 不该直接改仓库里的 CSS，但可以调「改 primary 色」。
- **主题与页面解耦**。AI 会反复重写页面，主题若写进 SFC 会在每次重生成时被冲掉，所以主题只作用在根上的令牌。
- **映射表靠人工维护**。模型对版本级事实并不可靠（如 Nuxt UI v4 无 `--ui-shadow-*`、Element 需派生 light-3/5/7/dark-2），manifest 里的 `native / approx / unsupported` 是知识而非代码。
- **产出可交付**。`compile()` → `theme.json` / `main.css` / `app.config.ts`，零运行期开销，能贴回任意项目。

## 多设计体系 · 多种 Design Token

同一份框架无关 IR，按目标设计体系映射到**各自的令牌词汇**——每个 adapter 自带一套 token 语义、派生规则与支持度：

| 设计体系 | 令牌前缀 | 派生 / 映射要点 | 支持度 |
|---|---|---|---|
| 通用语义层 | `--app-*` | 由 `--ui-*` 派生：primary / soft / ring、success / warning / danger、bg / surface / border / text | 预制业务页消费，跨框架一致 |
| Nuxt UI v4 | `--ui-*` | 种子色按 OKLCH 明度阶梯派生 on-color / 文字阶梯 / 边框 / 暗色；`--ui-shadow` 标 `approx` | `native / approx` |
| Element Plus | `--el-*` | 颜色派生 light-3/5/7/8/9 与 dark-2；背景/边框/文字按 page / card / overlay / fill 分层；圆角/阴影/字体/动效为 `native` | `native` |

- **令牌有层级**：IR 种子（颜色 / 圆角 / 阴影 / 排版 / 动效）→ 设计体系原始 token（`--ui-*` / `--el-*`）→ 语义别名（`--app-*`）。业务页只消费语义层，换体系不改页面。
- **支持度是一等公民**：`adapter/types.ts` 的 manifest 为每个受控项标注 `native / approx / unsupported`，控制面板与导出据此提示「该体系的这个效果能否精确落地」。
- **加一套设计体系 = 加一个 adapter**：实现 `compile`（导出该体系的 CSS / 配置）与 `runtimeApply`（把 IR 写到沙箱根节点），声明自己的 token 词汇与支持度即可；`ThemeDoc`、校验、护栏、页面都不变。
- **同源推导暗色**：每套 token 的暗色块都由同一组种子生成，而非固定灰阶。

## 边界与取舍

**关于选型：能降低试错成本，但不能替你做决定。**

**它解决的**

- ✅ **主题与框架解耦**：切 adapter 时 IR 不变、只重渲染一次，选错框架的代价从「重做」变成「重渲染」。
- ✅ **支持度可查**：`native / approx / unsupported` 把「该框架支不支持我要的效果」从踩坑变成读表。
- ✅ **同主题双框架对比**：Nuxt UI 与 Element Plus 在同一份 IR 下渲染，可直接对照。

**它不解决的**

- ❌ **选型的真实分歧**：复杂组件质量、SSR 集成、a11y、体积、生态、独有 token——这些都不在 IR 的交集模型里。
- ⚠️ **保真度不对齐会影响对比结论**：Nuxt UI 目前是 CSS 变量模拟、`shadow` 标 `approx`，Element 是真组件渲染。两者对比只能算「仅主题维度可比」；要更可信，得先对齐两份 adapter 的保真度。
- ⚠️ **令牌可迁移 ≠ 页面可迁移**：生成页是「当前框架的 SFC」，切框架需重生成。可迁移的是最便宜的那层。

## 快速开始

```bash
npm install
npm run dev      # 打开 http://localhost:5173
npm run build    # 产物输出到 dist/
npm run preview  # 预览生产构建
```

## 多语言（i18n）

顶栏 🌐 下拉切换 **中文 / English**，选择持久化到 localStorage。文案集中在 `src/i18n/index.ts`（`zh` / `en` 两份字典），`t(key, params?)` 做插值；字段名按 IR key 翻译（`control.<key>`），缺失时回退到 descriptor 标签；分组、预设主题、预设页标签同理。新增语言只需补一份字典。预设业务页正文为示例数据，暂保持中文。

## 预制业务页面（视图切换）

顶栏中部有视图切换（分段控件，带图标）：组件墙 / 登录 / 仪表盘 / 客户管理 / AI 对话 / 资讯社区 / 购物车结算 / 定价 / 审批流 / **自定义**。页面只用 `--app-*` 语义令牌，切换 Nuxt UI / Element 时自动套用当前主题。每个页面都按真实业务页的密度搭建（布局、侧栏、筛选、卡片网格、评论、对比表等）。

每个页面自带交互与自动演示，受**顶栏「动画 / 重放」控制区**控制：开关关闭时禁用 CSS 过渡/动画并跳过自动演示；「重放」会重新挂载当前页面以重跑演示（页面内不再放演示说明/按钮）：

- **登录**：自动逐字输入邮箱 → 提交 loading → 校验失败态（「重放」重跑）
- **仪表盘**：指标数字滚动 + 柱状图增长（「重放」重跑）
- **列表**：初始骨架屏加载、搜索防抖「搜索中」、空状态
- **AI 对话**：自动演示一次发送、打字三点指示、示例问题、回车发送
- **社区首页**：发帖栏、信息流、配图、评论预览、点赞/转发、右侧热门话题与推荐关注、加载更多
- **电商**：商城头部 + 搜索 + 购物车、Banner、分类筛选、排序、商品卡片网格（评分/划线价/加购），加入购物车计数与按钮反馈
- **定价**：按月/按年切换、方案高亮、功能对比表、常见问题折叠
- **审批流**：分步表单、附件区、确认勾选、成功态
- **自定义**：默认空白画布，渲染 AI 生成的当前框架模板

## AI 对话（主题调整 + 页面生成）

侧栏切到「AI 对话」即为对话界面：上方消息流，底部输入区（Enter 发送、Shift+Enter 换行），每条助手回复带一张**动作卡片**。

- **意图路由**：`ai/chat.ts` 一轮返回结构化信封 `{ reply, intent, patch?, page? }`；`intent = theme | page | both | none`。改主题走 `sanitize.ts` 护栏，生成页面走「自定义」画布。
- **动作卡片**：主题 → 应用 / 夹取 / 对比度修正 / 拒绝明细；页面 → 区块清单 + 「打开自定义页 / 查看模板源码 / 清空页面 / 撤销本轮」。撤销用轮次快照（IR + 页面）回滚。
- **多轮上下文**：最近 12 轮随 system prompt 一起发给模型；对话按框架分别持久化在 localStorage。
- **本地存储**：生成页存 `theme-preview.v1.page.<framework>`，对话存 `theme-preview.v1.chat.<framework>`，刷新与重开都在。
- **auto-fix**：沙箱编译失败会通过 `compileError` 回传 studio，自动带上错误信息再问一次（最多 2 轮）；仍失败则保留上一版并在卡片里标红。
- **未配置端点 = 提醒，不是 mock**：`ai/chat.ts` 在无端点且未显式开启回退时抛 `UnconfiguredError`，对话里只显示「未配置 AI 端点」提示与「打开设置」入口，绝不产出一份假的 patch 或页面。
- **离线规则引擎需显式开启**（持久化 `theme-preview.v1.rules`，默认关）：开启后主题走 `nl-patch.ts`、页面走 `page-composer.ts`（登录 / 列表 / 表单 / 详情 / 仪表盘 / 商城 / 对话 / 定价 / 空白等蓝图 × `U*` / `el-*` 两套组件输出），并在对话顶部标注「回答来自关键词匹配与固定区块，不是模型生成」。

## 配置 AI 端点（直连 OpenAI 兼容）

打开 studio 后点顶部「设置」：

- **Base URL**：以 `/v1` 结尾，如 `https://api.openai.com/v1`；也可填 Ollama / vLLM / LM Studio 等本地端点。
- **API Key**：仅存浏览器 `localStorage`；本地端点可留空。
- **模型**：手填或点「测试连接」拉取 `/models` 列表后选择。
- **温度**：0~1。

保存后，「AI 对话」把请求直接发到 `${baseUrl}/chat/completions`（优先 `response_format=json_object`，不支持时自动回退），返回的 patch 仍经过 `sanitize.ts` 白名单 / clamp / 对比度护栏，返回的页面模板只在沙箱内做模板编译。未配置时使用内置规则引擎。

> 安全提示：key 存于前端仅适合本地/个人工具；共享或生产请改走服务端 BFF（§6.1）。浏览器直连要求目标端点允许 CORS。

## 目录

```
index.html / preview.html      两个入口：宿主 studio 与预览沙箱
src/
  core/
    ir.ts          ThemeDoc 类型 + defaults + diff/merge + sparse/resolve
    schema.ts      valibot schema（白名单键、范围、hex 校验）
    contrast.ts    WCAG 对比度计算 + ensureContrast 自动回补
    path.ts        dotted-path get/set
    protocol.ts    postMessage 协议（带 PROTOCOL_VERSION）
  adapter/
    types.ts       ControlDescriptor / CapabilityManifest / ThemeAdapter
    index.ts       adapter 注册表（getAdapter / adapterList）
    nuxtui.ts      Nuxt UI manifest + compile + runtimeApply（--ui-*）
    element.ts     Element Plus manifest + compile + runtimeApply（--el-* + 色阶派生）
  ai/
    sanitize.ts    不可信 patch → 合法稀疏 IR（白名单/clamp/对比度）
    nl-patch.ts    规则版 NL → patch（离线回退）
    chat.ts        对话编排：意图路由（theme / page / both）+ 结构化信封 + 离线回退
    page-composer.ts 规则版「当前框架页面」模板装配（离线回退，区块库 + 蓝图）
    openai.ts      OpenAI 兼容客户端（chat/completions + models）
    remote-patch.ts 端点结构化输出 → patch（prompt 由 capabilities 生成）
  preview/
    main.ts        iframe 沙箱入口
    PreviewApp.vue 监听 postMessage 并 runtimeApply 到根节点
    page-context.ts 向「自定义」页注入生成模板（provide/inject）
    page-compiler.ts 运行时模板编译：<template>/<style> 提取、剥离 <script>、@vue/compiler-dom → render
    Gallery.vue    Nuxt UI 组件墙：7 个业务场景 26 个贴片（表单/好友/消息/搜索筛选/任务日程/交易/数据），真实 U* 组件 + .pp-* 排布
    ElementGallery.vue  Element Plus 组件墙：同一套贴片，控件换成真实 el-*（size=small）
    blocks.css     贴片层样式：`.gt` 贴片框 + 场景微观件（sparkline/步骤/优惠券/骨架…），整墙三列瀑布流（CSS multicol），尺寸跟随主题密度
    presets/       预制业务页面：login / dashboard / list / chat / feed / shop / pricing / approval / custom
      meta.ts      PRESETS 元数据（host 与 preview 共用，不含组件）
      index.ts     id → 组件注册表
      CustomPreset.vue 「自定义」空白画布：编译并渲染 AI 生成的当前框架模板
      *.vue        各交互页面（自动演示受 animate 控制）
    presets.css    页面样式，全部基于 --app-* 语义令牌
    styles.css     沙箱基础样式 + `.u-*` 原语（--ui-* 变量驱动，供导出与自定义模板复用）
  i18n/
    index.ts       轻量 i18n：zh/en 字典 + t()/tControl + 切换与持久化
  host/
    main.ts / App.vue / store.ts
    ai-settings.ts AI 端点配置（响应式 + localStorage 持久化）
    components/    FrameworkSelect / ControlPanel / AiChat / PreviewFrame / ExportDialog / SettingsDialog
    styles.css
```

## 与需求的对应

| 需求 | 状态 |
|---|---|
| §10.In.1 选框架 | ✅ 框架选择页（Nuxt UI / Element Plus） |
| §11 M5 第二框架（Element Plus） | ✅ 真实 `element-plus` 组件渲染；`--el-*` 主题（含 light-3/5/7/8/9、dark-2 派生）；导出 CSS + SCSS 覆盖说明 |
| §10.In.2 首批配置项（颜色/圆角/阴影/字号/字体/语义 token） | ✅ 颜色/圆角/阴影/字号/行高/字体；语义 token 已支持暗色块 |
| §10.In.3 Schema 驱动面板 | ✅ 由 `manifest.controls` 自动渲染 color/range/select/text |
| §10.In.4 AI 主题（NL→IR patch + 护栏） | ✅ 可直连 OpenAI 兼容端点；未配置时回退规则引擎；护栏完整 |
| §10.In.5 Gallery 预览实时刷新 | ✅ iframe + postMessage |
| §10.In.6 Generated Page（运行时编译） | ✅ 「自定义」页面模板（默认空白）+ `applyPage` → 沙箱 `@vue/compiler-dom` 编译渲染；编译错误回喂 auto-fix（≤2 轮）；生成页按框架分别存 localStorage |
| §10.In.7 导出（app.config / CSS / theme.json） | ✅ 导出弹窗 |
| §10.In.8 持久化 | ✅ localStorage：IR、生成页（per framework）、AI 对话记录（per framework） |
| AI 对话（多轮） | ✅ 侧栏「AI 对话」为对话式：意图路由 → 同一轮可同时「调主题」与「生成当前框架页面」，每条回复带动作卡片（明细 / 查看源码 / 撤销 / 打开自定义页） |

## 与文档草案的偏差（重要）

1. **单应用而非 Nuxt monorepo**：v0.1 用 Vite + Vue 3 + TS 单工程实现，`core/adapter/ai/preview/host` 以目录分层。目的是先跑通“IR → 编译 → 隔离预览”闭环，再按 §9 拆分 `apps/*` 与 `packages/*`。
2. **Nuxt UI 主题走 CSS 变量**：沙箱加载真实 `@nuxt/ui` 组件，主题通过覆写 `--ui-*` 生效；预制页面与组件墙再用 `.pp-*` / `.gt-*` 语义层描述业务片段，便于离线运行与快速验证。`adapter-nuxtui.compile` 已按真实 Nuxt UI 产物格式输出。
3. **沙箱当前为 `allow-scripts allow-same-origin`**：为保证 Vite dev/preview 下模块脚本可加载；生产应升级为独立源 + CSP + 更严格 sandbox（§6.1）。
4. **阴影为近似**（Nuxt UI v4 无 `--ui-shadow-*`），manifest 标 `approx`，导出附逐组件覆盖说明；Element Plus 阴影为 `native`。
5. **Element Plus 为真实渲染**：沙箱注册 `element-plus` 全量组件并加载其 CSS（含 dark css-vars），预览包因此较大（~1MB）；后续可改按需/懒加载。主题通过 `--el-*` 变量 + 代码派生 light-N/dark-2 实现。
6. **生成页是静态模板**：出于 §6.1 的安全约束，`page-compiler.ts` 只接受 `<template>` 与 `<style>`，`<script>` 一律剥离；数据必须内联为字面量。交互只能来自组件自身状态，页面本身无副作用脚本。
7. **生成页/对话按框架分别存 localStorage**：模板是当前框架产物（`U*` vs `el-*`），切框架不跨用，符合 §5.6「切框架需重生成或按框架分别保存」。
8. **运行时编译依赖 `@vue/compiler-dom`**：仅在「自定义」页首次有内容时动态加载（独立 chunk ~24KB gzip），组件墙与预制页面不受影响。

## 下一步（对应里程碑）

- **M3**：✅ AI 对话单轮可同时产出 IR patch 与页面模板（结构化信封 `{reply,intent,patch,page}`），主题部分复用 `sanitize.ts` 护栏。
- **M4**：✅ `applyPage` → 沙箱运行时编译渲染 + 编译错误回喂 auto-fix（≤2 轮）；「自定义」模板为默认空白画布。
- **M5**：✅ 已新增 `adapter-element` 并验证多框架抽象；后续可按 §9 拆分 monorepo。
- **优化**：Element Plus 改为按需/懒加载，减小预览包体积；生成页如需交互脚本，要先在服务端做 AST 级沙箱（当前策略：只允许模板 + 样式）。