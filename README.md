# decink

<p align="center">
  <strong>AI UI 主题设计器 · v0.1 (MVP)</strong><br/>
  <sub>自然语言 → 设计令牌 → 双框架渲染 · 在「意图」与「实现」之间那一层可执行、可审计的中间层</sub>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Vue-3.x-42b883?logo=vue.js&logoColor=white" alt="Vue 3"/>
  <img src="https://img.shields.io/badge/TypeScript-5.7-3178c6?logo=typescript&logoColor=white" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/Vite-6.x-646cff?logo=vite&logoColor=white" alt="Vite"/>
  <a href="https://github.com/karboom/decink"><img src="https://img.shields.io/badge/version-0.1.0-blue" alt="Version"/></a>
  <a href="https://decink.karboom.me/studio/"><img src="https://img.shields.io/badge/studio-open-646cff" alt="Open the studio"/></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-green" alt="License"/></a>
</p>

<p align="center">
  <a href="https://github.com/karboom/decink">GitHub</a> ·
  <a href="https://decink.karboom.me/">文档</a> ·
  <a href="https://decink.karboom.me/studio/">Studio</a>
</p>

<p align="center">
  <a href="#-特性">特性</a> ·
  <a href="#-快速开始">快速开始</a> ·
  <a href="#-设计理念">设计理念</a> ·
  <a href="#-风格速览">风格速览</a> ·
  <a href="#-多设计体系--多种-design-token">多设计体系</a> ·
  <a href="#-ai-对话与页面生成">AI 对话</a> ·
  <a href="#-项目结构">项目结构</a> ·
  <a href="#license">License</a>
</p>

---

> AI 生成 UI 时，**意图（自然语言）与实现（框架配置 / CSS）之间隔着一层可执行、可审计的设计令牌**。decink 做的就是这一层。

当前版本对应需求文档的最小闭环：M0–M2 + 规则版 M3。

## ✨ 特性

- 🎯 **框架无关 IR**（`ThemeDoc`）为唯一事实源
- 🖥️ **八框架并行**：Nuxt UI / Element Plus / PrimeVue / TDesign / shadcn-vue / Ant Design Vue，加上 shadcn/ui 与 Ant Design 5 的 React 沙箱（React 18 + 独立入口），各带独立沙箱与组件墙；顶栏「框架」下拉按 Vue / React 分区（带框架图标）热切换，IR 不变、沙箱即时重渲染
- 🏷️ **多套 design token 词汇**：同一份 IR 按目标体系映射到各自的令牌词汇（`--ui-*` / `--el-*` / `--p-*` / `--td-*` / shadcn HSL 三元组 / AntD ConfigProvider token）+ 统一语义层（`--app-*`），换体系只需加一个 adapter；同一令牌层被 Vue 与 React 两侧共享（shadcn ↔ shadcn/ui、ant-design-vue 4 ↔ antd 5）
- 🎛️ **Schema 驱动控制面板**：由 adapter `capabilities` 自动生成，覆盖色彩 / 背景与边框 / 形状 / 高度与阴影 / 密度 / 排版 / 动效（每个框架约 30–36 项），分区域可折叠；不再显示各框架的原始属性名
- 🖼️ **隔离 iframe 预览**：组件墙 Gallery + 预制业务页面 + 「自定义」画布，随主题实时刷新；组件墙是四列瀑布流，26 个贴片覆盖 7 类业务场景（表单 / 好友 / 消息 / 搜索筛选 / 任务日程 / 交易 / 数据），不带分区标题，一片就是一段能看懂的场景片段
- 🎨 **18 套设计语言预设**：历史流派 / 产品设计系统 / 视觉趋势三族（瑞士国际主义、包豪斯、装饰艺术、北欧、侘寂、孟菲斯、千禧、Apple HIG、Material 3、Fluent 2、IBM Carbon、Stripe、Linear、Vercel Geist、玻璃拟态、新粗野主义、新拟态、便当格）；每套是一组 IR patch（种子色 + 描边 + 投影性格 + 材质 + 密度 + 字阶 + 缓动），不只是一张色板
- 📑 **9 个预制业务页面 + 1 个空白模板**：登录 / 仪表盘 / 列表 / AI 对话 / 社区首页 / 电商 / 定价 / 审批流 + 「自定义」；按接近真实页面的内容密度搭建（侧栏、筛选、卡片网格、对比表、评论等），自带交互与自动演示；顶栏「动画 / 重放」控制区可开关过渡并重放当前页面演示
- ✏️ **自定义画布**：渲染 AI 生成的**当前框架**静态模板（`<template>` + `<style>`，`<script>` 剥离），按框架分别保存在浏览器本地，切框架互不污染
- 🤖 **AI 对话**：多轮形式，一轮可同时做两件事 —— ① 自然语言 → IR patch → 校验 / 夹取 / 对比度 → 合并；② 生成当前框架的页面模板并渲染到「自定义」。未配置端点时只提示去「设置」接入，**不产出 mock 结果**（离线规则引擎需在对话里显式开启，仅用于演示）
- 📤 **确定性导出**：`theme.json` / `main.css` / `app.config.ts` 片段
- 🌍 **中英双语**：顶栏 🌐 切换，localStorage 持久化；覆盖宿主 UI、分组 / 字段名、预设标签与对话框
- 💾 **本地持久化**：IR / 生成页 / 对话记录刷新与重开都在
- ♿ **WCAG 对比度自动回补**：`core/contrast.ts` 用代码计算，不问模型

