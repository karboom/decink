#!/bin/bash
# 生成文档站的 OG 卡片：deploy/og/card.html → docs/public/og/decink-{en,zh}.png（1200×630，1.91:1）。
#
# 渲染器只用无头 Chrome，因为卡片里有中文：ImageMagick 画 Latin 没问题，CJK 要么找不到字体
# 要么退化成豆腐块，而 Chrome 走 fontconfig，与线上浏览器同一套匹配规则。代价是这条链路依赖
# 本机有浏览器，所以产物 PNG 一并提交进仓库——npm run docs:build 只 copy docs/public，不渲染。
#
# 用法（任意目录均可）：
#   bash deploy/make_og.sh
#   CHROME_BIN=/usr/bin/chromium bash deploy/make_og.sh
set -euo pipefail

root=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
out_dir="${root}/docs/public/og"
src="file://${root}/deploy/og/card.html"

chrome=${CHROME_BIN:-}
if [[ -z ${chrome} ]]; then
  for c in google-chrome google-chrome-stable chromium chromium-browser; do
    chrome=$(command -v "$c" 2>/dev/null || true)
    [[ -n ${chrome} ]] && break
  done
fi
[[ -n ${chrome} && -x ${chrome} ]] || {
  echo "找不到 Chrome/Chromium：装一个，或用 CHROME_BIN 指定可执行文件" >&2
  exit 1
}

mkdir -p "${out_dir}"

# --virtual-time-budget 是这条命令能不能用的关键：headless 的截图时机默认跟着 load 事件走，
# 而文案是 load 之后由内联脚本写进 DOM 的，字体也要等一轮。不给虚拟时间预算就会截到空版式。
# --no-sandbox：CI 容器里以 root 跑，Chrome 不关沙箱直接拒绝启动。
for lang in en zh; do
  dst="${out_dir}/decink-${lang}.png"
  "${chrome}" --headless=new --no-sandbox --disable-gpu --disable-dev-shm-usage \
    --hide-scrollbars --force-device-scale-factor=1 --window-size=1200,630 \
    --virtual-time-budget=5000 --screenshot="${dst}" "${src}?lang=${lang}" >/dev/null 2>&1 || {
    echo "渲染失败 lang=${lang}（${chrome}）" >&2
    exit 1
  }
  # 尺寸在这里钉死，不交给下游：窗口参数写错时 Chrome 会安静地截出别的画幅，
  # 而爬虫只按 1.91:1 裁切，等到发现时社交卡片已经被裁了一半。
  dims=$(python3 -c "from PIL import Image;im=Image.open('${dst}');print(im.width,im.height)" 2>/dev/null || echo '? ?')
  [[ ${dims} == "1200 630" ]] || {
    echo "${dst} 尺寸是 ${dims}，不是 1200 630" >&2
    exit 1
  }
  # 裁切检查：卡片是 flex 列，正文一超高就被 <body> 的 overflow:hidden 悄悄吃掉底部，
  # 图仍是合法的 1200×630，只有肉眼看才发现页脚少了一行。所以改判"边缘带里不该有字"——
  # 版面留白是 54/72，最外 26px 出现亮像素即说明有内容顶到了画幅边。
  clipped=$(python3 - <<PY 2>/dev/null || echo err
from PIL import Image
im = Image.open('${dst}').convert('L')
edge = 26
bands = [im.crop((0, 0, 1200, edge)), im.crop((0, 630 - edge, 1200, 630)),
         im.crop((0, 0, edge, 630)), im.crop((1200 - edge, 0, 1200, 630))]
print('yes' if max(max(b.getdata()) for b in bands) > 120 else 'no')
PY
)
  [[ ${clipped} == "no" || ${clipped} == "err" ]] || {
    echo "${dst} 有内容顶到画幅边缘（版面超高被裁），检查字号与 margin" >&2
    exit 1
  }
  echo "$(basename "${dst}") ${dims} $(wc -c <"${dst}") bytes clipped=${clipped}"
done

echo "完成：改文案就编辑 deploy/og/card.html 再重跑本脚本，产物要一起提交。"
