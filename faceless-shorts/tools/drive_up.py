"""Upload full-size files to Google Drive through the owner's own Apps Script web app (25 Dec 2026).

  python3 tools/drive_up.py "Tech ki Tapri/2026-12-25 · ep12 SIM binding" a.mp4 "b.mp4=Nice name.mp4" ...

The folder path is inside "Faceless Shorts"; missing folders are created. No size limit (the Claude Drive connector stops at
about 7 MB). The web app only hands out a one-file upload link; the bytes go straight to googleapis.com in 16 MB chunks, and an
interrupted chunk resumes where Google says it stopped.
The web app address is a secret: DRIVE_UPLOAD_URL, or ~/.itihas-studio/drive_upload_url. Never print or commit it.
The script's source is in setup/drive-uploader.gs. Uploading twice makes two copies (it cannot see or replace existing files).
"""
import mimetypes, os, sys, time
from pathlib import Path
import requests

CHUNK = 16 * 1024 * 1024


def web_app():
    u = os.environ.get('DRIVE_UPLOAD_URL')
    p = Path.home() / '.itihas-studio/drive_upload_url'
    if not u and p.exists(): u = p.read_text().strip()
    if not u: sys.exit('No upload address: see the note at the top of tools/drive_up.py')
    return u


def session(folder, name, mime):
    try: r = requests.post(web_app(), json={'path': [x for x in folder.split('/') if x], 'name': name, 'type': mime}, timeout=120)
    except requests.RequestException as e: sys.exit(f'web app not reachable: {type(e).__name__}')   # never print the address
    t = r.text.strip()
    if not t.startswith('https://www.googleapis.com/upload/'):
        import re
        sys.exit(f'web app gave no upload link (HTTP {r.status_code}): ' + re.sub(r'https?://\S+', '<url>', re.sub(r'<style.*?</style>|<script.*?</script>|<[^>]+>', ' ', t, flags=re.S))[:400])
    return t


def upload(folder, src, name):
    size = src.stat().st_size
    mime = mimetypes.guess_type(name)[0] or 'application/octet-stream'
    url, pos, fails, t0 = session(folder, name, mime), 0, 0, time.time()
    with open(src, 'rb') as f:
        while True:
            f.seek(pos); data = f.read(CHUNK)
            try:
                r = requests.put(url, data=data, headers={'Content-Range': f'bytes {pos}-{pos + len(data) - 1}/{size}'}, timeout=300)
                code = r.status_code
            except requests.RequestException: code = 0
            if code in (200, 201):
                print(f'OK  {name}  {size:,} bytes  {time.time() - t0:.0f}s  id={r.json().get("id")}', flush=True); return
            if code == 308:
                pos = int(r.headers['Range'].split('-')[1]) + 1 if 'Range' in r.headers else 0; fails = 0; continue
            fails += 1
            if fails > 5 or 400 <= code < 500 and code != 429: raise RuntimeError(f'{name}: upload stopped, HTTP {code} at byte {pos:,}')
            time.sleep(2 ** fails)
            try:
                q = requests.put(url, headers={'Content-Range': f'bytes */{size}'}, timeout=60)
                if q.status_code in (200, 201): print(f'OK  {name}  {size:,} bytes  id={q.json().get("id")}', flush=True); return
                if q.status_code == 308: pos = int(q.headers['Range'].split('-')[1]) + 1 if 'Range' in q.headers else 0
            except requests.RequestException: pass


if __name__ == '__main__':
    if len(sys.argv) < 3: sys.exit(__doc__)
    jobs = []
    for a in sys.argv[2:]:
        s, _, n = a.partition('='); p = Path(s)
        if not p.is_file() or not p.stat().st_size: sys.exit(f'missing or empty: {s}')
        jobs.append((p, n or p.name))
    bad = 0
    for p, n in jobs:
        try: upload(sys.argv[1], p, n)
        except RuntimeError as e: print('FAIL', e, flush=True); bad += 1
    sys.exit(bool(bad))
