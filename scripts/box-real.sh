set -euo pipefail
mkdir -p dist-web
cp -R web/* dist-web/
if test -f surface.payload; then base64 -d surface.payload >dist-web/surface.wasm; else cp surface.wasm dist-web/; fi
testdir=$PWD
fixture=$(mktemp -d)
export FURIOUS_FIXTURE="$fixture"
trap 'rm -rf "$fixture"' EXIT
cd ..
sed '/^pnpm exec vitest/,$d' /data/pgt > "$fixture/run"
echo 'pnpm exec tsx "$1/scripts/real.mjs"' >> "$fixture/run"
timeout -k 5 110 bash "$fixture/run" "$testdir" 8>&- 2>&1 | grep -E '^(SHOT |/rpc/|/api/|CLOSED|SWITCHED|SIGNED OUT|RESUMED|NO APPROVAL|[A-Za-z]+Error:|Error:|TimeoutError:|  - waiting|.*\.mjs:[0-9]+:)'
