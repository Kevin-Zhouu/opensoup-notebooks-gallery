import { createHash } from 'node:crypto';
import { existsSync, lstatSync, readdirSync, readFileSync, realpathSync } from 'node:fs';
import { basename, extname, isAbsolute, join, relative, resolve } from 'node:path';
import YAML from 'yaml';

export const SAFE_SLUG_RE = /^[a-z0-9][a-z0-9-]{0,79}$/;
export const R2_MEDIA_REF_RE = /^r2:\/\/(v1\/media\/[a-z0-9-]+\/[a-z0-9._-]+\.(?:mp4|webm|webp|png|jpg|jpeg))$/;
export const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;
export const MAX_NOTEBOOK_JSON_BYTES = 10 * 1024 * 1024;
export const MAX_NOTES_MD_BYTES = 2 * 1024 * 1024;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const MIME_BY_EXT = {
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

export function contentTypeForPath(filePath) {
  const ext = extname(filePath).toLowerCase();
  return MIME_BY_EXT[ext] ?? 'application/octet-stream';
}

export function sha256Short(buf) {
  return createHash('sha256').update(buf).digest('hex').slice(0, 12);
}

export function isSafeSlug(id) {
  return typeof id === 'string' && SAFE_SLUG_RE.test(id);
}

/**
 * Resolve a local relative asset path strictly inside `folderDir`.
 * Rejects absolute paths, `..` traversal, missing files, non-files, and symlink escapes.
 */
export function resolveSafeLocalAsset(folderDir, relPath, contextLabel) {
  if (typeof relPath !== 'string' || !relPath.trim()) {
    throw new Error(`${contextLabel}: asset path must be a non-empty string`);
  }
  const trimmed = relPath.trim();
  if (trimmed.includes('\0') || isAbsolute(trimmed) || trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    throw new Error(`${contextLabel}: local asset path "${trimmed}" must be a relative path inside the entry folder`);
  }
  const rootReal = realpathSync(folderDir);
  const candidate = resolve(rootReal, trimmed);
  if (!existsSync(candidate)) {
    throw new Error(`${contextLabel}: referenced local file "${trimmed}" does not exist`);
  }
  const candidateReal = realpathSync(candidate);
  const rel = relative(rootReal, candidateReal);
  if (!rel || rel.startsWith('..') || isAbsolute(rel)) {
    throw new Error(`${contextLabel}: path "${trimmed}" escapes entry directory`);
  }
  const stat = lstatSync(candidateReal);
  if (!stat.isFile()) {
    throw new Error(`${contextLabel}: "${trimmed}" must be a regular file`);
  }
  return candidateReal;
}

export function parseR2MediaRef(ref, contextLabel) {
  if (typeof ref !== 'string') {
    throw new Error(`${contextLabel}: expected r2:// media ref string`);
  }
  const m = R2_MEDIA_REF_RE.exec(ref.trim());
  if (!m) {
    throw new Error(
      `${contextLabel}: invalid media ref "${ref}" (expected r2://v1/media/<slug>/<file>.mp4|webm|webp|png|jpg)`,
    );
  }
  return m[1];
}

export function validateNotebookJson(rawBuf, id) {
  if (rawBuf.byteLength === 0) {
    throw new Error(`notebooks/${id}/notebook.json: file is empty`);
  }
  if (rawBuf.byteLength > MAX_NOTEBOOK_JSON_BYTES) {
    throw new Error(`notebooks/${id}/notebook.json: exceeds ${MAX_NOTEBOOK_JSON_BYTES} byte limit`);
  }
  let parsed;
  try {
    parsed = JSON.parse(rawBuf.toString('utf8'));
  } catch (err) {
    throw new Error(`notebooks/${id}/notebook.json: invalid JSON (${err.message})`);
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error(`notebooks/${id}/notebook.json: root must be a JSON object`);
  }
  for (const dangerous of ['__proto__', 'constructor', 'prototype']) {
    if (Object.prototype.hasOwnProperty.call(parsed, dangerous)) {
      throw new Error(`notebooks/${id}/notebook.json: forbidden top-level key "${dangerous}"`);
    }
  }
  const hasContent =
    (typeof parsed.title === 'string' &&
      parsed.title.trim().length > 0 &&
      (Array.isArray(parsed.stages) ||
        Array.isArray(parsed.frames) ||
        Array.isArray(parsed.steps) ||
        Array.isArray(parsed.atoms) ||
        Boolean(parsed.tensorGraph) ||
        Boolean(parsed.scaleField))) ||
    Boolean(parsed.meta && typeof parsed.meta === 'object');
  if (!hasContent) {
    throw new Error(`notebooks/${id}/notebook.json: does not resemble an OpenSoup notebook spec`);
  }
  return parsed;
}

function normalizeOrigin(origin) {
  if (typeof origin !== 'string' || !origin.trim()) {
    throw new Error('galleryOrigin must be a non-empty https:// URL');
  }
  const trimmed = origin.trim().replace(/\/+$/, '');
  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error(`Invalid galleryOrigin "${origin}"`);
  }
  if (parsed.protocol !== 'https:' && parsed.hostname !== 'localhost' && parsed.hostname !== '127.0.0.1') {
    throw new Error(`galleryOrigin must use https:// (got "${origin}")`);
  }
  return trimmed;
}

