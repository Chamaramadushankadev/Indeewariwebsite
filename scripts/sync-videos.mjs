#!/usr/bin/env node
// ============================================================================
// sync-videos.mjs — keep the portfolio in sync with src/Assets
// ----------------------------------------------------------------------------
// Every immediate sub-folder of src/Assets is treated as a client collection:
//   - each video in the folder is compressed to public/videos/<folder>-<name>.mp4
//   - a poster frame is written to public/posters/<folder>-<name>.jpg
//   - the newest image in the folder becomes the client cover in
//     public/posters/covers/<folder>.jpg
//   - a data file is generated at src/data/videos.generated.js
//
// Existing renders are reused unless the source file is newer, so adding a
// video and running `npm run sync` (or `npm run dev` / `npm run build`) is all
// that is needed. Requires ffmpeg + ffprobe to process new clips.
//
// Folder → client/category mapping lives in FOLDER_CONFIG below. Unknown
// folders fall back to the folder name + "Social Media".
// ============================================================================

import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import {
  copyFile,
  mkdir,
  readFile,
  readdir,
  stat,
  writeFile,
} from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const SRC_DIR = path.join(ROOT, 'src/Assets')
const VIDEO_DIR = path.join(ROOT, 'public/videos')
const VIDEO_DIRS = {
  videos: VIDEO_DIR,
  videos2: path.join(ROOT, 'public/videos2'),
}
const POSTER_DIR = path.join(ROOT, 'public/posters')
const COVER_DIR = path.join(POSTER_DIR, 'covers')
const DATA_FILE = path.join(ROOT, 'src/data/videos.generated.js')
const CACHE_FILE = path.join(ROOT, 'node_modules/.cache/sync-videos.json')

const VIDEO_EXTS = new Set([
  '.mp4',
  '.mov',
  '.m4v',
  '.mkv',
  '.avi',
  '.webm',
  '.mpg',
  '.mpeg',
])
const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif'])

// Folder name (exactly as it appears in src/Assets) → display client + category.
const FOLDER_CONFIG = {
  'AI videos': { client: 'AI Studio', category: 'AI Videos' },
  'Bamboo ave': { client: 'Bamboo Ave', category: 'Social Media' },
  'Crybaby wax': { client: 'Crybaby Wax', category: 'Social Media' },
  'Dvision media': { client: 'Dvision Media', category: 'YouTube' },
  Elevn: { client: 'Elevn', category: 'Social Media' },
  'Farandaway.co': { client: 'Farandaway', category: 'Facebook Ads' },
  'Hey Harper': { client: 'Hey Harper', category: 'Facebook Ads' },
  Iboatnyc: { client: 'Iboat NYC', category: 'Social Media' },
  'Investopia online': { client: 'Investopia', category: 'YouTube' },
  Kloudy: { client: 'Kloudy', category: 'Social Media' },
  'Real estate': { client: 'Elsie Realty', category: 'Real Estate' },
  'Send a Friend': { client: 'Send a Friend', category: 'Social Media' },
  // New batches render into public/videos2 so they can be uploaded separately.
  'Corporate videos': { client: 'Corporate', category: 'Social Media', dir: 'videos2' },
  'Magnates Media Style': { client: 'YouTube', category: 'YouTube', dir: 'videos2' },
  'REI Toolbox': { client: 'REI Toolbox', category: 'YouTube', dir: 'videos2' },
  'Short videos for scroll section': {
    client: 'Short Form',
    category: 'Social Media',
    dir: 'videos2',
  },
  Youtube: { client: 'YouTube', category: 'YouTube', dir: 'videos2' },
}

const outputDirFor = (config) => VIDEO_DIRS[config.dir] || VIDEO_DIR
const videoUrlFor = (config, slug) => `/${config.dir || 'videos'}/${slug}.mp4`

// Clients whose work should also surface under the Facebook Ads filter, in
// addition to their primary category.
const FACEBOOK_ADS_CLIENTS = new Set([
  'Bamboo Ave',
  'Hey Harper',
  'Kloudy',
  'Elevn',
  'Send a Friend',
])

