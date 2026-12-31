#!/usr/bin/env bash
# One-time server setup, run as root on a fresh Ubuntu 24.04 VPS. Safe to run again, e.g. to add the live domain.
# Usage: ./setup-vps.sh new.example.com            (test site, hidden from Google)
#        ./setup-vps.sh "example.com www.example.com" live
set -euo pipefail
DOMAIN=${1:?Give the domain, e.g. new.example.com}
ROBOTS=noindex; [ "${2:-}" = live ] && ROBOTS=
HERE=$(cd "$(dirname "$0")" && pwd)
[ "$(id -u)" = 0 ] || { echo "Run as root."; exit 1; }
export DEBIAN_FRONTEND=noninteractive

apt-get update
apt-get install -y nginx git curl ca-certificates gnupg ufw fail2ban unattended-upgrades
if ! command -v node >/dev/null; then
  curl -fsSL https://deb.nodesource.com/gpgkey/nodesource.gpg.key | gpg --dearmor --yes -o /usr/share/keyrings/nodesource.gpg
  echo "deb [signed-by=/usr/share/keyrings/nodesource.gpg] https://deb.nodesource.com/node_24.x nodistro main" > /etc/apt/sources.list.d/nodesource.list
  apt-get update && apt-get install -y nodejs
fi
command -v pm2 >/dev/null || npm install -g pm2

# The site runs as its own user, never as root.
id heseos >/dev/null 2>&1 || useradd -m -s /bin/bash heseos
install -d -o heseos -g heseos /var/www/heseos /var/www/heseos/shared
pm2 startup systemd -u heseos --hp /home/heseos

# Swap keeps a build from running out of memory.
if [ ! -f /swapfile ]; then
  fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

# Firewall: SSH and web only, so port 3000 stays private.
ufw allow OpenSSH && ufw allow 80/tcp && ufw allow 443/tcp && ufw --force enable
printf 'APT::Periodic::Update-Package-Lists "1";\nAPT::Periodic::Unattended-Upgrade "1";\n' > /etc/apt/apt.conf.d/20auto-upgrades

# Cloudflare's published address ranges.
IPS=$(curl -fsS https://www.cloudflare.com/ips-v4; echo; curl -fsS https://www.cloudflare.com/ips-v6)
echo "$IPS" | sed '/^$/d; s/.*/set_real_ip_from &;/' > /etc/nginx/cloudflare-ips.conf

sed "s/__DOMAIN__/$DOMAIN/g; s/__ROBOTS__/$ROBOTS/" "$HERE/nginx.conf" > /etc/nginx/sites-available/heseos
ln -sfn /etc/nginx/sites-available/heseos /etc/nginx/sites-enabled/heseos
rm -f /etc/nginx/sites-enabled/default
install -d -m 700 /etc/ssl/heseos
if [ -f /etc/ssl/heseos/origin.pem ] && [ -f /etc/ssl/heseos/origin.key ]; then
  nginx -t && systemctl reload nginx
  echo "Server ready for $DOMAIN."
else
  echo "Almost done: save the Cloudflare Origin Certificate as /etc/ssl/heseos/origin.pem and its key as origin.key, then run this again."
fi
