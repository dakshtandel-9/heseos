#!/usr/bin/env bash
# Copy the films and 3D models in public/ to the public R2 bucket, at the same paths. Run from your computer.
# Usage: deploy/upload-media.sh [--dry-run]
# Never deletes anything. Give a changed file a new name: copies are cached for a month.
set -euo pipefail
cd "$(dirname "$0")/.."
setting(){ sed -n "s/^$1=//p" .env.local | tail -1 | tr -d "\"'"; }
export RCLONE_CONFIG_R2_TYPE=s3 RCLONE_CONFIG_R2_PROVIDER=Cloudflare RCLONE_CONFIG_R2_NO_CHECK_BUCKET=true
RCLONE_CONFIG_R2_ENDPOINT=$(setting R2_ENDPOINT); export RCLONE_CONFIG_R2_ENDPOINT
RCLONE_CONFIG_R2_ACCESS_KEY_ID=$(setting R2_ACCESS_KEY_ID); export RCLONE_CONFIG_R2_ACCESS_KEY_ID
RCLONE_CONFIG_R2_SECRET_ACCESS_KEY=$(setting R2_SECRET_ACCESS_KEY); export RCLONE_CONFIG_R2_SECRET_ACCESS_KEY
rclone copy public "r2:${R2_PUBLIC_BUCKET:-heseos-public}" --include '*.mp4' --include '*.glb' \
  --header-upload 'Cache-Control: public, max-age=2592000' --progress "$@"
