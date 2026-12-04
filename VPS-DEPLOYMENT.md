# Ubuntu VPS setup

Use Ubuntu Server 24.04 LTS, x64, Gen2. You’ll need a VPS account with `sudo`, access to the private repo’s GitHub settings, and control of the site’s DNS. Replace `example.com`, `VPS_IP` and `VPS_USER` with your values. Allow inbound TCP 22 from your IP and TCP 80 and 443 from the internet in the provider firewall and any firewall enabled on Ubuntu.

One VPS runs both components. Nginx serves the static ABC and XYZ site and forwards `/admin`, `/api` and the CMS preview routes to the Node service on loopback. Disk mode stores CMS edits and uploads under `/srv/ceosuite/data` and publishes a new static release on this server when staff save changes.

## 1. Sign in from Windows

Run in PowerShell. Reuse the key if you already made it.

~~~powershell
New-Item -ItemType Directory -Force "$env:USERPROFILE/.ssh" | Out-Null
ssh-keygen -t ed25519 -f "$env:USERPROFILE/.ssh/ceosuite-vps"
Get-Content "$env:USERPROFILE/.ssh/ceosuite-vps.pub"
~~~

Add the displayed public key when creating the VPS, or give it to the VPS administrator to add to your account. If you already have console access as `VPS_USER`, run these commands there. Append the public key on its own line and keep the other keys in the file.

~~~bash
install -d -m 0700 ~/.ssh
touch ~/.ssh/authorized_keys
chmod 0600 ~/.ssh/authorized_keys
read -r -p 'Paste the public key and press Enter. ' vps_public_key &&
  printf '%s\n' "$vps_public_key" >> ~/.ssh/authorized_keys
sudo ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
~~~

