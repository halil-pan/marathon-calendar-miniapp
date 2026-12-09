# 图标规范（tabBar）

> **状态：provisional。** hachure 的图标规范目前是占位——`guidelines/imagery.md` 全文只有一句「状态：待完善，图标风格尚未确认」，`assets/icons/` 也只有 README。所以这套规则是**从 hachure 已确认的部分推导出来的**，等 hachure 补齐图标章节后需要复核一遍。

## 来源链

```
hachure 0.3.0（colors: confirmed / imagery: pending）
  └─ harbor（主题与色板）
      └─ marathon-brand（本产品图标的家族规范）
          └─ 本文件（tabBar 线性图标）
```

所以这里只使用**已经在链上确认过的颜色**，没有引入体系外色值。

## 规则

| 项          | 值                                                       | 依据                                                |
| ----------- | -------------------------------------------------------- | --------------------------------------------------- |
| 画布        | `81 × 81` px 输出，内部用 `viewBox="0 0 24 24"` 网格绘制 | 微信 tabBar 推荐尺寸；24 网格便于复用通用图标       |
| 描边        | `1.8`（24 网格单位，输出后约 6.1px）                     | 家族图标描边 = 14px @1024，等比换算到 24 网格约 1.8 |
| 端点 / 连接 | `round` / `round`                                        | 与 logo 的圆头速度线一致                            |
| 安全区      | 绘制范围控制在 `3.2 – 20.8`                              | 保证 81px 下四周留白均匀，不贴边裁切                |
| 填充        | **只在「点」上使用**（如日历里的赛事日）                 | 线条保持线性，避免与家族插画的色块风格混淆          |
| 未选中色    | `#8FA3AF`（`--color-text-tertiary`）                     | harbor 中性色                                       |
| 选中色      | `#0B1624`（`--color-text`）                              | hachure `backgroundDark`，同时也是家族描边墨色      |
| 状态差异    | **只换颜色，不改点阵**                                   | 两个变体由同一份 SVG 替换颜色生成，避免手抄出错     |

`#38BDF8`（hachure accent）是**语义强调色**，留给赛事日圆点、等级徽章、tabBar 选中指示条，不用于图标描边——否则 3 个 tab 同时亮蓝，强调就失效了。

## 目录与命名

```
assets/tabbar/{name}.svg            源文件，描边写 currentColor
miniprogram/assets/tabbar/          生成物（入库，微信要求）
  {name}.png                        未选中
  {name}-active.png                 选中
```

## 生成

```sh
npm run build:tabbar
```

依赖 `rsvg-convert`（`brew install librsvg`）。脚本把 SVG 里的 `currentColor` 分别替换成两种颜色后各渲染一张，因此**改形状只需改 SVG 一处**。

新增一个 tab 图标的流程：

1. 在 24 网格上按上表规则画 `assets/tabbar/{name}.svg`（描边写 `currentColor`）；
2. `npm run build:tabbar`；
3. 在 `miniprogram/app.json` 的 `tabBar.list` 里补 `iconPath` / `selectedIconPath`；
4. `npm run verify` —— `check-project.mjs` 会校验图标文件是否真实存在。

![tabBar 图标：未选中 / 选中](../../assets/tabbar/preview.png)

## 现有图标

| 文件        | 语义     | 形状                                   |
| ----------- | -------- | -------------------------------------- |
| `calendar`  | 赛事日历 | 挂环日历 + 顶栏分隔线 + 一个实心赛事日 |
| `countdown` | 倒计时   | 秒表（表盘 + 表针 + 顶部按钮）         |
| `mine`      | 我的     | 头像圆 + 肩线                          |

## 待复核（等 hachure 补规范）

- 描边粗细是否需要按 hachure 最终定的「线条重量」调整；
- hachure 若定义了图标的**选中态填充**规则，这里要跟着改；
- 是否需要 2x/3x 变体（微信 tabBar 只吃 81×81，暂不需要）。
