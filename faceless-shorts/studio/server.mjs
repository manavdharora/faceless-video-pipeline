// Itihas Untold Studio: local content dashboard. Zero dependencies.
//   node server.mjs        -> http://127.0.0.1:4310
// Serves the UI, a read-only scan of the projects, media streaming with Range (seekable), and a small state file.
// It never executes anything; render commands are shown in the UI for Claude or the user to run.
import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import * as YTM from './youtube.mjs';
import * as IGM from './instagram.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.STUDIO_PORT || 4310);
const PROJECTS = path.resolve(HERE, '..');
const readJSON = async (p, d = null) => { try { return JSON.parse(await fsp.readFile(p, 'utf8')); } catch { return d; } };
let ytCache = null, igCache = null;
const config = () => readJSON(path.join(HERE, 'config.json'), {});

async function mediaRoots() {
  const c = await config();
  return [PROJECTS, ...((c.audioRoots || []).map((r) => r.path))].map((r) => path.resolve(r));
}
const inside = (p, roots) => roots.some((r) => p === r || p.startsWith(r + path.sep));

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.mp4': 'video/mp4', '.webm': 'video/webm', '.wav': 'audio/wav', '.mp3': 'audio/mpeg',
  '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.woff2': 'font/woff2' };

const STAGES = [
  ['scripted', 'script.json'], ['voiced', 'data/narration.wav'], ['timed', 'data/words.json'],
  ['mixed', 'data/mix.wav'], ['rendered', null], ['final', null], ['metadata', 'meta.json'],
];

async function scanProjects() {
  const out = [];
  for (const name of await fsp.readdir(PROJECTS).catch(() => [])) {
    const dir = path.join(PROJECTS, name);
    if (name.startsWith('_') || name === 'studio' || !(await fsp.stat(dir)).isDirectory()) continue;
    let script = await readJSON(path.join(dir, 'script.json')), sub = '';
    if (!script) for (const l of ['hi', 'en']) {                    // Itihas daily layout: one project, <lang>/script.json + <lang>/data per language
      const s2 = await readJSON(path.join(dir, l, 'script.json'));
      if (s2 && !script) { script = { ...s2, lang: 'multi' }; sub = l; }
    }
    if (!script) continue;
    const renders = [];
    for (const f of await fsp.readdir(path.join(dir, 'renders')).catch(() => [])) {
      if (!/\.(mp4|webm)$/i.test(f)) continue;
      const st = await fsp.stat(path.join(dir, 'renders', f));
      renders.push({ file: f, path: path.join(dir, 'renders', f), size: st.size, mtime: st.mtimeMs, final: /-final\.(mp4|webm)$/i.test(f) });
    }
    renders.sort((a, b) => (b.final - a.final) || (b.mtime - a.mtime));
    const extras = [];                                       // thumbnails and caption files next to the renders (for the Publish kit)
    for (const f of await fsp.readdir(path.join(dir, 'renders')).catch(() => [])) if (/\.(jpg|png|srt)$/i.test(f)) extras.push({ file: f, path: path.join(dir, 'renders', f) });
    const stages = {};
    for (const [k, rel] of STAGES) stages[k] = rel ? fs.existsSync(path.join(dir, rel)) || (!!sub && fs.existsSync(path.join(dir, sub, rel))) : false;
    stages.rendered = renders.length > 0; stages.final = renders.some((r) => r.final);
    out.push({
      id: name, dir, episode: name.replace(/-(hi|en)$/, ''), title: script.title || name, lang: script.lang || 'en',
      voice: script.voice || script.engine || '', sources: script.sources || [], lines: (script.lines || []).length,
      meta: await readJSON(path.join(dir, 'meta.json')), stages, renders, extras,
    });
  }
  return out;
}

