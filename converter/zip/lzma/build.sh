#!/bin/sh
# Makes lzma.wasm again. It needs Rust with the target wasm32-unknown-unknown. The same Rust gives the same bytes.
set -e
cd "$(dirname "$0")"
box=$(mktemp -d)
RUSTFLAGS="--remap-path-prefix=${CARGO_HOME:-$HOME/.cargo}=/cargo --remap-path-prefix=$PWD=/hikite" cargo build --release --locked --target wasm32-unknown-unknown --target-dir "$box"
cp "$box/wasm32-unknown-unknown/release/hikite_lzma.wasm" lzma.wasm
chmod 644 lzma.wasm
rm -r "$box"
sha256sum lzma.wasm
