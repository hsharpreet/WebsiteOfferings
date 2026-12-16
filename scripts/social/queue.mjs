// Approval queue for Instagram + Facebook Page posts (WEB-156). Nothing here touches the network.
import { createHash, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('../../', import.meta.url));
export const DEFAULT_QUEUE = path.join(ROOT, 'media', 'social-queue.json');

export const BANNED_PHRASES = ['day or night', '24/7', 'always on', 'every call', 'never miss'];
export const MAX_CAPTION = 2200;
export const MAX_HASHTAGS = 30;
const KINDS = ['image', 'reel', 'carousel'];
const TARGETS = ['instagram', 'facebook'];

/** Claim guard: throws if a caption must not be posted. */
export function checkCaption(caption) {
  if (typeof caption !== 'string') throw new Error('A caption is required');
  // Collapse line breaks, non-breaking and zero-width characters so a phrase cannot hide in them.
  const flat = caption.normalize('NFKC').replace(/[\u200B-\u200D\u2060\uFEFF]/g, '').replace(/\s+/g, ' ').toLowerCase();
  const banned = BANNED_PHRASES.find((phrase) => flat.includes(phrase));
  if (banned) throw new Error(`Caption uses the banned phrase "${banned}"`);
  if (caption.length > MAX_CAPTION) throw new Error(`Caption is over ${MAX_CAPTION} characters`);
  if ((caption.match(/#[\p{L}\p{N}_]+/gu) ?? []).length > MAX_HASHTAGS) {
    throw new Error(`Caption has more than ${MAX_HASHTAGS} hashtags`);
  }
}

/** Everything the owner sees before saying yes. A change to any of it voids the approval. */
export function fingerprint({ kind, mediaUrls, caption, targets }) {
  return createHash('sha256').update(JSON.stringify([kind, mediaUrls, caption, targets])).digest('hex');
}

/** Throws unless the item's content is postable. */
export function validate({ kind, mediaUrls, caption, targets, postAt }) {
  if (!KINDS.includes(kind)) throw new Error('kind must be "image", "reel" or "carousel"');
  if (!Array.isArray(targets) || !targets.length || targets.some((t) => !TARGETS.includes(t))) {
    throw new Error('targets must be "instagram" and/or "facebook"');
  }
  if (targets.includes('facebook') && kind !== 'image') {
    throw new Error('Facebook Page posting supports images only; use --targets instagram');
  }
  if (!Array.isArray(mediaUrls)) throw new Error('mediaUrls must be a list');
  const [min, max] = kind === 'carousel' ? [2, 10] : [1, 1];
  if (mediaUrls.length < min || mediaUrls.length > max) {
    throw new Error(kind === 'carousel' ? 'A carousel needs 2 to 10 images' : `A ${kind} needs exactly 1 URL`);
  }
  for (const url of mediaUrls) {
    const parsed = URL.canParse(url) ? new URL(url) : null;
    if (parsed?.protocol !== 'https:') throw new Error(`Media must be a public https URL: ${url}`);
    if (kind !== 'reel' && targets.includes('instagram') && !/\.jpe?g$/i.test(parsed.pathname)) {
      throw new Error(`Instagram takes JPEG images only: ${url}`);
    }
  }
  checkCaption(caption);
  if (postAt && Number.isNaN(Date.parse(postAt))) throw new Error(`postAt is not a date: ${postAt}`);
}

export function list({ queueFile = DEFAULT_QUEUE } = {}) {
  if (!existsSync(queueFile)) return [];
  // A broken queue must fail loudly, never be silently replaced by an empty one.
  const items = JSON.parse(readFileSync(queueFile, 'utf8').replace(/^\uFEFF/, ''));
  if (!Array.isArray(items)) throw new Error(`Queue file is not a JSON array: ${queueFile}`);
  return items;
}

function save(items, queueFile) {
  mkdirSync(path.dirname(queueFile), { recursive: true });
  const tmp = `${queueFile}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(items, null, 2)}\n`);
  renameSync(tmp, queueFile);
}

export function add(input, { queueFile = DEFAULT_QUEUE } = {}) {
  const { kind, mediaUrls, caption, postAt } = input;
  const targets = [...new Set(input.targets ?? (kind === 'image' ? TARGETS : ['instagram']))];
  validate({ kind, mediaUrls, caption, targets, postAt });
  const item = {
    id: `ig-${Date.now().toString(36)}-${randomBytes(3).toString('hex')}`,
    kind,
    mediaUrls,
    caption,
    targets,
    ...(postAt && { postAt: new Date(postAt).toISOString() }),
    status: 'waiting',
    results: {},
  };
  item.fingerprint = fingerprint(item);
  save([...list({ queueFile }), item], queueFile);
  return item;
}

export function update(id, patch, { queueFile = DEFAULT_QUEUE } = {}) {
  const items = list({ queueFile });
  const item = items.find((entry) => entry.id === id);
  if (!item) throw new Error(`No queue item with id ${id}`);
  Object.assign(item, patch); // a patch value of undefined drops the key on save
  save(items, queueFile);
  return item;
}

export function approve(id, by, { queueFile = DEFAULT_QUEUE } = {}) {
  if (!by?.trim()) throw new Error('approve needs the name of who approved');
  const item = list({ queueFile }).find((entry) => entry.id === id);
  if (!item) throw new Error(`No queue item with id ${id}`);
  if (item.status === 'posted') throw new Error(`${id} is already posted`);
  validate(item);
  if (item.fingerprint !== fingerprint(item)) {
    throw new Error(`${id} changed since it was added; add it again and send it to the owner`);
  }
  return update(id, {
    status: 'approved',
    approvedBy: by.trim(),
    approvedAt: new Date().toISOString(),
    error: undefined,
  }, { queueFile });
}

/** Approved items that are due now, oldest first. */
export function due({ queueFile = DEFAULT_QUEUE, now = new Date() } = {}) {
  return list({ queueFile }).filter((item) =>
    item.status === 'approved' && (!item.postAt || Date.parse(item.postAt) <= now.getTime()));
}

export function next(options) {
  return due(options)[0] ?? null;
}
