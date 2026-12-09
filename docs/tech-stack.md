# 技术选型与工程约定

记录于 2026-12，依据为微信官方文档（`developers.weixin.qq.com`）与 `npm` 上的实际可用版本。
每条决策都写了**为什么**和**代价**，改之前先读一遍。

## 1. 渲染引擎：Skyline + glass-easel（默认开启）

```json
"renderer": "skyline",
"componentFramework": "glass-easel",
"rendererOptions": {
  "skyline": {
    "defaultDisplayBlock": true,
    "defaultContentBox": true,
    "tagNameStyleIsolation": "legacy",
    "disableABTest": true,
    "sdkVersionBegin": "3.0.1",
    "sdkVersionEnd": "15.255.255"
  }
}
```

**为什么**：日历页要做月份连续滑动、赛事卡片联动、倒计时进度动画，Skyline 的 worklet 动画与手势系统在真机上明显更稳（官方性能对比也把长列表/动画列为优势项）。`glass-easel` 是官方新版组件框架，`lazyCodeLoading: requiredComponents` 让首屏只注入用到的组件。

**代价与约束**（写代码前必须知道）：

- **不能用原生导航栏**，只能自定义导航栏 → 已封装 `components/app-nav-bar`，全局 `navigationStyle: custom`。
- `scroll-view` **必须指定 `type`**（`list` / `custom` / `nested`），不写会按错误模式渲染。
- 行内文本只能用 `text`（混排用 `span`）；`progress` 组件**不支持**，进度条要自己用 view 画。
- 与 WebView 的差异见官方「支持与差异」页；低版本基础库会自动降级到 WebView 渲染。
- `disableABTest: true` 表示不走 We 分析的灰度实验，**上线前**要自己确认版本覆盖策略（官方文档「发布上线」一节）。

**什么时候该放弃 Skyline**：如果后续发现大量依赖 `web-view` / `movable-view` / `editor`，或者团队无法接受自定义导航栏，就把 `app.json` 的 `renderer` 改回 `webview`——样式是按标准 CSS 子集写的，切回去基本不用改。

## 2. 语言与类型

- TypeScript，`strict: true`，`noUnusedLocals` / `noUnusedParameters` 全开。
- 类型来源 `miniprogram-api-typings`（`tsconfig.types`），不手写 `wx` 的声明。
- **TypeScript 锁在 5.9.x**：`typescript-eslint@8` 的 peer 约束是 `<6.1.0`，而 npm 上的 `typescript@latest` 已经是 7.x。升级前先确认 `typescript-eslint` 支持。
- `tsconfig` 只做**类型检查**（`noEmit: true`），实际转译由开发者工具的 `useCompilerPlugins: ["typescript"]` 完成。

## 3. 代码质量三件套

| 工具                              | 覆盖                             | 说明 |
| --------------------------------- | -------------------------------- | ---- |
| `tsc --noEmit`                    | `.ts`                            | 类型 |
| ESLint 10 + `typescript-eslint` 8 | `.ts` / `.mjs`                   | 逻辑 |
| Prettier 3                        | `.ts` / `.json` / `.md` / `.yml` | 格式 |

**没有引入 Stylelint**：WXSS 不是标准 CSS（`rpx`、`@import` 语义、Skyline 的样式子集），需要额外的 custom syntax 才能校验，收益低于维护成本。样式一致性靠 `app.wxss` 里的设计令牌（CSS 变量）约束，见第 5 节。

WXML 同样没有官方 lint 工具，因此用 `scripts/check-project.mjs` 兜底（见第 4 节）。

## 4. `npm run check:project`：不打开 IDE 也能抓的错

微信开发者工具的真实编译需要 AppID + GUI，CI 跑不了。这个脚本覆盖不依赖 IDE 的四类错误：

1. 所有 `.json` 合法性
2. `app.json.pages` 中每个页面的 `.ts/.js` + `.json` + `.wxml` + `.wxss` 是否齐备
3. `usingComponents` 引用的组件是否存在，且自身声明 `"component": true`
4. WXML 标签闭合、WXSS 花括号配对

外加 Skyline 相关的配置约束（`navigationStyle: custom`、`disableABTest`、`sdkVersionEnd`）。

`npm run verify` = typecheck + lint + format:check + check:project，CI 跑的就是这一条。

## 5. 设计令牌

`miniprogram/app.wxss` 的 `page` 选择器里定义了颜色、字号、间距、圆角变量，取值来自 `assets/logo/` 里图标的品牌规范：

- 深海底色 `#0B1624` / `#16465F`
- 强调色天空蓝 `#38BDF8`（`#0EA5E9` 为按压/深色态）
- 沙色 `#E0C28F`（辅助强调，用于地点标记一类元素）

新增颜色前先在原型 `docs/design/` 里确认，不要在页面里写死色值。

## 6. AppID 与本地开发

`project.config.json` 里写的是 `touristappid`（游客模式），用于不申请 AppID 时本地预览。

**已知限制**：当前版本的开发者工具 CLI（`cli open` / `cli auto`）会校验 AppID，`touristappid` 会被拒（`APPID_ERROR: 不存在此 AppID`）。也就是说：

- **GUI 里导入项目**可以正常用游客模式编译预览；
- **命令行/CI 自动化（`miniprogram-automator`、`miniprogram-ci` 上传预览）需要真实 AppID**。

拿到正式 AppID 后：

1. 改 `project.config.json` 的 `appid`；
2. 本机的私有配置写进 `project.private.config.json`（已 gitignore），不要提交；
3. 上传/预览所需的私钥不要进仓库，走 GitHub Actions Secrets。

## 7. 未做但已知要做的事

- 单元测试框架（如 `vitest` 跑纯函数 `utils/`）——目前 `utils/date.ts` 是纯函数，加测试成本很低；
- `miniprogram-ci` 上传流水线（依赖真实 AppID 与私钥）；
- 订阅消息模板与后端（当前所有数据均为本地存储，无服务端）。
