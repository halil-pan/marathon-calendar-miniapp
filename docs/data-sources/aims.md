# AIMS — 国际马拉松及路跑协会

访问日期：2026-12-09

## 基本情况

| 项       | 内容                                                                                                                   |
| -------- | ---------------------------------------------------------------------------------------------------------------------- |
| 站点     | https://aims-worldrunning.org                                                                                          |
| 日历页   | `https://aims-worldrunning.org/calendar.html`（标题：_Official calendar of member races, December 2026 – March 2028_） |
| 订阅源   | **`webcal://aims-worldrunning.org/events.ics`**（对应 `https://aims-worldrunning.org/events.ics`）                     |
| 权威性   | 协会成员赛事名录，非官方认定机构，但成员赛事含金量高                                                                   |
| 覆盖     | 全球 399 场（2026-12 ~ 2028-03 为主，另有少量远期条目到 2031-04）                                                      |
| 中国覆盖 | **仅 6 场**（广州、厦门、大连、长城、兰州、深圳马拉松）                                                                |
| 更新频率 | 每日（.ics 的 `DTSTAMP` 为 20261207T122815，`LAST-MODIFIED` 逐条更新）                                                 |
| 官网链接 | **有**，`.ics` 的 `URL` 字段直接给出赛事官网                                                                           |

## `.ics` 实测

| 项         | 结果                                                                                       |
| ---------- | ------------------------------------------------------------------------------------------ |
| 响应       | `200`，`text/calendar`，359,047 字节                                                       |
| 条目数     | `BEGIN:VEVENT` × **399**                                                                   |
| 生成器     | `PRODID:iCalendar-Ruby`，`VERSION:2.0`                                                     |
| 字段完整度 | `SUMMARY` / `DTSTART` / `DTEND` / `LOCATION` / `URL` / `DESCRIPTION` 均 399 条，**无缺项** |
| 年份分布   | 2026: 29 / 2027: 328 / 2028: 31 / 2029: 7 / 2030: 3 / 2031: 1                              |
| 地点 Top 5 | India 25 / Bangladesh 18 / Italy 16 / Thailand 14 / Greece 13                              |
| 距离类型   | 页面键：M 马拉松、H 半马、R 路跑、U 超马、C AIMS 儿童系列                                  |

样本（中国）：

```text
DTSTART:20261220
DTEND:20261220
LOCATION:China
SUMMARY: Guangzhou Marathon
URL:www.guangzhou-marathon.com
UID:aims-worldrunning.org-7025
```

注意 `URL` 字段**格式不统一**：有的是 `www.guangzhou-marathon.com`（缺 scheme），有的是 `https://www.xmim.org/`。入库前要规范化。

`DESCRIPTION` 里塞的是赛事总监联系方式与免责声明，含邮箱电话，**不要原样展示或存储**（个人信息）。

## 获取方式

两条路：

1. **`.ics`（推荐做技术验证）**：标准 iCalendar，`curl` 一次拿全量，无分页、无 JS。
2. **`calendar.html`**：服务端渲染的 HTML 日历，723 个 `races/{id}.html` 链接，可按 `.ics` 交叉校验。

`.ics` 的日期粒度只到「天」（`DTSTART;VALUE=DATE` 风格 `20261208`），与小程序需求正好匹配。

## 合规（关键风险）

`robots.txt`（原文摘录）：

```
User-agent: *
Disallow: /downloads
Disallow: /events
Disallow: /my-books
Disallow: /members
Disallow: /footprints
Disallow: /symposium

User-agent: SemrushBot
Disallow: /
...（另封禁 bingbot / Baiduspider / Mail.RU_Bot / Wget / curl / magpie-crawler / woorankreview / DotBot / YaK / AhrefsBot / AspiegelBot / YandexBot）
```

**问题：`Disallow: /events` 是前缀匹配，同样覆盖 `/events.ics`。** 也就是说：

- 站点自己在页面上邀请用户「把 `webcal://aims-worldrunning.org/events.ics` 加到日历 App」——面向**人类用户订阅**；
- 但 robots 同时把 `/events*` 排除在爬虫之外——**面向自动化抓取是不欢迎的**；
- 且它显式封禁了 `curl` 与 `Wget` 的 UA。

因此判定：**不要把 `.ics` 当生产环境的数据管道**。

可行做法按优先级：

1. 给 AIMS 发邮件说明用途，申请书面许可（最干净）；
2. 只把它当**人工核对的参考源**，用于校验我们从世界田联导入的赛事日期；
3. 若最终上线使用，必须在「数据来源」页署名 AIMS 并链接回原站。

## 稳定性

- `.ics` 由固定站点生成，多年稳定，`UID` 形如 `aims-worldrunning.org-7025`，可直接做幂等主键。
- `LOCATION` 是国名（英文），没有城市字段；城市要从 `SUMMARY` 或赛事详情页提取。
- 中国赛事只有 6 场 → **不能作为中国赛事的数据源**。

## 结论

**备用 / 交叉校验**。技术上是最省事的结构化源（标准 `.ics` + 官网 URL），但中国覆盖太薄，且 robots 与订阅入口存在冲突，需先取得许可。

## 复现

```sh
UA="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 ..."
curl -sS --compressed -A "$UA" https://aims-worldrunning.org/events.ics -o events.ics
grep -c '^BEGIN:VEVENT' events.ics          # → 399
grep -c 'LOCATION:China' events.ics         # → 6
curl -sS --compressed -A "$UA" https://aims-worldrunning.org/robots.txt
```