## 🚀 快速开始

```bash
git clone https://github.com/karboom/decink.git && cd decink
npm install
npm run dev      # 打开 http://localhost:5173
npm run build    # 产物输出到 dist/
npm run preview  # 预览生产构建
```

AI 能力测试走真实端点，**必须**提供密钥（缺失即失败，不会跳过）：

```bash
AI_KEY=sk-... npm test
# 可选：AI_BASE_URL、AI_MODEL（默认 qwen3.8-flash）
```

覆盖两条能力：按当前框架生成可编译页面；按自然语言修改主题并落到合法 `ThemeDoc`。八个沙箱（Nuxt UI / Element Plus / PrimeVue / TDesign / shadcn-vue / Ant Design Vue + React 版 shadcn/ui 与 antd 5）共用同一套页面方言（HTML + 字面量 `v-for` + `{{插值}}` + `:prop`）：Vue 侧走 `@vue/compiler-dom` 运行时编译，React 侧由 `src/preview-react/page-compiler.tsx` 把同一棵 AST 解释成 React 元素，组件分别注册在 `page-registry-shadcn/antd.tsx`（`Sc*` / `a-*` 标签名与 Vue 沙箱完全一致）。

进入 studio 后先选框架，左侧调主题、右侧看沙箱；顶栏「框架」下拉随时热切。AI 相关功能需在顶栏「设置」接入 OpenAI 兼容端点，或显式开启离线规则引擎。

## 🧠 设计理念

> AI 的输出是概率性的，而主题落到项目里需要确定性。decink 把两件事分开：**模型只负责产 patch，落地交给代码。**

- **AI 只产 IR patch，不产最终 CSS**。稀疏 IR（`core/ir.ts`）+ valibot 白名单（`core/schema.ts`）+ `ai/sanitize.ts`（拒绝未知键 / clamp / 对比度回补）把模型输出的不确定性关在 IR 边界内：可复现、可撤销、可做 golden 测试。WCAG 对比度由 `core/contrast.ts` 用代码计算，不问模型。
- **有界状态才可审阅**。一份 `ThemeDoc` 是三十几个字段（面板暴露 36 项受控值），而 LLM 直接吐的 CSS 动辄数百行。人审意图、机器审合法性，回滚粒度也细得多。
- **Capability Manifest 就是 agent 的 tool schema**。`adapter/types.ts` 的 `capabilities` 同时驱动控制面板 UI、AI prompt 可用字段、编译映射：类型化、有界、幂等（dotted-path `set`）。Agent 不该直接改仓库里的 CSS，但可以调「改 primary 色」。
- **主题与页面解耦**。AI 会反复重写页面，主题若写进 SFC 会在每次重生成时被冲掉，所以主题只作用在根上的令牌。

<details>
<summary>📖 展开另外两条核心原则（映射表的人工维护、产出的可交付性）</summary>

- **映射表靠人工维护**。模型对版本级事实并不可靠（如 Nuxt UI v4 无 `--ui-shadow-*`、Element 需派生 light-3/5/7/dark-2），manifest 里的 `native / approx / unsupported` 是知识而非代码。
- **产出可交付**。`compile()` → `theme.json` / `main.css` / `app.config.ts`，零运行期开销，能贴回任意项目。

</details>

### 设计风格为什么不该直接交给模型

风格是这套工具里最不该直接交给模型的一层。难点不在「AI 不会写 CSS」，而在**风格本身是高维、模糊、不可审计的**。decink 的做法：**把风格降维成有界枚举，把展开交给代码。**

<details>
<summary>🔍 展开 8 个痛点（点击）</summary>

