#!/bin/bash
# Compila o Rust, monta a página única (dist/cortada.html)
set -e; cd "$(dirname "$0")"
export RUSTC=/usr/bin/rustc-1.97
export RUSTFLAGS="-C linker=$(ls /root/.rustup/toolchains/*/lib/rustlib/x86_64-unknown-linux-gnu/bin/rust-lld|head -1) -C linker-flavor=wasm-ld -C link-arg=--allow-undefined"
cargo build --release --target wasm32-unknown-unknown
mkdir -p dist; MQ=$(ls ~/.cargo/registry/src/*/macroquad-0.4.16/js/mq_js_bundle.js)
python3 - "$MQ" <<'P'
import sys,base64
h=open('web/page.html').read(); w=open('target/wasm32-unknown-unknown/release/volei.wasm','rb').read()
h=h.replace('/*MQ*/',open(sys.argv[1]).read().replace('</script','<\\/script')).replace('/*WASM*/',base64.b64encode(w).decode())
open('dist/cortada.html','w').write(h); print(len(h)//1024,'KB')
P
