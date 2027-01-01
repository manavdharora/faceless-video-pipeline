// Itihas Untold Studio UI. Vanilla JS, reads the local API, writes only state.json.
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const media = (p) => `/media?p=${encodeURIComponent(p)}`;
const api = (u) => fetch(u).then((r) => r.json());
const mb = (n) => `${(n / 1048576).toFixed(1)} MB`;
const LANG = { en: 'English', hi: 'Hindi' };
const PLAT = { youtube: 'YouTube', instagram: 'Instagram' };
let D = { projects: [], audio: [], config: {}, slate: { weeks: [] }, state: {} };

function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 1600); }
async function saveState() {
  await fetch('/api/state', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(D.state) });
}
const posts = () => (D.state.posts ||= {});
const postKey = (pid, chan) => `${pid}|${chan}`;

// ---------- tabs ----------
function show(tab) {
  document.querySelectorAll('#tabs button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
  document.querySelectorAll('.tab').forEach((s) => (s.hidden = s.id !== tab));
  try { localStorage.setItem('studio.tab', tab); } catch {}
  history.replaceState(null, '', `#/${tab}`);
}
$('#tabs').addEventListener('click', (e) => { const b = e.target.closest('button[data-tab]'); if (b) show(b.dataset.tab); });

// ---------- player ----------
const dlg = $('#player');
function play(path, caption) { const v = $('video', dlg); v.src = media(path); $('.cap', dlg).textContent = caption; dlg.showModal(); v.play().catch(() => {}); }
dlg.addEventListener('close', () => { const v = $('video', dlg); v.pause(); v.removeAttribute('src'); v.load(); });
$('.close', dlg).addEventListener('click', () => dlg.close());
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

// ---------- library ----------
function episodes() {
  const by = {};
  for (const p of D.projects) (by[p.episode] ||= []).push(p);
  return Object.entries(by).map(([id, ps]) => ({ id, projects: ps.sort((a, b) => (a.lang === 'en' ? -1 : 1)) }))
    .sort((a, b) => Math.max(...b.projects.flatMap((p) => p.renders.map((r) => r.mtime)), 0) - Math.max(...a.projects.flatMap((p) => p.renders.map((r) => r.mtime)), 0));
}
function renderLibrary() {
  const eps = episodes();
  $('#library').innerHTML = `
    <div class="sec-head"><h2>Library</h2><p>${D.projects.reduce((n, p) => n + p.renders.length, 0)} renders across ${eps.length} episodes. Finals first.</p></div>
    <div class="grid">${eps.map((ep) => `
      <article class="card episode">
        <div><h3 ${ep.projects[0].lang === 'hi' ? 'lang="hi"' : ''}>${esc(ep.projects.find((p) => p.lang === 'en')?.title || ep.projects[0].title)}</h3>
          <p class="muted small">${esc(ep.id)} · ${ep.projects.map((p) => LANG[p.lang] || p.lang).join(' + ')}</p></div>
        <div class="pair">${ep.projects.flatMap((p) => p.renders.slice(0, 1).map((r) => `
          <button class="thumb" data-play="${esc(r.path)}" data-cap="${esc(`${p.title} · ${r.file} · ${mb(r.size)}`)}" aria-label="Play ${esc(r.file)}">
            <video src="${media(r.path)}" preload="metadata" muted></video>
            <span class="play">▶</span>
            <span class="lbl"><span class="chip">${esc(LANG[p.lang] || p.lang)}</span>${r.final ? '<span class="chip gold">final</span>' : '<span class="chip">draft</span>'}</span>
          </button>`)).join('')}</div>
        ${ep.projects.some((p) => p.renders.length > 1) ? `<details class="small"><summary class="muted">Other renders</summary>${ep.projects.flatMap((p) => p.renders.slice(1).map((r) => `<button class="btn small" style="margin:4px 4px 0 0" data-play="${esc(r.path)}" data-cap="${esc(r.file)}">▶ ${esc(r.file)}</button>`)).join('')}</details>` : ''}
        <div class="row small">${stageChips(ep.projects[0])}</div>
      </article>`).join('')}</div>`;
}
function stageChips(p) {
  return ['scripted', 'voiced', 'timed', 'mixed', 'rendered', 'final', 'metadata'].map((k) => `<span class="chip ${p.stages[k] ? 'on' : ''}">${k}</span>`).join('');
}
document.addEventListener('click', (e) => { const t = e.target.closest('[data-play]'); if (t) play(t.dataset.play, t.dataset.cap); });

// ---------- calendar ----------
function renderCalendar() {
  const S = D.slate, chans = (D.config.channels || []).filter((c) => c.status !== 'month 3');
  $('#calendar').innerHTML = `
    <div class="sec-head"><h2>Calendar</h2><p>3 Shorts a week in English and Hindi; long-form from week 3. ${esc(S.reviews?.[0] ? `Day ${S.reviews[0].day} review: ${S.reviews[0].rule}` : '')}</p></div>
    ${S.weeks.map((w) => `
      <section class="week"><h2>Week ${w.week} <span class="muted small">· ${esc(w.theme)}</span></h2>
        <div class="grid">${w.episodes.map((ep) => {
          const ps = D.projects.filter((p) => p.episode === ep.id);
          const st = (k) => ps.some((p) => p.stages[k]);
          const stage = st('final') ? 'final' : st('rendered') ? 'rendered' : st('voiced') ? 'voiced' : st('scripted') ? 'scripted' : 'planned';
          return `<article class="card slot">
            <div><h3>${esc(ep.title)}</h3><p class="muted small">${esc(S.pillars[ep.pillar]?.label || ep.pillar)} · ${esc(ep.source)}</p></div>
            <span class="chip ${stage === 'final' ? 'gold' : stage === 'planned' ? '' : 'warn'}">${stage}</span>
            <div class="stat">${['en', 'hi'].map((l) => `<span class="chip ${ps.some((p) => p.lang === l && p.stages.final) ? 'on' : ''}">${l.toUpperCase()} video</span>`).join('')}
              ${chans.map((c) => { const proj = ps.find((p) => p.lang === c.lang); const done = proj && (posts()[postKey(proj.id, c.id)] || Object.keys(posts()).some((k) => k.startsWith(proj.dir) && k.endsWith('|' + c.id)));
                return `<span class="chip ${done ? 'on' : ''}" title="${esc(c.name)}">${c.platform === 'youtube' ? 'YT' : 'IG'} ${c.lang.toUpperCase()}${done ? ' ✓' : ''}</span>`; }).join('')}</div>
          </article>`; }).join('')}</div>
      </section>`).join('')}`;
}

// ---------- publish kit ----------
// One entry per rendered file. Language comes from the file name (-en / _hi ...), else the project; Tech ki Tapri videos map
// to the Tapri accounts, Itihas videos to the Itihas channel of their language. Three meta.json layouts are understood:
// Shorts {youtube, instagram} · long-form {en, hi} (tags, chapters, pinned_comment) · trailer Shorts {s1_en, s2_hi, ...}.
const brandOf = (p) => (/^tapri/.test(p.id) ? 'tapri' : 'itihas');
function kitItems() {
  const out = [];
  for (const p of D.projects) for (const r of p.renders) {
    const m = r.file.match(/[-_](en|hi)(?=[-_.])/i), key = (r.file.match(/(s\d+_(?:en|hi))/i) || [])[1];
    const lang = m ? m[1].toLowerCase() : ['en', 'hi'].includes(p.lang) ? p.lang : brandOf(p) === 'tapri' ? 'hinglish' : 'en';
    out.push({ id: r.path, p, r, lang, key, brand: brandOf(p), label: `${p.title.replace(/\s*\(.*\)$/, '')} · ${key || lang.toUpperCase()} · ${r.file}` });
  }
  return out.sort((a, b) => (b.r.final - a.r.final) || (b.r.mtime - a.r.mtime));
}
function chansFor(it) {
  return (D.config.channels || []).filter((c) => c.status !== 'month 3' && (it.brand === 'tapri' ? /^tapri/.test(c.id) : !/^tapri/.test(c.id) && c.lang === it.lang));
}
function kitText(it, chan) {
  const p = it.p, M = p.meta || {}, pub = D.config.publish || {}, L = it.lang;
  const m = (it.key && M[it.key]) || M[L]?.[chan.platform] || M[chan.platform]?.[L] || M[chan.platform] || (M[L] && M[L].title ? M[L] : null) || {};   // + daily layout {hi: {youtube, instagram, pinned_comment}, en: {...}}
  const sources = (p.sources || []).filter((s) => !/^scholarly/i.test(s)).map((s) => s.replace(/\s*\(.*\)\s*$/, ''));
  const desc = m.description || [M.hook || '', sources.length ? `${L === 'hi' ? 'स्रोत' : 'Source'}: ${sources.join('; ')}` : '', pub.aiLine?.[L] || ''].filter(Boolean).join('\n\n');
  const hashtags = (m.hashtags || pub.hashtags?.[L] || []).join(' ');
  const extra = (re) => (p.extras || []).find((x) => re.test(x.file))?.path || '';
  return {
    title: m.title || p.title, desc, hashtags, tags: (m.tags || []).join(', '), pinned: m.pinned_comment || M[L]?.pinned_comment || M.pinned_comment || '',
    thumb: extra(new RegExp(`thumbnail[-_]${L}\\.(jpg|png)$`, 'i')), captions: extra(new RegExp(`captions[-_]${L}\\.srt$`, 'i')),
    upload: m.upload || M[L]?.upload || M.upload, link: it.key ? M.how_to_link : '',
  };
}
function renderPublish() {
  const sel = D.state.kit || {}, items = kitItems();
  if (!items.length) { $('#publish').innerHTML = '<div class="sec-head"><h2>Publish kit</h2></div><p class="muted">No rendered videos yet.</p>'; return; }
  const it = items.find((x) => x.id === sel.item) || items[0], chans = chansFor(it);
  const chan = chans.find((c) => c.id === sel.cid) || chans[0];
  const head = `<div class="sec-head"><h2>Publish kit</h2><p>Copy, paste, tick, mark as posted. Instagram can post directly from here.</p></div>`;
  const pickVideo = `<div class="field"><label for="kp">Video</label><select id="kp">${items.map((x) => `<option value="${esc(x.id)}" ${x.id === it.id ? 'selected' : ''}>${esc(x.label)}</option>`).join('')}</select></div>`;
  const bindPick = () => { $('#kp').onchange = (e) => { D.state.kit = { item: e.target.value }; saveState(); renderPublish(); }; };
  if (!chan) { $('#publish').innerHTML = head + `<div class="card">${pickVideo}<p class="muted">No channel is set up for ${esc(it.lang)} yet: add one in <code>studio/config.json</code>.</p></div>`; bindPick(); return; }
  const p = it.p, r = it.r, k = kitText(it, chan), pk = postKey(it.id, chan.id), post = posts()[pk];
  const checks = D.config.publish?.checklist?.[chan.platform] || [];
  const hiAttr = it.lang === 'hi' ? 'lang="hi"' : '';
  const fields = [['Title', k.title, false], ['Description', k.desc, true],
    ...(k.tags ? [['Tags (YouTube Studio → Tags)', k.tags, false]] : []), ...(k.hashtags ? [['Hashtags', k.hashtags, false]] : []),
    ...(k.pinned ? [['Pinned comment', k.pinned, false]] : [])];
  const files = [['Video', r.path], ...(k.thumb ? [['Thumbnail', k.thumb]] : []), ...(k.captions ? [['Captions (Subtitles → Upload file)', k.captions]] : [])];
  $('#publish').innerHTML = head + `
    <div class="cols">
      <div class="card">
        ${pickVideo}
        <div class="field"><label for="kc">Channel</label><select id="kc">${chans.map((c) => `<option value="${esc(c.id)}" ${c.id === chan.id ? 'selected' : ''}>${esc(`${PLAT[c.platform]} · ${c.name}`)}</option>`).join('')}</select></div>
        <button class="thumb" style="max-width:320px" data-play="${esc(r.path)}" data-cap="${esc(r.file)}"><video src="${media(r.path)}" preload="metadata" muted></video><span class="play">▶</span>
          <span class="lbl">${r.final ? '<span class="chip gold">final</span>' : ''}<span class="chip">${esc(it.lang)}</span></span></button>
        ${k.thumb ? `<img src="${media(k.thumb)}" alt="Thumbnail" style="max-width:420px;width:100%;border-radius:10px;margin-top:10px">` : ''}
        ${files.map(([lab, f]) => `<p class="small muted" style="margin:8px 0 2px">${esc(lab)}: <code>${esc(f)}</code> <button class="btn small" data-copy="${esc(f)}">Copy path</button></p>`).join('')}
        <div class="row" style="margin-top:10px"><a class="btn" href="${esc(chan.upload)}" target="_blank" rel="noopener">Open upload page ↗</a></div>
        ${k.upload ? `<p class="small muted">Settings: ${esc(Object.entries(k.upload).map(([a, b]) => `${a.replace(/_/g, ' ')}: ${b === false ? 'no' : b === true ? 'yes' : b}`).join(' · '))}</p>` : ''}
        ${k.link && chan.platform === 'youtube' ? `<p class="small"><strong>Link to the long video:</strong> ${esc(k.link)}</p>` : ''}
      </div>
      <div class="card">
        ${fields.map(([lab, val, big], i) => `
          <div class="field"><label>${esc(lab)}<button class="btn small" data-copy-from="${i}">Copy</button></label>
            ${big ? `<textarea data-f="${i}" ${hiAttr} rows="12">${esc(val)}</textarea>` : `<input data-f="${i}" value="${esc(val)}" ${hiAttr}>`}</div>`).join('')}
        <h3 style="font-size:16px;margin:8px 0">Before you hit publish</h3>
        ${checks.map((c, i) => `<label class="check"><input type="checkbox" data-kcheck="${i}" ${(D.state.kitChecks?.[pk] || [])[i] ? 'checked' : ''}><span>${esc(c)}</span></label>`).join('')}
        ${chan.platform === 'instagram' ? `<div class="card" style="margin:12px 0;background:rgba(255,255,255,.03)"><h3 style="font-size:16px;margin:0 0 6px">Post to Instagram now</h3>
          <p class="small muted">Uploads this file to @${esc((chan.handle || '').replace(/^@/, ''))} as a Reel (also shown on the profile grid). The API can't add Instagram-library music or the AI label: add those in the app if you need them, or post manually.</p>
          <div class="field"><label for="igcap">Caption</label><textarea id="igcap" ${hiAttr} rows="8">${esc([k.desc, k.hashtags].filter(Boolean).join('\n\n'))}</textarea></div>
          <div class="row small"><label>Cover frame at <input id="igthumb" type="number" min="0" step="0.5" value="${esc(String(D.state.kitThumb?.[pk] ?? 1))}" style="width:70px"> s</label>
            <button class="btn primary" id="igpub">Post to Instagram</button></div><pre id="iglog" class="small muted" style="white-space:pre-wrap;margin:8px 0 0"></pre></div>` : ''}
        <div class="field" style="margin-top:12px"><label for="purl">Post URL (after publishing)</label><input id="purl" placeholder="https://…" value="${esc(post?.url || '')}"></div>
        <div class="row"><button class="btn primary" id="markpost">${post ? 'Update posted link' : 'Mark as posted'}</button>${post ? `<span class="chip on">posted ${new Date(post.at).toLocaleDateString()}</span><button class="btn" id="unpost">Undo</button>` : ''}</div>
      </div>
    </div>`;
  bindPick();
  $('#kc').onchange = (e) => { D.state.kit = { item: it.id, cid: e.target.value }; saveState(); renderPublish(); };
  $('#publish').querySelectorAll('[data-copy-from]').forEach((b) => b.onclick = () => copy($(`[data-f="${b.dataset.copyFrom}"]`).value));
  $('#publish').querySelectorAll('[data-kcheck]').forEach((c) => c.onchange = () => {
    const arr = ((D.state.kitChecks ||= {})[pk] ||= []); arr[Number(c.dataset.kcheck)] = c.checked; saveState();
  });
  $('#markpost').onclick = async () => { posts()[pk] = { url: $('#purl').value.trim(), at: Date.now() }; await saveState(); toast('Marked as posted'); renderPublish(); renderCalendar(); };
  const un = $('#unpost'); if (un) un.onclick = async () => { delete posts()[pk]; await saveState(); renderPublish(); renderCalendar(); };
  const ig = $('#igpub'); if (ig) ig.onclick = async () => {
    const user = (chan.handle || '').replace(/^@/, ''), cap = $('#igcap').value, th = Number($('#igthumb').value) || 0;
    ((D.state.kitThumb ||= {})[pk] = th); saveState();
    if (post && !confirm('This one is already marked as posted. Post it again?')) return;
    if (!confirm(`Publish ${r.file} to @${user} on Instagram now?\nThis is public and immediate.`)) return;
    ig.disabled = true; const log = $('#iglog'); log.textContent = 'starting…';
    const st = await fetch('/api/ig/publish', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path: r.path, username: user, caption: cap, thumbMs: th * 1000 }) }).then((x) => x.json());
    if (!st.id) { log.textContent = st.error || 'failed to start'; ig.disabled = false; return; }
    const tick = async () => { const j = await api(`/api/ig/job?id=${st.id}`); log.textContent = (j.log || []).join('\n') + (j.error ? `\nERROR: ${j.error}` : '');
      if (j.state === 'published') { posts()[pk] = { url: j.permalink, at: Date.now() }; await saveState(); toast('Posted to Instagram'); renderCalendar(); log.textContent += `\n${j.permalink}`; return; }
      if (j.state === 'failed') { ig.disabled = false; return; } setTimeout(tick, 3000); };
    tick();
  };
}
async function copy(text) { try { await navigator.clipboard.writeText(text); toast('Copied'); } catch { toast('Copy failed'); } }
document.addEventListener('click', (e) => { const b = e.target.closest('[data-copy]'); if (b) copy(b.dataset.copy); });

