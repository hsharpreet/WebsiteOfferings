// CLI for the owner-approved social queue. Runbook: docs/runbooks/social-publish.md
import { closeSync, mkdirSync, openSync, unlinkSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { createClient, readToken } from './meta-publish.mjs';
import { DEFAULT_QUEUE, add, approve, due, fingerprint, list, update, validate } from './queue.mjs';

export const MAX_PER_RUN = 2;
const NOT_CONNECTED = 'Instagram not connected yet';
const USAGE = `Usage:
  node scripts/social/social.mjs add --kind image|reel|carousel --url <https url> [--url ...]
      --caption "text" [--targets instagram,facebook] [--post-at <ISO date>]
  node scripts/social/social.mjs approve <id> [--by <name>]
  node scripts/social/social.mjs list
  node scripts/social/social.mjs whoami
  node scripts/social/social.mjs run [--dry-run]`;

async function run({ queueFile, dryRun, token, client, log, now }) {
  const items = due({ queueFile, now }).slice(0, MAX_PER_RUN);
  if (dryRun) {
    if (!token) log(NOT_CONNECTED);
    for (const item of items) log(`Would post ${item.id} (${item.kind}) to ${item.targets.join(', ')}`);
    if (!items.length) log('Nothing approved and due');
    return 0;
  }
  if (!token) {
    log(NOT_CONNECTED);
    return 0;
  }
  if (!items.length) {
    log('Nothing approved and due');
    return 0;
  }

  // One run at a time, so two runs can never post the same item.
  const lock = `${queueFile}.lock`;
  mkdirSync(path.dirname(lock), { recursive: true });
  try {
    closeSync(openSync(lock, 'wx'));
  } catch {
    log(`Another run holds ${lock}. If none is running, delete that file.`);
    return 1;
  }
  try {
    const api = client();
    // Read again under the lock.
    for (const item of due({ queueFile, now }).slice(0, MAX_PER_RUN)) {
      const results = { ...item.results };
      try {
        validate(item);
        if (!item.approvedBy || item.fingerprint !== fingerprint(item)) {
          throw new Error('Changed after it was added, or never approved; add it again');
        }
        for (const target of item.targets) {
          if (results[target]?.id) continue; // already posted by an earlier, partly failed run
          const publish = target === 'instagram' ? api.publishInstagram : api.publishFacebook;
          results[target] = { id: await publish(item), postedAt: new Date().toISOString() };
          update(item.id, { results }, { queueFile });
          log(`Posted ${item.id} to ${target}`);
        }
        update(item.id, { status: 'posted', error: undefined }, { queueFile });
      } catch (error) {
        const message = api.scrub(error.message);
        update(item.id, { status: 'failed', error: message, results }, { queueFile });
        log(`Failed ${item.id}: ${message}`);
        return 1;
      }
    }
    return 0;
  } finally {
    unlinkSync(lock);
  }
}

/** Returns the exit code. `deps` exists so tests can swap the queue, token, fetch and output. */
export async function main(argv, {
  queueFile = DEFAULT_QUEUE,
  env = process.env,
  tokenFile,
  fetchImpl,
  sleep,
  log = console.log,
  now,
} = {}) {
  const [command, ...rest] = argv;
  try {
    const { values, positionals } = parseArgs({
      args: rest,
      allowPositionals: true,
      options: {
        kind: { type: 'string' },
        url: { type: 'string', multiple: true },
        caption: { type: 'string' },
        targets: { type: 'string' },
        'post-at': { type: 'string' },
        by: { type: 'string' },
        'dry-run': { type: 'boolean' },
      },
    });
    const token = () => readToken({ env, ...(tokenFile && { tokenFile }) });
    const client = () => createClient({ token: token(), pageId: env.META_PAGE_ID, fetchImpl, sleep });

    if (command === 'add') {
      const item = add({
        kind: values.kind,
        mediaUrls: values.url ?? [],
        caption: values.caption,
        targets: values.targets?.split(',').map((t) => t.trim()),
        postAt: values['post-at'],
      }, { queueFile });
      log(`Added ${item.id} (waiting for the owner's OK)`);
    } else if (command === 'approve') {
      const item = approve(positionals[0], values.by ?? 'owner', { queueFile });
      log(`Approved ${item.id} by ${item.approvedBy}`);
    } else if (command === 'list') {
      const items = list({ queueFile });
      for (const item of items) {
        const caption = item.caption.replace(/\s+/g, ' ').slice(0, 60);
        log(`${item.id}  ${item.status}  ${item.kind}  ${item.targets.join(',')}  ${item.postAt ?? 'now'}  ${caption}`);
      }
      if (!items.length) log('The queue is empty');
    } else if (command === 'whoami') {
      if (!token()) {
        log(NOT_CONNECTED);
        return 0;
      }
      const pages = await client().whoami();
      for (const page of pages) {
        const ig = page.instagram ? `@${page.instagram.username} (${page.instagram.id})` : 'no Instagram linked';
        log(`Page ${page.name} (${page.id}), Instagram: ${ig}`);
      }
      if (!pages.length) log('The token can see no Facebook Pages');
    } else if (command === 'run') {
      return await run({ queueFile, dryRun: values['dry-run'], token: token(), client, log, now });
    } else {
      log(USAGE);
      return command ? 1 : 0;
    }
    return 0;
  } catch (error) {
    log(`Error: ${error.message}`);
    return 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = await main(process.argv.slice(2));
}
