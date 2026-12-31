# Running the site on a VPS

Hostinger KVM 2 (Ubuntu 24.04) runs the site. Cloudflare sits in front and caches it. Films and 3D models come from a public R2 bucket. Orders, enquiries and products stay in Firebase. Replace `example.com` with your domain.

## 1. R2 bucket for films and 3D

1. Cloudflare > R2: create the bucket `heseos-public`.
2. Bucket > Settings > Custom Domains: add `media.example.com` (the domain must already be on Cloudflare).
3. Bucket > Settings > CORS policy (3D models need it):

   ```json
   [{ "AllowedOrigins": ["https://example.com", "https://www.example.com", "https://new.example.com"], "AllowedMethods": ["GET", "HEAD"], "AllowedHeaders": ["*"], "MaxAgeSeconds": 86400 }]
   ```
4. The R2 key in `.env.local` must be allowed to write to this bucket. On your computer run `deploy/upload-media.sh --dry-run`, then `deploy/upload-media.sh`.

## 2. Cloudflare

- **DNS:** when adding the domain, check every existing record was copied, above all the email (MX, SPF, DKIM) ones. Add an `A` record `new` pointing to the VPS IP, proxied.
- **SSL/TLS:** mode **Full (strict)**, and turn on **Always Use HTTPS**.
- **Origin certificate:** SSL/TLS > Origin Server > Create Certificate, for `example.com` and `*.example.com`. Keep both parts for step 3.
- **Cache Rules**, in this order (the last match wins):

| Order | Name | Expression | Setting |
|---|---|---|---|
| 1 | Pages | `(http.request.method eq "GET")` | Eligible for cache. Edge TTL: use cache-control header if present, bypass if not |
| 2 | Files | `(starts_with(http.request.uri.path, "/media/") or starts_with(http.request.uri.path, "/assets/") or starts_with(http.request.uri.path, "/_next/static/") or starts_with(http.request.uri.path, "/_next/image"))` | Eligible for cache. Edge TTL: ignore cache-control, 1 month. Status code TTL: 400 and above, no store |
| 3 | Private | `(starts_with(http.request.uri.path, "/admin") or starts_with(http.request.uri.path, "/api/"))` | Bypass cache |

The site already asks for pages to be kept 5 minutes, so rule 1 follows it. Give a replaced image a new filename.

## 3. Server (once)

As root on the VPS, copy this `deploy` folder up and run:

```bash
scp -r deploy root@VPS_IP:/root/        # from your computer
ssh root@VPS_IP
/root/deploy/setup-vps.sh new.example.com
nano /etc/ssl/heseos/origin.pem         # paste the certificate
nano /etc/ssl/heseos/origin.key         # paste the private key
chmod 600 /etc/ssl/heseos/origin.key
/root/deploy/setup-vps.sh new.example.com
```

Create `/var/www/heseos/shared/.env.local` with the values from your own `.env.local`, plus:

```
NEXT_PUBLIC_CDN_URL=https://media.example.com
# Optional: clears the cache after each deploy. The token needs only Zone > Cache Purge.
CLOUDFLARE_ZONE_ID=
CLOUDFLARE_PURGE_TOKEN=
```

Then `chown heseos:heseos` and `chmod 600` that file. Log in with an SSH key, and turn password login off once the key works.

## 4. Deploy

Commit and push first: the server builds what is on GitHub. For the first deploy, as the `heseos` user (`su - heseos`), run `ssh-keygen -t ed25519` and add the public key to the GitHub repository as a read-only deploy key. Then, as root, copy the script: `install -o heseos -m 755 /root/deploy/deploy.sh /home/heseos/deploy.sh`.

```bash
GIT_URL=git@github.com:OWNER/REPO.git ~/deploy.sh   # first time
~/deploy.sh                                         # every update
~/deploy.sh rollback                                # previous release
```

## 5. Check, then go live

1. Open `https://new.example.com`: films play, 3D loads, a form sends, admin login works. The admin password must not be `1210`; change it in **Settings**.
2. `node deploy/load-test.mjs https://new.example.com 50 30`. Cloudflare may block a large test from one computer.
3. Run `/root/deploy/setup-vps.sh "example.com www.example.com new.example.com" live`, then point `@` and `www` at the VPS. The `live` option lets Google index the site.
4. Keep the old hosting for a week. Turn on Hostinger backups, Firebase backups and an uptime alert.

Logs: `pm2 logs heseos` as the `heseos` user. Monthly: check updates, disk space and CPU (upgrade if it stays above 70%).
