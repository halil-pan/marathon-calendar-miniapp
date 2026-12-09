# 开放数据

访问日期：2026-12-09

## Wikidata

| 项          | 结果                                                                                   |
| ----------- | -------------------------------------------------------------------------------------- |
| 站点        | https://www.wikidata.org                                                               |
| SPARQL 端点 | `https://query.wikidata.org/sparql`，`format=json`，可用（无需 key，建议遵守 UA 政策） |
| 实体查询    | `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=...`                |
| 许可        | **CC0**（可自由使用，无需署名）                                                        |

实测：

| 查询                         | 结果                                                                                                                                 |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| 上海马拉松                   | `Q2276923`，标签 `Shanghai Marathon` / `上海马拉松`，描述 _marathon running race held in Shanghai, China_                            |
| 该实体 claims 数             | **6 条**，`P31=Q40244`（marathon）、`P17=Q148`（中国）、`P276=Q8686`（上海）                                                         |
| 是否有赛事日期 `P585`        | **无**                                                                                                                               |
| 中国境内 `P31=Q40244` 的赛事 | **8 条**：杭州国际马拉松、澳門國際馬拉松、重庆国际女子半程马拉松、北京马拉松、厦门国际马拉松、上海马拉松、长城马拉松、大连国际马拉松 |

**判断**：Wikidata 的赛事条目**没有届次日期**（每届比赛是独立条目，实际几乎未被录入），覆盖也只有 8 条中国赛事。

→ **不能作为日历数据源**，但很适合作为**实体锚点**：

- 用 `QID` 做跨源去重（同一个赛事在 WA / 田协 / AIMS 里名称不同，QID 是唯一稳定标识）；
- 提供多语言名称（zh/en/ja…），做国际赛事的中文名；
- 提供 `P17`（国家）/`P276`（地点）做地理归类。

## Wikipedia / 维基百科

- 单赛事条目里通常有「历届冠军」「历届日期」表格，但格式是 wiki 模板，需要解析 wikitext。
- 许可 CC BY-SA：**转载内容必须署名**，不能只抄文本。
- 数据滞后明显，且只覆盖知名赛事。

→ **不采用**（可作为人工补全赛事历史背景时的参考）。

## 其他候选（已排除）

| 源                         | 为什么排除                                                                |
| -------------------------- | ------------------------------------------------------------------------- |
| OpenStreetMap              | 有马拉松路线（relation）但无赛历，是「路线」不是「赛事」                  |
| RunSignup / RaceRoster API | 美国向，需申请 key，中国赛事几乎为零                                      |
| Strava segments            | 无赛事元数据                                                              |
| 各地方体育局官网 / 公众号  | 高度分散，格式各异，只能人工摘录；作为「用户自定义 + 人工补录」的兜底来源 |
| 中国马拉松平台             | JS 挑战，不可采集，见 [`china-athletics.md`](./china-athletics.md)        |

## 结论

**仅 Wikidata 用于实体锚点**（QID 关联与多语言名称），其余不引入。赛事日历的事实数据仍来自世界田联（主）与中国田协（辅）。

## 复现

```sh
# 实体查询
curl -sS -G "https://www.wikidata.org/w/api.php" \
  --data-urlencode "action=wbsearchentities" --data-urlencode "search=Shanghai Marathon" \
  --data-urlencode "language=en" --data-urlencode "format=json"

# 实体数据
curl -sS "https://www.wikidata.org/wiki/Special:EntityData/Q2276923.json" | head -c 500

# SPARQL：中国境内马拉松赛事
curl -sS -G "https://query.wikidata.org/sparql" \
  --data-urlencode "format=json" \
  --data-urlencode 'query=SELECT ?item ?itemLabel WHERE { ?item wdt:P31 wd:Q40244 ; wdt:P17 wd:Q148 . SERVICE wikibase:label { bd:serviceParam wikibase:language "zh,en" } } LIMIT 200' \
  -A "marathon-calendar/0.1 (research)"
```
