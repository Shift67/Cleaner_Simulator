#!/usr/bin/env bash
# 把要公開的檔案複製到 dist（開發用的檔案不放上網站）
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir dist
git ls-files -z -- ':!.github' ':!tools' ':!CLAUDE.md' ':!README.md' ':!.nojekyll' ':!.gitignore' | xargs -0 cp --parents -t dist
