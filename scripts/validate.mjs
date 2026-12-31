#!/usr/bin/env node
import { resolve } from 'node:path';
import { createR2Client, getR2CredentialsFromEnv, objectExists, resolveEnvConfig } from './lib/r2.mjs';
import { loadGalleryRepo } from './lib/schema.mjs';

function parseArgs(argv) {
  const args = { env: 'prod', checkR2: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--env' && argv[i + 1]) {
      args.env = argv[++i];
    } else if (argv[i] === '--check-r2') {
      args.checkR2 = true;
    }
  }
  return args;
}

const args = parseArgs(process.argv.slice(2));
const envCfg = resolveEnvConfig(args.env);
const rootDir = resolve(process.cwd());

const { manifest, blobsToUpload, requiredMediaKeys } = loadGalleryRepo(rootDir, {
  galleryOrigin: envCfg.galleryOrigin,
});

console.log(
  `✓ Schema valid: ${manifest.notebooks.length} notebooks, ${manifest.featuredLabs.length} featured labs, ` +
    `${manifest.heroClips.length} hero clips, ${blobsToUpload.length} local blobs, ${requiredMediaKeys.length} R2 media refs.`,
);

if (args.checkR2) {
  const client = createR2Client(getR2CredentialsFromEnv());
  const missing = [];
  for (const key of requiredMediaKeys) {
    const exists = await objectExists(client, envCfg.bucket, key);
    if (!exists) missing.push(key);
  }
  if (missing.length > 0) {
    console.error(`✗ Missing ${missing.length} referenced media object(s) in R2 bucket "${envCfg.bucket}":`);
    for (const k of missing) console.error(`  - ${k}`);
    process.exit(1);
  }
  console.log(`✓ Verified all ${requiredMediaKeys.length} R2 media objects exist in "${envCfg.bucket}".`);
}
