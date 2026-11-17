#!/usr/bin/env bash
set -euo pipefail

drive="/run/media/ame/GamesAme"
mountpoint -q "$drive" || { printf 'External drive is not mounted: %s\n' "$drive" >&2; exit 1; }
work="$drive/apps/job-tracker"
mkdir -p "$work/tmp" "$work/npm-cache" "$work/electron-cache" "$work/builder-cache"
export TMPDIR="$work/tmp"
export npm_config_cache="$work/npm-cache"
export ELECTRON_CACHE="$work/electron-cache"
export ELECTRON_BUILDER_CACHE="$work/builder-cache"

npm install --prefix "$work" --save-dev --save-exact electron@45.3.3 electron-builder@26.18.0
node "$work/node_modules/electron/install.js"
"$work/node_modules/.bin/electron-builder" --linux AppImage --x64 \
  --projectDir "$(dirname "$(dirname "$(realpath "$0")")")" \
  --config.electronDist="$work/node_modules/electron/dist" \
  --config.directories.output="$drive/apps"
