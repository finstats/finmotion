#!/bin/sh
# FinMotion's installer, published at https://finmotion.finstats.no/install.sh by the pages workflow
# (tools/build-site.mjs fills in the list below). Like FinUI, FinMotion is source you copy and own, so installing it is
# copying it: its files as registry.json lists them, and finmotion.css, every stylesheet joined in order. Nothing but sh
# and curl:
#   curl -fsSL https://finmotion.finstats.no/install.sh | sh -s -- [--dir <folder>]
# Run beside FinUI's installer, it makes ./finmotion beside ./finui.
set -eu

SITE="${FINMOTION_SITE:-https://finmotion.finstats.no}"
FILES="@FILES@"

usage() {
  cat <<'HELP'
FinMotion: how FinUI moves.

  curl -fsSL https://finmotion.finstats.no/install.sh | sh -s -- [--dir <folder>]

  Copies FinMotion's source (TypeScript, for React) and its styles into ./finmotion, yours to change.

  --dir <folder>  where to put it (default: finmotion); it must be empty, or not there yet
HELP
}
fail() { printf 'finmotion: %s\n' "$1" >&2; exit 1; }

dir="finmotion"
while [ $# -gt 0 ]; do
  case "$1" in
    -h|--help) usage; exit 0 ;;
    --dir) [ $# -ge 2 ] || fail "--dir needs a folder"; dir="$2"; shift ;;
    *) fail "\"$1\" is not an option (--help says which are)" ;;
  esac
  shift
done

if [ -e "$dir" ] && [ -n "$(ls -A "$dir" 2>/dev/null)" ]; then
  fail "$dir already holds files; FinMotion is copied only into an empty folder, so nothing of yours is overwritten."
fi
command -v curl >/dev/null 2>&1 || fail "curl is needed to fetch FinMotion"

# Everything is fetched into a folder of its own first, so a download that fails leaves nothing behind.
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
for f in $FILES; do
  mkdir -p "$work/$(dirname "$f")"
  curl -fsSL "$SITE/finmotion/$f" -o "$work/$f" || fail "could not fetch $SITE/finmotion/$f"
done
mkdir -p "$dir"
cp -R "$work/." "$dir/"

# The folder as tsconfig.json and an import say it.
case "$dir" in /*|./*|../*) here="$dir" ;; *) here="./$dir" ;; esac
printf 'FinMotion is in %s. To use it in a React project:\n' "$dir"
cat <<NEXT

  1. tsconfig.json, under compilerOptions (and the same alias in your bundler, if it does not read it there):
       "paths": { "@/components/motion/*": ["$here/components/motion/*"] }
  2. Once, where your app starts, after FinUI's stylesheet:
       import '$here/finmotion.css';
  3. Once, around your app:
       import { Motion } from '@/components/motion/motion';
       <Motion><App /></Motion>

Without React, bundle motion() from $here/parts and call it. Every part, with an example to copy: $SITE
NEXT
