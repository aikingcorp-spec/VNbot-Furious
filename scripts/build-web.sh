#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/../app"
mkdir -p ../build
blood pkg fetch
blood build --target wasm32-unknown-unknown --release -o ../build/vnbot-furious.wasm
