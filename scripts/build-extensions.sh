#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
DIST_DIR="$ROOT_DIR/dist"
TMP_CHROME="$(mktemp -d)"
TMP_FIREFOX="$(mktemp -d)"

cleanup() {
  rm -rf "$TMP_CHROME" "$TMP_FIREFOX"
}
trap cleanup EXIT

mkdir -p "$DIST_DIR" \
  "$TMP_CHROME/assets/icons" \
  "$TMP_CHROME/assets/wallpapers/thumbs"

cp "$ROOT_DIR/index.html" "$ROOT_DIR/app.js" "$ROOT_DIR/manifest.json" "$TMP_CHROME/"
cp "$ROOT_DIR/assets/icons/"*.svg "$ROOT_DIR/assets/icons/"*.png "$TMP_CHROME/assets/icons/"
cp "$ROOT_DIR/assets/wallpapers/"*.jpg "$TMP_CHROME/assets/wallpapers/"
cp "$ROOT_DIR/assets/wallpapers/thumbs/"*.jpg "$TMP_CHROME/assets/wallpapers/thumbs/"

rm -f "$DIST_DIR/qingtab-chrome.zip" "$DIST_DIR/qingtab-firefox.zip"
(cd "$TMP_CHROME" && zip -qr "$DIST_DIR/qingtab-chrome.zip" .)

cp -R "$TMP_CHROME/." "$TMP_FIREFOX/"
cp "$ROOT_DIR/manifest.firefox.json" "$TMP_FIREFOX/manifest.json"
(cd "$TMP_FIREFOX" && zip -qr "$DIST_DIR/qingtab-firefox.zip" .)

echo "Built extensions:"
ls -lh "$DIST_DIR/qingtab-chrome.zip" "$DIST_DIR/qingtab-firefox.zip"