// ---------- channels ----------
function renderChannels() {
  const C = D.config, cs = (D.state.chanChecks ||= {});
  $('#channels').innerHTML = `
    <div class="sec-head"><h2>Channels</h2><p>Edit links and handles in <code>studio/config.json</code>. Checklists save here.</p></div>
    <div class="grid">${(C.channels || []).map((c) => `
      <article class="card chan">
        <div class="head"><div><h3>${esc(c.name)}</h3><p class="muted small">${PLAT[c.platform]} · ${LANG[c.lang]} · ${esc(c.handle || 'handle TBD')}</p></div>
          <span class="chip ${c.url ? 'on' : c.status === 'month 3' ? '' : 'warn'}">${c.url ? 'live' : esc(c.status)}</span></div>
        ${c.url ? `<p><a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.url)} ↗</a></p>` : '<p class="muted small">Link: placeholder until the account exists.</p>'}
        ${c.checklist.map((t, i) => `<label class="check"><input type="checkbox" data-cc="${esc(c.id)}:${i}" ${(cs[c.id] || [])[i] ? 'checked' : ''}><span>${esc(t)}</span></label>`).join('')}
      </article>`).join('')}
      <article class="card"><h3>Tools</h3>${(C.utilities || []).map((u) => `<p><a href="${esc(u.url)}" target="_blank" rel="noopener">${esc(u.name)} ↗</a></p>`).join('')}</article>
    </div>`;
  $('#channels').querySelectorAll('[data-cc]').forEach((el) => el.onchange = () => {
    const [id, i] = el.dataset.cc.split(':'); ((cs[id] ||= [])[Number(i)] = el.checked); saveState();
  });
}

