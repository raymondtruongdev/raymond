#!/bin/sh
# Tải WebAssembly và model tiếng Việt từ dự án tinyasr (GPL-3.0-or-later).
set -eu
cd "$(dirname "$0")"
SITE=https://dkaraush.github.io/tinyasr
mkdir -p vendor models
for f in tinyasr.wasm tinyasr-relaxed.wasm; do curl -fL --retry 2 -o "vendor/$f" "$SITE/web/$f"; done
for f in vi.tzf.gz silero_vad.onnx.gz tinypar.tpar.gz; do curl -fL --retry 2 -o "models/$f" "$SITE/models/$f"; done
curl -fL -o LICENSE https://raw.githubusercontent.com/dkaraush/tinyasr/main/LICENSE
