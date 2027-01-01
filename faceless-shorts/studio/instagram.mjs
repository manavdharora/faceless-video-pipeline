// Instagram (read-only) for the Studio Results tab, on the user's own Meta app in Development mode (their account is an
// accepted Instagram Tester, so Standard Access is enough and no App Review is needed). Two token types work:
//   Instagram User token (Instagram Login)      -> graph.instagram.com, /me is the IG account
//   System-user token (Unified Login, SUAT)     -> graph.facebook.com,  /me/assigned_instagram_accounts lists the IG accounts
// The Unified Login configuration must include instagram_manage_insights (not in Meta's default configuration).
// Tokens: ~/.itihas-studio/ig_tokens.txt, one token per line. Tokens are never logged or sent to the browser; Instagram
// User tokens are refreshed (60-day life) when the file is more than 7 days old.
import fsp from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';

const DIR = path.join(os.homedir(), '.itihas-studio');
const FILE = path.join(DIR, 'ig_tokens.txt');
const G = 'https://graph.instagram.com';
const V = 'v25.0', FB = 'https://graph.facebook.com', FV = 'v27.0';
const clean = (s, tok) => String(s).split(tok).join('<token>');

async function tokens() {
  try { return (await fsp.readFile(FILE, 'utf8')).split(/\r?\n/).map((s) => s.trim()).filter((s) => s && !s.startsWith('#')); } catch { return []; }
}
async function get(url, tok) {
  const u = new URL(url); u.searchParams.set('access_token', tok);
  const r = await fetch(u); const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(clean(j.error ? `${j.error.message} (code ${j.error.code})` : `HTTP ${r.status}`, tok));
  return j;
}
async function refreshIfOld(list) {
  let st; try { st = await fsp.stat(FILE); } catch { return list; }
  if (Date.now() - st.mtimeMs < 7 * 864e5) return list;
  const out = [];
  for (const tok of list) {
    try { const j = await get(`${G}/refresh_access_token?grant_type=ig_refresh_token`, tok); out.push(j.access_token || tok); } catch { out.push(tok); }   // SUATs fail here and are kept as-is
  }
  await fsp.writeFile(FILE, out.join('\n') + '\n'); return out;
}

export async function status() { const t = await tokens(); return { file: FILE, accounts: t.length }; }

const REEL_METRICS = ['views', 'reach', 'saved', 'shares', 'likes', 'comments', 'ig_reels_avg_watch_time', 'reels_skip_rate'];
async function insights(base, id, tok, reel) {
  const want = reel ? REEL_METRICS : ['views', 'reach', 'saved', 'shares', 'likes', 'comments'];
  const read = async (ms) => { const j = await get(`${base}/${id}/insights?metric=${ms.join(',')}`, tok); const o = {}; for (const m of j.data || []) o[m.name] = m.values?.[0]?.value ?? m.total_value?.value; return o; };
  try { return await read(want); }
  catch { const o = {}; for (const m of want) { try { Object.assign(o, await read([m])); } catch { /* metric not available yet */ } } return o; }
}

// which accounts does this token reach, and on which host?
async function accountsFor(tok) {
  try { const me = await get(`${G}/${V}/me?fields=user_id,username`, tok); return [{ base: `${G}/${V}`, id: 'me' }]; }
  catch (e1) {
    try { const j = await get(`${FB}/${FV}/me/assigned_instagram_accounts?fields=id,username`, tok); return (j.data || []).map((a) => ({ base: `${FB}/${FV}`, id: a.id })); }
    catch (e2) { throw new Error(`token not accepted (Instagram Login: ${e1.message}; Unified Login: ${e2.message})`); }
  }
}

