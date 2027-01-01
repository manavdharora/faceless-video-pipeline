"""Copy a finished episode into Google Drive with rclone so it can be posted from the iPad / phone.

  python tools/to_drive.py tapri  <project-dir> "2026-11-20 · ep07 RAM"  youtube=<mp4> instagram=<mp4>
  python tools/to_drive.py itihas <project-dir> "2026-11-21 · Day 4 X"    hindi=<mp4> english=<mp4>

Writes  $DRIVE_ROOT (default "gdrive:Faceless Shorts", an rclone remote set up once with `rclone config`)
        /<Tech ki Tapri|Itihas Untold>/<folder>/
  "<short name> · YOUTUBE.mp4" (etc.), plus "<short name> · captions + settings.txt" built from the project's meta.json.
Files over 200 MB get a lighter copy first (x264, capped bitrate): Instagram re-encodes uploads anyway and phone uploads
of 500 MB files are slow. Files are staged in <project>/renders/_drive/<folder>/ and uploaded with `rclone copy`.
"""
import json, os, shutil, subprocess, sys
from pathlib import Path

ROOT = os.environ.get('DRIVE_ROOT', 'gdrive:Faceless Shorts')
BRAND = {'tapri': 'Tech ki Tapri', 'itihas': 'Itihas Untold'}
CAP = {'youtube': '9M', 'instagram': '8M', 'hindi': '16M', 'english': '16M'}   # 26 Nov 2026: Drive kept hanging on the final commit of 200 MB+ uploads; 9M keeps Shorts ~125 MB


def lighter(src: Path, label: str) -> Path:
    if src.stat().st_size < 150e6: return src
    out = src.with_name(src.stem + f'-drive-{CAP.get(label, "16M").lower()}.mp4')
    if not out.exists() or out.stat().st_mtime < src.stat().st_mtime:
        rate = CAP.get(label, '16M')
        buf = str(int(rate[:-1]) * 2) + 'M'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(src), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-maxrate', rate,
                        '-bufsize', buf, '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', str(out)], check=True)
    return out


def captions(brand: str, meta: dict) -> str:
    L = []
    if brand == 'tapri':
        y, i = meta['youtube'], meta['instagram']
        L += ['===== YOUTUBE TITLE =====', y['title'], '', '===== YOUTUBE DESCRIPTION =====', y['description'], '', ' '.join(y.get('hashtags', [])), '',
              '===== INSTAGRAM CAPTION =====', i['description'], '', ' '.join(i.get('hashtags', [])), '', '===== PINNED COMMENT =====', meta.get('pinned_comment', '')]
    else:
        for lang, name in (('hi', 'HINDI'), ('en', 'ENGLISH')):
            m = meta.get(lang) or {}
            if 'title' in m and 'youtube' not in m:   # long-form meta: title/description/tags/chapters at the top level
                L += [f'===== {name} · YOUTUBE TITLE =====', m['title'], '', f'===== {name} · YOUTUBE DESCRIPTION =====', m['description'], '',
                      f'===== {name} · TAGS =====', ', '.join(m.get('tags', [])), '']
                if m.get('upload'): L += [f'===== {name} · UPLOAD NOTES =====', *([f'{k}: {v}' for k, v in m['upload'].items()] if isinstance(m['upload'], dict) else [str(m['upload'])]), '']
            if 'youtube' in m: L += [f'===== {name} · YOUTUBE TITLE =====', m['youtube']['title'], '', f'===== {name} · YOUTUBE DESCRIPTION =====', m['youtube']['description'], '', ' '.join(m['youtube'].get('hashtags', [])), '']
            if 'instagram' in m: L += [f'===== {name} · INSTAGRAM CAPTION =====', m['instagram']['description'], '', ' '.join(m['instagram'].get('hashtags', [])), '']
            if m.get('pinned_comment'): L += [f'===== {name} · PINNED COMMENT =====', m['pinned_comment'], '']
    us = meta.get('upload_settings', {})
    if us: L += ['', '===== SETTINGS =====', *[f'{k}: {v}' for k, v in us.items() if k not in ('files', 'retention')]]
    tr = meta.get('trial_reel') or {}
    L += ['', '===== UPLOAD CHECKLIST (12 Dec 2026 playbook) =====', *CHECKLIST[brand],
          *([f'Trial Reel (Instagram, non-followers only): hook "{tr.get("hook", "")}" · file {tr.get("file", "INSTAGRAM-TRIAL.mp4")}. '
             'After 24-72 h keep whichever has more sends per reach.'] if tr else [])]
    return '\n'.join(L) + '\n'


CHECKLIST = {   # research report items 1, 2, 4, 5, 9 (reports/Production enhancements for both channels.md)
    'tapri': [
        '[ ] YouTube: upload PRIVATE first, wait for Checks (about 5 min). The song outro stays (owner, 12 Dec). If Checks shows a claim AND the Short is over 60 s, it will not be recommended: tell Claude, a 59 s cut is quick.',
        '[ ] YouTube "Altered or synthetic content": YES (AI voice). Instagram: AI info label ON.',
        '[ ] Cover: the title must sit inside the middle 3:4 box (Instagram grid crops to 1080x1440).',
        '[ ] Pin the comment; reply to the first comments within the hour (keyword CTA).',
        '[ ] Never two posts within an hour on one channel. Tapri window 18:00-20:00 IST.',
        '[ ] Tell Claude the post time: snapshots at 48 h / 7 d / 28 d (node studio/snapshot.mjs).',
    ],
    'itihas': [
        '[ ] YouTube: upload PRIVATE first, wait for Checks (TV clip credited on screen). Then public.',
        '[ ] YouTube "Altered or synthetic content": YES (AI narrator voice). Instagram: AI info label ON.',
        '[ ] Pin the citation comment (kanda + sarga + the second source). Required for sensitive topics.',
        '[ ] Cover: the title must sit inside the middle 3:4 box (Instagram grid crops to 1080x1440).',
        '[ ] Hindi and English channels: same day is fine. Never two posts within an hour on one channel. Before 23:00 IST.',
        '[ ] Tell Claude the post time: snapshots at 48 h / 7 d / 28 d (node studio/snapshot.mjs).',
    ],
}


def main():
    brand, proj, folder, *pairs = sys.argv[1:]
    proj = Path(proj); dest = proj / 'renders' / '_drive' / folder
    if dest.exists(): shutil.rmtree(dest)
    dest.mkdir(parents=True)
    short = folder.split('·', 1)[-1].strip()
    for p in pairs:
        label, f = p.split('=', 1); f = Path(f)
        if f.suffix.lower() != '.mp4':   # extras (thumbnail .jpg, captions .srt) are copied as they are
            out = dest / f'{short} · {label.upper()}{f.suffix}'; shutil.copyfile(f, out); print(out); continue
        src = lighter(f, label)
        out = dest / f'{short} · {label.upper()}.mp4'; shutil.copyfile(src, out); print(f'{out}  ({src.stat().st_size / 1e6:.0f} MB)')
    meta = json.loads((proj / 'meta.json').read_text(encoding='utf-8'))
    (dest / f'{short} · captions + settings.txt').write_text(captions(brand, meta), encoding='utf-8'); print(dest / f'{short} · captions + settings.txt')
    remote = f'{ROOT}/{BRAND[brand]}/{folder}'
    subprocess.run(['rclone', 'copy', str(dest), remote, '--progress'], check=True); print('uploaded to', remote)


if __name__ == '__main__':
    main()
