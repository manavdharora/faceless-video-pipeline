// YouTube Data + Analytics (read-only) for the Studio. Zero dependencies (Node 22 fetch).
// Secrets live OUTSIDE the projects folder so /media can never serve them:
//   ~/.itihas-studio/client_secret.json   OAuth client (Desktop app) downloaded from Google Cloud
//   ~/.itihas-studio/tokens/<channelId>.json   one refresh token per connected channel
// Scopes are read-only: this module cannot upload, edit or delete anything.
import fsp from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';

export const DIR = path.join(os.homedir(), '.itihas-studio');
const TOK = path.join(DIR, 'tokens');
const SCOPES = ['https://www.googleapis.com/auth/youtube.readonly', 'https://www.googleapis.com/auth/yt-analytics.readonly'];
const pending = new Map();                                   // OAuth state -> { verifier, redirect, t }
const b64u = (b) => b.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const readJSON = async (p) => JSON.parse(await fsp.readFile(p, 'utf8'));

async function client() {
  let j; try { j = await readJSON(path.join(DIR, 'client_secret.json')); } catch { return null; }
  const c = j.installed || j.web; return c ? { id: c.client_id, secret: c.client_secret } : null;
}
async function saveToken(id, t) { await fsp.mkdir(TOK, { recursive: true }); await fsp.writeFile(path.join(TOK, `${id}.json`), JSON.stringify(t, null, 1), { mode: 0o600 }); }
async function tokenFiles() { return (await fsp.readdir(TOK).catch(() => [])).filter((f) => f.endsWith('.json')); }

export async function status() {
  const c = await client(), channels = [];
  for (const f of await tokenFiles()) { try { const t = await readJSON(path.join(TOK, f)); channels.push(t.channel); } catch {} }
  return { clientReady: !!c, secretsDir: DIR, channels };
}

export async function authUrl(redirect) {
  const c = await client(); if (!c) throw new Error(`No OAuth client yet: save client_secret.json in ${DIR}`);
  const verifier = b64u(crypto.randomBytes(32)), state = b64u(crypto.randomBytes(16));
  pending.set(state, { verifier, redirect, t: Date.now() });
  for (const [k, v] of pending) if (Date.now() - v.t > 15 * 60e3) pending.delete(k);
  const q = new URLSearchParams({ client_id: c.id, redirect_uri: redirect, response_type: 'code', scope: SCOPES.join(' '), access_type: 'offline',
    prompt: 'consent select_account', state, code_challenge: b64u(crypto.createHash('sha256').update(verifier).digest()), code_challenge_method: 'S256' });
  return `https://accounts.google.com/o/oauth2/v2/auth?${q}`;
}

async function tokenPost(params) {
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(params) });
  const j = await r.json(); if (!r.ok) throw new Error(`token: ${j.error_description || j.error || r.status}`); return j;
}

export async function callback(q) {
  const st = pending.get(q.get('state') || ''); if (!st) throw new Error('Sign-in expired or unknown; start again from the Results tab');
  pending.delete(q.get('state'));
  if (q.get('error')) throw new Error(q.get('error'));
  const c = await client();
  const j = await tokenPost({ client_id: c.id, client_secret: c.secret, code: q.get('code'), code_verifier: st.verifier, redirect_uri: st.redirect, grant_type: 'authorization_code' });
  if (!j.refresh_token) throw new Error('Google returned no refresh token; remove the app at myaccount.google.com/permissions and connect again');
  const me = await (await fetch('https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true', { headers: { Authorization: `Bearer ${j.access_token}` } })).json();
  const ch = me.items?.[0]; if (!ch) throw new Error('That Google account has no YouTube channel selected; pick the channel (brand account) when signing in');
  const channel = { id: ch.id, title: ch.snippet.title, handle: ch.snippet.customUrl || '' };
  await saveToken(ch.id, { refresh_token: j.refresh_token, access_token: j.access_token, expiry: Date.now() + j.expires_in * 1000, channel });
  return channel;
}

