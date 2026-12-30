#!/usr/bin/env bash
set -euo pipefail

# Build a dedicated Students static site from the public ORYNQIA root pages.
# The dashboard becomes the hostname root while its linked pages and assets
# remain available at their existing relative paths.
OUT="students-build"
rm -rf "$OUT"
mkdir -p "$OUT"

shopt -s nullglob
for file in *.html *.js *.css *.json *.svg *.xml *.txt *.webmanifest; do
  if [ -f "$file" ]; then
    cp "$file" "$OUT/"
  fi
done

for dir in assets services images media fonts; do
  if [ -d "$dir" ]; then
    cp -R "$dir" "$OUT/$dir"
  fi
done

test -f dashboard.html
cp dashboard.html "$OUT/index.html"

test -f "$OUT/index.html"
test -d "$OUT/assets"
echo "Students site built in $OUT"
