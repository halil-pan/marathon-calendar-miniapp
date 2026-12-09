#!/usr/bin/env bash
# 从 assets/tabbar/*.svg 生成微信 tabBar 图标 PNG（81×81，微信推荐尺寸）。
#
# 源文件用 currentColor 描边，这里通过替换颜色生成未选中 / 选中两个变体，
# 保证两种状态的点阵与视觉重量完全一致，只有颜色不同。
#
# 依赖：rsvg-convert（brew install librsvg）
#
# 用法：npm run build:tabbar
set -euo pipefail

cd "$(dirname "$0")/.."

# 取值见 miniprogram/app.wxss 设计令牌（源自 hachure / harbor 色板）
COLOR_IDLE="#8FA3AF"   # --color-text-tertiary
COLOR_ACTIVE="#0B1624" # --color-text（深海墨色）

command -v rsvg-convert >/dev/null || {
  echo "缺少 rsvg-convert，请先 brew install librsvg" >&2
  exit 1
}

OUT="miniprogram/assets/tabbar"
mkdir -p "$OUT"

for svg in assets/tabbar/*.svg; do
  name="$(basename "$svg" .svg)"
  sed "s/currentColor/${COLOR_IDLE}/g" "$svg" | rsvg-convert -w 81 -h 81 -o "$OUT/${name}.png"
  sed "s/currentColor/${COLOR_ACTIVE}/g" "$svg" | rsvg-convert -w 81 -h 81 -o "$OUT/${name}-active.png"
  echo "built tabbar/${name}.png + ${name}-active.png"
done
