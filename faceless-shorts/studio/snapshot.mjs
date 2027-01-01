// Analytics snapshots at fixed ages (research report item 9, 12 Dec 2026).
//   node studio/snapshot.mjs          (from faceless-shorts/; read-only API calls with the saved Studio tokens)
// Writes research/analytics/<YYYY-MM-DD>.json (everything fetched) and appends to research/analytics/age-log.csv one row per
// video the first time it is seen past 48 h, 7 d and 28 d, so episodes are compared at the same age, not at "whenever we looked".
// Join the rows to hook features with the episode folder's meta.json / script.json (first line, hook type, length, loop line).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as yt from './youtube.mjs';
import * as ig from './instagram.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'research/analytics'); fs.mkdirSync(OUT, { recursive: true });
const LOG = path.join(OUT, 'age-log.csv');
const COLS = ['logged', 'platform', 'channel', 'id', 'bucket', 'age_h', 'seconds', 'views', 'avg_view_pct', 'avg_watch_s', 'skip_rate', 'reach',
  'likes', 'comments', 'shares', 'saves', 'subs_gained', 'published', 'title'];
const BUCKETS = [['48h', 48], ['7d', 168], ['28d', 672]];
const now = Date.now(), today = new Date().toISOString().slice(0, 10);
const csv = (v) => (v == null ? '' : /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));

const seen = new Set();
if (fs.existsSync(LOG)) for (const l of fs.readFileSync(LOG, 'utf8').split('\n').slice(1)) { const c = l.split(','); if (c[3]) seen.add(`${c[1]}|${c[3]}|${c[4]}`); }
else fs.writeFileSync(LOG, COLS.join(',') + '\n');

const rows = [], dump = { fetched: new Date().toISOString() };
function add(r) {
  const age = (now - Date.parse(r.published)) / 36e5;
  for (const [b, h] of BUCKETS) {
    // log a bucket only if we are within 1.5x of its age; a late first look is not comparable, so it is skipped
    if (age >= h && age < h * 1.5 && !seen.has(`${r.platform}|${r.id}|${b}`)) rows.push({ ...r, bucket: b, age_h: Math.round(age), logged: today });
  }
}

try {
  const s = await yt.stats({ days: 28 }); dump.youtube = s;
  for (const c of s.channels) for (const v of c.videos || []) {
    if (v.privacy !== 'public') continue;
    const a = v.analytics || {};
    add({ platform: 'youtube', channel: c.channel.title, id: v.id, seconds: v.seconds, views: v.views, avg_view_pct: a.averageViewPercentage?.toFixed?.(1),
      avg_watch_s: a.averageViewDuration, likes: v.likes, comments: v.comments, shares: a.shares, subs_gained: a.subscribersGained, published: v.published, title: v.title });
  }
} catch (e) { console.log('youtube:', e.message); }
try {
  const s = await ig.stats(); dump.instagram = JSON.parse(JSON.stringify(s, (k, v) => (/token/i.test(k) ? undefined : v)));
  for (const a of dump.instagram.accounts || dump.instagram) for (const p of a.items || []) {
    const i = p.insights || {};
    add({ platform: 'instagram', channel: a.username, id: p.id, views: i.views, avg_watch_s: i.ig_reels_avg_watch_time ? (i.ig_reels_avg_watch_time / 1000).toFixed(1) : '',
      skip_rate: i.reels_skip_rate, reach: i.reach, likes: p.likes, comments: p.comments, shares: i.shares, saves: i.saved, published: p.timestamp,
      title: (p.caption || '').split('\n')[0].slice(0, 90) });
  }
} catch (e) { console.log('instagram:', e.message); }

fs.writeFileSync(path.join(OUT, `${today}.json`), JSON.stringify(dump, null, 1));
fs.appendFileSync(LOG, rows.map((r) => COLS.map((k) => csv(r[k])).join(',')).join('\n') + (rows.length ? '\n' : ''));
console.log(`snapshot ${today}.json written; ${rows.length} new age rows in age-log.csv`);
for (const r of rows) console.log(`  ${r.platform.padEnd(9)} ${r.bucket.padEnd(3)} ${String(r.views).padStart(6)} views  ${r.title.slice(0, 60)}`);
