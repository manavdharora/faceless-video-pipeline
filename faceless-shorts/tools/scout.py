"""Competitor scout: what's working on YouTube Shorts for a topic, before we script it.

  uv run --no-project --with faster-whisper python tools/scout.py <slug> "query 1" "query 2" ... [--top 6] [--max-age 730]
  uv run --no-project --with faster-whisper python tools/scout.py --measure path/to/our.mp4      (same metrics on our render)

Writes research/scout/<date>-<slug>/{report.md, scout.json, sheet.jpg}. Free: yt-dlp search + ffmpeg + local Whisper.
Ranking: views/day (momentum) and outlier = views / max(subscribers, 1000) (works regardless of channel size).
For the top N it measures the opening: first spoken words + when speech starts, cut timestamps (ffmpeg scene score),
cuts in the first 3 s, average shot length, and a contact sheet of frames at 0 / 0.5 / 1.5 / 3 s.
"""
import json, math, os, re, subprocess, sys, datetime as dt, statistics as st, concurrent.futures as cf, pathlib, shutil

ROOT = pathlib.Path(__file__).resolve().parents[1]
YTDLP = shutil.which('yt-dlp') or 'yt-dlp'
FF = shutil.which('ffmpeg') or 'ffmpeg'
SCENE = 0.28


def run(cmd, timeout=180):
    return subprocess.run(cmd, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=timeout)


def search(q, n=40):
    r = run([YTDLP, f'ytsearch{n}:{q}', '--flat-playlist', '-J', '--no-warnings'], timeout=240)
    try:
        return json.loads(r.stdout).get('entries') or []
    except Exception:
        print('search failed:', q, r.stderr[-300:]); return []


def api_search(queries, since, lang):
    """YouTube Data API via the Studio's read-only token: order=viewCount, videoDuration=short. Returns [] if unavailable."""
    r = subprocess.run(['node', str(ROOT / 'studio' / 'ytsearch.mjs'), since or '-', lang or '-', *queries], capture_output=True, text=True, encoding='utf-8', timeout=240)
    if r.stderr.strip(): print(r.stderr.strip()[-400:])
    try: return json.loads(r.stdout)
    except Exception: return []


def full(vid):
    r = run([YTDLP, '-J', '--skip-download', '--no-warnings', f'https://www.youtube.com/watch?v={vid}'])
    try:
        return json.loads(r.stdout)
    except Exception:
        return None


def cuts(path, upto=None):
    vf = f"select='gt(scene,{SCENE})',showinfo"
    cmd = [FF, '-hide_banner', '-i', str(path)] + (['-t', str(upto)] if upto else []) + ['-vf', vf, '-an', '-f', 'null', '-']
    r = run(cmd, timeout=300)
    return [round(float(m), 2) for m in re.findall(r'pts_time:([\d.]+)', r.stderr)]


def duration(path):
    r = run([FF, '-hide_banner', '-i', str(path)])
    m = re.search(r'Duration: (\d+):(\d+):([\d.]+)', r.stderr)
    return int(m[1]) * 3600 + int(m[2]) * 60 + float(m[3]) if m else 0