1. **风格词没有确定落点。**「做高级一点」「科技感」「极简」在 IR 里没有对应字段。同一个"极简"，可以被解读成 `radius: 2 + shadow: none + flat`（瑞士流派），也可以被解读成 `radius: 18 + airy + glass`（Apple HIG）。模型只能猜，猜错就是一整轮重跑。
2. **模型只会动颜色，而颜色几乎不决定风格。** 气质来自描边（`border.width / style`）、圆角（`radius`）、投影性格（`elevation.style`）、材质（`surface.material`）、密度（`density`）、字阶字距（`typography`）、缓动曲线（`motion.easing`）。`core/ir.ts` 只留了 7 个颜色角色，剩下的字段才是风格的主体。只改颜色种子的结果是"换了层皮，风格没变"。
3. **输出一旦是 CSS，风格就没有单点入口。** "整体收紧一点"落到 CSS 是几十处 `padding` / `border` / `box-shadow`：不可 diff、不可回滚、不可评审，更没法跨框架迁移。
4. **概率采样 → 风格漂移。** 温度不为 0 时，同一句 prompt 每次给出不同配方。把取值收敛成枚举（`soft / flat / offset / tonal / dual`、`compact / cozy / airy`）才有稳定风格。
5. **训练集的均值就是"AI 味"。** 模型最爱的组合高度趋同：紫蓝渐变 + 中等圆角 + Inter + 柔和大阴影。放养 prompt 的结局是所有项目长得一模一样。
6. **风格与可访问性天然打架。** 玻璃拟态的半透明表面、新拟态的同色浮雕、装饰艺术的细衬线低对比标题，都会把对比度拉到 WCAG 之下。这类判断不能问模型，必须由 `core/contrast.ts` 的 `ensureContrast` 算出来并回补。
7. **模型不知道你的框架能不能落地。** 同样一个 `offset` 硬阴影，Nuxt UI v4 没有 `--ui-shadow-*`，只能逐组件覆盖；这类版本级事实模型经常编造。`adapter/types.ts` 的 `native / approx / unsupported` 就是替它把话说实。
8. **风格不可比较。** 两版"更好看"没法 diff，评审只剩肉眼玄学；有了 30 多个字段的 `ThemeDoc`，"这套 Linear 风比现在多了什么"才有确定答案。

> **decink 的应对**：预设声明的是意图（几个种子 + 描边 + 投影性格 + 材质 + 密度 + 字体 + 缓动），几十个语义 token 由 `core/theme-derive.ts` 推导；模型的自由度被限制在 patch 的枚举与区间内，越界由 `ai/sanitize.ts` 夹取，对比度由 `core/contrast.ts` 兜底。

</details>

## 🎨 风格速览

`src/host/themePresets.ts` 收录 **18 套设计语言**，分三族。三族的根本差别是**约束从哪来**：流派来自历史审美，设计系统来自工程规范，趋势来自流行模仿。

### 一、历史流派（movement）——审美从纸上来

| 风格 | 年代 / 起源 | 配方（IR 语言） | 适合 | 翻车点 |
|---|---|---|---|---|
| 瑞士国际主义 | 1950s · Basel / Zürich | `radius 2` + `shadow none` + `flat` + `compact` + 大写小标签 `0.12em` + 标题紧字距 `-0.02em` + `linear` | 信息密度高的后台、报表 | 留白稍错就退回"上世纪表格系统" |
| 包豪斯 | 1919–1933 · Weimar / Dessau | 红蓝黄三原色 + `radius 2` + `2px` 描边 + 标题字重 `800` + `standard` | 品牌页、营销活动 | 原色硬套多状态业务界面，会和语义色打架 |
| 装饰艺术 | 1925–1939 · Paris | 直角 `radius 0` + **双线描边** `border.style: double` `3px` + 衬线 display + 宽字距 + `airy` | 高端会员、酒店、金融礼宾 | 细衬线在小字号与暗色下可读性差，最容易做廉价 |
| 北欧 | 1950s– · Scandinavia | 低饱和雾蓝灰 + `radius 16` + `soft lg` + 行高 `1.7` + `airy` | SaaS、长期使用的工具 | 太软，密集表格会丢掉层级 |
| 侘寂 | 15c– · Japan | `flat` 无阴影 + 低饱和陶土色 + 衬线标题 + 行高 `1.75` + 慢动效 `320ms` | 内容、人文、阅读类产品 | 灰调堆叠后 focus / disabled 态几乎分不出来 |
| 孟菲斯 | 1981–1987 · Milan | 黑色 `3px` 描边 + **硬偏移阴影** `offset: 6` + 直角 + 撞色 + `expressive` | 活动页、消费向、玩具感产品 | 描边 + 偏移是"贴纸感"，一多就变儿童产品 |
| 千禧 Y2K | 1998–2004 · Web 1.0 | 蓝紫 `gradient` + 全 pill `radius 14 / round 32` + `soft lg` 光晕 + `expressive` | 面向年轻用户的 C 端 | 渐变 + 光晕经常同时踩对比度和性能（`backdrop-filter`） |

