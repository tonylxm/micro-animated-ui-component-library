#!/bin/sh
# Live registry must match main on GitHub: a branch deploy once served items main didn't have.
set -e
branch=$(git rev-parse --abbrev-ref HEAD)
[ "$branch" = "main" ] || { echo "deploy: on '$branch', switch to main first" >&2; exit 1; }
[ -z "$(git status --porcelain)" ] || { echo "deploy: uncommitted changes, commit or stash first" >&2; exit 1; }
git fetch -q origin main
[ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ] || { echo "deploy: main differs from origin/main, push or pull first" >&2; exit 1; }