async function scanAudio() {
  const c = await config(); const out = [];
  for (const root of c.audioRoots || []) {
    const walk = async (d, depth) => {
      for (const e of await fsp.readdir(d, { withFileTypes: true }).catch(() => [])) {
        const p = path.join(d, e.name);
        if (e.isDirectory() && depth < (root.depth ?? 1)) await walk(p, depth + 1);
        else if (e.isFile() && /\.(wav|mp3)$/i.test(e.name) && !/^seg_\d+/.test(e.name)) {
          const st = await fsp.stat(p);
          out.push({ group: root.label, file: path.relative(root.path, p).replaceAll('\\', '/'), path: p, size: st.size, mtime: st.mtimeMs });
        }
      }
    };
    await walk(path.resolve(root.path), 0);
  }
  return out.sort((a, b) => b.mtime - a.mtime);
}

async function streamFile(req, res, file) {
  const st = await fsp.stat(file).catch(() => null);
  if (!st || !st.isFile()) return send(res, 404, 'not found');
  const type = TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream';
  const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
  if (range) {
    let start = range[1] ? Number(range[1]) : st.size - Number(range[2]);
    let end = range[1] && range[2] ? Number(range[2]) : st.size - 1;
    if (!(start >= 0) || start >= st.size) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); }
    end = Math.min(end, st.size - 1);
    res.writeHead(206, { 'Content-Type': type, 'Cache-Control': 'no-cache', 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Content-Length': end - start + 1 });
    return fs.createReadStream(file, { start, end }).pipe(res);
  }
  res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache', 'Accept-Ranges': 'bytes', 'Content-Length': st.size });
  fs.createReadStream(file).pipe(res);
}

function send(res, code, body, type = 'text/plain; charset=utf-8') {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' }); res.end(body);
}
const json = (res, obj, code = 200) => send(res, code, JSON.stringify(obj), TYPES['.json']);