export async function stats() {
  const list = await refreshIfOld(await tokens());
  const accounts = [];
  for (const tok of list) {
    let targets; try { targets = await accountsFor(tok); } catch (e) { accounts.push({ error: String(e.message || e) }); continue; }
    if (!targets.length) accounts.push({ error: 'token works but no Instagram account is assigned to it' });
    for (const { base, id } of targets) {
      try {
        const me = await get(`${base}/${id}?fields=username,name,followers_count,follows_count,media_count`, tok);
        const media = await get(`${base}/${id}/media?fields=id,caption,media_type,media_product_type,permalink,timestamp,like_count,comments_count&limit=25`, tok);
        const items = [];
        for (const m of media.data || []) {
          const reel = m.media_product_type === 'REELS';
          items.push({ id: m.id, caption: (m.caption || '').split(/\r?\n/)[0].slice(0, 90), type: m.media_product_type || m.media_type, permalink: m.permalink, timestamp: m.timestamp,
            likes: m.like_count, comments: m.comments_count, insights: await insights(base, m.id, tok, reel) });
        }
        accounts.push({ username: me.username, name: me.name, followers: me.followers_count, media: me.media_count, items });
      } catch (e) { accounts.push({ error: String(e.message || e) }); }
    }
  }
  return { fetched: new Date().toISOString(), accounts };
}

// ── comments: read every comment (with replies) on the latest posts, and post replies / new comments ──
// Writing is only ever triggered by the user clicking Reply in the Studio; ids are checked against what we listed.
const OWN = new Map();                       // media or comment id -> { base, tok }, filled by comments()
export async function comments() {
  const list = await tokens(); const out = [];
  for (const tok of list) {
    let targets; try { targets = await accountsFor(tok); } catch (e) { out.push({ error: String(e.message || e) }); continue; }
    for (const { base, id } of targets) {
      try {
        const me = await get(`${base}/${id}?fields=username`, tok);
        const media = await get(`${base}/${id}/media?fields=id,caption,permalink,timestamp,comments_count,media_product_type&limit=15`, tok);
        const posts = [];
        for (const m of media.data || []) {
          OWN.set(m.id, { base, tok });
          const c = await get(`${base}/${m.id}/comments?fields=id,text,username,timestamp,like_count,hidden,replies{id,text,username,timestamp}&limit=50`, tok).catch((e) => ({ data: [], error: e.message }));
          const cs = (c.data || []).map((x) => { OWN.set(x.id, { base, tok }); return { id: x.id, text: x.text, user: x.username, at: x.timestamp, likes: x.like_count, mine: x.username === me.username,
            replies: (x.replies?.data || []).map((r) => ({ id: r.id, text: r.text, user: r.username, at: r.timestamp, mine: r.username === me.username })) }; });
          posts.push({ id: m.id, caption: (m.caption || '').split(/\r?\n/)[0].slice(0, 90), permalink: m.permalink, at: m.timestamp, count: m.comments_count, comments: cs,
            unanswered: cs.filter((x) => !x.mine && !x.replies.some((r) => r.mine)).length });
        }
        out.push({ username: me.username, posts });
      } catch (e) { out.push({ error: String(e.message || e) }); }
    }
  }
  return { fetched: new Date().toISOString(), accounts: out };
}
/** kind 'reply' -> reply under comment `id`; kind 'comment' -> new top-level comment on media `id` */
export async function post(kind, id, message) {
  const own = OWN.get(String(id)); if (!own) throw new Error('unknown id: open the Comments list first');
  message = String(message || '').trim(); if (!message || message.length > 2200) throw new Error('message must be 1-2200 characters');
  const u = new URL(`${own.base}/${id}/${kind === 'reply' ? 'replies' : 'comments'}`); u.searchParams.set('message', message); u.searchParams.set('access_token', own.tok);
  const r = await fetch(u, { method: 'POST' }); const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(clean(j.error ? `${j.error.message} (code ${j.error.code})` : `HTTP ${r.status}`, own.tok));
  return { ok: true, id: j.id };
}

