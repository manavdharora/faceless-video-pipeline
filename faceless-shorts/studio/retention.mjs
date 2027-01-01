// Pull our own Shorts' stats + retention curves for every connected channel and write a JSON snapshot.
// Usage: node studio/retention.mjs [outDir]   (default ../research/retention)
import fsp from 'node:fs/promises'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import * as YTM from './youtube.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const out = process.argv[2] || path.join(HERE, '..', 'research', 'retention');
const S = await YTM.stats({ days: 28 });
const snap = { fetched: S.fetched, videos: [] };
for (const c of S.channels) {
  if (c.error) { console.error(c.channel.id, c.error); continue; }
  for (const v of c.videos) {
    if (v.privacy !== 'public') continue;
    let curve = []; try { curve = await YTM.retention(c.channel.id, v.id); } catch (e) { curve = { error: e.message }; }
    const a = v.analytics || {};
    snap.videos.push({ channel: c.channel.title, id: v.id, title: v.title, published: v.published, seconds: v.seconds, views: v.views, likes: v.likes, comments: v.comments,
      engagedViews: a.engagedViews ?? null, avgViewSec: a.averageViewDuration ?? null, avgViewPct: a.averageViewPercentage ?? null, subs: a.subscribersGained ?? null, shares: a.shares ?? null, curve });
  }
}
await fsp.mkdir(out, { recursive: true });
const f = path.join(out, `${S.fetched.slice(0, 10)}.json`); await fsp.writeFile(f, JSON.stringify(snap, null, 1));
console.log(f, snap.videos.length, 'videos');
