#!/bin/sh
# Build NadaPesan lalu jalankan seluruh tes. Usage: sh app/build.sh
set -e
cd "$(dirname "$0")/.."
node tools/build.js
node tests/test_nadapesan.js
echo "build OK: app/index.html ($(wc -c < app/index.html) bytes), semua tes lolos"
