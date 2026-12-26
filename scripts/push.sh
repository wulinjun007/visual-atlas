#!/bin/sh
# Push this repo to GitHub from machines whose global Git config rewrites
# github.com to a mirror (this project's remote stays on github.com directly).
# Usage: scripts/push.sh push origin main
cd "$(dirname "$0")/.." || exit 1
GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1 exec git "$@"
