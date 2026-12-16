// Meta Graph API calls for the social queue (WEB-156). The token travels in a header only:
// never in a URL, a log line or an error message.
import { existsSync, readFileSync } from 'node:fs';

export const GRAPH_VERSION = 'v24.0';
const GRAPH = `https://graph.facebook.com/${GRAPH_VERSION}`;
export const TOKEN_FILE = 'C:/Users/Harpreet/Coding/_HQ/private/meta-ig.env';
const POLL_MS = 5000;
const POLL_LIMIT_MS = 5 * 60 * 1000;

/** IG_TOKEN from the environment, else from the private env file. Returns null when not connected. */
export function readToken({ env = process.env, tokenFile = TOKEN_FILE } = {}) {
  if (env.IG_TOKEN?.trim()) return env.IG_TOKEN.trim();
  if (!existsSync(tokenFile)) return null;
  const line = readFileSync(tokenFile, 'utf8').match(/^\uFEFF?\s*(?:export\s+)?IG_TOKEN\s*=(.*)$/m);
  return line?.[1].trim().replace(/^(["'])(.*)\1$/, '$2') || null;
}

export function createClient({
  token,
  pageId,
  fetchImpl = fetch,
  sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
}) {
  if (!token) throw new Error('Instagram not connected yet');
  const secrets = [token];
  const scrub = (text) => secrets.reduce((out, secret) => out.split(secret).join('[token]'), String(text));
  let pages;

  async function call(endpoint, { params, accessToken = token } = {}) {
    let body;
    try {
      const response = await fetchImpl(`${GRAPH}${endpoint}`, {
        method: params ? 'POST' : 'GET',
        headers: { Authorization: `Bearer ${accessToken}` },
        ...(params && { body: new URLSearchParams(params) }),
        signal: AbortSignal.timeout(60_000),
      });
      body = await response.json();
      if (!response.ok || body.error) {
        throw new Error(body.error?.message ?? `HTTP ${response.status}`);
      }
    } catch (error) {
      // No `cause`: the original error could carry the request, token included.
      throw new Error(scrub(`Graph API ${endpoint.split('?')[0]}: ${error.message}`));
    }
    return body;
  }

  async function accounts() {
    if (!pages) {
      const body = await call('/me/accounts?fields=id,name,access_token,instagram_business_account{id,username}&limit=100');
      pages = body.data ?? [];
      for (const page of pages) if (page.access_token) secrets.push(page.access_token);
    }
    return pages;
  }

  // Never guess between Pages: posting to the wrong one cannot be taken back quietly.
  async function choosePage() {
    const all = await accounts();
    const linked = all.filter((page) => page.instagram_business_account);
    const matches = pageId ? all.filter((page) => page.id === pageId) : linked.length ? linked : all;
    if (matches.length !== 1) {
      const names = all.map((page) => `${page.name} (${page.id})`).join(', ') || 'none';
      throw new Error(`Cannot pick one Facebook Page; set META_PAGE_ID. Pages seen: ${names}`);
    }
    return matches[0];
  }

  /** Names, usernames and ids only. */
  async function whoami() {
    return (await accounts()).map(({ id, name, instagram_business_account: ig }) => ({
      id,
      name,
      instagram: ig ? { id: ig.id, username: ig.username } : null,
    }));
  }

  async function waitUntilFinished(containerId) {
    for (let waited = 0; ; waited += POLL_MS) {
      const { status_code: status } = await call(`/${containerId}?fields=status_code`);
      if (status === 'FINISHED') return;
      if (status === 'ERROR' || status === 'EXPIRED') throw new Error(`Instagram could not process the media (${status})`);
      if (waited >= POLL_LIMIT_MS) throw new Error('Instagram was still processing the media after 5 minutes');
      await sleep(POLL_MS);
    }
  }

  async function publishInstagram({ kind, mediaUrls, caption }) {
    const ig = (await choosePage()).instagram_business_account;
    if (!ig) throw new Error('The Facebook Page has no linked Instagram business account');
    const create = async (params) => (await call(`/${ig.id}/media`, { params })).id;

    let container;
    if (kind === 'reel') {
      container = await create({ media_type: 'REELS', video_url: mediaUrls[0], caption });
      await waitUntilFinished(container);
    } else if (kind === 'carousel') {
      const children = [];
      for (const url of mediaUrls) {
        const child = await create({ image_url: url, is_carousel_item: 'true' });
        await waitUntilFinished(child);
        children.push(child);
      }
      container = await create({ media_type: 'CAROUSEL', children: children.join(','), caption });
      await waitUntilFinished(container);
    } else {
      container = await create({ image_url: mediaUrls[0], caption });
      await waitUntilFinished(container);
    }
    return (await call(`/${ig.id}/media_publish`, { params: { creation_id: container } })).id;
  }

  async function publishFacebook({ mediaUrls, caption }) {
    const page = await choosePage();
    if (!page.access_token) throw new Error('No Page access token; check the token permissions');
    const body = await call(`/${page.id}/photos`, {
      params: { url: mediaUrls[0], message: caption },
      accessToken: page.access_token,
    });
    return body.post_id ?? body.id;
  }

  return { whoami, publishInstagram, publishFacebook, scrub };
}
