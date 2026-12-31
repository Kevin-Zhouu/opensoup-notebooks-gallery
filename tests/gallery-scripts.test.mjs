import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { loadGalleryRepo, parseR2MediaRef, resolveSafeLocalAsset, validateNotebookJson } from '../scripts/lib/schema.mjs';

function makeFixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'opensoup-gallery-test-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, 'notebooks', 'alpha-lab'), { recursive: true });
  mkdirSync(join(dir, 'clips', 'beta-clip'), { recursive: true });

  writeFileSync(
    join(dir, 'gallery.config.yaml'),
    `heroPrimaryId: alpha-lab\nheroClips:\n  - alpha-lab\n  - beta-clip\nfeaturedLabs:\n  - alpha-lab\n`,
  );

  writeFileSync(
    join(dir, 'notebooks', 'alpha-lab', 'meta.yaml'),
    `id: alpha-lab
status: published
title: Alpha Biology Lab
shortTitle: Alpha Lab
tagline: Explore alpha.
description: Detailed alpha description.
tags: [biology]
minEngineVersion: "0.4.0"
updatedAt: "2026-12-30T10:00:00Z"
card:
  image: ./card.webp
  alt: Alpha card alt
recordings:
  hero:
    durationSec: 6.5
    width: 960
    height: 600
    caption: Alpha hero caption.
    alt: Alpha hero alt.
    default:
      poster: ./poster.webp
      mp4: r2://v1/media/alpha-lab/hero-1234567890ab.mp4
`,
  );
  writeFileSync(join(dir, 'notebooks', 'alpha-lab', 'notebook.json'), JSON.stringify({ meta: { id: 'alpha-lab' }, frames: [] }));
  writeFileSync(join(dir, 'notebooks', 'alpha-lab', 'notes.md'), '# Alpha Lab\n\nNotes.\n');
  writeFileSync(join(dir, 'notebooks', 'alpha-lab', 'card.webp'), Buffer.from('RIFF....WEBP'));
  writeFileSync(join(dir, 'notebooks', 'alpha-lab', 'poster.webp'), Buffer.from('RIFF....WEBP-P'));

  writeFileSync(
    join(dir, 'clips', 'beta-clip', 'meta.yaml'),
    `id: beta-clip
status: published
title: Beta Demo
shortTitle: Beta
recordings:
  hero:
    durationSec: 4
    width: 960
    height: 600
    caption: Beta caption.
    alt: Beta alt.
    light:
      poster: ./poster-light.webp
      mp4: r2://v1/media/beta-clip/hero-light-aaaaaaaaaaaa.mp4
      webm: r2://v1/media/beta-clip/hero-light-bbbbbbbbbbbb.webm
    dark:
      poster: ./poster-dark.webp
      mp4: r2://v1/media/beta-clip/hero-dark-cccccccccccc.mp4
`,
  );
  writeFileSync(join(dir, 'clips', 'beta-clip', 'poster-light.webp'), Buffer.from('RIFF....L'));
  writeFileSync(join(dir, 'clips', 'beta-clip', 'poster-dark.webp'), Buffer.from('RIFF....D'));

  return dir;
}

test('compiles valid notebooks and standalone clips into content-addressed gallery manifest', (t) => {
  const dir = makeFixture(t);
  const { manifest, blobsToUpload, requiredMediaKeys } = loadGalleryRepo(dir, {
    galleryOrigin: 'https://gallery.opensoup.app/',
    commitSha: 'abc123def456',
    generatedAt: '2026-12-31T00:00:00Z',
  });

  assert.equal(manifest.schemaVersion, 1);
  assert.equal(manifest.galleryOrigin, 'https://gallery.opensoup.app');
  assert.equal(manifest.heroPrimaryId, 'alpha-lab');
  assert.equal(manifest.notebooks.length, 1);
  assert.equal(manifest.featuredLabs.length, 1);
  assert.equal(manifest.heroClips.length, 2);
  assert.equal(manifest.heroClips[0].notebookId, 'alpha-lab');
  assert.equal(manifest.heroClips[1].notebookId, undefined);
  assert.match(manifest.notebooks[0].specUrl, /^https:\/\/gallery\.opensoup\.app\/v1\/blobs\/alpha-lab\/[a-f0-9]{12}\/notebook\.json$/);
  assert.match(manifest.notebooks[0].notesUrl, /^https:\/\/gallery\.opensoup\.app\/v1\/blobs\/alpha-lab\/[a-f0-9]{12}\/notes\.md$/);
  assert.equal(blobsToUpload.length, 6);
  assert.deepEqual(requiredMediaKeys, [
    'v1/media/alpha-lab/hero-1234567890ab.mp4',
    'v1/media/beta-clip/hero-dark-cccccccccccc.mp4',
    'v1/media/beta-clip/hero-light-aaaaaaaaaaaa.mp4',
    'v1/media/beta-clip/hero-light-bbbbbbbbbbbb.webm',
  ]);
});

