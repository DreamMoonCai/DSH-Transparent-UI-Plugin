# Driftglass

[English](README.en.md) | 中文

**给 DeepSeek Harness 桌面端与网页端的一层深海玻璃。** Driftglass 把界面变成浮在实时流体背景上的磨砂玻璃片，也可以换成你自己的图片或视频壁纸。它是一个插件：DSH 源码一行不改，一个开关就能回到原生界面。

<p align="center">
  <img alt="DSH 0.2.3-alpha.2" src="https://img.shields.io/badge/DSH-0.2.3--alpha.2-0f766e?style=flat-square">
  <img alt="版本 1.6.4" src="https://img.shields.io/badge/version-1.6.4-0b3b4a?style=flat-square">
  <img alt="AGPL-3.0 许可" src="https://img.shields.io/badge/license-AGPL--3.0-0f766e?style=flat-square">
  <img alt="Desktop 与 Web" src="https://img.shields.io/badge/platform-Desktop%20%2B%20Web-134e4a?style=flat-square">
  <a href="https://github.com/deepseek-ai/deepseek-harness"><img alt="powered by dsh" src="https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white"></a>
</p>

<p align="center">
  <img src="assets/gallery-dark.webp" alt="Driftglass 深色模式：悬浮玻璃侧栏和输入框浮在深青色流体背景上" width="100%">
</p>

*截图来自本项目的实际界面；DSH 自身文案跟随你的语言设置。*

