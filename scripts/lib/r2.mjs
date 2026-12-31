import { HeadObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';

export function createR2Client({ accountId, accessKeyId, secretAccessKey }) {
  if (!accountId || !accessKeyId || !secretAccessKey) {
    throw new Error(
      'Missing R2 credentials: set CLOUDFLARE_ACCOUNT_ID, R2_ACCESS_KEY_ID (or AWS_ACCESS_KEY_ID), and R2_SECRET_ACCESS_KEY (or AWS_SECRET_ACCESS_KEY)',
    );
  }
  return new S3Client({
    region: 'auto',
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId, secretAccessKey },
  });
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
  };
}

export async function objectExists(client, bucket, key) {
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
