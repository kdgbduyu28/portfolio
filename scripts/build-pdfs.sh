#!/usr/bin/env bash
# Print pdf/resume.html and pdf/portfolio.html to public/resume.pdf and public/portfolio.pdf
# with headless Chrome. Edit the HTML, run this, then ./scripts/release.sh.
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"

for name in resume portfolio; do
  out="public/${name}.pdf"
  tmp="$(mktemp -d)/${name}.pdf"
  # Chrome can write the whole PDF and still exit with an error while closing, so judge the file, not the exit code.
  "$CHROME" --headless=new --disable-gpu --no-pdf-header-footer \
    --virtual-time-budget=5000 \
    --print-to-pdf="$tmp" "file://$PWD/pdf/${name}.html" 2>/dev/null || true
  tail -c 32 "$tmp" 2>/dev/null | grep -aq '%%EOF' || { echo "$out was not written" >&2; exit 1; }
  mv "$tmp" "$out"
  echo "$out"
done