export async function disconnect(id) { if (!/^[\w-]+$/.test(id)) throw new Error('bad id'); await fsp.rm(path.join(TOK, `${id}.json`), { force: true }); }

async function access(id) {
  const f = path.join(TOK, `${id}.json`), t = await readJSON(f);
  if (t.access_token && t.expiry > Date.now() + 60e3) return t.access_token;
  const c = await client(), j = await tokenPost({ client_id: c.id, client_secret: c.secret, refresh_token: t.refresh_token, grant_type: 'refresh_token' });
  t.access_token = j.access_token; t.expiry = Date.now() + j.expires_in * 1000; await saveToken(id, t); return t.access_token;
}
async function get(id, url) {
  const r = await fetch(url, { headers: { Authorization: `Bearer ${await access(id)}` } }); const j = await r.json();
  if (!r.ok) { const e = new Error(j.error?.message || `HTTP ${r.status}`); e.status = r.status; throw e; } return j;
}
const YT = 'https://www.googleapis.com/youtube/v3', YA = 'https://youtubeanalytics.googleapis.com/v2/reports';
const day = (d) => d.toISOString().slice(0, 10);
const rows = (rep) => (rep.rows || []).map((r) => Object.fromEntries(rep.columnHeaders.map((h, i) => [h.name, r[i]])));
const isoSec = (d) => { const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(d || '') || []; return (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0); };

async function report(id, params, fallbacks = []) {
  for (const metrics of [params.metrics, ...fallbacks]) {
    try { return await get(id, `${YA}?${new URLSearchParams({ ids: 'channel==MINE', ...params, metrics })}`); }
    catch (e) { if (e.status !== 400 || metrics === (fallbacks.at(-1) ?? params.metrics)) throw e; }
  }
}

/** per channel: totals, recent uploads with public stats + analytics (analytics lag ~1-2 days), daily views for `days` */
export async function stats({ days = 28 } = {}) {
  const out = [];
  for (const f of await tokenFiles()) {
    const id = f.replace(/\.json$/, '');
    try {
      const ch = (await get(id, `${YT}/channels?part=snippet,statistics,contentDetails&id=${id}`)).items[0];
      const up = await get(id, `${YT}/playlistItems?part=contentDetails&maxResults=50&playlistId=${ch.contentDetails.relatedPlaylists.uploads}`);
      const ids = (up.items || []).map((i) => i.contentDetails.videoId);
      const vids = ids.length ? (await get(id, `${YT}/videos?part=snippet,statistics,contentDetails,status&id=${ids.join(',')}`)).items : [];
      const start = '2020-01-01', end = day(new Date());
      const full = 'views,engagedViews,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,likes,comments,shares,subscribersGained';
      const base = 'views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,likes,comments,shares,subscribersGained';
      let per = {}, daily = [], note = '';
      try {
        const rep = await report(id, { startDate: start, endDate: end, dimensions: 'video', sort: '-views', maxResults: '200', metrics: full }, [base]);
        for (const r of rows(rep)) per[r.video] = r;
        const d0 = new Date(Date.now() - days * 864e5);
        daily = rows(await report(id, { startDate: day(d0), endDate: end, dimensions: 'day', sort: 'day', metrics: 'views,estimatedMinutesWatched,subscribersGained' }));
      } catch (e) { note = `analytics: ${e.message}`; }
      out.push({
        channel: { id, title: ch.snippet.title, handle: ch.snippet.customUrl || '', subscribers: +ch.statistics.subscriberCount || 0, views: +ch.statistics.viewCount || 0, videos: +ch.statistics.videoCount || 0 },
        videos: vids.map((v) => ({ id: v.id, title: v.snippet.title, published: v.snippet.publishedAt, seconds: isoSec(v.contentDetails.duration), privacy: v.status.privacyStatus,
          views: +v.statistics.viewCount || 0, likes: +v.statistics.likeCount || 0, comments: +v.statistics.commentCount || 0, analytics: per[v.id] || null }))
          .sort((a, b) => b.published.localeCompare(a.published)),
        daily, note,
      });
    } catch (e) { out.push({ channel: { id }, error: e.message }); }
  }
  return { fetched: new Date().toISOString(), channels: out };
}

