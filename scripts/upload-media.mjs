#!/usr/bin/env node
/**
 * Upload a recording (.mp4 and optional .webm) directly to Cloudflare R2 under an immutable
 * content-addressed key, auto-extract a Frame-0 WebP poster + exact dimensions/duration via
 * ffmpeg/ffprobe, and update the entry's `meta.yaml`.
 *
 * Usage:
 *   npm run upload-media -- --id dna-lab --video ./recording.mp4 [--webm ./recording.webm] \
 *     [--poster ./poster.webp] [--theme default|light|dark] [--env both|prod|staging]
 */
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import YAML from 'yaml';
import { createR2Client, getR2CredentialsFromEnv, objectExists, resolveEnvConfig, uploadObject } from './lib/r2.mjs';
import { isSafeSlug, sha256Short } from './lib/schema.mjs';

const IMMUTABLE_CACHE = 'public, max-age=31536000, immutable';

function parseArgs(argv) {
  const args = { theme: 'default', env: 'both', kind: 'auto' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--id') args.id = argv[++i];
    else if (a === '--video' || a === '--mp4') args.mp4 = argv[++i];
    else if (a === '--webm') args.webm = argv[++i];
    else if (a === '--poster') args.poster = argv[++i];
    else if (a === '--theme') args.theme = argv[++i];
    else if (a === '--env') args.env = argv[++i];
    else if (a === '--caption') args.caption = argv[++i];
    else if (a === '--alt') args.alt = argv[++i];
    else if (a === '--kind') args.kind = argv[++i];
  }
  return args;
}

function probeVideo(mp4Path) {
  try {
    const raw = execFileSync(
      'ffprobe',
      ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', mp4Path],
      { encoding: 'utf8' },
    );
    const parsed = JSON.parse(raw);
    const stream = parsed.streams?.[0] ?? {};
    const duration = Number(parsed.format?.duration);
    return {
      width: Number(stream.width) || 960,
      height: Number(stream.height) || 600,
      durationSec: Number.isFinite(duration) && duration > 0 ? Math.round(duration * 10) / 10 : undefined,
    };
  } catch {
    return { width: 960, height: 600, durationSec: undefined };
  }
}

function extractFrameZeroPoster(mp4Path, outWebpPath) {
  execFileSync(
    'ffmpeg',
    ['-y', '-i', mp4Path, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '84', outWebpPath],
    { stdio: 'pipe' },
  );
}

const args = parseArgs(process.argv.slice(2));
if (!args.id || !isSafeSlug(args.id)) {
  console.error('Error: --id <slug> is required and must match /^[a-z0-9][a-z0-9-]{0,79}$/.');
  process.exit(1);
}
if (!args.mp4 || !existsSync(args.mp4)) {
  console.error('Error: --video <path-to-mp4> is required and must exist.');
  process.exit(1);
}
if (!['default', 'light', 'dark'].includes(args.theme)) {
  console.error('Error: --theme must be default, light, or dark.');
  process.exit(1);
}

const rootDir = resolve(process.cwd());
const notebookDir = join(rootDir, 'notebooks', args.id);
const clipDir = join(rootDir, 'clips', args.id);
const targetDir =
  args.kind === 'clip'
    ? clipDir
    : args.kind === 'notebook'
      ? notebookDir
      : existsSync(notebookDir)
        ? notebookDir
        : clipDir;

const metaPath = join(targetDir, 'meta.yaml');
if (!existsSync(metaPath)) {
  console.error(`Error: ${metaPath} does not exist. Create the entry folder + meta.yaml first.`);
  process.exit(1);
}

const mp4Abs = resolve(args.mp4);
const mp4Buf = readFileSync(mp4Abs);
const mp4Hash = sha256Short(mp4Buf);
const variantPrefix = args.theme === 'default' ? 'hero' : `hero-${args.theme}`;
const mp4Key = `v1/media/${args.id}/${variantPrefix}-${mp4Hash}.mp4`;

let webmBuf = null;
let webmKey = null;
if (args.webm) {
  const webmAbs = resolve(args.webm);
  if (!existsSync(webmAbs)) {
    console.error(`Error: --webm file not found: ${webmAbs}`);
    process.exit(1);
  }
  webmBuf = readFileSync(webmAbs);
  const webmHash = sha256Short(webmBuf);
  webmKey = `v1/media/${args.id}/${variantPrefix}-${webmHash}.webm`;
}

// Extract or copy Frame-0 poster into the entry folder (tracked in git, synced to R2 by publish)
const posterFileName = args.theme === 'default' ? 'poster.webp' : `poster-${args.theme}.webp`;
const posterDest = join(targetDir, posterFileName);
if (args.poster) {
  copyFileSync(resolve(args.poster), posterDest);
} else {
  extractFrameZeroPoster(mp4Abs, posterDest);
}

const probe = probeVideo(mp4Abs);
const targetEnvs = args.env === 'both' ? ['staging', 'prod'] : [args.env];
const client = createR2Client(getR2CredentialsFromEnv());

for (const envName of targetEnvs) {
  const { bucket } = resolveEnvConfig(envName);
  if (!(await objectExists(client, bucket, mp4Key))) {
    await uploadObject(client, {
      bucket,
      key: mp4Key,
      body: mp4Buf,
      contentType: 'video/mp4',
      cacheControl: IMMUTABLE_CACHE,
    });
    console.log(`✓ Uploaded ${mp4Key} -> ${bucket} (${mp4Buf.byteLength} bytes)`);
  } else {
    console.log(`• Already in ${bucket}: ${mp4Key}`);
  }
  if (webmBuf && webmKey) {
    if (!(await objectExists(client, bucket, webmKey))) {
      await uploadObject(client, {
        bucket,
        key: webmKey,
        body: webmBuf,
        contentType: 'video/webm',
        cacheControl: IMMUTABLE_CACHE,
      });
      console.log(`✓ Uploaded ${webmKey} -> ${bucket} (${webmBuf.byteLength} bytes)`);
    } else {
      console.log(`• Already in ${bucket}: ${webmKey}`);
    }
  }
}

// Update meta.yaml cleanly in place
const meta = YAML.parse(readFileSync(metaPath, 'utf8'));
meta.recordings = meta.recordings ?? {};
meta.recordings.hero = meta.recordings.hero ?? {};
if (probe.durationSec && !meta.recordings.hero.durationSec) {
  meta.recordings.hero.durationSec = probe.durationSec;
}
meta.recordings.hero.width = probe.width;
meta.recordings.hero.height = probe.height;
if (args.caption) meta.recordings.hero.caption = args.caption;
if (args.alt) meta.recordings.hero.alt = args.alt;

meta.recordings.hero[args.theme] = {
  poster: `./${basename(posterDest)}`,
  mp4: `r2://${mp4Key}`,
  ...(webmKey ? { webm: `r2://${webmKey}` } : {}),
};

writeFileSync(metaPath, YAML.stringify(meta, { lineWidth: 100 }), 'utf8');
console.log(`✓ Updated ${metaPath} (${args.theme} -> r2://${mp4Key})`);
