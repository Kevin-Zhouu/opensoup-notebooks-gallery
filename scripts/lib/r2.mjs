import { HeadObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

function encodeR2Key(key) {
  return String(key)
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/');
}

export function createR2Client({ accountId, accessKeyId, secretAccessKey, apiToken, useWrangler, wranglerBin, galleryOrigin }) {
  if (useWrangler) {
    return {
      mode: 'wrangler',
      wranglerBin: wranglerBin || process.env.WRANGLER_BIN || 'wrangler',
      galleryOrigin: galleryOrigin || '',
    };
  }
  if (accountId && accessKeyId && secretAccessKey) {
    const s3 = new S3Client({
      region: 'auto',
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId, secretAccessKey },
    });
    return { mode: 's3', s3, galleryOrigin: galleryOrigin || '' };
  }
  if (accountId && apiToken) {
    return { mode: 'cf-api', accountId, apiToken, galleryOrigin: galleryOrigin || '' };
  }
  throw new Error(
    'Missing R2 credentials: set CLOUDFLARE_ACCOUNT_ID + (R2_ACCESS_KEY_ID & R2_SECRET_ACCESS_KEY) or CLOUDFLARE_API_TOKEN, or pass --wrangler',
  );
}

export function resolveEnvConfig(envName) {
  const env = envName === 'staging' ? 'staging' : 'prod';
  if (env === 'staging') {
    return {
      env: 'staging',
      bucket: process.env.R2_GALLERY_BUCKET || 'opensoup-gallery-staging',
      galleryOrigin: process.env.GALLERY_ORIGIN || 'https://staging-gallery.opensoup.app',
    };
  }
  return {
    env: 'prod',
    bucket: process.env.R2_GALLERY_BUCKET || 'opensoup-gallery-prod',
    galleryOrigin: process.env.GALLERY_ORIGIN || 'https://gallery.opensoup.app',
  };
}

export function getR2CredentialsFromEnv() {
  return {
    accountId: process.env.CLOUDFLARE_ACCOUNT_ID || '',
    accessKeyId: process.env.R2_ACCESS_KEY_ID || process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || process.env.AWS_SECRET_ACCESS_KEY || '',
    apiToken: process.env.CLOUDFLARE_API_TOKEN || '',
  };
}

export async function objectExists(client, bucket, key) {
  if (client?.mode === 's3') {
    try {
      await client.s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
      return true;
    } catch (err) {
      const code = err?.$metadata?.httpStatusCode;
      if (code === 404 || err?.name === 'NotFound' || err?.name === 'NoSuchKey') {
        return false;
      }
      throw err;
    }
  }
  if (client?.mode === 'cf-api') {
    const url = `https://api.cloudflare.com/client/v4/accounts/${client.accountId}/r2/buckets/${bucket}/objects/${encodeR2Key(key)}`;
    const resp = await fetch(url, {
      method: 'HEAD',
      headers: { Authorization: `Bearer ${client.apiToken}` },
    });
    if (resp.ok) return true;
    if (resp.status === 404) return false;
    // Some R2 API tokens allow PUT + public domain reads even if HEAD returns 405/403
    if (client.galleryOrigin) {
      const pub = await fetch(`${client.galleryOrigin}/${key}`, { method: 'HEAD' });
      if (pub.ok) return true;
      if (pub.status === 404) return false;
    }
    throw new Error(`Cloudflare R2 HEAD failed (${resp.status}) for ${bucket}/${key}`);
  }
  if (client?.mode === 'wrangler') {
    if (!client.galleryOrigin) return false;
    const pub = await fetch(`${client.galleryOrigin}/${key}`, { method: 'HEAD' });
    return pub.ok;
  }
  // Legacy raw S3Client fallback
  try {
    await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    return true;
  } catch (err) {
    const code = err?.$metadata?.httpStatusCode;
    if (code === 404 || err?.name === 'NotFound' || err?.name === 'NoSuchKey') {
      return false;
    }
    throw err;
  }
}

export async function uploadObject(client, { bucket, key, body, contentType, cacheControl }) {
  if (client?.mode === 's3') {
    await client.s3.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
        CacheControl: cacheControl,
      }),
    );
    return;
  }
  if (client?.mode === 'cf-api') {
    const url = `https://api.cloudflare.com/client/v4/accounts/${client.accountId}/r2/buckets/${bucket}/objects/${encodeR2Key(key)}`;
    const resp = await fetch(url, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${client.apiToken}`,
        'Content-Type': contentType,
        'Cache-Control': cacheControl,
      },
      body,
    });
    if (!resp.ok) {
      const txt = await resp.text().catch(() => '');
      throw new Error(`Cloudflare R2 PUT failed (${resp.status}) for ${bucket}/${key}: ${txt.slice(0, 300)}`);
    }
    return;
  }
  if (client?.mode === 'wrangler') {
    const dir = mkdtempSync(join(tmpdir(), 'os-r2-put-'));
    try {
      const tmpFile = join(dir, 'payload');
      writeFileSync(tmpFile, body);
      execFileSync(
        client.wranglerBin,
        [
          'r2',
          'object',
          'put',
          `${bucket}/${key}`,
          '--file',
          tmpFile,
          '--content-type',
          contentType,
          '--cache-control',
          cacheControl,
          '--remote',
        ],
        { stdio: 'pipe', env: { ...process.env, WRANGLER_HIDE_BANNER: 'true' } },
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
    return;
  }
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: cacheControl,
    }),
  );
}

export async function purgeCloudflareUrls({ apiToken, zoneId, urls }) {
  if (!apiToken || !zoneId || !urls.length) {
    return { skipped: true };
  }
  const resp = await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/purge_cache`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ files: urls }),
  });
  const data = await resp.json();
  if (!resp.ok || !data.success) {
    throw new Error(`Cloudflare cache purge failed (${resp.status}): ${JSON.stringify(data.errors ?? data)}`);
  }
  return { skipped: false, id: data.result?.id };
}
