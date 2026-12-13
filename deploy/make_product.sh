#!/bin/bash
# 一条命令出整站：studio 主站 + VitePress 文档，分别发到两个对象前缀。
#   1) 仓库根 dist                → oss ${S3_BUCKET}/decink/studio（外链 decink.karboom.me/studio）
#   2) docs/.vitepress/dist       → oss ${S3_BUCKET}/decink       （外链 decink.karboom.me）
# 两轮都复用 deploy/upload_s3.sh：资源长缓存、HTML no-cache 的口径只在那边维护。
# 用法（任意目录均可）：
#   bash deploy/make_product.sh            # 两个都发
#   bash deploy/make_product.sh studio     # 只发主站
#   bash deploy/make_product.sh docs       # 只发文档
#   S3_DRY_RUN=1 bash deploy/make_product.sh   # 构建照跑，上传只演练
set -euo pipefail

# 参数先判：--help / 拼错参数不该被本地环境缺失挡在前面
case ${1:-all} in
  all | studio | docs) target=${1:-all} ;;
  -h | --help)
    sed -n '2,10p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'
    exit 0
    ;;
  *)
    echo "未知参数 $1：只认 all / studio / docs" >&2
    exit 1
    ;;
esac

root=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
cd "${root}"

[[ -f local.env ]] || {
  echo "找不到 local.env：发布凭证与 S3 目标都在里面（模板见仓库根 local.env）" >&2
  exit 1
}
# set -a：local.env 里的赋值要进环境，后面的 npm build 与 upload_s3.sh 才读得到
set -a
# shellcheck disable=SC1091
. ./local.env
set +a

for v in S3_ACCESS_KEY S3_SECRET_KEY S3_ENDPOINT S3_BUCKET; do
  [[ -n ${!v:-} ]] || {
    echo "local.env 缺少 ${v}" >&2
    exit 1
  }
done

command -v npm >/dev/null || {
  echo "找不到 npm" >&2
  exit 1
}
[[ -d node_modules ]] || {
  echo "找不到 node_modules：先 npm install" >&2
  exit 1
}

# studio 的 base 必须和外链前缀一致，否则 HTML 里是 /assets/...、资源却在 /studio/ 下，线上整站 404。
# local.env 里配了 /studio/；缺省也按 /studio/，避免漏配时静默发错。
export VITE_BASE=${VITE_BASE:-/studio/}

deploy_studio() {
  echo "==> 构建 studio（base=${VITE_BASE}）"
  npm run build

  local prefix=${VITE_BASE%/}
  grep -Fq "${prefix}/assets/" dist/index.html || {
    echo "dist/index.html 的资源前缀不是 ${prefix}/assets/：查 VITE_BASE=${VITE_BASE}" >&2
    exit 1
  }

  echo "==> 上传 studio → ${S3_BUCKET}/decink/studio"
  DIST_DIR=dist S3_DIR=decink/studio S3_ENTRY_DIR=decink/studio bash deploy/upload_s3.sh
}

deploy_docs() {
  # VitePress 站点挂在域名根（CDN 把 /studio 之外的请求指到 decink/），base 必须是 /。
  # VitePress 不读 VITE_BASE，这里 unset 只是防止以后有人让 docs 配置去读它。
  unset VITE_BASE
  echo '==> 构建 docs'
  npm run docs:build

  local out=docs/.vitepress/dist
  if grep -Fq '/studio/assets/' "${out}/index.html"; then
    echo "${out}/index.html 带上了 /studio 前缀：docs 的 base 必须是 /" >&2
    exit 1
  fi
  grep -Fq '/assets/' "${out}/index.html" || {
    echo "${out}/index.html 里找不到 /assets/ 资源：docs 构建异常" >&2
    exit 1
  }

  echo "==> 上传 docs → ${S3_BUCKET}/decink"
  DIST_DIR=${out} S3_DIR=decink S3_ENTRY_DIR=decink bash deploy/upload_s3.sh
}

case ${target} in
  all)
    deploy_studio
    deploy_docs
    ;;
  studio) deploy_studio ;;
  docs) deploy_docs ;;
esac

echo "完成${S3_DRY_RUN:+（dry-run，未真正写入）}"