const categoriesFor = (client, category) => {
  if (category === 'Facebook Ads' || !FACEBOOK_ADS_CLIENTS.has(client)) {
    return [category]
  }
  return [category, 'Facebook Ads']
}

// Titles that should always appear first for a given client, in this order.
const TITLE_OVERRIDES = {
  'Short Form': ['Az Coffee'],
}

const titleRank = (video) => {
  const list = TITLE_OVERRIDES[video.client]
  if (!list) return Infinity
  const index = list.indexOf(video.title)
  return index === -1 ? Infinity : index
}

const compareTitles = (a, b) => {
  const ra = titleRank(a)
  const rb = titleRank(b)
  if (ra !== rb) {
    if (ra === Infinity) return 1
    if (rb === Infinity) return -1
    return ra - rb
  }
  return naturalSort(a.title, b.title)
}

const BASE_CATEGORIES = [
  'All',
  'Facebook Ads',
  'YouTube',
  'Social Media',
  'AI Videos',
  'Real Estate',
]

const CATEGORY_COPY = {
  'Facebook Ads': {
    description:
      'Scroll-stopping paid social edit with a strong opening hook, caption-first pacing and multiple test-ready frames.',
    tags: ['Hook', 'Paid Social', 'Captions'],
  },
  YouTube: {
    description:
      'Long-form edit built for retention — clean pacing, polished sound design and graphics that feel premium.',
    tags: ['Long-form', 'Retention', 'Sound design'],
  },
  'Social Media': {
    description:
      'Vertical-first social cut with a fast hook, punchy pacing and captions designed for the feed.',
    tags: ['Reels', 'Captions', 'Vertical'],
  },
  'AI Videos': {
    description:
      'AI-assisted product spot blending generative visuals with motion graphics and sound design — impossible scenes, zero shoot budget.',
    tags: ['AI', 'Product', 'Motion'],
  },
  'Real Estate': {
    description:
      'Cinematic property film with smooth walkthroughs, clean reveals and an aspirational colour grade.',
    tags: ['Property', 'Walkthrough', 'Grade'],
  },
}

const log = {
  info: (m) => console.log(`\u001b[36m•\u001b[0m ${m}`),
  ok: (m) => console.log(`\u001b[32m✓\u001b[0m ${m}`),
  warn: (m) => console.log(`\u001b[33m!\u001b[0m ${m}`),
}

const slugify = (value) =>
  value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')

const naturalSort = (a, b) =>
  a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })

const mtime = async (file) => {
  try {
    return (await stat(file)).mtimeMs
  } catch {
    return 0
  }
}

const commandExists = (cmd) => {
  try {
    execFileSync(cmd, ['-version'], { stdio: 'ignore' })
    return true
  } catch {
    return false
  }
}

const canEncode = commandExists('ffmpeg')
const canProbe = commandExists('ffprobe')

async function loadCache() {
  try {
    return JSON.parse(await readFile(CACHE_FILE, 'utf8'))
  } catch {
    return {}
  }
}

async function saveCache(cache) {
  await mkdir(path.dirname(CACHE_FILE), { recursive: true })
  await writeFile(CACHE_FILE, JSON.stringify(cache, null, 2))
}

function probeVideo(file) {
  const out = execFileSync(
    'ffprobe',
    [
      '-v',
      'error',
      '-select_streams',
      'v:0',
      '-show_entries',
      'stream=width,height',
      '-of',
      'csv=s=x:p=0',
      file,
    ],
    { encoding: 'utf8' },
  ).trim()
  const [width, height] = out.split('x').map(Number)
  if (!width || !height) throw new Error('no video stream')
  return { width, height }
}

function probeDuration(file) {
  try {
    const out = execFileSync(
      'ffprobe',
      [
        '-v',
        'error',
        '-show_entries',
        'format=duration',
        '-of',
        'default=nk=1:nw=1',
        file,
      ],
      { encoding: 'utf8' },
    ).trim()
    return Number.parseFloat(out) || 0
  } catch {
    return 0
  }
}