// ---------- long-form ----------
function renderLongform() {
  const by = {}; for (const a of D.audio) (by[a.group] ||= []).push(a);
  $('#longform').innerHTML = `
    <div class="sec-head"><h2>Long-form</h2><p>Chapter renders and voice tests. Voice: VoxCPM2 on Kaggle, finished with the no-rain mix.</p></div>
    ${Object.entries(by).map(([g, list]) => `<section class="week"><h2>${esc(g)}</h2><div class="grid">${list.map((a) => `
      <div class="card audio"><strong class="small">${esc(a.file)}</strong><span class="muted small">${mb(a.size)} · ${new Date(a.mtime).toLocaleString()}</span>
        <audio controls preload="none" src="${media(a.path)}"></audio></div>`).join('')}</div></section>`).join('') || '<p class="muted">No audio found in the configured folders.</p>'}`;
}

// ---------- results (YouTube, read-only) ----------
const num = (n) => (n == null ? '–' : Number(n).toLocaleString('en-IN'));
async function renderResults(fresh = false) {
  const el = $('#results');
  let st; try { st = await api('/api/yt/status'); } catch (e) { el.innerHTML = `<p class="muted">Could not reach the API: ${esc(e.message)}</p>`; return; }
  const head = `<div class="sec-head"><h2>Results</h2><p>YouTube, read-only. Analytics run 1–2 days behind; public views update live. Instagram below.</p></div>`;
  if (!st.clientReady) {
    el.innerHTML = head + `<div class="card"><h3>Connect YouTube</h3><p>Save the OAuth file from Google Cloud as <code>${esc(st.secretsDir)}\client_secret.json</code>, then reload this tab.</p></div>`; return;
  }
  const chans = st.channels.map((c) => `<span class="chip on">${esc(c.title)}${c.handle ? ` · ${esc(c.handle)}` : ''}<button class="x" data-disc="${esc(c.id)}" aria-label="Disconnect ${esc(c.title)}">×</button></span>`).join(' ');
  el.innerHTML = head + `<div class="card row"><a class="btn primary" href="/api/yt/connect">Connect a channel</a>${chans || '<span class="muted small">No channels connected yet. Connect each channel once (pick it on Google’s account screen).</span>'}
    ${st.channels.length ? '<button class="btn" id="ytref">Refresh</button>' : ''}</div><div id="ytdata"><p class="muted small">${st.channels.length ? 'Loading…' : ''}</p></div>`;
  el.querySelectorAll('[data-disc]').forEach((b) => b.onclick = async () => {
    if (!confirm('Disconnect this channel from the Studio?')) return;
    await fetch(`/api/yt/disconnect?id=${encodeURIComponent(b.dataset.disc)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }); renderResults();
  });
  const rf = $('#ytref'); if (rf) rf.onclick = () => renderResults(true);
  if (!st.channels.length) { renderIG(fresh); return; }
  let d; try { d = await api(`/api/yt/stats${fresh ? '?fresh=1' : ''}`); } catch (e) { $('#ytdata').innerHTML = `<p class="muted">${esc(e.message)}</p>`; return; }
  $('#ytdata').innerHTML = d.channels.map((c) => c.error ? `<div class="card"><h3>${esc(c.channel.id)}</h3><p class="muted">${esc(c.error)}</p></div>` : `
    <section class="week"><h2>${esc(c.channel.title)} <span class="muted small">${esc(c.channel.handle)}</span></h2>
      <div class="row small" style="margin-bottom:10px"><span class="chip">${num(c.channel.subscribers)} subscribers</span><span class="chip">${num(c.channel.views)} views</span><span class="chip">${num(c.channel.videos)} videos</span>
        <span class="chip">last ${c.daily.length} days: ${num(c.daily.reduce((n, r) => n + (r.views || 0), 0))} views · +${num(c.daily.reduce((n, r) => n + (r.subscribersGained || 0), 0))} subs</span></div>
      ${c.note ? `<p class="muted small">${esc(c.note)}</p>` : ''}
      <div class="tablewrap"><table class="res"><thead><tr><th>Video</th><th>Published</th><th>Views</th><th>Engaged</th><th>Avg % viewed</th><th>Avg view</th><th>Likes</th><th>Comments</th><th>Subs +</th></tr></thead><tbody>
      ${c.videos.map((v) => { const a = v.analytics || {}; return `<tr><td><a href="https://www.youtube.com/watch?v=${esc(v.id)}" target="_blank" rel="noopener">${esc(v.title)}</a>${v.privacy !== 'public' ? ` <span class="chip warn">${esc(v.privacy)}</span>` : ''}</td>
        <td>${new Date(v.published).toLocaleDateString()}</td><td>${num(v.views)}</td><td>${num(a.engagedViews)}</td><td>${a.averageViewPercentage != null ? `${Number(a.averageViewPercentage).toFixed(0)}%` : '–'}</td>
        <td>${a.averageViewDuration != null ? `${a.averageViewDuration}s / ${v.seconds}s` : '–'}</td><td>${num(v.likes)}</td><td>${num(v.comments)}</td><td>${num(a.subscribersGained)}</td></tr>`; }).join('') || '<tr><td colspan="9" class="muted">No uploads yet.</td></tr>'}
      </tbody></table></div></section>`).join('') + `<p class="muted small">Fetched ${new Date(d.fetched).toLocaleString()}.</p>`;
  renderIG(fresh);
}
async function renderIG(fresh = false) {
  let box = $('#igdata'); if (!box) { box = document.createElement('div'); box.id = 'igdata'; $('#results').appendChild(box); }
  let st; try { st = await api('/api/ig/status'); } catch (e) { box.innerHTML = `<p class="muted">${esc(e.message)}</p>`; return; }
  if (!st.accounts) { box.innerHTML = `<div class="card"><h3>Instagram</h3><p>Paste your Instagram access token (from your Meta app → Instagram → API setup → Generate token) on its own line in <code>${esc(st.file)}</code>, then reload this tab. One line per account.</p></div>`; return; }
  box.innerHTML = '<p class="muted small">Loading Instagram…</p>';
  let d; try { d = await api(`/api/ig/stats${fresh ? '?fresh=1' : ''}`); } catch (e) { box.innerHTML = `<p class="muted">${esc(e.message)}</p>`; return; }
  const pct = (v) => (v == null ? '–' : `${Number(v).toFixed(0)}%`), sec = (ms) => (ms == null ? '–' : `${(ms / 1000).toFixed(1)}s`);
  box.innerHTML = d.accounts.map((a) => a.error ? `<div class="card"><h3>Instagram</h3><p class="muted">${esc(a.error)}</p></div>` : `
    <section class="week"><h2>Instagram <span class="muted small">@${esc(a.username)}</span></h2>
      <div class="row small" style="margin-bottom:10px"><span class="chip">${num(a.followers)} followers</span><span class="chip">${num(a.media)} posts</span></div>
      <div class="tablewrap"><table class="res"><thead><tr><th>Post</th><th>Posted</th><th>Views</th><th>Reach</th><th>Skip rate</th><th>Avg watch</th><th>Likes</th><th>Comments</th><th>Saves</th><th>Shares</th></tr></thead><tbody>
      ${a.items.map((m) => { const i = m.insights || {}; return `<tr><td><a href="${esc(m.permalink)}" target="_blank" rel="noopener">${esc(m.caption || m.type)}</a></td><td>${new Date(m.timestamp).toLocaleDateString()}</td>
        <td>${num(i.views)}</td><td>${num(i.reach)}</td><td>${pct(i.reels_skip_rate)}</td><td>${sec(i.ig_reels_avg_watch_time)}</td><td>${num(i.likes ?? m.likes)}</td><td>${num(i.comments ?? m.comments)}</td><td>${num(i.saved)}</td><td>${num(i.shares)}</td></tr>`; }).join('') || '<tr><td colspan="10" class="muted">No posts yet.</td></tr>'}
      </tbody></table></div><p class="muted small">Instagram insights can lag up to 48 h behind the app.</p></section>`).join('') + '<div id="igcom"></div>';
  renderIGComments();
}
async function renderIGComments() {
  const box = $('#igcom'); if (!box) return; box.innerHTML = '<p class="muted small">Loading comments…</p>';
  let d; try { d = await api('/api/ig/comments'); } catch (e) { box.innerHTML = `<p class="muted">${esc(e.message)}</p>`; return; }
  const when = (s) => new Date(s).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const form = (kind, id, ph) => `<form class="igpost row small" data-kind="${kind}" data-id="${esc(id)}" style="margin:6px 0 10px"><input name="m" placeholder="${esc(ph)}" style="flex:1;min-width:220px"><button class="btn">Send</button><span class="muted"></span></form>`;
  box.innerHTML = d.accounts.map((a) => a.error ? `<div class="card"><p class="muted">${esc(a.error)}</p></div>` : `
    <section class="week"><h2>Comments <span class="muted small">@${esc(a.username)} · ${a.posts.reduce((n, p) => n + p.unanswered, 0)} waiting for a reply</span></h2>
    ${a.posts.map((p) => `<div class="card"><h3 style="margin:0 0 4px"><a href="${esc(p.permalink)}" target="_blank" rel="noopener">${esc(p.caption || 'post')}</a> <span class="muted small">${when(p.at)} · ${p.count} comments${p.unanswered ? ` · <b>${p.unanswered} unanswered</b>` : ''}</span></h3>
      ${p.comments.map((c) => `<div style="margin:8px 0 0 0"><b>@${esc(c.user)}</b>${c.mine ? ' <span class="chip">you</span>' : ''} <span class="muted small">${when(c.at)}</span><div>${esc(c.text)}</div>
        ${c.replies.map((r) => `<div style="margin:4px 0 0 18px"><b>@${esc(r.user)}</b>${r.mine ? ' <span class="chip">you</span>' : ''} ${esc(r.text)}</div>`).join('')}
        ${c.mine ? '' : form('reply', c.id, 'Reply to @' + c.user)}</div>`).join('') || '<p class="muted small">No comments yet.</p>'}
      <details class="small" style="margin-top:6px"><summary>Add a comment on this post (pin it in the app afterwards)</summary>${form('comment', p.id, 'New comment')}</details></div>`).join('')}</section>`).join('');
  box.querySelectorAll('form.igpost').forEach((f) => f.onsubmit = async (ev) => {
    ev.preventDefault(); const m = f.m.value.trim(); if (!m) return; const st = f.querySelector('span'); const b = f.querySelector('button');
    if (!confirm(`Post this publicly on Instagram?

${m}`)) return; b.disabled = true; st.textContent = 'Posting…';
    const r = await fetch('/api/ig/post', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: f.dataset.kind, id: f.dataset.id, message: m }) }).then((x) => x.json()).catch((e) => ({ ok: false, error: e.message }));
    if (r.ok) { st.textContent = 'Posted ✓'; setTimeout(renderIGComments, 1200); } else { st.textContent = r.error || 'failed'; b.disabled = false; }
  });
}

// draw a real frame in each preview (preload=metadata alone often leaves it black)
function primePreviews(root = document) {
  root.querySelectorAll('.thumb video').forEach((v) => {
    if (v.dataset.primed) return; v.dataset.primed = '1';
    v.addEventListener('loadedmetadata', () => { try { v.currentTime = Math.min(1.5, (v.duration || 2) / 3); } catch {} }, { once: true });
  });
}
new MutationObserver(() => primePreviews()).observe(document.querySelector('main'), { childList: true, subtree: true });

// ---------- boot ----------
async function load() {
  const [projects, audio, config, slate, state] = await Promise.all(['/api/projects', '/api/audio', '/api/config', '/api/slate', '/api/state'].map(api));
  D = { projects, audio, config, slate, state };
  $('#brand').textContent = config.brand || 'Studio'; $('#tagline').textContent = config.tagline || '';
  renderLibrary(); renderCalendar(); renderPublish(); renderChannels(); renderLongform(); renderResults();
}
let start = location.hash.replace(/^#\/?/, ''); try { start ||= localStorage.getItem('studio.tab'); } catch {}
show(['library', 'calendar', 'publish', 'channels', 'longform', 'results'].includes(start) ? start : 'library');
load().catch((e) => { document.querySelector('main').innerHTML = `<p class="muted">Could not load: ${esc(e.message)}</p>`; });
