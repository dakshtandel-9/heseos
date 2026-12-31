#!/usr/bin/env bash
# Build and release the site. Run on the VPS as the heseos user.
# Usage: deploy.sh             release the latest main
#        deploy.sh rollback    go back to the release before the current one
# Each release is built in its own folder and goes live only after the build succeeds and it answers.
set -euo pipefail
ROOT=${APP_ROOT:-/var/www/heseos}
BRANCH=${BRANCH:-main}
PORT=${APP_PORT:-3000}
KEEP=3
REPO=$ROOT/repo.git
ENV_FILE=$ROOT/shared/.env.local
[ "$(id -u)" != 0 ] || { echo "Run as the heseos user, not root."; exit 1; }
mkdir -p "$ROOT/releases"
exec 9>"$ROOT/.deploy.lock"
if command -v flock >/dev/null; then flock -n 9 || { echo "Another deploy is running."; exit 1; }; fi

setting(){ sed -n "s/^$1=//p" "$ENV_FILE" | tail -1 | tr -d "\"'"; }
activate(){
  ln -sfn "$1" "$ROOT/current"
  APP_ROOT=$ROOT APP_PORT=$PORT pm2 startOrReload "$ROOT/current/deploy/ecosystem.config.cjs" --update-env
}
healthy(){ for _ in $(seq 20); do curl -fsS -o /dev/null "http://127.0.0.1:$PORT/" && return 0; sleep 1; done; return 1; }
# Cached pages point at the previous build's files, so clear Cloudflare after every release.
purge(){
  local zone token; zone=$(setting CLOUDFLARE_ZONE_ID); token=$(setting CLOUDFLARE_PURGE_TOKEN)
  if [ -z "$zone" ] || [ -z "$token" ]; then echo "Now clear the Cloudflare cache by hand: Caching > Purge Everything."; return; fi
  curl -fsS -o /dev/null -X POST "https://api.cloudflare.com/client/v4/zones/$zone/purge_cache" \
    -H "Authorization: Bearer $token" -H 'Content-Type: application/json' --data '{"purge_everything":true}' \
    && echo "Cloudflare cache cleared." || echo "Cloudflare purge failed: clear it by hand."
}
PREV=$(readlink "$ROOT/current" 2>/dev/null || true)

if [ "${1:-}" = rollback ]; then
  TARGET=$(ls -1d "$ROOT"/releases/* | sort | awk -v c="$PREV" '$0==c{print p} {p=$0}')
  [ -n "$TARGET" ] || { echo "No older release to go back to."; exit 1; }
  activate "$TARGET"; healthy || { echo "The older release is not answering: check 'pm2 logs heseos'."; exit 1; }
  pm2 save; purge; echo "Rolled back to $(basename "$TARGET")."; exit 0
fi

[ -f "$ENV_FILE" ] || { echo "Missing $ENV_FILE"; exit 1; }
if [ ! -d "$REPO" ]; then git clone --bare "${GIT_URL:?Set GIT_URL for the first deploy}" "$REPO"; fi
git -C "$REPO" fetch origin "+$BRANCH:$BRANCH"

NEW=$ROOT/releases/$(date +%Y%m%d-%H%M%S)
trap 'echo "Deploy failed. The live site was not changed."; rm -rf "$NEW"' ERR
mkdir "$NEW"
git -C "$REPO" archive "$BRANCH" | tar -x -C "$NEW"
ln -s "$ENV_FILE" "$NEW/.env.local"
cd "$NEW"
npm ci --no-audit --no-fund
npx next build
# Visitors with a page already open still ask for the previous build's files.
if [ -d "$PREV/.next/static" ]; then cp -Rn "$PREV/.next/static/." .next/static/ || true; fi
trap - ERR

activate "$NEW"
if ! healthy; then
  echo "The new release is not answering."
  if [ -n "$PREV" ]; then activate "$PREV"; echo "Went back to $(basename "$PREV")."; fi
  exit 1
fi
pm2 save
purge
ls -1d "$ROOT"/releases/* | sort | head -n -$KEEP | while read -r old; do [ "$old" = "$PREV" ] || rm -rf "$old"; done
echo "Live: $(basename "$NEW") ($(git -C "$REPO" rev-parse --short "$BRANCH"))"
