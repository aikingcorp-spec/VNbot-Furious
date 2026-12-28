set -euo pipefail
mkdir -p dist-web
cp -R web/* dist-web/
if test -f surface.payload; then base64 -d surface.payload >dist-web/surface.wasm; else cp surface.wasm dist-web/; fi
testdir=$PWD
trap 'rm -rf "$testdir/build/data" "$testdir/build/run"' EXIT
cd ..
sed '/^pnpm exec vitest/,$d' /data/pgt > "$testdir/build/run"
echo 'pnpm exec tsx "$1/scripts/real.mjs"' >> "$testdir/build/run"
timeout -k 5 110 bash "$testdir/build/run" "$testdir" 8>&- 2>&1 | grep -E '^(SHOT |/rpc/|/api/|CLOSED|SWITCHED|SIGNED OUT|RESUMED|NO APPROVAL|[A-Za-z]+Error:|Error:|TimeoutError:|  - waiting|.*\.mjs:[0-9]+:)'
