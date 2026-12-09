# marathon-calendar-miniapp

微信小程序：马拉松赛事日历、赛事倒计时与提醒。

![icon](./assets/logo/icon-144.png)

## 状态

工程骨架已就绪（v0.1.0）。页面为占位实现，赛事数据与业务逻辑尚未接入，见下方路线图。

## 本地开发

```sh
npm ci
```

1. 打开微信开发者工具 → 导入项目 → 选择本仓库**根目录**（`project.config.json` 已声明 `miniprogramRoot: miniprogram/`）。
2. AppID 先用「游客模式」即可（`project.config.json` 中是 `touristappid`）。拿到正式 AppID 后改该字段，并把本机私有配置写进 `project.private.config.json`（已 gitignore）。
3. 基础库建议 3.0.1 以上——项目默认使用 **Skyline 渲染引擎 + glass-easel 组件框架**，低版本会自动降级为 WebView。

## 工程校验

```sh
npm run verify        # typecheck + lint + format:check + 结构校验
npm run typecheck
npm run lint:fix
npm run format
npm run check:project # app.json / 页面四件套 / 组件引用 / tabBar 图标 / WXML 闭合
npm run build:tabbar  # 从 assets/tabbar/*.svg 生成 81×81 tabBar 图标（需 rsvg-convert）
```

`npm run check:project` 是为了弥补「CI 里没有开发者工具」这个缺口，详见 [docs/tech-stack.md](./docs/tech-stack.md)。

## 目录结构

```
miniprogram/
  app.{json,ts,wxss}          小程序入口
  sitemap.json
  assets/tabbar/              tabBar 图标（构建产物，源文件在 assets/tabbar/*.svg）
  components/app-nav-bar/     自定义导航栏（Skyline 不支持原生导航栏）
  pages/
    calendar/                 赛事日历（Tab 1）
    countdown/                我的倒计时（Tab 2）
    mine/                     我的（Tab 3）
    detail/                   赛事详情
  utils/date.ts               日期与剩余天数计算（纯函数）
  typings/                    全局类型
docs/
  decisions.md                决策日志
  tech-stack.md               技术选型决策
  data-sources/               赛事数据来源调研（Issue #2）
  design/                     信息架构、流程、页面规格、高保真截图（Issue #3）
    icon-spec.md              tabBar 图标规范
    screenshots/              高保真截图
prototype/index.html          可点击 HTML 原型（非生产代码，直开浏览器）
assets/logo/                  图标母版与品牌规范
scripts/check-project.mjs     工程结构校验
```

## 路线图

| Issue                                                                 | 内容                                         | 状态 |
| --------------------------------------------------------------------- | -------------------------------------------- | ---- |
| [#1](https://github.com/halil-pan/marathon-calendar-miniapp/issues/1) | 初始化微信小程序工程（最新官方技术栈）       | ✅   |
| [#2](https://github.com/halil-pan/marathon-calendar-miniapp/issues/2) | 调研马拉松赛事信息公开数据源并沉淀到 `docs/` | 🚧   |
| [#3](https://github.com/halil-pan/marathon-calendar-miniapp/issues/3) | 设计初版交互原型（日历 / 详情 / 倒计时）     | 🚧   |

## 原型

直接用浏览器打开 [`prototype/index.html`](./prototype/index.html)：3 个 tab 可点击，点赛事卡片进详情，点「加入倒计时」看联动，右上角可切「总览」看全部 6 屏。

## 下一步（待开 issue）

- 赛事数据接入：把 `docs/data-sources/` 的结论变成 `races.json` 构建产物
- 倒计时业务逻辑：`utils/date.ts` 已就绪，缺存储层与状态迁移
- 订阅消息提醒：需要服务端，当前无后端

## 文档

从 [docs/README.md](./docs/README.md) 开始。
