#!/usr/bin/env bash
# Prepares a fresh Ubuntu/Debian VPS to run CENTOP Academy. Captures, as a
# script, exactly what was done by hand to stand up the first deployment —
# run this once on a new box instead of repeating those steps manually.
#
# Usage (as root, on the target server):
#   REPO_URL=https://github.com/davidnjau/elearning-system.git \
#   DEPLOY_PATH=/opt/centop \
#   ./bootstrap-server.sh
#
# After this script finishes, you still need to:
#   1. Set the PROD_ENV_FILE GitHub Actions secret to the full contents of a
#      real .env (see .env.example for the shape) — generate each secret with
#      `openssl rand -hex 24`, never reuse the .env.example placeholder
#      values. See README.md's "Production secrets" section. The first
#      deploy writes this to /opt/centop/.env for you.
#   2. Add a DNS A record for your domain pointing at this server's IP.
#   3. Edit Caddyfile to match your domain if it differs from
#      centop.centafrique.com.
#   4. Run the first deploy (see README.md's "Manual deploy" section), or
#      just push to main if GitHub Actions is already configured — see
#      .github/workflows/ci.yml.

set -euo pipefail

REPO_URL="${REPO_URL:-https://github.com/davidnjau/elearning-system.git}"
DEPLOY_PATH="${DEPLOY_PATH:-/opt/centop}"

if [ "$(id -u)" -ne 0 ]; then
  echo "Run this as root (or with sudo)." >&2
  exit 1
fi

echo "==> Detecting OS"
. /etc/os-release
echo "Detected: $PRETTY_NAME"

if [ "$ID" != "ubuntu" ] && [ "$ID" != "debian" ]; then
  echo "This script only covers Ubuntu/Debian (apt-based). Adapt the Docker install step for other distros." >&2
  exit 1
fi

echo "==> Installing Docker Engine + Compose plugin"
apt-get update -qq
apt-get install -y -qq ca-certificates curl
install -m 0755 -d /etc/apt/keyrings
curl -fsSL "https://download.docker.com/linux/${ID}/gpg" -o /etc/apt/keyrings/docker.asc
chmod a+r /etc/apt/keyrings/docker.asc
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/${ID} \
  $VERSION_CODENAME stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null
apt-get update -qq
apt-get install -y -qq docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
docker --version
docker compose version

echo "==> Configuring the firewall (22/80/443 only)"
if command -v ufw >/dev/null 2>&1; then
  ufw allow 22/tcp
  ufw allow 80/tcp
  ufw allow 443/tcp
  ufw --force enable
  ufw status verbose
else
  echo "ufw not found — configure your firewall manually to allow only 22/80/443." >&2
fi

echo "==> Cloning the repo"
if [ -d "$DEPLOY_PATH/.git" ]; then
  echo "$DEPLOY_PATH already exists — skipping clone, pulling latest instead."
  git -C "$DEPLOY_PATH" pull origin main
else
  git clone --branch main "$REPO_URL" "$DEPLOY_PATH"
fi

cat <<EOF

==> Done. Remaining manual steps:
  1. Create $DEPLOY_PATH/.env with real secrets for this first manual deploy —
     see .env.example for the full list, and this repo's README.md "Deploying"
     section for exactly which values need to be production-fresh
     (POSTGRES_PASSWORD, MEILI_KEY, JWT_ACCESS_SECRET, JWT_REFRESH_SECRET,
     WAHA_API_KEY, WAHA_WEBHOOK_SECRET) vs. which are fine to leave as
     internal defaults (anything pointing at another container by its
     service name, e.g. WAHA_URL=http://waha:3000). Once GitHub Actions is
     deploying here (step 5), this file is regenerated from the
     PROD_ENV_FILE secret on every deploy — see README.md's "Production
     secrets" section.
  2. Point this domain's DNS A record at this server's IP.
  3. Edit $DEPLOY_PATH/Caddyfile if your domain isn't centop.centafrique.com.
  4. First deploy:
       cd $DEPLOY_PATH
       docker compose -f docker-compose.yml -f docker-compose.prod.yml build
       docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d
       docker compose -f docker-compose.yml -f docker-compose.prod.yml \\
         exec -w /repo/packages/db api npx prisma migrate deploy
       docker compose -f docker-compose.yml -f docker-compose.prod.yml \\
         exec -w /repo/packages/db api npx prisma db seed   # optional
  5. If GitHub Actions should deploy here going forward, add this server's
     SSH access as VPS_HOST/VPS_USER/DEPLOY_SSH_KEY secrets on the repo, and
     set PROD_ENV_FILE to this .env's full contents — see
     .github/workflows/ci.yml and README.md's "Production secrets" section.
EOF