function requireNonEmptyString(val, label) {
  if (typeof val !== 'string' || !val.trim()) {
    throw new Error(`${label} must be a non-empty string`);
  }
  return val.trim();
}

function optionalString(val, label) {
  if (val === undefined || val === null) return undefined;
  if (typeof val !== 'string') {
    throw new Error(`${label} must be a string when provided`);
  }
  const t = val.trim();
  return t.length > 0 ? t : undefined;
}

function optionalTags(val, label) {
  if (val === undefined || val === null) return undefined;
  if (!Array.isArray(val) || val.some((t) => typeof t !== 'string' || !t.trim())) {
    throw new Error(`${label} must be an array of non-empty strings`);
  }
  return val.map((t) => t.trim());
}

function registerLocalBlob(blobsMap, entryId, absPath, maxBytes, label) {
  const buf = readFileSync(absPath);
  if (buf.byteLength === 0) {
    throw new Error(`${label}: file "${basename(absPath)}" is empty`);
  }
  if (buf.byteLength > maxBytes) {
    throw new Error(`${label}: file "${basename(absPath)}" exceeds ${maxBytes} bytes`);
  }
  const hash = sha256Short(buf);
  const safeName = basename(absPath).replace(/[^a-zA-Z0-9._-]/g, '-');
  const key = `v1/blobs/${entryId}/${hash}/${safeName}`;
  if (!blobsMap.has(key)) {
    blobsMap.set(key, {
      key,
      absPath,
      body: buf,
      hash,
      bytes: buf.byteLength,
      contentType: contentTypeForPath(absPath),
    });
  }
  return { key, hash };
}

function resolveImageRef(ref, folderDir, entryId, blobsMap, requiredMediaKeys, galleryOrigin, label) {
  const str = requireNonEmptyString(ref, label);
  if (str.startsWith('r2://')) {
    const key = parseR2MediaRef(str, label);
    requiredMediaKeys.add(key);
    return `${galleryOrigin}/${key}`;
  }
  const absPath = resolveSafeLocalAsset(folderDir, str, label);
  const ext = extname(absPath).toLowerCase();
  if (!['.webp', '.png', '.jpg', '.jpeg'].includes(ext)) {
    throw new Error(`${label}: unsupported image extension "${ext}" (use .webp, .png, .jpg)`);
  }
  const { key } = registerLocalBlob(blobsMap, entryId, absPath, MAX_IMAGE_BYTES, label);
  return `${galleryOrigin}/${key}`;
}