// ── publish a Reel from a local MP4 (resumable upload: no public URL needed) ──
// create container (media_type=REELS, upload_type=resumable) -> POST the bytes to rupload.facebook.com -> poll status_code
// until FINISHED -> media_publish -> permalink. Runs as a background job the UI polls. Music from Instagram's library and
// the AI-info label can't be set through the API.
const JOBS = new Map();
async function accountByUsername(username) {
  username = String(username || '').replace(/^@/, '').toLowerCase();
  for (const tok of await tokens()) {
    let targets; try { targets = await accountsFor(tok); } catch { continue; }
    for (const t of targets) { try { const me = await get(`${t.base}/${t.id}?fields=id,username`, tok); if (me.username.toLowerCase() === username) return { ...t, id: me.id, tok }; } catch {} }
  }
  throw new Error(`no token for @${username}`);
}
async function postForm(url, params, tok) {
  const body = new URLSearchParams({ ...params, access_token: tok });
  const r = await fetch(url, { method: 'POST', body }); const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(clean(j.error ? `${j.error.message} (code ${j.error.code}${j.error.error_subcode ? '/' + j.error.error_subcode : ''})` : `HTTP ${r.status}`, tok));
  return j;
}
export function job(id) { return JOBS.get(String(id)) || null; }
export function publishReel({ username, file, caption, thumbMs = 0, shareToFeed = true }) {
  const id = Math.random().toString(36).slice(2, 10), J = { id, username, file, state: 'starting', log: [], started: Date.now() };
  JOBS.set(id, J); const say = (s) => { J.state = s; J.log.push(`${new Date().toLocaleTimeString()} ${s}`); };
  (async () => {
    try {
      const size = (await fsp.stat(file)).size; if (size > 300e6) throw new Error('file over 300 MB');
      const a = await accountByUsername(username); say(`account @${username} found`);
      // rupload.facebook.com fails intermittently with ProcessingFailedError (the same request succeeds on a retry), so each
      // attempt gets a fresh container (a failed one is dead) and we try up to 4 times. Unpublished containers just expire.
      const bytes = await fsp.readFile(file); let c = null;
      for (let attempt = 1; attempt <= 4; attempt++) {
        c = await postForm(`${a.base}/${a.id}/media`, { media_type: 'REELS', upload_type: 'resumable', caption: caption || '', share_to_feed: String(!!shareToFeed), thumb_offset: String(Math.max(0, Math.round(thumbMs))) }, a.tok);
        J.container = c.id; say(`container created, uploading video (attempt ${attempt}/4)`);
        const up = await fetch(c.uri || `https://rupload.facebook.com/ig-api-upload/${FV}/${c.id}`, { method: 'POST', headers: { Authorization: `OAuth ${a.tok}`, offset: '0', file_size: String(size) }, body: bytes });   // Buffer: Content-Length, no Content-Type
        const uj = await up.json().catch(() => ({}));
        if (up.ok && uj.success !== false && !uj.error) break;
        const msg = clean(JSON.stringify(uj).slice(0, 300), a.tok);
        if (attempt === 4 || !/ProcessingFailedError/.test(msg)) throw new Error(`upload failed: ${msg}`);
        say(`upload hiccup on Meta's side, retrying in 8 s`); await new Promise((r) => setTimeout(r, 8000));
      }
      say(`uploaded ${(size / 1e6).toFixed(1)} MB, Instagram is processing`);
      for (let k = 0; k < 120; k++) {
        await new Promise((r) => setTimeout(r, 5000));
        const s = await get(`${a.base}/${c.id}?fields=status_code,status`, a.tok);
        if (s.status_code === 'FINISHED') break;
        if (s.status_code === 'ERROR' || s.status_code === 'EXPIRED') throw new Error(`processing ${s.status_code}: ${s.status || ''}`);
        if (k % 4 === 0) J.log.push(`${new Date().toLocaleTimeString()} still processing (${s.status_code})`);
        if (k === 119) throw new Error('processing took over 10 minutes; check the account before retrying');
      }
      say('processed, publishing');
      const pub = await postForm(`${a.base}/${a.id}/media_publish`, { creation_id: c.id }, a.tok);
      const m = await get(`${a.base}/${pub.id}?fields=permalink`, a.tok).catch(() => ({}));
      J.mediaId = pub.id; J.permalink = m.permalink || ''; say('published');
    } catch (e) { J.error = String(e.message || e); say('failed'); }
  })();
  return J;
}
