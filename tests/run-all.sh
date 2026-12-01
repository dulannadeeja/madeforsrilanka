#!/usr/bin/env bash
# Runs every website check. Needs Node and Playwright (Chromium).
# Start a local server first, from the repository root:
#   python3 -m http.server 8811
# Screenshots go to a temporary folder, never into the repository.
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
OUT="${MFSL_OUT:-$(mktemp -d)}"
mkdir -p "$OUT"/{dm,ta,tp9,uxtest}
cd "$OUT"
fail=0
for t in "$HERE"/*.js; do
  name=$(basename "$t")
  if node "$t" > "$OUT/$name.log" 2>&1; then
    if grep -qE "FAIL|OVERFLOW|errors \[[^]]" "$OUT/$name.log"; then echo "CHECK  $name (see $OUT/$name.log)"; fail=1; else echo "PASS   $name"; fi
  else echo "ERROR  $name (see $OUT/$name.log)"; fail=1; fi
done
echo "Logs and screenshots: $OUT"
exit $fail