function resolveVideoVariant(variant, folderDir, entryId, blobsMap, requiredMediaKeys, galleryOrigin, label) {
  if (!variant || typeof variant !== 'object' || Array.isArray(variant)) {
    throw new Error(`${label}: must be an object with poster and mp4`);
  }
  const poster = resolveImageRef(
    variant.poster,
    folderDir,
    entryId,
    blobsMap,
    requiredMediaKeys,
    galleryOrigin,
    `${label}.poster`,
  );
  const mp4Key = parseR2MediaRef(variant.mp4, `${label}.mp4`);
  if (!mp4Key.endsWith('.mp4')) {
    throw new Error(`${label}.mp4: must reference an .mp4 object`);
  }
  requiredMediaKeys.add(mp4Key);

  let webmUrl;
  if (variant.webm !== undefined && variant.webm !== null && variant.webm !== '') {
    const webmKey = parseR2MediaRef(variant.webm, `${label}.webm`);
    if (!webmKey.endsWith('.webm')) {
      throw new Error(`${label}.webm: must reference a .webm object`);
    }
    requiredMediaKeys.add(webmKey);
    webmUrl = `${galleryOrigin}/${webmKey}`;
  }

  return {
    poster,
    mp4: `${galleryOrigin}/${mp4Key}`,
    ...(webmUrl ? { webm: webmUrl } : {}),
  };
}

function buildHeroClipFromMeta(meta, folderDir, blobsMap, requiredMediaKeys, galleryOrigin, linkedNotebookId, label) {
  const hero = meta.recordings?.hero;
  if (!hero || typeof hero !== 'object') return null;

  const durationSec = Number(hero.durationSec);
  const width = Number(hero.width ?? 960);
  const height = Number(hero.height ?? 600);
  if (!Number.isFinite(durationSec) || durationSec <= 0 || durationSec > 120) {
    throw new Error(`${label}.recordings.hero.durationSec must be in (0, 120]`);
  }
  if (!Number.isInteger(width) || width <= 0 || !Number.isInteger(height) || height <= 0) {
    throw new Error(`${label}.recordings.hero width/height must be positive integers`);
  }

  const clipLabel = optionalString(hero.label, `${label}.recordings.hero.label`) ??
    optionalString(meta.shortTitle, `${label}.shortTitle`) ??
    requireNonEmptyString(meta.title, `${label}.title`);
  const caption = requireNonEmptyString(hero.caption ?? meta.tagline, `${label}.recordings.hero.caption`);
  const alt = requireNonEmptyString(hero.alt ?? caption, `${label}.recordings.hero.alt`);
  const bgDark = optionalString(hero.bgDark, `${label}.recordings.hero.bgDark`);

  const hasDefault = Boolean(hero.default);
  const hasLight = Boolean(hero.light);
  const hasDark = Boolean(hero.dark);
  if (!hasDefault && !hasLight && !hasDark) {
    throw new Error(`${label}.recordings.hero must define at least one of default, light, or dark`);
  }

  const clip = {
    id: meta.id,
    label: clipLabel,
    caption,
    alt,
    durationSec,
    width,
    height,
    ...(linkedNotebookId ? { notebookId: linkedNotebookId } : {}),
    ...(bgDark ? { bgDark } : {}),
  };

  if (hasDefault) {
    clip.default = resolveVideoVariant(
      hero.default,
      folderDir,
      meta.id,
      blobsMap,
      requiredMediaKeys,
      galleryOrigin,
      `${label}.recordings.hero.default`,
    );
  }
  if (hasLight) {
    clip.light = resolveVideoVariant(
      hero.light,
      folderDir,
      meta.id,
      blobsMap,
      requiredMediaKeys,
      galleryOrigin,
      `${label}.recordings.hero.light`,
    );
  }
  if (hasDark) {
    clip.dark = resolveVideoVariant(
      hero.dark,
      folderDir,
      meta.id,
      blobsMap,
      requiredMediaKeys,
      galleryOrigin,
      `${label}.recordings.hero.dark`,
    );
  }

  return clip;
}