Connect from PowerShell. On first login, compare the host fingerprint with the one from the VPS console or administrator. [Ubuntu SSH setup](https://ubuntu.com/server/docs/how-to/security/openssh-server/)

~~~powershell
ssh -i "$env:USERPROFILE/.ssh/ceosuite-vps" VPS_USER@VPS_IP
~~~

## 2. Install packages and Node

Run on Ubuntu. `uname -m` should show `x86_64`.

~~~bash
uname -m
sudo apt update
sudo apt install -y ca-certificates curl git openssh-client nginx certbot python3-certbot-nginx xz-utils gpgv nano

(
  set -e
  cd "$(mktemp -d)"
  node_version=v22.23.5
  archive="node-$node_version-linux-x64.tar.xz"
  curl -fsSO "https://nodejs.org/dist/$node_version/$archive"
  curl -fsSO "https://nodejs.org/dist/$node_version/SHASUMS256.txt.asc"
  curl -fsSL -o nodejs-keyring.kbx https://raw.githubusercontent.com/nodejs/release-keys/main/gpg/pubring.kbx
  gpgv --keyring "$PWD/nodejs-keyring.kbx" --output SHASUMS256.txt < SHASUMS256.txt.asc
  sha256sum --check --ignore-missing SHASUMS256.txt
  sudo install -d -m 0755 /opt/nodejs
  sudo tar --no-same-owner -xJf "$archive" -C /opt/nodejs
  for bin in node npm npx; do
    sudo ln -sfn "/opt/nodejs/${archive%.tar.xz}/bin/$bin" "/usr/local/bin/$bin"
  done
)
node --version
npm --version
~~~

Use the version in `.nvmrc` if it has changed. [Official Node releases](https://nodejs.org/en/download/archive/v22)

## 3. Clone the private repository

Run `sudo -i` and use that root shell for steps 3–5. The checkout is private.

~~~bash
sudo useradd --system --user-group --home-dir /srv/ceosuite --shell /usr/sbin/nologin ceosuite
sudo install -d -o ceosuite -g www-data -m 0750 /srv/ceosuite
sudo install -d -o ceosuite -g www-data -m 2750 /srv/ceosuite/data
sudo install -d -o ceosuite -g ceosuite -m 0700 /srv/ceosuite/.ssh
sudo -u ceosuite -H ssh-keygen -t ed25519 -N '' -f /srv/ceosuite/.ssh/id_ed25519
sudo -u ceosuite cat /srv/ceosuite/.ssh/id_ed25519.pub
~~~

In the GitHub repository, open **Settings → Deploy keys → Add deploy key** and paste the server’s public key. Leave **Allow write access** unchecked. Compare GitHub’s host fingerprint on first connection. [Deploy keys](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/managing-deploy-keys) · [Host fingerprints](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/githubs-ssh-key-fingerprints)

~~~bash
sudo -u ceosuite -H sh -c 'umask 027; git clone --branch test-server git@github.com:gene246/ceosuite-website.git /srv/ceosuite/app'
cd /srv/ceosuite/app
sudo -u ceosuite npm ci --prefix admin --omit=dev
~~~

## 4. Configure the VPS

~~~bash
sudo -u ceosuite install -m 0600 .env.example .env
sudo -u ceosuite install -m 0600 admin/.env.example admin/.env
sudo -u ceosuite npm run mode:switch -- disk
sudo -u ceosuite nano .env
sudo -u ceosuite node -p "require('node:crypto').randomBytes(32).toString('hex')"
sudo -u ceosuite nano admin/.env
~~~

Set `SITE_URL=https://example.com` in the root `.env`. This branch sets both brands’ contact defaults in `.env.example`. Set the root `.env` contact values to match if reusing an existing server configuration. Set these values in `admin/.env` and paste the generated session secret. Disk mode works without GitHub App credentials.

~~~dotenv
CMS_STORAGE_MODE=disk
CMS_DATA_DIR=/srv/ceosuite/data
CMS_ORIGIN=https://example.com
SITE_URL=https://example.com
CMS_HOST=127.0.0.1
CMS_TRUST_PROXY=loopback
PORT=3080
NODE_ENV=production
CMS_STAFF_FILE=/etc/ceosuite/cms-staff.json
CMS_SESSION_SECRET=PASTE_GENERATED_SECRET
~~~

Create the private staff file. For a new account, use a password of at least 14 characters and up to 72 UTF-8 bytes.

~~~bash
sudo install -d -o root -g ceosuite -m 0750 /etc/ceosuite
sudo -u ceosuite npm --prefix admin run hash-password
sudoedit /etc/ceosuite/cms-staff.json
~~~

Paste the account below and replace `PASTE_GENERATED_HASH` with the hash printed by the command. You can also paste your existing private staff JSON. [Staff accounts](docs/cms-staff-accounts.md#add-an-account)

~~~json
[
  {
    "username": "SEO-User01",
    "auditId": "seo-user01",
    "role": "seo",
    "brands": ["ceosuite", "workwise"],
    "passwordHash": "PASTE_GENERATED_HASH"
  }
]
~~~

~~~bash
sudo chown root:ceosuite /etc/ceosuite/cms-staff.json
sudo chmod 0640 /etc/ceosuite/cms-staff.json
sudo -u ceosuite npm --prefix admin run check-staff -- /etc/ceosuite/cms-staff.json
sudo -u ceosuite npm run mode:view
sudo -u ceosuite -g www-data sh -c 'umask 027; npm --prefix admin run build:live'
~~~

The first disk build starts from the site templates. Render’s published CMS edits, drafts and uploaded photos stay in GitHub. Check both brands on a test domain first if you’re moving a live site from Render.

## 5. Start the CMS and Nginx

Open `sudoedit /etc/systemd/system/ceosuite-cms.service` and paste.

~~~ini
[Unit]
Description=CEO SUITE and Work Wise CMS
After=network.target

[Service]
User=ceosuite
Group=www-data
SupplementaryGroups=ceosuite
UMask=0027
WorkingDirectory=/srv/ceosuite/app/admin
ExecStart=/usr/local/bin/node --env-file=.env server.mjs
Restart=on-failure
TimeoutStopSec=16min

[Install]
WantedBy=multi-user.target
~~~

~~~bash
sudo systemctl daemon-reload
sudo systemctl enable --now ceosuite-cms
curl -fsS --retry 10 --retry-connrefused --retry-delay 1 http://127.0.0.1:3080/healthz
~~~

Open `sudoedit /etc/nginx/sites-available/ceosuite` and paste. If the domain already has an Nginx configuration, apply these routes in its existing server block.

~~~nginx
server {
    listen 80;
    server_name example.com;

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
}
~~~

~~~bash
sudo ln -s /etc/nginx/sites-available/ceosuite /etc/nginx/sites-enabled/ceosuite
sudo nginx -t && sudo systemctl enable --now nginx && sudo systemctl reload nginx
~~~

Set the domain’s DNS `A` record to the VPS public IPv4 address and wait for it to resolve. Remove a stale `AAAA` record for this hostname if you’re using the IPv4-only configuration above. When the domain reaches this Nginx server, run the certificate setup. Use a contact email you monitor when Certbot prompts. [Certbot Nginx setup](https://eff-certbot.readthedocs.io/en/stable/using.html#nginx)

~~~bash
getent ahostsv4 example.com
sudo certbot --nginx -d example.com --redirect
sudo nginx -t
sudo systemctl enable --now certbot.timer
sudo certbot renew --dry-run
curl -fsS -o /dev/null https://example.com/admin/
curl -fsS -o /dev/null https://example.com/en-sg/
curl -fsS -o /dev/null https://example.com/workwise/en-hk/
curl -fsS -o /dev/null https://example.com/sitemap.xml
~~~

Open `/admin/`, sign in with the staff account and open the preview for each brand before sharing the URL. Run `exit` to leave the root shell.

## Switch modes

Run from the repo root. The command edits only that checkout’s `admin/.env`. Restart the CMS after changing modes.

~~~bash
npm run mode:view
~~~

- **VPS** uses `disk`. In the VPS root shell, run `sudo -u ceosuite npm run mode:switch -- disk` from `/srv/ceosuite/app`. Keep this Nginx setup in disk mode. CMS content lives in `/srv/ceosuite/data`.
- **Render** uses `github`. Run `npm run mode:switch -- github` in a local checkout to use the GitHub App there. On Render, set `CMS_STORAGE_MODE=github` in the CMS service environment with the other [GitHub App settings](PROJECT-GUIDE.md#set-up-the-staff-editor). Service environment values take precedence.
- Point DNS at whichever host should serve the public site after checking its content. Drafts and uploads stay with their storage mode. For sign-ins that survive restarts, configure an optional persistent Redis store separately on each host in `CMS_SESSION_REDIS_URL`.

## Backup and errors

Stop the CMS briefly during the backup so drafts and photos are captured together. The public site stays available through Nginx.

~~~bash
sudo install -d -m 0700 /var/backups/ceosuite
sudo systemctl stop ceosuite-cms
sudo sh -c 'umask 077; tar -C / -czf "/var/backups/ceosuite/$(date +%F-%H%M%S).tar.gz" srv/ceosuite/data etc/ceosuite srv/ceosuite/app/.env srv/ceosuite/app/admin/.env'
sudo systemctl start ceosuite-cms
sudo journalctl -u ceosuite-cms -n 80 --no-pager
sudo nginx -t
~~~

Keep the backup private and off the VPS. A failed build leaves the existing public release active.

After backing up, run `sudo -i` and update the code from `test-server`.

~~~bash
cd /srv/ceosuite/app
sudo -u ceosuite git rev-parse HEAD
sudo systemctl stop ceosuite-cms
sudo -u ceosuite -H sh -c 'umask 027; git switch test-server && git pull --ff-only origin test-server' &&
  sudo -u ceosuite npm ci --prefix admin --omit=dev &&
  sudo -u ceosuite -g www-data sh -c 'umask 027; npm --prefix admin run build:live' &&
  sudo systemctl start ceosuite-cms
~~~

Keep the commit ID printed above. To roll back the code after a failed update, replace `PREVIOUS_COMMIT` with that ID.

~~~bash
sudo -u ceosuite -H sh -c 'umask 027; git switch --detach PREVIOUS_COMMIT' &&
  sudo -u ceosuite npm ci --prefix admin --omit=dev &&
  sudo -u ceosuite -g www-data sh -c 'umask 027; npm --prefix admin run build:live' &&
  sudo systemctl start ceosuite-cms
~~~