/** audience retention curve for one video: [{t: 0..1 elapsed ratio, watch: audienceWatchRatio, rel: relativeRetentionPerformance}] */
export async function retention(id, videoId) {
  const rep = await report(id, { startDate: '2020-01-01', endDate: day(new Date()), dimensions: 'elapsedVideoTimeRatio', filters: `video==${videoId}`,
    metrics: 'audienceWatchRatio,relativeRetentionPerformance' }, ['audienceWatchRatio']);
  return rows(rep).map((r) => ({ t: +r.elapsedVideoTimeRatio, watch: +r.audienceWatchRatio, rel: r.relativeRetentionPerformance == null ? null : +r.relativeRetentionPerformance }));
}

/** topic search for the scout: short videos (<4 min) ordered by views, with stats and channel subscriber counts. 100 quota units per query. */
export async function searchVideos(q, { duration = 'any', order = 'relevance', max = 15, channelId } = {}) {   // any length (e.g. finding a serial episode)
  const id = (await tokenFiles())[0]?.replace(/\.json$/, ''); if (!id) throw new Error('no connected channel');
  const p = { part: 'snippet', type: 'video', videoDuration: duration, order, maxResults: String(max), q }; if (channelId) p.channelId = channelId;
  const s = await get(id, `${YT}/search?${new URLSearchParams(p)}`);
  const ids = (s.items || []).map((i) => i.id.videoId).filter(Boolean); if (!ids.length) return [];
  const vids = (await get(id, `${YT}/videos?part=snippet,statistics,contentDetails&id=${ids.join(',')}`)).items;
  return vids.map((v) => ({ id: v.id, title: v.snippet.title, channel: v.snippet.channelTitle, channelId: v.snippet.channelId, published: v.snippet.publishedAt, seconds: isoSec(v.contentDetails.duration), views: +v.statistics.viewCount || 0, desc: (v.snippet.description || '').slice(0, 300) }));
}
export async function searchShorts(q, { after, lang, max = 25 } = {}) {
  const id = (await tokenFiles())[0]?.replace(/\.json$/, ''); if (!id) throw new Error('no connected channel');
  const p = { part: 'snippet', type: 'video', videoDuration: 'short', order: 'viewCount', maxResults: String(max), q };
  if (after) p.publishedAfter = new Date(after).toISOString(); if (lang) p.relevanceLanguage = lang;
  const s = await get(id, `${YT}/search?${new URLSearchParams(p)}`);
  const ids = (s.items || []).map((i) => i.id.videoId).filter(Boolean); if (!ids.length) return [];
  const vids = (await get(id, `${YT}/videos?part=snippet,statistics,contentDetails&id=${ids.join(',')}`)).items;
  const chIds = [...new Set(vids.map((v) => v.snippet.channelId))];
  const subs = Object.fromEntries((await get(id, `${YT}/channels?part=statistics&id=${chIds.join(',')}`)).items.map((c) => [c.id, +c.statistics.subscriberCount || 0]));
  return vids.map((v) => ({ id: v.id, title: v.snippet.title, channel: v.snippet.channelTitle, published: v.snippet.publishedAt, seconds: isoSec(v.contentDetails.duration),
    views: +v.statistics.viewCount || 0, likes: +v.statistics.likeCount || 0, comments: +v.statistics.commentCount || 0, subs: subs[v.snippet.channelId] || 0, tags: (v.snippet.tags || []).slice(0, 12), query: q }));
}