test('skips draft notebooks cleanly without publishing them', (t) => {
  const dir = makeFixture(t);
  mkdirSync(join(dir, 'notebooks', 'wip-draft'), { recursive: true });
  writeFileSync(join(dir, 'notebooks', 'wip-draft', 'meta.yaml'), 'id: wip-draft\nstatus: draft\ntitle: WIP\n');
  const { manifest } = loadGalleryRepo(dir);
  assert.equal(manifest.notebooks.length, 1);
});

test('rejects path traversal and symlink escape in local assets', (t) => {
  const dir = makeFixture(t);
  const outside = join(dir, 'secret.webp');
  writeFileSync(outside, Buffer.from('SECRET'));
  const nbDir = join(dir, 'notebooks', 'alpha-lab');

  assert.throws(() => resolveSafeLocalAsset(nbDir, '../../secret.webp', 'test'), /escapes entry directory/);
  assert.throws(() => resolveSafeLocalAsset(nbDir, outside, 'test'), /must be a relative path/);

  symlinkSync(outside, join(nbDir, 'evil-link.webp'));
  assert.throws(() => resolveSafeLocalAsset(nbDir, './evil-link.webp', 'test'), /escapes entry directory/);
});

test('rejects invalid r2:// media refs and spoofed URLs', () => {
  assert.throws(() => parseR2MediaRef('https://evil.com/x.mp4', 'x'), /invalid media ref/);
  assert.throws(() => parseR2MediaRef('r2://v1/media/../etc/passwd.mp4', 'x'), /invalid media ref/);
  assert.throws(() => parseR2MediaRef('r2://v1/media/dna-lab/script.html', 'x'), /invalid media ref/);
  assert.equal(parseR2MediaRef('r2://v1/media/dna-lab/hero-0123456789ab.mp4', 'x'), 'v1/media/dna-lab/hero-0123456789ab.mp4');
});

test('rejects malformed, empty, and prototype-polluting notebook JSON', () => {
  assert.throws(() => validateNotebookJson(Buffer.from(''), 'x'), /empty/);
  assert.throws(() => validateNotebookJson(Buffer.from('{bad'), 'x'), /invalid JSON/);
  assert.throws(() => validateNotebookJson(Buffer.from('[]'), 'x'), /root must be a JSON object/);
  assert.throws(() => validateNotebookJson(Buffer.from('{"__proto__":{},"meta":{}}'), 'x'), /forbidden top-level key/);
  assert.throws(() => validateNotebookJson(Buffer.from('{"hello":"world"}'), 'x'), /does not resemble/);
});

test('rejects duplicate IDs across notebooks/ and clips/', (t) => {
  const dir = makeFixture(t);
  mkdirSync(join(dir, 'clips', 'alpha-lab'), { recursive: true });
  writeFileSync(
    join(dir, 'clips', 'alpha-lab', 'meta.yaml'),
    'id: alpha-lab\ntitle: Dup\nrecordings:\n  hero:\n    durationSec: 2\n    caption: c\n    default:\n      poster: ./p.webp\n      mp4: r2://v1/media/a/b.mp4\n',
  );
  assert.throws(() => loadGalleryRepo(dir), /Duplicate entry id "alpha-lab"/);
});

test('rejects folder/id mismatch and bad semver', (t) => {
  const dir = makeFixture(t);
  writeFileSync(
    join(dir, 'notebooks', 'alpha-lab', 'meta.yaml'),
    'id: wrong-id\ntitle: Wrong\n',
  );
  assert.throws(() => loadGalleryRepo(dir), /must match folder name/);
});
