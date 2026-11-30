# Linux VPS deployment

Run the CMS on loopback. Nginx serves the live static files and forwards `/admin/`, `/api/` and `/cms-preview/` on the same HTTPS hostname.

## Set up the files

1. Install Node 22.23.5 or a newer Node 22 patch and Nginx. Create a service user named `ceosuite`. Put an approved copy of `main` in `/srv/ceosuite/app`.
2. Give the service user write access to `/srv/ceosuite/data`. On Debian or Ubuntu, use `sudo install -d -o ceosuite -g www-data -m 2750 /srv/ceosuite/data` so Nginx can read releases. Keep the application and data directories separate.
3. From the application root, run `npm ci --prefix admin --omit=dev`. Copy the two example env files if needed and run `npm run mode:switch -- disk`. Set `SITE_URL=https://example.com` in the root `.env`. In `admin/.env` set these values.

```dotenv
CMS_STORAGE_MODE=disk
CMS_DATA_DIR=/srv/ceosuite/data
CMS_ORIGIN=https://example.com
CMS_HOST=127.0.0.1
CMS_TRUST_PROXY=loopback
PORT=3080
NODE_ENV=production
CMS_STAFF_FILE=/etc/ceosuite/cms-staff.json
CMS_SESSION_SECRET=replace-with-a-generated-secret
```

Generate the session secret with `node -p "require('node:crypto').randomBytes(32).toString('hex')"`. Use the [staff account template](PROJECT-GUIDE.md#3-generate-the-staff-password-hashes). Keep the staff file readable only by `ceosuite`. Give the service user read access to the env files and keep the admin env private.

## Build and start

From the application root, run the first build as the service user.

```sh
sudo -u ceosuite sh -c 'umask 027; npm --prefix admin run build:live'
```

The first build uses the site templates. GitHub drafts and saved photos stay in GitHub.

Set up a systemd unit at `/etc/systemd/system/ceosuite-cms.service`. Use the absolute Node path on your server.

```ini
[Unit]
Description=CEO SUITE and Work Wise CMS
After=network.target

[Service]
User=ceosuite
UMask=0027
WorkingDirectory=/srv/ceosuite/app/admin
ExecStart=/usr/bin/node --env-file=.env server.mjs
Restart=on-failure
TimeoutStopSec=16min

[Install]
WantedBy=multi-user.target
```

Run `sudo systemctl daemon-reload`, then `sudo systemctl enable --now ceosuite-cms`.

## Route the public site and editor

Add these locations to the public domain’s HTTPS server block. Configure the certificate and HTTP-to-HTTPS redirect for that domain.

```nginx
root /srv/ceosuite/data/live;
index index.html;
open_file_cache off;

location ~ ^/(admin|api|cms-preview)(/|$) {
    client_max_body_size 9m;
    proxy_pass http://127.0.0.1:3080;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Host $host;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
}

location / {
    rewrite ^/ceosuite/$ /en-sg/ redirect;
    rewrite ^/workwise/$ /workwise/en-hk/ redirect;
    try_files $uri $uri/ =404;
    add_header X-Content-Type-Options nosniff always;
    add_header X-Frame-Options SAMEORIGIN always;
    add_header Referrer-Policy strict-origin-when-cross-origin always;
    add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=()" always;
    add_header Strict-Transport-Security "max-age=31536000" always;
    add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; frame-src 'self' https://www.google.com https://maps.google.com https://my.matterport.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'" always;
}
```

Use `sudo nginx -t` before reloading Nginx. Open `/admin/` and check `/en-sg/` and `/workwise/en-hk/` on the same hostname.

## Publish and update

**Publish To Website** validates the batch, writes `data/draft.json` and photos under `data/uploads/`, then builds both sites in one release with the staged changes applied. Once the build passes, the CMS atomically switches `data/live` to the completed site under `data/releases/`. A build failure leaves the current site live and the saved changes available for retry. Check `sudo journalctl -u ceosuite-cms` for the service log.

Deployment History records each CMS publication with its publishing account. Older releases keep their content and history files so staff can preview them and restore a draft. The server retains full site builds for the current and previous release. Publications made before history tracking was installed may have no history entry.

For a code update, stop the CMS service, update the approved application files from `main`, install dependencies, and run `build:live` again as `ceosuite`. It rebuilds the currently published content. Start the CMS service after the update. Back up `/srv/ceosuite/data` and `/etc/ceosuite` separately from the application checkout.