_W = None
FULL = False
def hook(path, secs=20):
    """first spoken words and speech onset via local Whisper (None if faster-whisper isn't available)"""
    global _W
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        return None
    import numpy as np
    if _W is None:
        _W = WhisperModel('small', device='cpu', compute_type='int8')
    secs = 180 if FULL else secs
    raw = subprocess.run([FF, '-v', 'error', '-i', str(path), '-t', str(secs), '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
    a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    if not len(a):
        return None
    segs, info = _W.transcribe(a, vad_filter=True, word_timestamps=True)
    segs = list(segs)
    words = [w for s in segs for w in (s.words or [])]
    return {'lang': info.language, 'onset': round(words[0].start, 2) if words else None,
            'first3s': ' '.join(w.word.strip() for w in words if w.start < 3.0),
            'text': ' '.join(s.text.strip() for s in segs)[:4000 if FULL else 400], 'wps': round(len(words) / max(words[-1].end - words[0].start, 1), 2) if len(words) > 1 else None}


def motion(path, t0=0.0, t1=3.0, fps=4):
    """share of the frame that visibly changes between samples (0..1), over [t0, t1]. Full-bleed footage ~0.4-0.9; a static stage with a small board ~0.1."""
    import numpy as np
    W, H = 72, 128
    raw = subprocess.run([FF, '-v', 'error', '-ss', str(t0), '-i', str(path), '-t', str(t1 - t0), '-vf', f'fps={fps},scale={W}:{H},format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
    f = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.int16)
    if len(f) < 2:
        return None
    return round(float((np.abs(np.diff(f, axis=0)) > 12).mean()), 3)


def measure(path):
    d = duration(path)
    c = [t for t in cuts(path) if t > 0.15]
    shots = [b - a for a, b in zip([0] + c, c + [d])] if d else []
    m = {'seconds': round(d, 1), 'cuts': len(c), 'first_cut': c[0] if c else None, 'cuts_first3s': sum(t < 3 for t in c),
         'asl': round(d / (len(c) + 1), 2) if d else None, 'longest_shot': round(max(shots), 1) if shots else None,
         'motion_3s': motion(path, 0, 3), 'motion_all': motion(path, 0, min(d, 90) or 3, fps=1)}
    h = hook(path)
    if h:
        m['hook'] = h
    return m


def frames(path, out_png):
    # 4 frames side by side: 0, 0.5, 1.5, 3 s
    parts = []
    for i, t in enumerate([0.05, 0.5, 1.5, 3.0]):
        f = out_png.with_suffix(f'.{i}.png')
        subprocess.run([FF, '-v', 'error', '-y', '-ss', str(t), '-i', str(path), '-frames:v', '1', '-vf', 'scale=180:320:force_original_aspect_ratio=decrease,pad=180:320:(ow-iw)/2:(oh-ih)/2', str(f)])
        if f.exists():
            parts.append(f)
    if len(parts) == 4:
        subprocess.run([FF, '-v', 'error', '-y'] + sum([['-i', str(p)] for p in parts], []) + ['-filter_complex', 'hstack=4', str(out_png)])
    for p in parts:
        p.unlink(missing_ok=True)
    return out_png if out_png.exists() else None


def main(argv):
    if argv and argv[0] == '--measure':
        print(json.dumps(measure(pathlib.Path(argv[1])), ensure_ascii=False, indent=1)); return
    top, max_age, lang, args = 6, 540, None, []
    it = iter(argv)
    for a in it:
        if a == '--top': top = int(next(it))
        elif a == '--max-age': max_age = int(next(it))
        elif a == '--lang': lang = next(it)
        elif a == '--full':
            global FULL; FULL = True
        else: args.append(a)
    slug, queries = args[0], args[1:]
    today = dt.date.today()
    out = ROOT / 'research' / 'scout' / f'{today}-{slug}'; (out / 'clips').mkdir(parents=True, exist_ok=True)

    since = str(today - dt.timedelta(days=max_age))
    api = api_search(queries, since, lang)
    seen = {}
    for v in api:
        if 0 < v['seconds'] <= 180:
            up = v['published'][:10].replace('-', '')
            age = max((today - dt.date.fromisoformat(v['published'][:10])).days, 1)
            v.update(uploaded=up, age_days=age, per_day=round(v['views'] / age), outlier=round(v['views'] / max(v['subs'], 1000), 1))
            seen[v['id']] = v
    if not seen:   # fallback: yt-dlp search (weaker: relevance order, no Shorts filter)
        print('API search unavailable, falling back to yt-dlp')
        for q in queries:
            for e in search(q):
                d = e.get('duration') or 0
                if e.get('id') and 0 < d <= 180 and e['id'] not in seen:
                    seen[e['id']] = {'id': e['id'], 'title': e.get('title'), 'channel': e.get('channel') or e.get('uploader'), 'seconds': d, 'views': e.get('view_count') or 0, 'query': q}
        cand = sorted(seen.values(), key=lambda v: -v['views'])[:30]
        with cf.ThreadPoolExecutor(4) as ex:
            for v, j in zip(cand, ex.map(full, [v['id'] for v in cand])):
                if not j: continue
                up = j.get('upload_date'); age = max((today - dt.datetime.strptime(up, '%Y%m%d').date()).days, 1) if up else None
                subs = j.get('channel_follower_count') or 0
                v.update(views=j.get('view_count') or v['views'], subs=subs, uploaded=up, age_days=age, per_day=round((j.get('view_count') or 0) / age) if age else None,
                         outlier=round((j.get('view_count') or 0) / max(subs, 1000), 1))
        seen = {v['id']: v for v in cand}
    cand = list(seen.values())
    print(f'{len(cand)} shorts found')
    cand = [v for v in cand if v.get('age_days') and v['age_days'] <= max_age]
    for v in cand:   # blend momentum and outlier-ness, log-scaled
        v['score'] = round(math.log10(1 + v['per_day']) + 0.6 * math.log10(1 + v['outlier']), 3)
    cand.sort(key=lambda v: -v['score'])

    sheets = []
    for v in cand[:top]:
        f = out / 'clips' / f"{v['id']}.mp4"
        if not f.exists():
            run([YTDLP, '-f', 'bv*[height<=480][ext=mp4]+ba[ext=m4a]/b[height<=480]/bv*[height<=480]+ba/b', '--merge-output-format', 'mp4',
                 '-o', str(out / 'clips' / f"{v['id']}.%(ext)s"), '--no-warnings', f"https://www.youtube.com/watch?v={v['id']}"], timeout=300)
        if f.exists():
            v['measure'] = measure(f)
            s = frames(f, out / 'clips' / f"{v['id']}.png")
            if s: sheets.append(s)
        print('measured', v['id'], v.get('measure', {}).get('asl'))
    if sheets:
        subprocess.run([FF, '-v', 'error', '-y'] + sum([['-i', str(p)] for p in sheets], []) + ['-filter_complex', f'vstack={len(sheets)}' if len(sheets) > 1 else 'null', str(out / 'sheet.jpg')])

    M = [v['measure'] for v in cand[:top] if v.get('measure')]
    med = lambda k: round(st.median([m[k] for m in M if m.get(k) is not None]), 2) if any(m.get(k) is not None for m in M) else None
    onset = [m['hook']['onset'] for m in M if m.get('hook') and m['hook'].get('onset') is not None]
    summary = {'n_measured': len(M), 'median_seconds': med('seconds'), 'median_asl': med('asl'), 'median_first_cut': med('first_cut'),
               'median_cuts_first3s': med('cuts_first3s'), 'median_motion_3s': med('motion_3s'), 'median_motion_all': med('motion_all'), 'median_speech_onset': round(st.median(onset), 2) if onset else None}
    json.dump({'slug': slug, 'queries': queries, 'date': str(today), 'summary': summary, 'videos': cand}, open(out / 'scout.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

    L = [f'# Scout: {slug} ({today})', '', f'Queries: {", ".join(queries)}', '',
         f"**Top {len(M)} measured:** median length {summary['median_seconds']} s · avg shot {summary['median_asl']} s · first cut at {summary['median_first_cut']} s · "
         f"{summary['median_cuts_first3s']} cuts in first 3 s · speech starts at {summary['median_speech_onset']} s", '',
         '| # | Views | /day | Outlier | Len | Title | Channel |', '|---|---|---|---|---|---|---|']
    for i, v in enumerate(cand[:20], 1):
        L.append(f"| {i} | {v['views']:,} | {v['per_day']:,} | {v['outlier']}x | {v['seconds']:.0f}s | [{(v['title'] or '').replace('|', '/')}](https://youtube.com/shorts/{v['id']}) | {v['channel']} ({(v.get('subs') or 0):,}) |")
    L += ['', '## Openings (top measured)', '']
    for v in cand[:top]:
        m = v.get('measure')
        if not m: continue
        h = m.get('hook') or {}
        L.append(f"- **{v['title']}** ({v['views']:,} views, {m['seconds']} s): speech at {h.get('onset')} s, first cut {m['first_cut']} s, "
                 f"{m['cuts_first3s']} cuts in 3 s, motion {m.get('motion_3s')} (3 s) / {m.get('motion_all')} (all), avg shot {m['asl']} s, longest {m['longest_shot']} s. First 3 s: \"{h.get('first3s', '')}\"")
    if FULL:
        L += ['', '## Full transcripts (Whisper, for language research)', '']
        for v in cand[:top]:
            h = (v.get('measure') or {}).get('hook') or {}
            if h.get('text'): L += [f"### {v['title']} ({v['views']:,} views, {h.get('wps')} words/s, lang {h.get('lang')})", '', h['text'], '']
    L += ['', 'Contact sheet: sheet.jpg (rows = videos above, frames at 0 / 0.5 / 1.5 / 3 s).']
    (out / 'report.md').write_text('\n'.join(L), encoding='utf-8')
    print(out / 'report.md')


if __name__ == '__main__':
    main(sys.argv[1:])
