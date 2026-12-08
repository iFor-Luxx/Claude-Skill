#!/usr/bin/env bash
# Uso (desde la raíz del repo): compilar-demo.sh <nombre> [más...]
set -e
destino="${CARGO_TARGET_DIR:-target}"
for d in "$@"; do
  cargo build -q -p "dokka-demo-${d//_/-}" --target wasm32-unknown-unknown --release
  wasm-bindgen --target web --no-typescript --remove-name-section --remove-producers-section \
    --out-dir "public/demos/$d" "$destino/wasm32-unknown-unknown/release/dokka_demo_$d.wasm"
  sed -i "s/?v=[0-9]*/?v=$(date +%s)/g" "public/demos/$d/index.html"
  echo "demo $d lista"
done
