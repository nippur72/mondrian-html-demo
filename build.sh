#!/bin/sh
# Rebuilds mondrian.js + mondrian.wasm. Needs Emscripten (emcc in PATH, or EMCC=/path/to/emcc).
# The compiled files are committed, so GitHub Pages needs no build step.
cd "$(dirname "$0")" || exit 1
"${EMCC:-emcc}" -O3 -ffast-math -msimd128 -std=gnu99 src/glue.c src/mondrian/mondrian.c -o mondrian.js \
  -sMODULARIZE -sEXPORT_NAME=createMondrian -sENVIRONMENT=worker,node -sSTACK_SIZE=1MB \
  -sALLOW_MEMORY_GROWTH -sFORCE_FILESYSTEM -sEXPORTED_FUNCTIONS=_malloc,_free \
  -sEXPORTED_RUNTIME_METHODS=FS,HEAPF32,UTF8ToString
