# 图标

马拉松小程序矩阵中的「赛事日历」图标。母版与家族规则保存在本地工作区的 `marathon-brand/` 目录，本目录是分发副本，改动请先改母版再同步回来。

## 文件

| 文件            | 用途                           |
| --------------- | ------------------------------ |
| `icon-1024.png` | 母版，用于商店详情页与宣传物料 |
| `icon-512.png`  | 一般展示                       |
| `icon-rounded-512.png` | README 用的圆角版本（22.4% 圆角已烘焙进图片） |
| `icon-144.png`  | 微信小程序图标上传尺寸         |
| `logo.svg`      | 矢量源文件，改色改形从这里开始 |

## 设计要点

- 主体：挂环日历，赛事日高亮为 #38BDF8
- 附属道具：右下定位标记，指向赛事地点
- 强调色：#38BDF8 + #E0C28F（Harbor type）
- 网格是 5 × 3 的日期块，只有一格填色；不要画满文字或具体日期，144px 下会糊。

家族特征（五项同时成立才算成员）：深海蓝满版背景、白色主体 + `#0B1624` 14px 描边、同一张脸（左眼实心带高光 / 右眼闭眼 / 微笑 / 腮红）、左上角三条 `#38BDF8` 速度线、每个图标只有一个语义强调色。

## 上传

微信公众平台 → 小程序 → 设置 → 基本设置 → 小程序头像，上传 `icon-144.png`。圆角由平台裁切，不要自己预先处理。

## 重新导出

```sh
rsvg-convert -w 144 -h 144 logo.svg -o icon-144.png
rsvg-convert -w 512 -h 512 logo.svg -o icon-512.png
rsvg-convert -w 1024 -h 1024 logo.svg -o icon-1024.png
# 圆角版本：GitHub 会过滤 img 的 style 属性，圆角必须烘焙进位图
magick -size 512x512 xc:black -fill white -draw 'roundrectangle 0,0,511,511,112,112' /tmp/mask.png
magick icon-512.png /tmp/mask.png -alpha off -compose CopyOpacity -composite icon-rounded-512.png
```