> 这几个流派正好解释了 IR 里那些"不像颜色"的字段为什么长这样：`border.style` 只有 `solid` 和 `double` 两个取值，是为装饰艺术的双细线留的；`elevation.style` 的 `offset` 服务孟菲斯与新粗野主义的硬阴影，`tonal` 服务 Material，`dual` 服务新拟态——**字段的形状来自风格的需求**。

### 二、产品设计系统（system）——规范从工程来

| 风格 | 出处 | 层级靠什么表达 | 配方要点 | 适合 |
|---|---|---|---|---|
| Apple HIG | Cupertino · 2013– | **材质与间距**，不靠颜色 | `surface.material: glass` + `radius 18` + `soft lg` + `airy` + SF Pro 紧字距 | 消费级、硬件配套界面 |
| Material 3 | Google · 2014– | **色调化表面**（surface container 色阶） | `elevation.style: tonal`——投影直接关掉，层级由表面色阶承担 + `radius 16` + Roboto | 跨端 Android / Web |
| Fluent 2 | Microsoft · 2017– | 1px 描边 + Acrylic | `glass` + `radius 6` + 冷灰底 + `cozy` + Segoe UI | 桌面、Office 类工具 |
| IBM Carbon | IBM · 2018– | 8px 网格 + 纯平 | `radius 2` + `flat` + `compact` + 基准字号 `14px` | 数据密集的企业系统 |
| Stripe | San Francisco · 2011– | 精致字阶 + 带色投影 | `gradient 135°` + `soft lg` + `radius 10` | 支付、开发者产品 |
| Linear | remote · 2019– | 细描边 + 极弱内发光 | `compact` + `radius 8` + Inter 紧字距 + `120ms ease-out` | 工程效率工具（暗色优先） |
| Vercel / Geist | Geist · 2020– | 黑白对比 + 字重差 | 无装饰 + `radius 6` + `sm` 阴影 + Geist 字体栈 | 开发者工具、文档站 |

这一族是 AI 最容易"只学到皮"的：让它写 `border-radius: 8px` 很容易，但它不知道 Material 的层级**不该用投影**（要走 `tonal`）、Apple 的层级**不该靠描边**（要走 `glass` 材质）。把"层级靠什么"变成 IR 字段，模型才有地方安放这个决定。

### 三、视觉趋势（trend）——流行从屏幕上来

- **玻璃拟态 Glassmorphism**（iOS 7 / Big Sur）：`material: glass` + 大圆角 + 柔光晕（`--ui-aura-opacity` 提到 0.68），`--ui-blur` 由 `surface.glass` 打开。识别度极高，但**对比度和 GPU 开销是原罪**：半透明表面会把背景内容混进文字里，`core/contrast.ts` 在这里是必需项而非可选项。适合展示型页面，不适合长表单。
- **新粗野主义 Neobrutalism**（Gumroad 一脉）：`2px` 黑描边 + `elevation.style: offset`（4px 硬阴影）+ 高饱和块面 + `Archivo Black` 字重 800 + `100ms expressive`。反精致、便宜、有记忆点；但 `compact` 密度撞上硬描边时，长列表会非常吵。
- **新拟态 Neumorphism**（Dribbble 2019–2021）：`elevation.style: dual`——一暗一亮两道对称阴影构成同色浮雕，`border.width: 0`。单个控件好看，**整屏就失去层级**；且天生低对比，几乎注定要靠代码回补文字色。适合单一场景的控制面板与硬件式 UI。
- **便当格 Bento**（Apple / Linear）：`radius 20` 大卡片 + `cozy` 间距 + 一个暖色强调。严格说它不是视觉风格而是**布局风格**——IR 只能把卡片、圆角、密度调对，格子本身要在页面里排，所以它落在生成页那一侧。适合产品首页与仪表盘。

### 四、真正决定"气质"的几根轴

| 轴 | IR 字段 | 取值 | 拉动它的观感变化 |
|---|---|---|---|
| 圆角 | `radius.base / small / round` | base 0–24px，round 0–32px | 0 直角＝工程 / 复古；8–12＝现代 SaaS；16+＝消费 / 亲和；`round: 32` 全 pill |
| 描边 | `border.width` / `border.style` | 0–6px；`solid` / `double` | 0＝靠阴影分界；1＝主流；2–3＝海报感；double＝装饰艺术 |
| 投影性格 | `elevation.style` | `soft` / `flat` / `offset` / `tonal` / `dual` | soft＝企业、flat＝编辑部与极简、offset＝孟菲斯、tonal＝Material、dual＝新拟态 |
| 阴影量级 | `shadow` | `none` … `xl` | 与"性格"正交：同样 soft，`sm` 克制、`lg` 张扬；`flat` / `tonal` 下整条投影链归零 |
| 材质 | `surface.material` | `solid` / `glass` | `glass` 打开 `--ui-blur`，表面半透明并透出背景 |
| 密度 | `density` | `compact` / `cozy` / `airy` | 直接改 padding 与 gap（`theme-derive.ts` 的 `DENSITY` 表）：工具型选 compact，内容型选 airy |
| 字体人格 | `typography.sans` / `display` | 字体栈 | 正文与标题分离，才能做"无衬线正文 + 衬线标题"（侘寂、装饰艺术） |
| 字阶字距 | `fontSizeBase` / `lineHeight` / `letterSpacing` / `headingWeight` / `headingTracking` / `labelTransform` / `labelTracking` | 见 `core/schema.ts` | 大写 + 宽字距＝编辑部标签；紧字距 + 重字重＝现代科技 |
| 动效 | `motion.duration` / `easing` | 0–600ms；5 条曲线 | `linear` 冷静（瑞士）、`standard` 收敛（系统类）、`expressive` 回弹（孟菲斯 / Y2K） |
| 渐变 | `gradient.from / to / angle` | — | 一开就有品牌页味道；关掉最素（Carbon / Vercel 不用） |

