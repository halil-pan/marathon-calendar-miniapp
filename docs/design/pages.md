# 页面规格与组件拆分

供 Issue [#1](https://github.com/halil-pan/marathon-calendar-miniapp/issues/1) 的工程骨架逐页填充。尺寸按 375pt 宽换算（1pt ≈ 2rpx），Skyline 下 `view` 默认 block，`scroll-view` 必须写 `type`。

## 共用组件

| 组件             | 路径                        | 说明                                                                                                   |
| ---------------- | --------------------------- | ------------------------------------------------------------------------------------------------------ |
| `app-nav-bar`    | `components/app-nav-bar`    | 已有。自定义导航栏，`title` / `showBack`                                                               |
| `race-card`      | `components/race-card`      | 赛事卡片：日期块 + 标题 + 城市·距离 + 等级徽章。日历页、倒计时页、搜索结果共用                         |
| `level-badge`    | `components/level-badge`    | 等级徽章，`type: 'wa' \| 'caa'`，`level`。wa 用天空蓝，caa 用沙色                                      |
| `month-calendar` | `components/month-calendar` | 月历网格。`year` / `month` / `marks: string[]`（有赛事的日期），事件 `bind:select`、`bind:monthchange` |
| `empty-state`    | `components/empty-state`    | 空状态：`title` / `hint` / `actionText`，事件 `bind:action`                                            |
| `filter-sheet`   | `components/filter-sheet`   | 筛选浮层（`page-container` 或 `draggable-sheet`），四组多选，`bind:confirm`                            |

> Skyline 注意：`progress` 不支持 → 倒计时进度条用 `view` + 宽度百分比自绘；`scroll-view` 用 `type="list"`；行内文本只能 `text`，混排用 `span`。

---

## 1. 日历页 `pages/calendar/index`

**参数**：无（tab 页）

**结构**

```
<view class="page">
  <app-nav-bar title="赛事日历" />                     ← 或做成深色 hero
  <view class="hero">                                  深色渐变区
    <text class="hero__month">2026 年 12 月</text>
    <text class="hero__count">本月 12 场</text>
    <view class="hero__filters">…</view>               筛选 chips（横向 scroll-view）
  </view>
  <month-calendar />                                   白底卡片，圆角 24rpx，上浮 -32rpx
  <view class="list">
    <race-card wx:for />                               本月赛事，按日期升序
  </view>
  <empty-state wx:if="{{!races.length}}" />
  <filter-sheet />
</view>
```

**状态**

| 状态       | 表现                                        |
| ---------- | ------------------------------------------- |
| 正常       | hero + 月历 + 列表                          |
| 本月无赛事 | 月历保留，列表位置显示 `empty-state`        |
| 筛选无结果 | 列表显示「没有符合条件的赛事」+「清除筛选」 |

**交互**

- 月历左右滑动切月（`swiper` 或手势），切月后列表与 hero 计数同步，**列表回到顶部**。
- 点有赛事的日期 → 列表过滤为当天；再点同一日期 → 取消过滤。
- 点卡片 → `wx.navigateTo({ url: '/pages/detail/index?raceId=' + id })`。

**字段映射**：`startDate` → 日历标记 + 日期块；`name`；`city` + `country`；`distances`；`waLabel` / `caaLevel`。

---

## 2. 赛事详情 `pages/detail/index`

**参数**：`raceId`

```ts
onLoad(query: Record<string, string | undefined>) {
  const race = findRace(query.raceId)
  if (!race) { /* 渲染不存在态 */ }
}
```

**结构**

```
<view class="page">
  <app-nav-bar title="赛事详情" show-back />
  <view class="head">                    深色卡片
    <view class="head__badges"><level-badge wx:for /></view>
    <text class="head__name">广州马拉松</text>
    <text class="head__date">2026-12-20 周日</text>
    <view class="head__countdown">还有 11 天</view>
  </view>
  <view class="rows">                    信息行，label 左、值右
    城市 / 距离 / 报名时间 / 官网
  </view>
  <view class="footer">
    <button class="btn-primary">加入倒计时</button>
    <button class="btn-ghost">去官网核对</button>
    <text class="source">数据更新于 2026-12-09 · 来源：世界田联 / 中国田协</text>
  </view>
</view>
```

**信息行的缺失处理**（重要）

| 字段     | 有值                           | 无值         |
| -------- | ------------------------------ | ------------ |
| 城市     | `广东 广州`                    | `—`          |
| 报名时间 | `10-15 10:00 至 11-30`         | `以官网为准` |
| 官网     | 可点，跳 `web-view` 或复制链接 | `暂无`       |

**主按钮状态**：未加入 →「加入倒计时」；已加入 →「已在倒计时」+ 点击跳倒计时 Tab。

**为什么「去官网核对」是按钮而不是小字**：数据缺口是设计前提，把纠错路径做成一等公民，比藏一行脚注更诚实，也减少「你们数据错了」的投诉。

---

## 3. 倒计时 `pages/countdown/index`

**结构**

```
<view class="page">
  <app-nav-bar title="我的倒计时" />
  <view class="stats">  共 3 场 · 最近一场还有 11 天 </view>
  <scroll-view type="list" class="list">
    <race-card wx:for class="countdown-card">
      剩余天数大数字 + 赛事名 + 日期 + 置顶/删除
    </race-card>
  </scroll-view>
  <empty-state wx:if="{{!items.length}}" />
</view>
```

**卡片规格**

- 左侧：剩余天数，64rpx 数字 + 「天」小字，≤7 天时数字变天空蓝；
- 右侧：赛事名（1 行）+ 日期 + 等级徽章；
- 长按 → 操作菜单（置顶 / 删除）；同时提供显式按钮（长按不可发现，必须有可见入口）。

**排序**：`pinned` 优先，其次按目标日期升序；`finished` 折叠到「已结束」分组。

---

## 4. 我的 `pages/mine/index`

**结构**

```
<view class="page">
  <app-nav-bar title="我的" />
  <view class="group">
    订阅消息提醒      [switch]
  </view>
  <view class="group">
    数据更新于 2026-12-09
    数据来源：世界田联 / 中国田协 / 用户添加
    免责声明：信息仅供参考，以官方公告为准
  </view>
  <view class="group danger">
    清空我的倒计时
  </view>
  <text class="version">v0.1.0</text>
</view>
```

- 「清空」二次确认（`wx.showModal`），文案说明不可恢复。
- 订阅开关关闭时说明「关闭后只能在小程序内看到剩余天数，不会收到微信提醒」。

---

## 响应式与安全区

- 所有页面底部留 `env(safe-area-inset-bottom)` + tabBar 高度。
- 自定义导航栏高度：`statusBarHeight + 44`，从 `wx.getWindowInfo()` 读（已封装在 `app-nav-bar`）。
- 大屏（iPad）首版不做适配，只保证 375–430pt 内不错位。
