# 文档

把一整年的马拉松赛历摊在月历上：哪天有比赛、什么时候开始报名、离自己的比赛还有几天。产品入口见 [README](../README.md)。

## 功能

- **月历视图**：按月看赛事分布，日期上有赛事标记。
- **赛事详情**：距离、赛事等级、报名窗口、官网链接。
- **我的倒计时**：目标赛事的剩余天数与进度，报名开始/截止与比赛日分开记。
- **提醒**：订阅消息在报名节点和比赛前触达。
- **手工赛事**：公开数据里没有的比赛可以自己加，避免日历出现空洞。

## 使用

尚未发布。工程骨架已经能用微信开发者工具导入本仓库**根目录**预览，基础库需 3.0.1 以上（项目使用 Skyline 渲染引擎 + glass-easel 组件框架，低版本会自动降级 WebView）。`project.config.json` 里是 `touristappid`，拿到正式 AppID 后改该字段。

想先看交互，用浏览器直接打开 [`prototype/index.html`](../prototype/index.html)：三个 tab 可点击，点赛事卡片进详情，点「加入倒计时」看联动。

## 状态

- v0.1.0：工程骨架与可点击原型完成，三个 tab 与赛事详情仍是占位实现。
- 赛事数据与倒计时业务逻辑尚未接入；订阅消息提醒需要服务端，目前没有后端。

## 开发

```sh
npm ci
npm run verify        # typecheck + lint + format:check + 结构校验
npm run check:project # app.json / 页面四件套 / 组件引用 / tabBar 图标 / WXML 闭合
```

技术选型见 [tech-stack.md](tech-stack.md)，决策日志见 [decisions.md](decisions.md)。

## 边界

- 赛事日期、报名时间与名额以赛事官方公告为准，日历只做汇集与提醒。
- 订阅消息依赖服务端与用户授权，纯本地版本收不到推送。

## 索引

本目录存放两类文档：**技术依据**（为什么这么选）与**设计依据**（为什么这么做）。

| 目录 / 文件                                                  | 内容                                   | 对应 Issue                                                            |
| ------------------------------------------------------------ | -------------------------------------- | --------------------------------------------------------------------- |
| [`tech-stack.md`](./tech-stack.md)                           | 技术选型与工程约定的决策记录           | [#1](https://github.com/halil-pan/marathon-calendar-miniapp/issues/1) |
| [`data-sources/`](./data-sources/)                           | 马拉松赛事信息公开数据源调研与合规结论 | [#2](https://github.com/halil-pan/marathon-calendar-miniapp/issues/2) |
| [`data-sources/data-model.md`](./data-sources/data-model.md) | 首版赛事库字段模型                     | [#2](https://github.com/halil-pan/marathon-calendar-miniapp/issues/2) |
| [`design/`](./design/)                                       | 信息架构、关键流程、页面规格与视觉规范 | [#3](https://github.com/halil-pan/marathon-calendar-miniapp/issues/3) |
| [`../prototype/`](../prototype/)                             | 可点击的 HTML 高保真原型（非生产代码） | [#3](https://github.com/halil-pan/marathon-calendar-miniapp/issues/3) |
| [`../assets/logo/`](../assets/logo/)                         | 小程序图标母版与品牌家族规范           | —                                                                     |

## 阅读顺序

1. 想改代码：`decisions.md` → `tech-stack.md` → 本文件
2. 想知道赛事数据从哪来：`data-sources/README.md` → 各来源文档
3. 想改界面：`design/README.md` → `design/ia.md` → 原型
