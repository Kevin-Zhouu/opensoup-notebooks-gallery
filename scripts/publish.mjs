#!/usr/bin/env node
import { execSync } from 'node:child_process';
import { resolve } from 'node:path';
import {
  createR2Client,
  getR2CredentialsFromEnv,
  objectExists,
  purgeCloudflareUrls,
  resolveEnvConfig,
  uploadObject,
} from './lib/r2.mjs';
import { loadGalleryRepo } from './lib/schema.mjs';

const IMMUTABLE_CACHE = 'public, max-age=31536000, immutable';
const MANIFEST_CACHE = 'public, max-age=30, stale-while-revalidate=300';

function parseArgs(argv) {
  const args = { env: 'prod', dryRun: false, skipPurge: false, useWrangler: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--env' && argv[i + 1]) {
      args.env = argv[++i];
    } else if (argv[i] === '--dry-run') {
      args.dryRun = true;
    } else if (argv[i] === '--skip-purge') {
      args.skipPurge = true;
    } else if (argv[i] === '--wrangler') {
      args.useWrangler = true;
    }
  }
  return args;
}

function getCommitSha() {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA.slice(0, 12);
  try {
    return execSync('git rev-parse --short=12 HEAD', { encoding: 'utf8' }).trim();
  } catch {
    return undefined;
  }
}

const args = parseArgs(process.argv.slice(2));
const envCfg = resolveEnvConfig(args.env);
const rootDir = resolve(process.cwd());

const { manifest, blobsToUpload, requiredMediaKeys } = loadGalleryRepo(rootDir, {
  galleryOrigin: envCfg.galleryOrigin,
  commitSha: getCommitSha(),
});

console.log(
  `[${envCfg.env}] Compiled gallery.json (${manifest.notebooks.length} notebooks, ${manifest.featuredLabs.length} featured labs, ${manifest.heroClips.length} hero clips).`,
);

if (args.dryRun) {
  console.log(`[dry-run] Target bucket: ${envCfg.bucket} (${envCfg.galleryOrigin})`);
  console.log(`[dry-run] Blobs to sync: ${blobsToUpload.length}`);
  console.log(`[dry-run] R2 media refs required: ${requiredMediaKeys.length}`);
  console.log(JSON.stringify(manifest, null, 2));
  process.exit(0);
}

const client = createR2Client({
  ...getR2CredentialsFromEnv(),
  useWrangler: args.useWrangler,
  galleryOrigin: envCfg.galleryOrigin,
});
console.log(`[${envCfg.env}] Using R2 transport: ${client.mode}`);

// 1. Fail fast if any referenced video recording is missing in R2 (zero broken links)
const missingMedia = [];
for (const key of requiredMediaKeys) {
  if (!(await objectExists(client, envCfg.bucket, key))) {
    missingMedia.push(key);
  }
}
if (missingMedia.length > 0) {
  console.error(`✗ Aborting publish: ${missingMedia.length} media object(s) missing in R2 bucket "${envCfg.bucket}":`);
  for (const k of missingMedia) console.error(`  - ${k}`);
  console.error('Upload recordings first via `npm run upload-media -- ...`.');
  process.exit(1);
}
console.log(`✓ All ${requiredMediaKeys.length} R2 recording references verified in "${envCfg.bucket}".`);

// 2. Upload all missing immutable content-addressed blobs FIRST
let uploadedCount = 0;
let skippedCount = 0;
for (const blob of blobsToUpload) {
  if (await objectExists(client, envCfg.bucket, blob.key)) {
    skippedCount++;
    continue;
  }
  await uploadObject(client, {
    bucket: envCfg.bucket,
    key: blob.key,
    body: blob.body,
    contentType: blob.contentType,
    cacheControl: IMMUTABLE_CACHE,
  });
  uploadedCount++;
}
console.log(`✓ Synced immutable blobs: ${uploadedCount} uploaded, ${skippedCount} already cached in R2.`);

// 3. Atomically upload v1/gallery.json LAST so visitors never observe torn reads
const manifestJson = JSON.stringify(manifest, null, 2) + '\n';
await uploadObject(client, {
  bucket: envCfg.bucket,
  key: 'v1/gallery.json',
  body: Buffer.from(manifestJson, 'utf8'),
  contentType: 'application/json; charset=utf-8',
  cacheControl: MANIFEST_CACHE,
});
console.log(`✓ Published ${envCfg.galleryOrigin}/v1/gallery.json (${Buffer.byteLength(manifestJson)} bytes).`);

// 4. Purge Cloudflare edge cache for /v1/gallery.json (non-fatal since max-age=30s)
if (!args.skipPurge) {
  try {
    const purgeRes = await purgeCloudflareUrls({
      apiToken: process.env.CLOUDFLARE_API_TOKEN || '',
      zoneId: process.env.CLOUDFLARE_ZONE_ID || '',
      urls: [`${envCfg.galleryOrigin}/v1/gallery.json`],
    });
    if (purgeRes.skipped) {
      console.log('ℹ Skipped Cloudflare edge cache purge (CLOUDFLARE_API_TOKEN or CLOUDFLARE_ZONE_ID not set).');
    } else {
      console.log(`✓ Purged Cloudflare edge cache for ${envCfg.galleryOrigin}/v1/gallery.json.`);
    }
  } catch (err) {
    console.warn(`⚠ Edge cache purge skipped (${err.message}); manifest TTL is 30s.`);
  }
}
