"""Colab voice notebook for this film, which the owner opens and runs on the iPad.
   python3 tools/make_colab.py <out dir> [passes=2]     -> "Markandeya voices v2.ipynb" (tiny) + job_v2.json + work_v2.py
Upload the last two to Drive "_colab voices/long04-markandeya" first. Keep the notebook tiny: v1 carried the 0.7 MB job inside its cell and froze Safari.
Clips are named seg_XX_t5.. / seg_XX_kid5.. so they never clash with the local takes. They land in Drive, "Faceless Shorts/_colab voices/long04-markandeya",
as small part_NN.zip packets of Ogg clips; running the notebook again skips what is already there."""
import base64, io, json, sys
from pathlib import Path
import soundfile as sf
P = Path(__file__).resolve().parents[1]; PASSES = int(sys.argv[2]) if len(sys.argv) > 2 else 2
src = (P / 'tools/voice_local.py').read_text(encoding='utf-8'); ns = {}
for l in src.splitlines():
    if l.startswith(('DESC =', 'KD =')): exec(l, ns)
REF = {'hi': P.parent / 'research/voice-emulation-2026-12-10/ref_b5_s3.wav', 'en': Path(__import__('os').path.expanduser('~/ai/voicerefs/narrator_en.wav'))}
def flac(p): x, sr = sf.read(p); b = io.BytesIO(); sf.write(b, x, sr, format='FLAC', subtype='PCM_16'); return base64.b64encode(b.getvalue()).decode()
S = {l: [[s['text'].replace('«', '').replace('»', ''), s['spk'] == 'child'] for s in json.loads((P / f'data/scene_{l}.json').read_text(encoding='utf-8'))['segments']] for l in ('hi', 'en')}
J = {'S': S, 'DESC': ns['DESC'], 'KD': ns['KD'], 'PASSES': PASSES, 'REF': {l: flac(p) for l, p in REF.items()}}
WORK = '''import sys, os, json, glob, time, zipfile, base64, numpy as np, soundfile as sf, torch
J = json.load(open('job.json', encoding='utf-8')); OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True); os.makedirs('w', exist_ok=True)
import voxcpm.model.voxcpm2 as V
V.pick_runtime_dtype = lambda device, dt: "float32"
from voxcpm import VoxCPM
done, parts = set(), sorted(glob.glob(OUT + '/part_*.zip'))
for z in parts:
    try: done |= set(zipfile.ZipFile(z).namelist())
    except zipfile.BadZipFile: pass
n = max([int(os.path.basename(z)[5:7]) for z in parts], default=0); REF = {}
for l, b in J['REF'].items(): REF[l] = f'w/ref_{l}.wav'; open('w/r.flac', 'wb').write(base64.b64decode(b)); x, r = sf.read('w/r.flac'); sf.write(REF[l], x, r)
jobs = []                                    # (name, text, style, seed, reference)
def passes(k): return [(f'{l}/seg_{i:02d}_t{k}.ogg', J['S'][l][i][0], J['DESC'][l], 7 + i + 1000 * (k + 1), REF[l]) for i in range(max(map(len, J['S'].values()))) for l in ('hi', 'en') if i < len(J['S'][l]) and not J['S'][l][i][1]]
jobs += passes(5)
for k in (5, 6, 7):
    for l in ('hi', 'en'):
        kid = [i for i, s in enumerate(J['S'][l]) if s[1]]
        for i in kid: jobs.append((f'{l}/seg_{i:02d}_kid{k}.ogg', J['S'][l][i][0], J['KD'], 300 + 17 * k, None if i == kid[0] else f'w/{l}_kid{k}.wav'))
for k in range(6, 5 + J['PASSES']): jobs += passes(k)
kids = {f'w/{l}_kid{k}.wav': f'{l}/seg_{[i for i, s in enumerate(J["S"][l]) if s[1]][0]:02d}_kid{k}.ogg' for k in (5, 6, 7) for l in J['S']}
for z in parts:                              # child references from an earlier run
    try:
        with zipfile.ZipFile(z) as f:
            for w, o in kids.items():
                if o in f.namelist(): open('w/k.ogg', 'wb').write(f.read(o)); x, r = sf.read('w/k.ogg'); sf.write(w, x, r)
    except zipfile.BadZipFile: pass
todo = [j for j in jobs if j[0] not in done]; print(f'{len(todo)} clips to make, {len(jobs) - len(todo)} already in Drive', flush=True)
if not todo: print('ALL DONE'); sys.exit()
dev = 'cuda' if torch.cuda.is_available() else 'cpu'; m = VoxCPM.from_pretrained('openbmb/VoxCPM2', load_denoiser=False, optimize=False, device=dev); sr = m.tts_model.sample_rate; t0 = time.time(); buf = []
def flush():
    global n, buf
    if not buf: return
    n += 1; t = f'{OUT}/part_{n:02d}.tmp'
    with zipfile.ZipFile(t, 'w', zipfile.ZIP_STORED) as f:
        for a, p in buf: f.write(p, a)
    os.replace(t, f'{OUT}/part_{n:02d}.zip'); buf = []
for c, (name, text, desc, seed, ref) in enumerate(todo, 1):
    torch.manual_seed(seed); np.random.seed(seed); w = m.generate(text=f'({desc}){text}', cfg_value=2.0, inference_timesteps=12, **({'reference_wav_path': ref} if ref else {})); w = np.asarray(w, dtype=np.float32).squeeze()
    for r, o in kids.items():
        if o == name: sf.write(r, w, sr)
    p = 'w/' + name.replace('/', '_'); x = np.clip(w, -1, 1)
    with sf.SoundFile(p, 'w', sr, 1, format='OGG', subtype='VORBIS', compression_level=0.2) as f:
        for a in range(0, len(x), 48000): f.write(x[a:a + 48000])
    buf.append((name, p)); el = time.time() - t0
    if c % 5 == 0 or c == len(todo): print(f'{c}/{len(todo)} clips · {el / 60:.0f} min gone · about {el / c * (len(todo) - c) / 60:.0f} min left', flush=True)
    if len(buf) >= 20: flush()
flush(); print('ALL DONE: tell Claude the Colab voices are ready', flush=True)
'''
CELL = '''#@title Press the play button. Allow Google Drive when asked, then keep this tab open. { display-mode: "form" }
import subprocess, sys, os, time, threading, shutil
def say(*a): print(time.strftime('%H:%M:%S'), *a, flush=True)
g = subprocess.run('nvidia-smi -L', shell=True, capture_output=True, text=True).stdout.strip()
if not g: raise SystemExit('No GPU. In the menu choose Runtime > Change runtime type > T4 GPU > Save, then press play again.')
say('Step 1 of 4: GPU ready:', g.split('(')[0])
say('Step 2 of 4: asking for Google Drive. If nothing pops up, allow pop-ups for this site and press play again.')
from google.colab import drive
drive.mount('/content/drive')
OUT = '/content/drive/MyDrive/Faceless Shorts/_colab voices/long04-markandeya'
os.makedirs('/content/v', exist_ok=True); os.chdir('/content/v')
shutil.copy(OUT + '/job_v2.json', 'job.json'); shutil.copy(OUT + '/work_v2.py', 'work.py')
busy = ['Step 3 of 4: installing the voice tools']; t0 = time.time()
def beat():
    while busy[0]: say(busy[0], f'({int(time.time() - t0)} s)'); time.sleep(20)
threading.Thread(target=beat, daemon=True).start()
r = subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', 'voxcpm'], capture_output=True, text=True)
if r.returncode: busy[0] = ''; print(r.stdout[-1500:], r.stderr[-1500:]); raise SystemExit('Install failed: send Claude a screenshot of this.')
busy[0] = 'Step 4 of 4: downloading the voice model and making the first clips'
p = subprocess.Popen([sys.executable, '-W', 'ignore', 'work.py', OUT], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True); tail = []
for line in p.stdout:
    tail = (tail + [line])[-25:]
    if ' min left' in line: busy[0] = ''
    if 'clips' in line or 'DONE' in line: say(line.strip())
busy[0] = ''
if p.wait(): print(''.join(tail)); raise SystemExit('It stopped early: send Claude a screenshot of this. Finished clips are safe in Drive.')
drive.flush_and_unmount(); say('Saved to Drive.')
'''
D = Path(sys.argv[1]); D.mkdir(parents=True, exist_ok=True); cell = CELL
(D / 'job_v2.json').write_text(json.dumps(J, ensure_ascii=False), encoding='utf-8'); (D / 'work_v2.py').write_text(WORK, encoding='utf-8')
md = ("# Markandeya voices\nMakes extra Hindi and English takes for the film.\n\n1. Press the **play button** below.\n2. Tap **Connect to Google Drive** and allow it.\n"
      "3. Keep this tab open until it says **ALL DONE**. If it stops, press play again: it carries on from where it was.")
nb = {'nbformat': 4, 'nbformat_minor': 0, 'metadata': {'accelerator': 'GPU', 'colab': {'provenance': [], 'gpuType': 'T4', 'name': 'Markandeya voices v2'}, 'kernelspec': {'name': 'python3', 'display_name': 'Python 3'}},
      'cells': [{'cell_type': 'markdown', 'metadata': {}, 'source': md}, {'cell_type': 'code', 'metadata': {'cellView': 'form'}, 'execution_count': None, 'outputs': [], 'source': cell}]}
out = D / 'Markandeya voices v2.ipynb'; out.write_text(json.dumps(nb, ensure_ascii=False), encoding='utf-8'); compile(cell, 'cell', 'exec'); compile(WORK, 'work', 'exec'); print(out, f'{out.stat().st_size / 1e3:.1f} KB')
