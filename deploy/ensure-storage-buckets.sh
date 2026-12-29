#!/usr/bin/env bash
# Creates the S3 buckets the app expects on the self-hosted SeaweedFS store
# (STORAGE_BUCKET_PUBLIC/PRIVATE/QUARANTINE) if they don't already exist.
# SeaweedFS starts with zero buckets — nothing in docker-compose provisions
# them — so this must run once per fresh environment (new VPS, wiped volume).
# Safe to re-run: CreateBucketCommand is a no-op when the bucket exists.
#
# Usage: run from the repo root on the host, after `docker compose up -d`
# has the api + seaweedfs containers up (uses `docker compose exec api`,
# which already has STORAGE_* in its environment via env_file: .env):
#   ./deploy/ensure-storage-buckets.sh
set -euo pipefail

COMPOSE_FILES=(${COMPOSE_FILE_ARGS:--f docker-compose.yml})
if [ -f docker-compose.prod.yml ] && [ "${1:-}" = "--prod" ]; then
  COMPOSE_FILES=(-f docker-compose.yml -f docker-compose.prod.yml)
fi

docker compose "${COMPOSE_FILES[@]}" exec -T api node -e '
const { S3Client, CreateBucketCommand } = require("@aws-sdk/client-s3");

const client = new S3Client({
  endpoint: process.env.STORAGE_ENDPOINT,
  region: process.env.STORAGE_REGION,
  forcePathStyle: process.env.STORAGE_FORCE_PATH_STYLE !== "false",
  credentials: {
    accessKeyId: process.env.STORAGE_ACCESS_KEY_ID_API,
    secretAccessKey: process.env.STORAGE_SECRET_ACCESS_KEY_API,
  },
});

const buckets = [
  process.env.STORAGE_BUCKET_PUBLIC,
  process.env.STORAGE_BUCKET_PRIVATE,
  process.env.STORAGE_BUCKET_QUARANTINE,
].filter(Boolean);

(async () => {
  for (const Bucket of buckets) {
    try {
      await client.send(new CreateBucketCommand({ Bucket }));
      console.log(`created bucket: ${Bucket}`);
    } catch (err) {
      if (err.name === "BucketAlreadyOwnedByYou" || err.name === "BucketAlreadyExists") {
        console.log(`bucket already exists: ${Bucket}`);
      } else {
        console.error(`failed to create bucket ${Bucket}:`, err.message);
        process.exitCode = 1;
      }
    }
  }
})();
'