function listSubdirs(dirPath) {
  if (!existsSync(dirPath)) return [];
  return readdirSync(dirPath, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('.'))
    .map((d) => d.name)
    .sort();
}

/**
 * Load, validate, and compile the entire `opensoup-notebooks-gallery` repository
 * into a flat `PublicGalleryManifest` + list of content-addressed local blobs + required R2 media keys.
 */
export function loadGalleryRepo(rootDir, opts = {}) {
  const galleryOrigin = normalizeOrigin(opts.galleryOrigin ?? 'https://gallery.opensoup.app');
  const commitSha = optionalString(opts.commitSha, 'commitSha');
  const generatedAt = opts.generatedAt ?? new Date().toISOString();

  const configPath = join(rootDir, 'gallery.config.yaml');
  if (!existsSync(configPath)) {
    throw new Error('Missing gallery.config.yaml at repository root');
  }
  const config = YAML.parse(readFileSync(configPath, 'utf8'));
  if (!config || typeof config !== 'object') {
    throw new Error('gallery.config.yaml must be a YAML mapping');
  }

  const heroPrimaryId = requireNonEmptyString(config.heroPrimaryId, 'gallery.config.yaml: heroPrimaryId');
  const heroClipIds = Array.isArray(config.heroClips) ? config.heroClips : [];
  const featuredLabIds = Array.isArray(config.featuredLabs) ? config.featuredLabs : [];

  const blobsMap = new Map();
  const requiredMediaKeys = new Set();
  const seenIds = new Set();

  const notebooksById = new Map();
  const clipsById = new Map();

  // 1. Scan notebooks/*
  const notebooksRoot = join(rootDir, 'notebooks');
  for (const folder of listSubdirs(notebooksRoot)) {
    if (!isSafeSlug(folder)) {
      throw new Error(`notebooks/${folder}: folder name must match ${SAFE_SLUG_RE}`);
    }
    const folderDir = join(notebooksRoot, folder);
    const metaPath = join(folderDir, 'meta.yaml');
    if (!existsSync(metaPath)) {
      throw new Error(`notebooks/${folder}: missing meta.yaml`);
    }
    const meta = YAML.parse(readFileSync(metaPath, 'utf8'));
    if (!meta || typeof meta !== 'object') {
      throw new Error(`notebooks/${folder}/meta.yaml: must be a YAML mapping`);
    }
    const id = requireNonEmptyString(meta.id, `notebooks/${folder}/meta.yaml: id`);
    if (id !== folder) {
      throw new Error(`notebooks/${folder}/meta.yaml: id "${id}" must match folder name "${folder}"`);
    }
    if (seenIds.has(id)) {
      throw new Error(`Duplicate entry id "${id}"`);
    }
    seenIds.add(id);

    const status = meta.status ?? 'published';
    if (!['published', 'unlisted', 'draft'].includes(status)) {
      throw new Error(`notebooks/${folder}/meta.yaml: invalid status "${status}"`);
    }
    if (status === 'draft') {
      continue;
    }

    const title = requireNonEmptyString(meta.title, `notebooks/${folder}/meta.yaml: title`);
    const shortTitle = optionalString(meta.shortTitle, `notebooks/${folder}/meta.yaml: shortTitle`);
    const tagline = optionalString(meta.tagline, `notebooks/${folder}/meta.yaml: tagline`);
    const description = optionalString(meta.description, `notebooks/${folder}/meta.yaml: description`);
    const tags = optionalTags(meta.tags, `notebooks/${folder}/meta.yaml: tags`);
    const minEngineVersion = optionalString(meta.minEngineVersion, `notebooks/${folder}/meta.yaml: minEngineVersion`);
    if (minEngineVersion && !SEMVER_RE.test(minEngineVersion)) {
      throw new Error(`notebooks/${folder}/meta.yaml: invalid minEngineVersion "${minEngineVersion}"`);
    }
    const updatedAt = optionalString(meta.updatedAt, `notebooks/${folder}/meta.yaml: updatedAt`) ?? generatedAt;

    // Validate & register notebook.json
    const specPath = resolveSafeLocalAsset(folderDir, './notebook.json', `notebooks/${folder}`);
    const specBuf = readFileSync(specPath);
    validateNotebookJson(specBuf, id);
    const specBlob = registerLocalBlob(blobsMap, id, specPath, MAX_NOTEBOOK_JSON_BYTES, `notebooks/${folder}`);

    // Optional notes.md
    let notesBlob = null;
    const notesCandidate = join(folderDir, 'notes.md');
    if (existsSync(notesCandidate)) {
      const notesPath = resolveSafeLocalAsset(folderDir, './notes.md', `notebooks/${folder}`);
      notesBlob = registerLocalBlob(blobsMap, id, notesPath, MAX_NOTES_MD_BYTES, `notebooks/${folder}`);
    }

    // Optional card image
    let card;
    if (meta.card && typeof meta.card === 'object') {
      const cardImage = resolveImageRef(
        meta.card.image,
        folderDir,
        id,
        blobsMap,
        requiredMediaKeys,
        galleryOrigin,
        `notebooks/${folder}/meta.yaml: card.image`,
      );
      const cardAlt = requireNonEmptyString(meta.card.alt ?? title, `notebooks/${folder}/meta.yaml: card.alt`);
      card = { image: cardImage, alt: cardAlt };
    }

    const entry = {
      id,
      status,
      title,
      ...(shortTitle ? { shortTitle } : {}),
      ...(tagline ? { tagline } : {}),
      ...(description ? { description } : {}),
      ...(tags ? { tags } : {}),
      ...(minEngineVersion ? { minEngineVersion } : {}),
      updatedAt,
      specUrl: `${galleryOrigin}/${specBlob.key}`,
      specHash: specBlob.hash,
      ...(notesBlob ? { notesUrl: `${galleryOrigin}/${notesBlob.key}`, notesHash: notesBlob.hash } : {}),
      ...(card ? { card } : {}),
    };
    notebooksById.set(id, entry);

    // Optional hero recording attached to this notebook
    const heroClip = buildHeroClipFromMeta(
      meta,
      folderDir,
      blobsMap,
      requiredMediaKeys,
      galleryOrigin,
      meta.recordings?.hero?.live === false ? undefined : id,
      `notebooks/${folder}/meta.yaml`,
    );
    if (heroClip) {
      clipsById.set(id, heroClip);
    }
  }

  // 2. Scan clips/* (standalone demo recordings without a public notebook yet)
  const clipsRoot = join(rootDir, 'clips');
  for (const folder of listSubdirs(clipsRoot)) {
    if (!isSafeSlug(folder)) {
      throw new Error(`clips/${folder}: folder name must match ${SAFE_SLUG_RE}`);
    }
    const folderDir = join(clipsRoot, folder);
    const metaPath = join(folderDir, 'meta.yaml');
    if (!existsSync(metaPath)) {
      throw new Error(`clips/${folder}: missing meta.yaml`);
    }
    const meta = YAML.parse(readFileSync(metaPath, 'utf8'));
    if (!meta || typeof meta !== 'object') {
      throw new Error(`clips/${folder}/meta.yaml: must be a YAML mapping`);
    }
    const id = requireNonEmptyString(meta.id, `clips/${folder}/meta.yaml: id`);
    if (id !== folder) {
      throw new Error(`clips/${folder}/meta.yaml: id "${id}" must match folder name "${folder}"`);
    }
    if (seenIds.has(id)) {
      throw new Error(`Duplicate entry id "${id}" (already defined in notebooks/)`);
    }
    seenIds.add(id);

    const status = meta.status ?? 'published';
    if (!['published', 'draft'].includes(status)) {
      throw new Error(`clips/${folder}/meta.yaml: invalid status "${status}"`);
    }
    if (status === 'draft') continue;

    const linkedNotebookId = optionalString(meta.notebookId, `clips/${folder}/meta.yaml: notebookId`);
    if (linkedNotebookId && !notebooksById.has(linkedNotebookId)) {
      throw new Error(`clips/${folder}/meta.yaml: linked notebookId "${linkedNotebookId}" does not exist`);
    }

    const heroClip = buildHeroClipFromMeta(
      meta,
      folderDir,
      blobsMap,
      requiredMediaKeys,
      galleryOrigin,
      linkedNotebookId,
      `clips/${folder}/meta.yaml`,
    );
    if (!heroClip) {
      throw new Error(`clips/${folder}/meta.yaml: standalone clip must define recordings.hero`);
    }
    clipsById.set(id, heroClip);
  }

  // 3. Resolve gallery.config.yaml references
  if (!notebooksById.has(heroPrimaryId)) {
    throw new Error(`gallery.config.yaml: heroPrimaryId "${heroPrimaryId}" does not match any published/unlisted notebook`);
  }

  const heroClips = [];
  const seenHero = new Set();
  for (const clipId of heroClipIds) {
    if (typeof clipId !== 'string' || !clipsById.has(clipId)) {
      throw new Error(`gallery.config.yaml: heroClips entry "${clipId}" has no recordings.hero definition`);
    }
    if (seenHero.has(clipId)) {
      throw new Error(`gallery.config.yaml: duplicate heroClips entry "${clipId}"`);
    }
    seenHero.add(clipId);
    heroClips.push(clipsById.get(clipId));
  }
  if (heroClips.length === 0) {
    throw new Error('gallery.config.yaml: heroClips must contain at least 1 clip');
  }

  const featuredLabs = [];
  const seenLabs = new Set();
  for (const labId of featuredLabIds) {
    if (typeof labId !== 'string' || !notebooksById.has(labId)) {
      throw new Error(`gallery.config.yaml: featuredLabs entry "${labId}" does not exist in notebooks/`);
    }
    if (seenLabs.has(labId)) {
      throw new Error(`gallery.config.yaml: duplicate featuredLabs entry "${labId}"`);
    }
    seenLabs.add(labId);
    const nb = notebooksById.get(labId);
    if (!nb.card?.image) {
      throw new Error(`gallery.config.yaml: featuredLabs entry "${labId}" must define card.image in meta.yaml`);
    }
    if (!nb.description) {
      throw new Error(`gallery.config.yaml: featuredLabs entry "${labId}" must define description in meta.yaml`);
    }
    featuredLabs.push({
      id: nb.id,
      title: nb.title,
      ...(nb.shortTitle ? { shortTitle: nb.shortTitle } : {}),
      description: nb.description,
      image: nb.card.image,
      alt: nb.card.alt,
      ...(nb.tags ? { tags: nb.tags } : {}),
      ...(nb.minEngineVersion ? { minEngineVersion: nb.minEngineVersion } : {}),
    });
  }
  if (featuredLabs.length === 0) {
    throw new Error('gallery.config.yaml: featuredLabs must contain at least 1 featured lab');
  }

  const notebooks = Array.from(notebooksById.values()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const manifest = {
    schemaVersion: 1,
    generatedAt,
    ...(commitSha ? { commitSha } : {}),
    galleryOrigin,
    heroPrimaryId,
    heroClips,
    featuredLabs,
    notebooks,
  };

  return {
    manifest,
    blobsToUpload: Array.from(blobsMap.values()),
    requiredMediaKeys: Array.from(requiredMediaKeys).sort(),
  };
}
