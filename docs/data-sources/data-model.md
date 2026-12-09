# 首版赛事数据模型

依据 [`README.md`](./README.md) 的结论：主源 = 世界田联，辅源 = 中国田协（人工补录），锚点 = Wikidata QID。

目标是「够用就好」——首版无服务端，数据以静态 JSON 打包 + 本地缓存为主，所以模型要扁平、可序列化、字段可缺省。

## 实体：Race（赛事）

```ts
type RaceDistance = 'full' | 'half' | '10k' | 'ultra' | 'other'
type WorldAthleticsLabel = 'platinum' | 'gold' | 'elite' | 'label'
type CaaLevel = 'A' | 'B' | 'C' | '10k-elite'
type RaceStatus = 'scheduled' | 'postponed' | 'cancelled'

interface Race {
  /** 内部主键：`{source}:{sourceId}`，如 `wa:7236068` */
  id: string
  /** 赛事名称，中文优先，缺失时用原名 */
  name: string
  /** 原始名称（外文赛事用，中文赛事与 name 相同可省略） */
  nameOriginal?: string
  /** 比赛日，ISO `YYYY-MM-DD`；多日赛事用 startDate/endDate */
  startDate: string
  endDate?: string
  /** 城市；无法确定时为空 */
  city?: string
  /** ISO 3166-1 alpha-3，如 CHN / JPN */
  country: string
  /** 有哪几个距离，用于筛选 */
  distances: RaceDistance[]
  /** 世界田联标牌等级 */
  waLabel?: WorldAthleticsLabel
  /** 中国田协认证等级 */
  caaLevel?: CaaLevel
  /** 赛事官网 */
  officialUrl?: string
  /** 报名时间与入口（首版多为人工补录，允许缺失） */
  registration?: {
    openAt?: string
    closeAt?: string
    url?: string
  }
  /** 赛事状态，默认 scheduled；改期/取消由人工维护 */
  status: RaceStatus
  /** Wikidata 实体，用于跨源去重与多语言名 */
  wikidataId?: string
  /** 数据来源与快照时间 */
  source: 'wa' | 'caa' | 'aims' | 'manual'
  sourceId: string
  sourceUpdatedAt: string
  /** 用户自己添加的赛事，不参与数据更新 */
  isUserCreated?: boolean
}
```

### 字段来源对照

| 字段                    | 世界田联                                    | 中国田协通知 PDF             | AIMS `.ics`                                               | Wikidata        |
| ----------------------- | ------------------------------------------- | ---------------------------- | --------------------------------------------------------- | --------------- |
| `name`                  | ✅ `name`                                   | ✅ 赛事名称                  | ✅ `SUMMARY`                                              | ✅ 多语言 label |
| `nameOriginal`          | ✅                                          | —                            | ✅                                                        | ✅              |
| `startDate` / `endDate` | ✅ `startDate` / `endDate`                  | ✅ 比赛时间                  | ✅ `DTSTART` / `DTEND`                                    | ❌              |
| `city`                  | ⚠️ 在 `venue` 里，如 `Xiamen (CHN)`，需切分 | ✅ 比赛地点                  | ❌ 只有国名                                               | ⚠️ `P276`       |
| `country`               | ✅                                          | ✅（省/市 → 中国）           | ⚠️ `LOCATION` 英文国名，需映射表                          | ✅ `P17`        |
| `distances`             | ⚠️ 只有 `Road Running`，需从名称推断        | ⚠️ 表名区分「10 公里精英赛」 | ✅ 页面键 M/H/R/U/C（.ics 里没有，需从 calendar.html 取） | ❌              |
| `waLabel`               | ✅ `competitionSubgroup`                    | —                            | —                                                         | ❌              |
| `caaLevel`              | —                                           | ✅ 赛事等级（A/B）           | —                                                         | ❌              |
| `officialUrl`           | ❌                                          | ❌                           | ✅ `URL`（格式不统一需规范化）                            | ⚠️ `P856`       |
| `registration`          | ❌                                          | ❌                           | ❌                                                        | ❌              |
| `wikidataId`            | ❌                                          | ❌                           | ❌                                                        | ✅ 本体         |

**注意**：`registration`（报名时间）**没有任何一个源提供**，只能人工补录或跳官网。首版按「可缺失」设计，详情页缺失时显示「报名时间请以官网为准」。

### 等级枚举对齐

| App 展示      | 内部值      | 来源                     |
| ------------- | ----------- | ------------------------ |
| 白金标        | `platinum`  | 世界田联                 |
| 金标          | `gold`      | 世界田联                 |
| 精英标        | `elite`     | 世界田联                 |
| 标牌          | `label`     | 世界田联                 |
| 田协 A 类     | `A`         | 中国田协                 |
| 田协 B 类     | `B`         | 中国田协                 |
| 田协 C 类     | `C`         | 中国田协（首版暂无名单） |
| 10 公里精英赛 | `10k-elite` | 中国田协                 |

## 去重策略

同名同日的赛事会在三个源里重复出现（例：`C&D Xiamen Marathon` 同时出现在 WA 与 AIMS）。优先级：

1. `wikidataId` 相同 → 同一赛事；
2. 否则 compare 归一化后的 `name`（去赞助商前缀、去标点、小写）+ `startDate` + `country`；
3. 合并时**字段取并集，等级取各自源**（WA 的白金标和田协 A 类可以并存），`source` 记录主源。

归一化示例：`C&D Xiamen Marathon` → `xiamen marathon`（去赞助商 `C&D `），`Bank of China Wuhan Marathon` → `wuhan marathon`。

## 本地存储结构（首版无服务端）

```ts
interface AppStorage {
  version: 1
  /** 赛事静态数据（随版本发布更新，只读） */
  races: Race[]
  /** 用户倒计时 */
  countdowns: Countdown[]
  /** 数据快照信息，用于详情页「数据更新于」 */
  meta: { dataUpdatedAt: string; sourceNote: string }
}

interface Countdown {
  /** 自增，`crypto` 不可用，用时间戳 */
  id: string
  raceId: string
  /** 倒计时目标：比赛日还是报名截止日 */
  target: 'race' | 'registration-close'
  /** 是否置顶 */
  pinned?: boolean
  createdAt: string
  /** 订阅消息模板 id，授权后写入 */
  subscriptionTemplateId?: string
}
```

- 存储键：`wx.setStorageSync('app:storage:v1', ...)`，用 `version` 字段做迁移。
- 注意小程序单 key 上限 1MB、总量 10MB；全量 341 场赛事（含中国补录约 600 场）序列化后约 200–400 KB，安全。
- 赛事静态数据与用户数据**分开两个 key**，升级赛事数据时不动用户数据。

## 待定

- `distances` 从赛事名称推断的准确率（如「Half Marathon」「10K」关键词）需要跑一遍 341 条样本验证；
- 中国田协 C 类赛事**可以纳入但不一定齐全**：有公开名单就按 `caaLevel: 'C'` 入库，不为了完整性编造；
- 「赛事历史成绩」实体首版不做（已确认）；
- `registration` 目前全空，需按 [decisions](../decisions.md) 的决定人工补录 Top 50 赛事。