Driftglass 是一个 fork 链的末端：[WYH66666666 的 Aqua v1.3.0](https://github.com/WYH66666666/DSH-Transparent-UI-Plugin) → [realhenrylan](https://github.com/realhenrylan/DSH-Transparent-UI-Plugin) 维护的 v1.5.0 → [本仓](https://github.com/DreamMoonCai/DSH-Transparent-UI-Plugin)。下面两张表分别说明这条链上的两段：第一张是本仓相对 v1.5.0 做了什么，第二张是 realhenrylan 相对原始 Aqua v1.3.0 做了什么。

## 相对 v1.5.0 的改动

本仓从 [realhenrylan/DSH-Transparent-UI-Plugin](https://github.com/realhenrylan/DSH-Transparent-UI-Plugin) 的 v1.5.0 分叉，把主题推到 DSH 0.2.3，并把「玻璃」从三块主面板补到界面上每一个还在用不透明色块的地方。

| 方面 | 相对 v1.5.0 基线 |
| --- | --- |
| **DSH 0.2.3** | 从 0.2.2-rc.1 适配到 0.2.3-alpha.2：dockkit 把 CSS Module 改名，右侧工作台的 seam 改为读 `data-dockkit-*` 属性；manifest 的 `engines.dsh` 提到 `>=0.2.3-alpha.2 <0.3.0-0`，并加了双向边界测试。 |
| **侧栏压感** | 左侧大卡片加入悬停倾斜。它的两个 `position: fixed` 标题栏按钮在按压期间被临时挂到 `<body>`，因此不会跟着卡片旋转错位；松开与归位在同一帧完成。 |
| **会话面板** | 环境卡片从两张拼图变成一张玻璃：共用一套材质、悬停用阴影表达按压而不是加 transform，右侧滚动条槽保留自己的宽度。 |
| **原生下拉框** | `<select>` 弹出层原本是系统白板。用 `appearance: base-select`（`@supports` 守卫）把它拉进页面，`::picker(select)`、`option`、`::checkmark` 套上同一套磨砂配方，展开时从 0.96 升起。 |
| **弹窗与浮层** | 设置面板、确认框、图片查看器加入悬浮玻璃；`role='menu'`、`role='listbox'`、popper 卡片、hover 卡片和 diff 预览都拿到同一档按压与材质。 |
| **标题与代码** | 工作台的选中标签从平灰块变玻璃；展开的「思考」行吸顶表头、对话里的代码块（含 shiki 行内背景与块头）、终端面板各自换成对应层级的玻璃。 |
| **面板内部** | 设置面板里的行、内嵌卡片、插件管理页、定时任务页、已编辑文件卡片、共享分段标签、修改说明卡片，都在自己的作用域里重新指向半透明 token。 |
| **滚动条** | 从中性墨色代替品牌蓝开始，加了顶光扫过的拇指与只在悬停时出现的槽；槽宽仍是宿主的 5px，因为别的表面拿它算内边距。 |
| **对话里的卡片** | 工具调用展开后的 diff / read / 终端块，以及悬停文件行弹出的对比预览，都换成二级玻璃；两侧的红绿底色保留但压到低浓度。 |
| **全屏面板** | 右侧工作台点全屏后，卡片让位（不裁剪、不留边距），并以 41 的层级压过顶栏与输入框的 8——面板的层级关在卡片里，所以要抬的是卡片；玻璃保留，底下的会话被模糊在 14px 之后。辉光与压感也改成量面板而不是量卡片，覆盖整页而不是只覆盖右栏那一列。 |
| **对比度修复** | 修掉了白字白底的工具提示、深色下看不见的开关滑块、被顶栏盖住的代码块表头、以及按压卡片时整列跳 5px 的横向滚动条。 |
| **正文里的小色块** | 行内代码 `像这样` 原本是 `neutral-50` 不透明暖灰加描边，工具调用底部那颗「查看」胶囊则铺画布色，两者都换成同族磨砂；查看胶囊的圆角、内边距、悬停才显形都留给宿主。 |
| **辉光铺满** | 辉光层本该 `inset: 0` 铺满，但主面板的 `.page > *` 给它钉了 `max-width: 960px`，光斑到中线就被切断、右侧鼠标落在盒外完全不亮；改成 `width: auto` 收回盒子，半径仍是原来的 180px。 |
| **任务条** | 输入框上方那条「任务 · 6 已完成 · 1 进行中」原本铺的是菜单族的 70% 白加菜单模糊，落在输入框自己的玻璃上就成了一块又一层浅色板。改成同一档卡片材质、同一道顶光、与下方融合 slab 对齐的肩部圆角；seam 用宿主的 `data-testid`，不走每次发版都会变的哈希类名。 |
| **压感不越界** | 按压的位移随面板宽度等比放大，宽面板会把边缘推出几十像素撞进 frame 的裁剪里，被切成直边。角度与缩放改为共用一份固定预算：小卡片保持原来的手感，宽面板按自身几何能承受的幅度缩小。 |
| **测试** | 7 个文件 52 项 → 42 个文件 391 项，覆盖每一条 seam、每一处配方的作用域，以及「关掉主题必须完全回到原生」这条不变式。 |

## 相对 v1.3.0 的改动

*以下是 realhenrylan 在 v1.5.0 里相对原始 Aqua v1.3.0 做的改动，原样保留。*

| 方面 | 相对 v1.3.0 基线 |
| --- | --- |
| **DSH 0.2.3-alpha.2** | 适配重做后的通用设置（入口排在字号大小之后）和右侧工作台，右侧面板也变成同款玻璃卡片；安装与主题切换路径有回归测试。 |
| **桌面背景** | 遮住流体/壁纸的不透明中栏没了：背景现在铺到悬浮卡片后面的页面边缘。 |
| **主面板** | 定时任务页和插件管理页加入悬浮卡片家族。插件页保留自己的滚动容器和稳定的滚动条槽。 |
| **壁纸** | 浅色和深色各自保存图片或视频，也各自有一套模糊、磨砂和亮度参数。 |
| **视频** | 切换主题和背景后视频仍能继续；过期的异步加载会被丢弃；已授权的文件可以替换；data-URL 兜底会保留视频格式。 |
| **Windows 窗口** | 标题栏按钮保持原位，会话文字避开悬浮标题区，侧栏不再倾斜。 |
| **字体与细节** | 中日韩衬线体配 Space Grotesk 拉丁字形、白色鼠标辉光、蓝色选中开关、斜杠命令弹层使用真实玻璃、侧栏玻璃与卡片对齐。 |
| **多窗口** | 主题、壁纸和环境装饰设置会在多个窗口之间同步。 |

## 两种布局，一种材质

<p align="center">
  <img src="assets/readme-modes.webp" alt="Mica 与兼容模式的对比图：Mica 使用悬浮卡片，兼容模式保留原生几何" width="100%">
</p>

在 **设置 → 通用 → 外观** 里即时切换，不需要重启。

| | Mica | 兼容模式 |
| --- | --- | --- |
| **布局** | 悬浮卡片：20px 圆角，外壳四周留 16px | 原生几何：不移动面板，不加新内边距 |
| **材质** | 在背景上套完整的磨砂玻璃配方 | 把玻璃令牌应用到原生布局 |
| **覆盖** | 顶栏、侧栏、输入框 + 统计行、轨迹视图，以及三块主面板 | 卡片、菜单、气泡、浮层、Toast、设置面板和第三方插件界面 |
| **附加** | 悬停下压和鼠标辉光 | 菜单、卡片、气泡、浮层和面板上的保守模糊 |

Mica 是完整效果；兼容模式是布局敏感时的退路，也适合那些依赖原生外壳的插件。

## 一套卡片语言

<p align="center">
  <img src="assets/readme-panels.webp" alt="对话、定时任务和插件三块面板共用同一套圆角玻璃卡片配方" width="100%">
</p>

三块主面板共用一套配方：**20px 圆角、16px 内缩、发丝边框、顶部内高光、柔和投影，以及背景模糊**。

- **对话** — 顶栏、侧栏、输入框 + 统计行和轨迹视图作为同一族悬浮。
- **定时任务** — 列表和详情放在同一张玻璃片里；内部的详情和保存栏变透明，整张卡片读起来是一个表面。
- **插件** — 插件管理页也用同一张卡片。它有自己的滚动容器，保留 `overflow: auto` 和 `scrollbar-gutter: stable`，既不会把内容裁在折线以下，也不会在滚动条出现时让内容列跳动。

## 玻璃背后的房间

<p align="center">
  <img src="assets/readme-backdrop.webp" alt="背景设置卡片：浅色图片槽和深色视频槽，以及图片模糊、磨砂、亮度和视频亮度" width="100%">
</p>

默认背景是一块**实时流体着色器**，带色调和颜色深浅控制。想换成自己的房间，就切到**壁纸**：

- 浅色和深色各自保存自己的图片或视频，也各自有一套旋钮。
- 图片壁纸有**模糊**和**磨砂**；视频有**模糊**和**亮度**。
- 视频使用原生解码、循环播放、铺满页面，并自动压暗，保证文字可读。
- 某个方案没有壁纸时会回落到流体背景。切换外观会立刻换背景，正在绘制页面的那个槽会标为**使用中**。
- 升级后的第一次运行，会把已有壁纸一次性播种到两个方案槽里，所以在你把它们分开之前，观感不变。
- 删除正在使用的槽里的媒体，也会把背景切回流体质感。

Chromium 可以记住视频文件的授权；其他浏览器会回落到本地存储的副本。背景亮度跟随解析后的方案：深色模式从 50 往下压到 0，浅色模式从 50 往上提到 100，50 保持不变。

## 观感

<p align="center">
  <img src="assets/gallery-workbench.webp" alt="Driftglass 全屏工作台：GitHub 面板铺满整页，玻璃层级压在顶栏与输入框之上" width="100%">
</p>

*右侧工作台全屏：面板占满右侧整页，玻璃排在顶栏和输入框之上，会话被模糊在 14px 之后。*

<p align="center">
  <img src="assets/gallery-light.webp" alt="Driftglass 浅色模式，配淡青色流体背景" width="100%">
</p>

*浅色模式沿用深色模式的材质与几何，只是填充更亮，背景是淡青色流体。*

输入框和统计行共用同一片玻璃，分隔线正好落在圆角边缘上，而不是把两种不同的模糊切成两半。

## 全部能力

| 功能 | 你会得到什么 |
| --- | --- |
| **两种模式** | Mica 是悬浮卡片布局；兼容模式保留原生几何，只套通用玻璃。 |
| **背景工作室** | 流体着色器、图片壁纸或视频壁纸——按方案保存媒体，旋钮各自独立。 |
| **到处是玻璃** | 菜单、右键菜单、卡片、气泡、浮层、Toast 和设置面板。 |
| **深海氛围** | 粒子鲸鱼（deepseek.com/harness 引擎的 2D 移植）、小鱼和气泡、交互网格、柔和的页面边缘渐隐，以及深色模式下的光泽 Harness 徽章。 |
| **光标与动效** | 悬浮面板上的白色鼠标辉光和悬停下压；尊重焦点环、文本选择和 `prefers-reduced-motion`。 |
| **字体** | 拉丁字母和数字用 Space Grotesk，正文与展示用中日韩衬线体（Noto Serif SC、Songti/STSong、SimSun），标题和会话树用衬线，圆角语言为 14/10/8px。 |
| **一个开关** | 关掉主题就回到原生界面；卸载插件会一起移除注入层。 |
| **多窗口** | 打开多个窗口时设置保持同步。 |
| **有测试** | 42 个文件共 391 项检查：包契约、外观、背景、面板、壁纸选择、悬浮卡片、对话里的块卡片、终端与代码块、全屏面板。 |

## 控件

全部在 **设置 → 通用 → 外观 → 玻璃主题** 下。括号里是默认值；壁纸旋钮在设置媒体后出现。

| 分组 | 控件 |
| --- | --- |
| **材质** | 模式：Mica / 兼容模式 · 玻璃模糊度 0–40px（20） · 磨砂度 0–100%（7）——模糊和磨砂只在 Mica 下出现 |
| **背景** | 流体 / 壁纸 · 色调 0–360°（320） · 颜色深浅 0–100%（25） · 背景亮度：深色 0–50 / 浅色 50–100（50） |
| **壁纸** | 每个方案一个槽 · 图片或视频 · 图片模糊 0–40px、磨砂 0–100% · 视频模糊 0–40px、亮度 0–100% · 删除 · 为空时回落到流体 |
| **环境装饰** | 粒子鲸鱼 · 小鱼 · 网状交互——默认全开 |
| **悬停** | 鼠标辉光 · 悬停下压——默认全开，仅 Mica |

## 安装

### 要求

- **DSH 0.2.3-alpha.2 或更高，但低于 0.3.0**（manifest 声明 `>=0.2.3-alpha.2 <0.3.0-0`），桌面端或网页端。已在 0.2.3-alpha.2 上验证安装。
- 用户机器不需要构建工具：编译好的客户端已提交在 `lib/`。
- 只有开发才需要 Node.js 24。

### 从 DSH 安装

1. 如果同一个 profile 里还装着旧的 `dsh-aqua-glass-henry` 包，先移除，避免两个主题打架。
2. 打开 **插件管理 → 添加插件**。
3. 输入来源：

```text
github:DreamMoonCai/DSH-Transparent-UI-Plugin#main
```

4. 重启 DSH。
5. 打开 **设置 → 通用 → 外观**，找到**玻璃主题**并开启。

包名是 `dsh-driftglass`。它没有发布到 npm，请用上面的 GitHub 来源安装。来源跟踪 `main`，会安装当前构建；需要冻结版本时，换成 tag 或 commit SHA。主题设置沿用原来的存储键，旧配置的观感会保留。

### 从命令行安装

使用从 DSH 桌面托盘打开的终端：

```sh
dsh plugin --profile desktop add github:DreamMoonCai/DSH-Transparent-UI-Plugin#main
```

网页端把 `desktop` 换成 `web`。

### 从发布包安装

不需要 git，也不需要 Node.js。两个文件都在 Releases 里：

```sh
# Windows：下载后直接跑，它会取最新 release、装包并登记 bundle
powershell -ExecutionPolicy Bypass -Command "Invoke-WebRequest 'https://github.com/DreamMoonCai/DSH-Transparent-UI-Plugin/releases/latest/download/install.ps1' -OutFile install.ps1; .\install.ps1 -Profile desktop"
```

也可以只下 `dsh-driftglass.tgz`，在 profile 目录里 `pnpm add <该文件>`，再把 `dsh-driftglass` 写进 `dsh.profile.bundles`。`install.ps1` 做的就是这两步。

`dsh-driftglass` 声明了 `dsh.bundle.patch`，只装依赖不会生效——profile 必须把它列进 `dsh.profile.bundles`，它的补丁层才会被组合进来。

### 更新与卸载

重装同一来源并重启 DSH 即可更新。保留 `#main` 就跟随分支；需要冻结版本时固定 tag 或 commit SHA。卸载时先关掉主题，再从**插件管理**移除插件；注入的图层和 CSS 会一起消失。

## 使用

打开 **设置 → 通用 → 外观**。总开关在**玻璃主题**下，主题关闭时仍然可见，所以随时能再打开。

- **模式**改变布局处理；**背景**选择流体或壁纸。
- **壁纸**有独立的浅色和深色区块。正在绘制页面的区块会标为**使用中**；编辑任一块，然后选择图片或视频。
- 如果重载后视频没有开始播放，点一次**选择视频**——宿主需要重新授权文件。
- 如果装了主题却看不到，先检查总开关，再考虑重装。

## 兼容性

| | |
| --- | --- |
| **DSH** | 0.2.3-alpha.2 或更高，低于 0.3.0（`>=0.2.3-alpha.2 <0.3.0-0`） |
| **宿主** | 桌面端和网页端 |
| **浏览器** | 视频壁纸推荐 Chromium；其他浏览器回落到存储副本 |
| **其他插件** | 兼容模式会把玻璃材质扩展到第三方界面 |
| **注意事项** | DSH 的 DOM 变化仍可能移动稳定钩子。主题尽量使用最稳定的接缝，但另一个 DSH 版本可能仍需要适配 |

## 开发

Node.js 24：

```sh
npm install
npm run build   # tsdown + 声明文件
npm run lint    # tsc --noEmit
npm test        # node:test + Vitest
```

编译产物 `lib/` 已提交，所以从 GitHub 安装时不会在用户机器上编译。

快速索引：

- `src/client/theme-layer.ts` —— 状态、生命周期、文档属性、CSS 变量。
- `src/client/aqua.module.css` —— 主题层与面板配方（内部 Aqua 命名空间为兼容保留）。
- `src/client/AquaAppearanceRow.tsx` —— 设置行、按方案保存的壁纸区块和壁纸控件。
- `src/client/wallpaper-store.ts` —— 按方案保存媒体。
- `tests/` —— 包检查，以及外观、背景、面板、壁纸选择和 Windows 窗口的 Vitest 覆盖。

## 致谢

Driftglass 基于 [WYH66666666](https://github.com/WYH66666666/DSH-Transparent-UI-Plugin) 制作的原创 **Aqua** 主题及其 **v1.3.0 基线**。项目由 [realhenrylan](https://github.com/realhenrylan) 维护。DeepSeek Harness 和粒子鲸鱼设计归 DeepSeek 所有。本项目与 DeepSeek 没有隶属关系。

## 许可

[AGPL-3.0](LICENSE)，继承自原仓库。
