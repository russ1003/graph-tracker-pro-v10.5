#!/usr/bin/env bash
set -euo pipefail
PROJ_NAME="graph-tracker-pro-v10.0"
ZIP_NAME="${PROJ_NAME}-full-offline.zip"
TMP_DIR="./.gtp_pack_tmp"
echo "Working dir: $(pwd)"
rm -rf "$TMP_DIR" "$ZIP_NAME"
mkdir -p "$TMP_DIR/$PROJ_NAME"
if [ -f package-lock.json ]; then echo "npm ci..."; npm ci; else echo "npm install..."; npm install; fi
echo "vite build..."; npm run build
echo "Copying files..."
cp -r src dist public package.json package-lock.json vite.config.js README.md LICENSE "$TMP_DIR/$PROJ_NAME" 2>/dev/null || true
echo "Copying node_modules..."
cp -r node_modules "$TMP_DIR/$PROJ_NAME/" || true
if [ -f public/sample.db.json ]; then cp public/sample.db.json "$TMP_DIR/$PROJ_NAME/public/" || true; fi
cd "$TMP_DIR"
zip -r9 "../$ZIP_NAME" "$PROJ_NAME"
cd ..
if command -v shasum >/dev/null 2>&1; then SHA=$(shasum -a 256 "$ZIP_NAME" | awk '{print $1}'); else SHA=$(sha256sum "$ZIP_NAME" | awk '{print $1}'); fi
SZ_BYTES=$(stat -c%s "$ZIP_NAME" 2>/dev/null || stat -f%z "$ZIP_NAME")
SZ_MB=$(awk "BEGIN {printf "%.2f", $SZ_BYTES/1024/1024}")
echo "Created $ZIP_NAME ($SZ_MB MB)"
echo "SHA256: $SHA"
rm -rf "$TMP_DIR"
echo "Done."
