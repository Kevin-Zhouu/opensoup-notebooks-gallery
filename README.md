# OpenSoup Notebooks Gallery

Curated public notebooks, companion notes, metadata, and demo recordings for **OpenSoup** (`opensoup.app`).

Pushing to `main` automatically validates every notebook, uploads content-addressed immutable blobs to Cloudflare R2 (`opensoup-gallery-prod`), atomically updates `https://gallery.opensoup.app/v1/gallery.json`, and purges the Cloudflare edge cache so visitors see changes on refresh—with zero engine redeploys.

Pushing to `staging` publishes to `https://staging-gallery.opensoup.app/v1/gallery.json`.

## Repository Layout

```text
├── gallery.config.yaml          # Homepage curation: heroPrimaryId, heroClips[], featuredLabs[]
├── notebooks/<id>/              # One self-contained folder per public notebook
│   ├── meta.yaml                # Title, shortTitle, tagline, description, tags, card, recordings
│   ├── notebook.json            # OpenSoup notebook specification
│   ├── notes.md                 # Companion interactive Markdown notes
│   ├── card.webp                # Gallery card image (lightweight, tracked in Git)
│   └── poster*.webp             # Video Frame-0 poster(s) (lightweight, tracked in Git)
├── clips/<id>/                  # Standalone hero demo clips without a public notebook yet
│   ├── meta.yaml
│   └── poster*.webp
└── scripts/
    ├── upload-media.mjs         # Uploads MP4/WebM straight to R2 by SHA-256 hash & updates meta.yaml
    ├── validate.mjs             # Validates schema, JSON specs, path containment & optional R2 refs
    └── publish.mjs              # Atomic publish: blobs first -> gallery.json last -> edge purge
```

## Common Workflows

### 1. Edit a Title, Description, or Card Order
- Edit `notebooks/<id>/meta.yaml` (`title`, `shortTitle`, `description`, `recordings.hero.caption`) or `gallery.config.yaml`.
- Run `npm run validate` and push to `main`.

### 2. Add or Update a Notebook
1. Create `notebooks/<slug>/` containing `meta.yaml`, `notebook.json`, `notes.md`, and optional `card.webp`.
2. Add `<slug>` to `gallery.config.yaml` (`featuredLabs` and/or `heroClips`) if it belongs on the homepage.
3. Run `npm run validate` and push to `main`. Every visitor's browser detects the new content hash on refresh and fetches the updated spec and notes automatically.

### 3. Upload or Replace a Demo Recording (`.mp4` / `.webm`)
Video binaries are stored directly in R2 (never committed into Git history) under immutable content-addressed keys (`v1/media/<id>/<variant>-<sha12>.mp4`):

```bash
npm run upload-media -- \
  --id dna-lab \
  --video ./dna-lab.mp4 \
  --theme default \
  --env both
```

This hashes and uploads the video to `opensoup-gallery-staging` and `opensoup-gallery-prod`, extracts Frame-0 `poster.webp` and exact dimensions/duration via `ffmpeg`/`ffprobe`, and writes the `r2://v1/media/...` reference into `meta.yaml`. Commit the updated `meta.yaml` + `poster.webp` and push to `main`.