> **实操**：让 AI 改风格时，「风格名 + 具体轴」比形容词有效一个数量级。"照瑞士流派，但 `density` 收到 cozy、`radius` 给 4px" 会稳定命中；"做得高级一点"只能靠运气。18 套预设就是 18 个可复用的锚点——**先落锚，再微调**，比让模型从零想象"高级感"可靠得多。

> **一处诚实的说明**：控制面板的「阴影性格」下拉只提供 `soft / flat / offset`；`tonal`（Material 3）与 `dual`（新拟态）由预设写入 IR——`core/schema.ts` 允许、`theme-derive.ts` 完整实现（tonal 归零投影、dual 生成双向阴影），只是没列成面板选项。这也说明为什么受控项比 IR 字段少：面板只放"人会用滑块的轴"。

## 🔗 多设计体系 · 多种 Design Token

同一份框架无关 IR，按目标设计体系映射到**各自的令牌词汇**——每个 adapter 自带一套 token 语义、派生规则与支持度：

| 设计体系 | 令牌前缀 | 派生 / 映射要点 | 支持度 |
|---|---|---|---|
| 通用语义层 | `--app-*` | 由 `--ui-*` 派生：primary / soft / ring、success / warning / danger、bg / surface / border / text | 预制业务页消费，跨框架一致 |
| Nuxt UI v4 | `--ui-*` | 种子色按 OKLCH 明度阶梯派生 on-color / 文字阶梯 / 边框 / 暗色；`--ui-shadow` 标 `approx` | `native / approx` |
| Element Plus | `--el-*` | 颜色派生 light-3/5/7/8/9 与 dark-2；背景/边框/文字按 page / card / overlay / fill 分层；圆角/阴影/字体/动效为 `native` | `native` |
| PrimeVue | `--p-*` | primary 50–950 + surface / content / formField / overlay / list / navigation；severity 调色板由 IR 角色派生；可导出 `definePreset` | `native / approx` |
| TDesign | `--td-*` | brand / error / warning / success 1–10 阶梯、bg / text / border / radius / shadow、`--td-comp-*` 密度 | `native / approx` |
| shadcn-vue | HSL 三元组 | `--primary` / `--background` / `--border` / `--radius` 等裸 HSL 令牌，与 IR 的 `hsl()` 直通 | `native / approx` |
| Ant Design Vue | ConfigProvider token | 无 CSS 变量主题：运行时把 token 对象推给响应式 `a-config-provider`，暗色切 `darkAlgorithm` | `native / approx` |
| shadcn/ui (React) | HSL 三元组 | 与 shadcn-vue 同一套令牌契约：`compile` 产物逐字节相同，React 组件集复用同一份 `shadcn.css` | `native / approx` |
| Ant Design 5 (React) | ConfigProvider token | 复用 ant-design-vue 的 token 计算（两库 token 命名一致），经 `core/theme-bridge` 推给 React 的 `<ConfigProvider>` | `native / approx` |

- **令牌有层级**：IR 种子（颜色 / 圆角 / 阴影 / 排版 / 动效）→ 设计体系原始 token（`--ui-*` / `--el-*`）→ 语义别名（`--app-*`）。业务页只消费语义层，换体系不改页面。
- **颜色默认用 `hsl()` 表达**：IR 默认值、控制面板、预览 CSS、导出产物（`main.css` / `theme.json` / Element 色阶）统一是 `hsl(H S% L%)`（带透明度时 `hsl(… / a)`）；输入侧仍接受 `hex` 与 `rgb()`，用于预设、导入与旧版本保存的主题。
- **支持度是一等公民**：`adapter/types.ts` 的 manifest 为每个受控项标注 `native / approx / unsupported`，控制面板与导出据此提示「该体系的这个效果能否精确落地」。
- **加一套设计体系 = 加一个 adapter**：实现 `compile`（导出该体系的 CSS / 配置）与 `runtimeApply`（把 IR 写到沙箱根节点），声明自己的 token 词汇与支持度即可；`ThemeDoc`、校验、护栏、页面都不变。
- **同源推导暗色**：每套 token 的暗色块都由同一组种子生成，而非固定灰阶。

