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

---

## 如何申请许可

### 先弄清楚：AIMS 是什么

**AIMS = Association of International Marathons and Distance Races**（国际马拉松及路跑协会），1982 年成立，总部在**雅典奥林匹克体育中心**。它不是一个发牌机构，而是一个**赛事组织者协会**：

- 成员是**赛事本身**（400+ 场，全球），不是跑者；
- 做的事：维护成员名录与赛历、办世界大会、发季刊《Distance Running》、给赛事提供丈量/计时等技术标准与认证；
- 它**不**认定赛事等级（那是世界田联的 Label），也**不**管报名。

所以对本项目的价值只有一条：**它手里有一份「成员赛事的官方日历」**，而且这份日历直接提供标准 iCalendar 订阅。

### 联系谁（2026-12-09 实测）

| 角色                                | 人          | 邮箱                                     |
| ----------------------------------- | ----------- | ---------------------------------------- |
| General Secretary（秘书长，决策人） | Renna Nelis | `generalsecretary@aims-worldrunning.org` |
| Communications（网站与刊物负责人）  | Gary Friar  | `gary@distancerunning.co.uk`             |

地址：AIMS Headquarters, OACA Olympic Complex, Av Spyros Louis, Athens, Greece。站点由 Distance Running Limited 维护（`aims-worldrunning.org/contact-us.html`）。

### 谈判筹码：他们自己邀请订阅

AIMS 在首页、日历页、联系页三处都写着：

> You can subscribe to the AIMS calendar in your calendaring application of choice… Simply add `webcal://aims-worldrunning.org/events.ics` to your calendar app.

也就是说**面向个人用户订阅是明确鼓励的**。你要做的不是「要一个特权」，而是说明「我们是一个第三方应用，需要以程序化方式读取这个已公开的订阅源」，把灰色地带变成白纸黑字。

### 申请邮件要讲清楚的 5 件事

谈到这类数据授权，对方真正关心的是这几条，邮件里一次性说清，往返次数最少：

1. **读什么**：只读 `events.ics`（或 `calendar.html`），不读 `/downloads`、`/members` 等 Disallow 路径；
2. **存什么**：只存事实字段（赛事名、日期、国别、官网 URL），**不复制**描述、图片、联系方式（`.ics` 的 `DESCRIPTION` 里有个人邮箱电话，明确声明会丢弃）；
3. **怎么用**：免费提供给跑者查看赛历与设置倒计时；**不卖数据、不做报名代理**；
4. **怎么署名**：App 内「数据来源」页标注 AIMS 并回链 `aims-worldrunning.org`，每次抓取的快照注明抓取时间；
5. **频率与退路**：赛季级频率（每年几次，不日抓），请求头带可识别 UA 与联系方式；若被拒，承诺立即停止并删除已存数据。

### 邮件模板

```text
To: generalsecretary@aims-worldrunning.org
Cc: gary@distancerunning.co.uk
Subject: Permission request: reading the AIMS race calendar (events.ics) in a runner-facing app

Dear Ms. Nelis,

I maintain a small WeChat mini program that helps runners browse upcoming races and keep a
countdown to the ones they plan to enter. It is free, does not sell data, and does not offer
race registration.

We would like to display AIMS member race dates, and the AIMS calendar page invites users to
subscribe to webcal://aims-worldrunning.org/events.ics. Before using it programmatically we
would like your written permission, on these terms:

1. We read only events.ics (and, for cross-checking, calendar.html). We do not fetch
   /downloads, /members or any other path disallowed by robots.txt.
2. We store only factual fields: race name, date, country and the official website URL.
   We discard DESCRIPTION entirely, because it contains organiser personal contact details.
3. Usage is free for end users. No resale, no advertising use of the calendar, no registration
   or booking service.
4. We credit AIMS with a link back to aims-worldrunning.org in the app's "data sources" page,
   and show the fetch date next to the data.
5. We refresh only a few times per season, from a server with an identifiable User-Agent and a
   contact address. If this is not acceptable we will stop immediately and delete stored data
   and you have our word on that.

Could you confirm whether this is acceptable, or point us to your preferred arrangement
(for example a commercial licence or a different feed)?

Kind regards,
<name> — <email> — <app name and link>
```

### 三种可能结果与应对

| 回复                                   | 应对                                                                                                                              |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| **同意**（最常见是「可以，但请署名」） | 把回信原文存档（`docs/data-sources/aims-consent.md`），按约定频率抓取；在「我的」页加署名与回链                                   |
| **要求付费 / 签协议**                  | 评估单价；世界田联那 341 场已经覆盖了国际标牌赛，AIMS 的增量主要是**非标牌但成员**的赛事，中国只有 6 场——付费优先级很低，可以暂缓 |
| **拒绝 / 不回信**                      | 保持人工参考：只把它当校对源，不写自动采集。这也正是当前 `decisions.md` 里的默认处置                                              |

### 现在要不要发

建议**等首版上线前再发**。理由：邮件里要写清「App 名称 + 链接 + 数据来源页样式」，现在这些都还没有；而且就算明天拿到许可，首版的赛事数据也还没接入，提前拿许可只是空转。

---

## 复现

```sh
UA="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 ..."
curl -sS --compressed -A "$UA" https://aims-worldrunning.org/events.ics -o events.ics
grep -c '^BEGIN:VEVENT' events.ics          # → 399
grep -c 'LOCATION:China' events.ics         # → 6
curl -sS --compressed -A "$UA" https://aims-worldrunning.org/robots.txt
```
