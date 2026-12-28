#!/bin/bash
# Builds the Linux x86-64 app into build/vnbot-furious.
# Needs: blood 0.0.25 on PATH, clang-19, the development packages of Wayland, XCB, xkbcommon,
# FreeType, HarfBuzz and Fontconfig, a Vulkan driver, and wgpu-native v29 with its headers in
# /usr/include/webgpu and its library where the loader finds it.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p build
cat > build/cc <<'CC'
#!/bin/bash
exec clang-19 -DUI_LINUX_HAS_WGPU=1 "$@"
CC
chmod +x build/cc
export BLOOD_CC="$PWD/build/cc"
cd app
blood pkg fetch
blood check
blood build --release -o ../build/vnbot-furious
