"""Kaggle VoxCPM2 narration kernel for long-form #4 (Markandeya), one language per session:
   python tools/make_kernel.py <en|hi> [--only=N,..]   then: kaggle kernels push -p kaggle/itihas-long4-<lang>
HI narrator = voice Q (owner's pick 12 Dec 2026: VoxCPM2 design b5_s3, ref_b5_s3.wav). EN narrator = narrator_en.
4 takes per narrator segment. The child of light has its own designed voice (no human cloned): 5 seeds of speech 1, each reused as the
reference for speech 2, so both speeches are one voice; narrator takes of the same two lines are the fallback."""
import json, sys
from pathlib import Path
P = Path(__file__).resolve().parents[1]; lang = sys.argv[1]; REPO = P.parents[1]
ONLY = next((sorted(map(int, a.split('=', 1)[1].split(','))) for a in sys.argv if a.startswith('--only=')), None)
S = json.loads((P / f'data/scene_{lang}.json').read_text(encoding='utf-8'))['segments']
J = {'LANG': lang, 'IDX': ONLY or list(range(len(S))), 'SEGS': [s['text'].replace('«', '').replace('»', '') for s in S], 'KID': [i for i, s in enumerate(S) if s['spk'] == 'child'],
     'REF': 'ref_b5_s3.wav' if lang == 'hi' else 'narrator_en.wav', 'BASE': 5000 if ONLY else 0, 'TAKES': 6 if ONLY else 4,
     'DESC': 'Mature male kathavachak, deep baritone, devotional warmth, high fidelity studio recording, clear articulation, gently rising and falling melody, unhurried pace' if lang == 'hi'
             else 'warm, curious documentary storyteller with quiet wonder, steady even pace, clear diction',
     'KDESC': 'A young boy around ten years old, soft clear gentle voice, calm and serene, wise beyond his years, speaking slowly with a small smile, clean studio recording'}
code = '''# Itihas Untold long-form #4 (Markandeya) narration. See faceless-shorts/itihas-long04-markandeya/tools/make_kernel.py
import subprocess, sys, os, json, time, glob
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "voxcpm"], check=True)
import soundfile as sf, torch, numpy as np
import voxcpm.model.voxcpm2 as Vm
Vm.pick_runtime_dtype = lambda device, dt: "float32"
from voxcpm import VoxCPM
J = json.loads(%s)
m = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False, device="cuda"); sr = m.tts_model.sample_rate
ref = glob.glob(f"/kaggle/input/**/{J['REF']}", recursive=True)[0]
out = f"/kaggle/working/out/{J['LANG']}"; os.makedirs(out, exist_ok=True); t0 = time.time()
print(torch.cuda.get_device_name(0), ref, len(J["IDX"]), "segments", flush=True)
def gen(text, desc, seed, r=None):
    torch.manual_seed(seed); np.random.seed(seed %% (2**31)); kw = {"reference_wav_path": r} if r else {}
    return m.generate(text=f"({desc}){text}", cfg_value=2.0, inference_timesteps=12, **kw)
for k in range(5):
    r = None
    for i in [i for i in J["KID"] if i in J["IDX"]]:
        p = f"{out}/seg_{i:02d}_kid{k}.wav"; sf.write(p, gen(J["SEGS"][i], J["KDESC"], 300 + 17 * k + J["BASE"], r), sr); r = r or p
print("child done", round(time.time() - t0), flush=True)
for k in range(J["TAKES"]):
    for i in J["IDX"]: sf.write(f"{out}/seg_{i:02d}_t{k}.wav", gen(J["SEGS"][i], J["DESC"], 7 + i + 1000 * (k + 1) + J["BASE"], ref), sr)
    print("take", k, round(time.time() - t0), "s", flush=True)
print("ALL DONE", round(time.time() - t0), flush=True)
''' % json.dumps(json.dumps(J, ensure_ascii=False), ensure_ascii=False)
name = f'itihas-long4-{lang}-p100' + ('-fix' if ONLY else ''); d = REPO / f'kaggle/{name}'; d.mkdir(parents=True, exist_ok=True)
(d / 'render.py').write_text(code, encoding='utf-8')
(d / 'kernel-metadata.json').write_text(json.dumps({'id': f'YOUR_KAGGLE_USERNAME/{name}', 'title': name, 'code_file': 'render.py', 'language': 'python', 'kernel_type': 'script', 'is_private': True, 'enable_gpu': True, 'enable_internet': True,
    'machine_shape': 'NvidiaTeslaT4', 'dataset_sources': ['YOUR_KAGGLE_USERNAME/voice-refs'], 'competition_sources': [], 'kernel_sources': ['YOUR_KAGGLE_USERNAME/voice-casting']}, indent=1))
print(d, len(J['IDX']), 'segments, child', J['KID'])
