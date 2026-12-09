# 世界田联 World Athletics — 路跑标牌赛事

访问日期：2026-12-09

## 基本情况

| 项       | 内容                                                                                                                                                                                                 |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 站点     | https://worldathletics.org                                                                                                                                                                           |
| 相关页面 | `https://worldathletics.org/competitions/world-athletics-label-road-races`（标牌赛事介绍）<br>`https://worldathletics.org/competition/calendar-results`（赛历/成绩，支持 `?discipline=RoadRunning`） |
| 权威性   | 国际单项体育联合会，标牌（Label）是其官方认定                                                                                                                                                        |
| 覆盖     | 全球；**2026 赛季 341 场**标牌路跑赛事，其中**中国 52 场**（所有国家中最多）                                                                                                                         |
| 赛事等级 | `Platinum` / `Gold` / `Elite` / `Label` 四档                                                                                                                                                         |
| 更新频率 | 赛季制，全年陆续追加/调整；页面实时反映最新名单                                                                                                                                                      |
| 字段     | 赛事名称、举办地（含城市与国家）、国家代码、起止日期、项目（Road Running）、标牌等级、排名类别、是否有成绩/出发名单                                                                                  |
| 官网链接 | 赛历条目本身不含赛事官网 URL，只给出 WA 赛事 ID                                                                                                                                                      |

## 2026 赛季实测分布

抓取 2026-12-09 页面快照的统计结果：

| 维度       | 分布                                                |
| ---------- | --------------------------------------------------- |
| 总数       | 341                                                 |
| 等级       | Label 212 / Elite 68 / Gold 41 / Platinum 20        |
| 国家 Top 6 | CHN 52 / ESP 28 / USA 28 / THA 18 / BRA 17 / ITA 13 |
| 日期范围   | 2026-01-06 → 2026-12-31                             |

中国赛事等级分布：Platinum 4 / Gold 11 / Elite 17 / Label 20。

样本（可直接作为解析校验用例）：

| 日期       | 等级     | 名称                                   | 举办地          |
| ---------- | -------- | -------------------------------------- | --------------- |
| 2026-01-11 | Platinum | C&D Xiamen Marathon                    | Xiamen (CHN)    |
| 2026-01-18 | Gold     | Chang'an Automobile Chongqing Marathon | Chongqing (CHN) |
| 2026-03-15 | Platinum | Meishan Renshou Half Marathon          | Meishan (CHN)   |
| 2026-03-15 | Gold     | Shanghai Half Marathon                 | Shanghai (CHN)  |
| 2026-03-22 | Elite    | Bank of China Wuhan Marathon           | Wuhan (CHN)     |

样本记录原始形态：

```json
{
  "id": 7236068,
  "name": "40. OPTIMA Dreikönigslauf in Schwäbisch Hall",
  "venue": "Schwäbisch Hall (GER)",
  "country": "GER",
  "startDate": "2026-01-06",
  "endDate": "2026-01-06",
  "disciplines": "Road Running",
  "competitionSubgroup": "Label",
  "rankingCategory": "E",
  "hasResults": false,
  "hasApiResults": true
}
```

## 获取方式

**没有公开文档化的 REST API。** 页面是 Next.js + Apollo，数据以 GraphQL 结果缓存的形式内嵌在 HTML 的 `__NEXT_DATA__` 里：

```text
GET https://worldathletics.org/competitions/world-athletics-label-road-races
→ <script id="__NEXT_DATA__" type="application/json">
   props.apolloState.data["CalendarEvent:<id>"] = { __typename: "CalendarEvent", ... }
```

解析路径：`props.apolloState.data` 中所有 `__typename === "CalendarEvent"` 的条目。一次请求即可拿到整季名单（341 条），不需要翻页，也不需要执行 JS。

赛历页 `?discipline=RoadRunning` 走同样的结构，可作为「非标牌赛事」或「全部路跑赛事」的扩展入口。

## 合规

- `robots.txt`（2026-12-09）：

  ```
  User-agent: *
  Allow: /sitemap
  sitemap: https://worldathletics.org/sitemap/sitemapindex.xml
  Allow: /
  ```

  → 对通用爬虫**未设限制**，标牌赛事页不在任何 Disallow 内。

- 版权：站点内容版权归 World Athletics。收录**事实性字段**（赛事名、日期、地点、等级）风险较低，但**不要**复制赛事简介、新闻稿、图片。
- 建议：抓取频率按赛季（一年几次）而非每日；请求头带可识别的 UA 与联系方式；缓存快照，避免重复抓取。

## 稳定性

- 页面结构稳定（Next.js/Apollo 已使用多年），但 `__NEXT_DATA__` 的内部 key 命名不属于对外契约，改版时需要重跑解析。
- 数据本身有滞后：赛事日期调整后，WA 页面不一定第一时间更新。

## 结论

**主用**。首版直接导入 2026 赛季 341 场（含中国 52 场）作为结构化底稿，标牌等级直接映射到 App 内的等级标签（Platinum → 白金标，Gold → 金标，Elite → 精英标，Label → 标牌）。

局限：只覆盖「有标牌」的赛事，中国境内绝大多数赛事（含中国田协 A 类认证但未申请 WA 标牌的）不在其中，需要中国田协侧补齐。

## 复现

```sh
curl -sS --compressed -A "Mozilla/5.0 ..." \
  https://worldathletics.org/competitions/world-athletics-label-road-races -o wa.html
# 然后解析 <script id="__NEXT_DATA__"> 里的 props.apolloState.data
```