const scaleFilter = (width, height) =>
  height >= width ? "scale='min(480,iw)':-2" : "scale=-2:'min(480,ih)'"

function encodeVideo(src, out, width, height) {
  execFileSync(
    'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-y',
      '-i',
      src,
      '-vf',
      scaleFilter(width, height),
      '-c:v',
      'libx264',
      '-preset',
      'medium',
      '-crf',
      '26',
      '-pix_fmt',
      'yuv420p',
      '-profile:v',
      'high',
      '-level',
      '3.1',
      '-movflags',
      '+faststart',
      '-c:a',
      'aac',
      '-b:a',
      '96k',
      '-ac',
      '2',
      '-ar',
      '44100',
      out,
    ],
    { stdio: 'inherit' },
  )
}

function writePoster(src, poster, width, height, duration) {
  const seek = duration >= 1 ? 1 : Math.max(0, duration / 4)
  execFileSync(
    'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-y',
      '-ss',
      String(seek),
      '-i',
      src,
      '-frames:v',
      '1',
      '-vf',
      scaleFilter(width, height),
      '-q:v',
      '3',
      poster,
    ],
    { stdio: 'inherit' },
  )
}

async function writeCover(src, dest) {
  const ext = path.extname(src).toLowerCase()
  if (ext === '.jpg' || ext === '.jpeg') {
    await copyFile(src, dest)
    return
  }
  execFileSync(
    'ffmpeg',
    ['-hide_banner', '-loglevel', 'error', '-y', '-i', src, '-frames:v', '1', '-q:v', '3', dest],
    { stdio: 'inherit' },
  )
}