## 🤖 AI 对话与页面生成

侧栏切到「AI 对话」即为对话界面：上方消息流，底部输入区（Enter 发送、Shift+Enter 换行），每条助手回复带一张**动作卡片**。

- **意图路由**：`ai/chat.ts` 一轮返回结构化信封 `{ reply, intent, patch?, page? }`；`intent = theme | page | both | none`。改主题走 `sanitize.ts` 护栏，生成页面走「自定义」画布。
- **动作卡片**：主题 → 应用 / 夹取 / 对比度修正 / 拒绝明细；页面 → 区块清单 + 「打开自定义页 / 查看模板源码 / 清空页面 / 撤销本轮」。撤销用轮次快照（IR + 页面）回滚。
- **参考图输入**：输入框支持粘贴截图 / 拖入 / 选择文件（每条最多 4 张；最长边压到 1024px、JPEG 0.85 后再发送）。图片只随当前轮以 `image_url` 发送，历史里保留 `[参考图 ×N]` 文字标记；需要视觉模型（默认 `qwen3.8-flash` 已验证）。
- **多轮上下文**：最近 12 轮随 system prompt 一起发给模型；对话按框架分别持久化在 localStorage。
- **本地存储**：生成页存 `decink.v1.page.<framework>`，对话存 `decink.v1.chat.<framework>`，刷新与重开都在。
- **auto-fix**：沙箱编译失败会通过 `compileError` 回传 studio，自动带上错误信息再问一次（最多 2 轮）；仍失败则保留上一版并在卡片里标红。
- **未配置端点 = 提醒，不是 mock**：`ai/chat.ts` 在无端点且未显式开启回退时抛 `UnconfiguredError`，对话里只显示「未配置 AI 端点」提示与「打开设置」入口，绝不产出一份假的 patch 或页面。
- **离线规则引擎需显式开启**（持久化 `decink.v1.rules`，默认关）：开启后主题走 `nl-patch.ts`、页面走 `page-composer.ts`（登录 / 列表 / 表单 / 详情 / 仪表盘 / 商城 / 对话 / 定价 / 空白等蓝图 × `U*` / `el-*` 两套组件输出），并在对话顶部标注「回答来自关键词匹配与固定区块，不是模型生成」。

### ⚙️ 配置 AI 端点（直连 OpenAI 兼容）

打开 studio 后点顶部「设置」：

| 项 | 说明 |
|---|---|
| **Base URL** | 以 `/v1` 结尾，如 `https://api.openai.com/v1`；也可填 Ollama / vLLM / LM Studio 等本地端点 |
| **API Key** | 仅存浏览器 `localStorage`；本地端点可留空 |
| **模型** | 手填或点「测试连接」拉取 `/models` 列表后选择 |
| **温度** | 0~1 |

保存后，「AI 对话」把请求直接发到 `${baseUrl}/chat/completions`（优先 `response_format=json_object`，不支持时自动回退），返回的 patch 仍经过 `sanitize.ts` 白名单 / clamp / 对比度护栏，返回的页面模板只在沙箱内做模板编译。未配置时使用内置规则引擎。

> ⚠️ **安全提示**：key 存于前端仅适合本地 / 个人工具；共享或生产请改走服务端 BFF（§6.1）。浏览器直连要求目标端点允许 CORS。

## 📄 预制业务页面（视图切换）

顶栏中部有视图切换（分段控件，带图标）：组件墙 / 登录 / 仪表盘 / 客户管理 / AI 对话 / 资讯社区 / 购物车结算 / 定价 / 审批流 / **自定义**。页面只用 `--app-*` 语义令牌，切换任意框架时自动套用当前主题。每个页面都按真实业务页的密度搭建（布局、侧栏、筛选、卡片网格、评论、对比表等）。

每个页面自带交互与自动演示，受**顶栏「动画 / 重放」控制区**控制：开关关闭时禁用 CSS 过渡 / 动画并跳过自动演示；「重放」会重新挂载当前页面以重跑演示。

