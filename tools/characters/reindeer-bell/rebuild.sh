#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
: "${REINDEER_WORK:=$PWD/build}"
export REINDEER_WORK OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1
mkdir -p "$REINDEER_WORK"
node dump.mjs "$REINDEER_WORK"
python3 fit.py
python3 bake.py
python3 join_antlers.py
python3 finish_fit.py
python3 refine_color.py
node package.mjs "$REINDEER_WORK"
node shoot.cjs "$REINDEER_WORK" "${CHROMIUM_BIN:-}"
python3 compare.py
python3 profile_check.py
python3 validate.py

asset="../../../public/models/reindeer-bell.glb"
preview="../../../docs/previews/reindeer-bell"
python3 export_glb.py "$REINDEER_WORK/model" "$asset"
node verify.mjs "$asset" "$REINDEER_WORK/model/cameras.json" "$REINDEER_WORK/rig-test"
python3 proof.py "$REINDEER_WORK" "$REINDEER_WORK/rig-test" "$preview"