const server = http.createServer(async (req, res) => {
  try {
    // only answer requests addressed to this machine by name (blocks DNS-rebinding pages from reading the API)
    if (![`127.0.0.1:${PORT}`, `localhost:${PORT}`].includes(req.headers.host || '')) return send(res, 421, 'wrong host');
    const url = new URL(req.url, `http://${req.headers.host}`);
    const p = url.pathname;
    // ── YouTube (read-only) ──
    if (p === '/api/yt/status') return json(res, await YTM.status());
    if (p === '/api/yt/connect') { res.writeHead(302, { Location: await YTM.authUrl(`http://127.0.0.1:${PORT}/oauth/callback`) }); return res.end(); }
    if (p === '/oauth/callback') {
      let msg; try { const ch = await YTM.callback(url.searchParams); msg = `Connected ${ch.title}${ch.handle ? ` (${ch.handle})` : ''}.`; ytCache = null; } catch (e) { msg = `Not connected: ${e.message}`; }
      return send(res, 200, `<!doctype html><meta charset="utf-8"><title>Studio</title><body style="font:16px system-ui;background:#16131a;color:#f1e9dc;padding:40px">
        <p>${msg.replace(/[<>&]/g, '')}</p><p><a style="color:#e9d29a" href="/#/results">Back to the Studio</a></p><script>setTimeout(()=>location.href='/#/results',1500)</script>`, TYPES['.html']);
    }
    if (p === '/api/yt/stats') {
      const fresh = url.searchParams.get('fresh') === '1';
      if (!ytCache || fresh || Date.now() - ytCache.t > 5 * 60e3) ytCache = { t: Date.now(), data: await YTM.stats({ days: Number(url.searchParams.get('days') || 28) }) };
      return json(res, ytCache.data);
    }
    if (p === '/api/yt/disconnect' && req.method === 'POST') {
      if (!/^application\/json/.test(req.headers['content-type'] || '')) return send(res, 415, 'json only');
      await YTM.disconnect(url.searchParams.get('id') || ''); ytCache = null; return json(res, { ok: true });
    }
    // ── Instagram (read-only) ──
    if (p === '/api/ig/status') return json(res, await IGM.status());
    if (p === '/api/ig/stats') {
      if (!igCache || url.searchParams.get('fresh') === '1' || Date.now() - igCache.t > 5 * 60e3) igCache = { t: Date.now(), data: await IGM.stats() };
      return json(res, igCache.data);
    }
    if (p === '/api/ig/comments') return json(res, await IGM.comments());
    if (p === '/api/ig/post' && req.method === 'POST') {
      if (!/^application\/json/.test(req.headers['content-type'] || '')) return send(res, 415, 'json only');
      let body = ''; for await (const ch of req) { body += ch; if (body.length > 2e4) return send(res, 413, 'too big'); }
      const b = JSON.parse(body || '{}');
      try { return json(res, await IGM.post(b.kind === 'reply' ? 'reply' : 'comment', b.id, b.message)); } catch (e) { return json(res, { ok: false, error: String(e.message || e) }); }
    }
    if (p === '/api/ig/job') return json(res, IGM.job(url.searchParams.get('id')) || { error: 'no such job' });
    if (p === '/api/ig/publish' && req.method === 'POST') {
      if (!/^application\/json/.test(req.headers['content-type'] || '')) return send(res, 415, 'json only');
      let body = ''; for await (const ch of req) { body += ch; if (body.length > 2e4) return send(res, 413, 'too big'); }
      const b = JSON.parse(body || '{}'); const file = path.resolve(String(b.path || ''));
      if (!inside(file, await mediaRoots()) || !/\.mp4$/i.test(file)) return json(res, { error: 'video must be an .mp4 inside the projects' });
      const J = IGM.publishReel({ username: b.username, file, caption: String(b.caption || '').slice(0, 2200), thumbMs: Number(b.thumbMs) || 0, shareToFeed: b.shareToFeed !== false });
      return json(res, { id: J.id });
    }
    if (p === '/api/projects') return json(res, await scanProjects());
    if (p === '/api/audio') return json(res, await scanAudio());
    if (p === '/api/config') return json(res, await config());
    if (p === '/api/slate') return json(res, await readJSON(path.join(HERE, 'slate.json'), { weeks: [] }));
    if (p === '/api/state' && req.method === 'GET') return json(res, await readJSON(path.join(HERE, 'state.json'), {}));
    if (p === '/api/state' && req.method === 'PUT') {
      if (!/^application\/json/.test(req.headers['content-type'] || '')) return send(res, 415, 'json only');
      let body = ''; for await (const ch of req) { body += ch; if (body.length > 2e6) return send(res, 413, 'too big'); }
      const obj = JSON.parse(body);
      const tmp = path.join(HERE, 'state.json.tmp'); await fsp.writeFile(tmp, JSON.stringify(obj, null, 1)); await fsp.rename(tmp, path.join(HERE, 'state.json'));
      return json(res, { ok: true });
    }
    if (p === '/media') {
      const file = path.resolve(url.searchParams.get('p') || '');
      if (!inside(file, await mediaRoots())) return send(res, 403, 'outside allowed folders');
      if (!/\.(mp4|webm|wav|mp3|jpg|png)$/i.test(file)) return send(res, 403, 'media files only');
      return streamFile(req, res, file);
    }
    if (p.startsWith('/fonts/')) return streamFile(req, res, path.join(PROJECTS, 'bali-ravan', 'fonts', path.basename(p)));
    const rel = p === '/' ? 'index.html' : decodeURIComponent(p).replace(/^\/+/, '');
    const file = path.resolve(HERE, 'public', rel);
    if (!inside(file, [path.resolve(HERE, 'public')])) return send(res, 403, 'forbidden');
    return streamFile(req, res, file);
  } catch (e) { send(res, 500, String(e && e.message || e)); }
});

server.listen(PORT, '127.0.0.1', () => console.log(`Itihas Untold Studio -> http://127.0.0.1:${PORT}`));