| 页面 | 自动演示要点 |
|---|---|
| 登录 | 逐字输入邮箱 → 提交 loading → 校验失败态（「重放」重跑） |
| 仪表盘 | 指标数字滚动 + 柱状图增长（「重放」重跑） |
| 列表 | 初始骨架屏加载、搜索防抖「搜索中」、空状态 |
| AI 对话 | 自动演示一次发送、打字三点指示、示例问题、回车发送 |
| 社区首页 | 发帖栏、信息流、配图、评论预览、点赞 / 转发、右侧热门话题与推荐关注、加载更多 |
| 电商 | 商城头部 + 搜索 + 购物车、Banner、分类筛选、排序、商品卡片网格（评分 / 划线价 / 加购），加入购物车计数与按钮反馈 |
| 定价 | 按月 / 按年切换、方案高亮、功能对比表、常见问题折叠 |
| 审批流 | 分步表单、附件区、确认勾选、成功态 |
| 自定义 | 默认空白画布，渲染 AI 生成的当前框架模板 |

## 🌍 多语言（i18n）

顶栏 🌐 下拉切换 **中文 / English**，选择持久化到 localStorage。文案集中在 `src/i18n/dict.ts`（`zh` / `en` 两份纯数据字典，React 沙箱也读它），`t(key, params?)` 做插值；字段名按 IR key 翻译（`control.<key>`），缺失时回退到 descriptor 标签；分组、预设主题、预设页标签同理。新增语言只需补一份字典。

> 预设业务页正文为示例数据，暂保持中文。

## ⚖️ 边界与取舍

**关于选型：能降低试错成本，但不能替你做决定。**

| ✅ 它解决的 | ❌ 它不解决的 |
|---|---|
| **主题与框架解耦**：切 adapter 时 IR 不变、只重渲染一次，选错框架的代价从「重做」变成「重渲染」 | **选型的真实分歧**：复杂组件质量、SSR 集成、a11y、体积、生态、独有 token——这些都不在 IR 的交集模型里 |
| **支持度可查**：`native / approx / unsupported` 把「该框架支不支持我要的效果」从踩坑变成读表 | **保真度不对齐会影响对比结论** ⚠️：Nuxt UI 目前是 CSS 变量模拟、`shadow` 标 `approx`，Element 是真组件渲染。两者对比只能算「仅主题维度可比」；要更可信，得先对齐两份 adapter 的保真度 |
| **同主题双框架对比**：Nuxt UI 与 Element Plus 在同一份 IR 下渲染，可直接对照 | **令牌可迁移 ≠ 页面可迁移** ⚠️：生成页是「当前框架的 SFC」，切框架需重生成。可迁移的是最便宜的那层 |

## 📁 项目结构

<details>
<summary>📂 展开完整目录树</summary>

