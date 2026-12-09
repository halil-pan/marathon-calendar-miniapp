# 文档索引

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

1. 想改代码：`decisions.md` → `tech-stack.md` → `README.md`
2. 想知道赛事数据从哪来：`data-sources/README.md` → 各来源文档
3. 想改界面：`design/README.md` → `design/ia.md` → 原型