async function main() {
  if (!existsSync(SRC_DIR)) {
    log.warn(`No source folder found at ${path.relative(ROOT, SRC_DIR)}`)
    return
  }

  for (const dir of Object.values(VIDEO_DIRS)) {
    await mkdir(dir, { recursive: true })
  }
  await mkdir(POSTER_DIR, { recursive: true })
  await mkdir(COVER_DIR, { recursive: true })

  const cache = await loadCache()
  const nextCache = {}
  const entries = []
  const clientCovers = {}
  const usedCategories = new Set()
  let encoded = 0

  const folders = (await readdir(SRC_DIR, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .sort(naturalSort)

  for (const folder of folders) {
    const folderPath = path.join(SRC_DIR, folder)
    const files = await readdir(folderPath, { withFileTypes: true })
    const videos = files
      .filter((entry) => entry.isFile() && VIDEO_EXTS.has(path.extname(entry.name).toLowerCase()))
      .map((entry) => entry.name)
      .sort(naturalSort)
    if (videos.length === 0) continue

    const folderSlug = slugify(folder)
    const config = FOLDER_CONFIG[folder] || {}
    const client = config.client || folder
    const category = config.category || 'Social Media'
    const outDir = outputDirFor(config)
    const copy = CATEGORY_COPY[category] || CATEGORY_COPY['Social Media']
    usedCategories.add(category)

    // Cover: an explicit cover.* image wins, otherwise the newest image. A
    // brand-new cover is only created when that image was added after the
    // folder's videos were processed, so old screenshots aren't picked up.
    const images = files
      .filter((entry) => entry.isFile() && IMAGE_EXTS.has(path.extname(entry.name).toLowerCase()))
      .map((entry) => entry.name)
    if (images.length > 0) {
      const withTimes = await Promise.all(
        images.map(async (name) => ({
          name,
          time: await mtime(path.join(folderPath, name)),
        })),
      )
      withTimes.sort((a, b) => b.time - a.time)
      const preferred = withTimes.find(({ name }) => /^cover([-_. ]|$)/i.test(name))
      const chosen = preferred || withTimes[0]
      const coverSrc = path.join(folderPath, chosen.name)
      const coverDest = path.join(COVER_DIR, `${folderSlug}.jpg`)
      const coverExists = existsSync(coverDest)
      const coverTime = await mtime(coverDest)

      let shouldWrite
      if (coverExists) {
        shouldWrite = chosen.time > coverTime
      } else if (preferred) {
        shouldWrite = true
      } else {
        let newestOut = 0
        for (const name of videos) {
          const slug = `${folderSlug}-${slugify(path.parse(name).name)}`
          newestOut = Math.max(newestOut, await mtime(path.join(outDir, `${slug}.mp4`)))
        }
        shouldWrite = chosen.time > newestOut
      }

      if (shouldWrite) {
        if (canEncode) {
          await writeCover(coverSrc, coverDest)
          log.ok(`Cover → ${path.relative(ROOT, coverDest)}`)
        } else if (path.extname(coverSrc).toLowerCase().startsWith('.jp')) {
          await copyFile(coverSrc, coverDest)
          log.ok(`Cover → ${path.relative(ROOT, coverDest)}`)
        } else {
          log.warn(`Skipped cover for ${folder} (ffmpeg not available)`)
        }
      }
      if (existsSync(coverDest)) {
        clientCovers[client] = `/posters/covers/${folderSlug}.jpg`
      }
    }

    for (const name of videos) {
      const src = path.join(folderPath, name)
      const base = path.parse(name).name
      const slug = `${folderSlug}-${slugify(base)}`
      const out = path.join(outDir, `${slug}.mp4`)
      const poster = path.join(POSTER_DIR, `${slug}.jpg`)
      const srcTime = await mtime(src)
      const cached = cache[src]
      let meta = cached && cached.srcTime === srcTime ? cached : null

      if (!meta && canProbe) {
        try {
          const { width, height } = probeVideo(src)
          meta = { srcTime, width, height, duration: probeDuration(src) }
        } catch {
          log.warn(`Could not read video: ${path.relative(ROOT, src)}`)
        }
      }
      if (meta) nextCache[src] = meta

      const outExists = existsSync(out)
      const needsEncode = !outExists || srcTime > (await mtime(out))
      const needsPoster =
        meta && (!existsSync(poster) || srcTime > (await mtime(poster)) || needsEncode)

      if ((needsEncode || needsPoster) && canEncode && meta) {
        if (needsEncode) {
          log.info(`Encoding ${path.relative(ROOT, src)}`)
          encodeVideo(src, out, meta.width, meta.height)
          encoded += 1
          log.ok(`Video → ${path.relative(ROOT, out)}`)
        }
        if (!existsSync(poster) || needsEncode || srcTime > (await mtime(poster))) {
          writePoster(src, poster, meta.width, meta.height, meta.duration)
          log.ok(`Poster → ${path.relative(ROOT, poster)}`)
        }
      } else if (!outExists) {
        log.warn(`Skipped ${path.relative(ROOT, src)} (ffmpeg not available)`)
        continue
      }

      if (!existsSync(out)) continue

      const orientation = meta && meta.height < meta.width ? 'horizontal' : 'vertical'
      entries.push({
        id: slug,
        title: base,
        client,
        category,
        categories: categoriesFor(client, category),
        orientation,
        poster: `/posters/${slug}.jpg`,
        src: videoUrlFor(config, slug),
        description: copy.description,
        tags: copy.tags,
      })
    }
  }

  // Keep videos whose original source footage has been deleted, as long as the
  // processed file still exists in public/videos. This means you can archive or
  // remove the large files in src/Assets without dropping work from the site.
  const prefixMap = new Map()
  for (const folder of folders) {
    const cfg = FOLDER_CONFIG[folder] || {}
    prefixMap.set(slugify(folder), {
      client: cfg.client || folder,
      category: cfg.category || 'Social Media',
    })
  }
  for (const [folder, cfg] of Object.entries(FOLDER_CONFIG)) {
    const prefix = slugify(folder)
    if (!prefixMap.has(prefix)) {
      prefixMap.set(prefix, { client: cfg.client, category: cfg.category })
    }
  }
  const prefixes = [...prefixMap.keys()].sort((a, b) => b.length - a.length)
  const seen = new Set(entries.map((entry) => entry.id))
  const processed = []
  for (const [dirName, dir] of Object.entries(VIDEO_DIRS)) {
    const files = await readdir(dir, { withFileTypes: true })
    for (const file of files) {
      if (!file.isFile() || !file.name.toLowerCase().endsWith('.mp4')) continue
      processed.push({ slug: path.parse(file.name).name, dirName })
    }
  }

  for (const { slug, dirName } of processed) {
    if (seen.has(slug)) continue
    const prefix = prefixes.find((p) => slug === p || slug.startsWith(`${p}-`))
    if (!prefix) continue
    const posterPath = path.join(POSTER_DIR, `${slug}.jpg`)
    if (!existsSync(posterPath)) continue

    const { client, category } = prefixMap.get(prefix)
    const copy = CATEGORY_COPY[category] || CATEGORY_COPY['Social Media']
    const out = path.join(VIDEO_DIRS[dirName], `${slug}.mp4`)
    const outTime = await mtime(out)
    const cacheKey = `out:${slug}`
    const cached = cache[cacheKey]
    let meta = cached && cached.outTime === outTime ? cached : null
    if (!meta && canProbe) {
      try {
        const { width, height } = probeVideo(out)
        meta = { outTime, width, height }
      } catch {
        log.warn(`Could not read video: ${path.relative(ROOT, out)}`)
      }
    }
    if (meta) nextCache[cacheKey] = meta

    entries.push({
      id: slug,
      title: slug.slice(prefix.length + 1) || slug,
      client,
      category,
      categories: categoriesFor(client, category),
      orientation: meta && meta.height < meta.width ? 'horizontal' : 'vertical',
      poster: `/posters/${slug}.jpg`,
      src: `/${dirName}/${slug}.mp4`,
      description: copy.description,
      tags: copy.tags,
    })
    seen.add(slug)
    usedCategories.add(category)
  }

  // Keep covers for clients whose source folder is gone but whose cover file
  // still exists.
  for (const [prefix, cfg] of prefixMap) {
    const hasVideos = entries.some((entry) => entry.client === cfg.client)
    const coverPath = path.join(COVER_DIR, `${prefix}.jpg`)
    if (hasVideos && existsSync(coverPath) && !clientCovers[cfg.client]) {
      clientCovers[cfg.client] = `/posters/covers/${prefix}.jpg`
    }
  }

  entries.sort(
    (a, b) =>
      BASE_CATEGORIES.indexOf(a.category) - BASE_CATEGORIES.indexOf(b.category) ||
      naturalSort(b.client, a.client) ||
      compareTitles(a, b) ||
      naturalSort(a.id, b.id),
  )

  const categories = [
    ...BASE_CATEGORIES,
    ...[...usedCategories].filter((c) => !BASE_CATEGORIES.includes(c)).sort(naturalSort),
  ]

  const header = `// AUTO-GENERATED by scripts/sync-videos.mjs — do not edit by hand.
// Run \`npm run sync\` after adding videos or images to src/Assets.
`
  const body = `${header}
export const categories = ${JSON.stringify(categories, null, 2)}

export const clientCovers = ${JSON.stringify(clientCovers, null, 2)}

export const videos = ${JSON.stringify(entries, null, 2)}
`

  if (entries.length === 0 && existsSync(DATA_FILE)) {
    log.warn(
      'No source videos found — keeping the existing data file. Delete it manually if you really meant to remove everything.',
    )
  } else {
    await writeFile(DATA_FILE, body)
    log.ok(`Wrote ${path.relative(ROOT, DATA_FILE)} (${entries.length} videos)`)
  }

  await saveCache(nextCache)

  const clientCount = new Set(entries.map((entry) => entry.client)).size
  log.ok(
    `Synced ${entries.length} video${entries.length === 1 ? '' : 's'} across ${clientCount} client${
      clientCount === 1 ? '' : 's'
    }${encoded ? ` · ${encoded} newly encoded` : ''}`,
  )
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