```
index.html / preview.html / preview-element.html
                                 入口：宿主 studio 与预览沙箱（双框架）
src/
  core/
    ir.ts           ThemeDoc 类型 + defaults + diff/merge + sparse/resolve
    schema.ts       valibot schema（白名单键、范围、颜色校验：hsl / hex / rgb）
    contrast.ts     WCAG 对比度计算 + ensureContrast 自动回补
    color.ts        OKLCH/OKLab 换算、色阶 ramp、tint / alpha
    theme-derive.ts 种子 → 全套语义 token（on-color、文字阶梯、着色表面、投影性格、暗色）
    aliases.ts      `--app-*` 语义别名（两套 adapter 共用，预制页只消费这一层）
    path.ts         dotted-path get/set
    protocol.ts     postMessage 协议（带 PROTOCOL_VERSION）
  adapter/
    types.ts        ControlDescriptor / CapabilityManifest / ThemeAdapter
    index.ts        adapter 注册表（显式登记，顺序即框架选择器顺序；docs 构建也读它）
    nuxtui.ts       Nuxt UI manifest + compile + runtimeApply（--ui-*）
    element.ts      Element Plus manifest + compile + runtimeApply（--el-* + 色阶派生）
    prime.ts        PrimeVue manifest + compile + runtimeApply（--p-* + definePreset 导出）
    tdesign.ts      TDesign manifest + compile + runtimeApply（--td-* + 密度映射）
    shadcn.ts       shadcn-vue manifest + compile + runtimeApply（HSL 三元组）
    antd.ts         Ant Design Vue manifest + compile + runtimeApply（ConfigProvider token，经 core/theme-bridge）
    react-shadcn.ts shadcn/ui（React）：复用 shadcn.ts 的令牌与 runtimeApply，只换 id / 标签 / 沙箱入口
    react-antd.ts   Ant Design 5（React）：复用 antd.ts 的 token 计算，emitTheme 给 React ConfigProvider
  ai/
    sanitize.ts     不可信 patch → 合法稀疏 IR（白名单/clamp/对比度）
    nl-patch.ts     规则版 NL → patch（离线回退）
    chat.ts         对话编排：意图路由（theme / page / both）+ 结构化信封 + 离线回退
    page-composer.ts 规则版「当前框架页面」模板装配（离线回退，区块库 + 蓝图）
    kits/           每个框架的组件套件（button / tag / field / table / steps），composer 只表达意图；按 id 自动发现
    openai.ts       OpenAI 兼容客户端（chat/completions + models）
    remote-patch.ts 端点结构化输出 → patch（prompt 由 capabilities 生成）
  preview/
    main.ts         iframe 沙箱入口
    PreviewApp.vue  监听 postMessage 并 runtimeApply 到根节点
    page-context.ts 向「自定义」页注入生成模板（provide/inject）
    page-compiler.ts 运行时模板编译：<template>/<style> 提取、剥离 <script>、@vue/compiler-dom → render
    page-source.ts  SFC 拆解与大小上限（纯字符串处理，Vue 与 React 两个编译器共用）
    Gallery.vue     Nuxt UI 组件墙：7 个业务场景 26 个贴片（表单/好友/消息/搜索筛选/任务日程/交易/数据）
    ElementGallery.vue Element Plus 组件墙：同一套贴片，控件换成真实 el-*（size=small）
    PrimeGallery.vue / TdesignGallery.vue / ShadcnGallery.vue / AntdGallery.vue
                    同一套贴片语汇，控件换成对应库的真实组件
    main-prime.ts / main-tdesign.ts / main-shadcn.ts / main-antd.ts
                    各框架独立沙箱入口（库样式、插件注册、AntD ConfigProvider 包装）
    shadcn/index.ts 本地 shadcn 组件集（ScButton / ScInput / …），令牌驱动
    shadcn.css      shadcn HSL 令牌消费层
    blocks.css      贴片层样式：`.gt` 贴片框 + 场景微观件，整墙四列瀑布流（CSS multicol）
    presets/        预制业务页面：login / dashboard / list / chat / feed / shop / pricing / approval / custom
      meta.ts       PRESETS 元数据（host 与 preview 共用，不含组件）
      index.ts      id → 组件注册表
      CustomPreset.vue 「自定义」空白画布：编译并渲染 AI 生成的当前框架模板
      *.vue         各交互页面（自动演示受 animate 控制）
    presets.css     页面样式，全部基于 --app-* 语义令牌
    styles.css      沙箱基础样式 + `.u-*` 原语（--ui-* 变量驱动，供导出与自定义模板复用）
  preview-react/
    boot.tsx        React 沙箱公共入口：postMessage 协议 + runtimeApply + createRoot
    SandboxBoundary.tsx  渲染错误边界（对应 Vue 的 RenderBoundary.vue）
    page-compiler.tsx    同一棵模板 AST 解释成 React 元素（v-if / v-for / 插值）
    page-registry-{shadcn,antd}.tsx  标签名与 Vue 沙箱一致的组件注册表
    i18n.ts         只读 i18n/dict 的取词函数（不引入 vue / localStorage）
    main-shadcn.tsx / main-antd.tsx  两个 React 沙箱入口
    gallery/        React 组件墙（shadcn / antd）
    components/shadcn/   copy-in 组件集，类名与 shadcn.css 对齐
    components/antd-provider.tsx  订阅 theme-bridge 的 <ConfigProvider>
  i18n/
    dict.ts         纯数据字典（zh / en），宿主与两个 React 沙箱共用（无 vue / localStorage）
    index.ts        轻量封装：locale ref + t()/tControl + 切换与持久化
  host/
    main.ts / App.vue / store.ts
    themePresets.ts 18 套设计语言预设（movement / system / trend）
    icons.ts        宿主图标集（无依赖内联 SVG）
    zip.ts          导出打包
    ai-settings.ts  AI 端点配置（响应式 + localStorage 持久化）
    components/     ControlPanel / AiChat / AiPrompt / PreviewFrame / ExportDialog / SettingsDialog / Icon
    styles.css
```

</details>

## 🛠️ 技术栈

| 层 | 选型 |
|---|---|
| UI 框架 | [Vue 3](https://vuejs.org/)（`<script setup>`） |
| 构建 | [Vite 6](https://vitejs.dev/) |
| 语言 | [TypeScript 5.7](https://www.typescriptlang.org/) |
| 设计体系 | [@nuxt/ui v4](https://ui.nuxt.com/) · [element-plus v2](https://element-plus.org/) |
| 校验 | [valibot](https://valibot.dev/) |
| 模板编译 | `@vue/compiler-dom`（动态加载，独立 chunk） |

## 🤝 参与

MVP 阶段，[issue](https://github.com/karboom/decink/issues) 与 [PR](https://github.com/karboom/decink/pulls) 都欢迎。建议先开 issue 讨论改动范围，PR 保持单点变更；新增设计体系请参照「加一套设计体系 = 加一个 adapter」。

## 📄 License

[Apache-2.0](./LICENSE)

---

<p align="center">
  <sub>如果这个项目帮你节省了重复造轮子的时间，给个 ⭐ 是最好的鼓励。</sub>
</p>
