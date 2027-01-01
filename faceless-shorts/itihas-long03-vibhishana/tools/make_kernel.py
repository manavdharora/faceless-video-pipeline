"""Write the Kaggle VoxCPM2 narration kernel for long-form #3 (Vibhishana), one language:
   python tools/make_kernel.py <en|hi>   -> <repo>/kaggle/itihas-long3-<lang>/   then: kaggle kernels push -p kaggle/itihas-long3-<lang>
2 takes per segment with the channel narrator (voice-refs dataset: narrator_<lang>.wav) + 3 designed-voice alts for the
two key quotes (Ravana's curse, Rama's refuge vow). « » quote marks are stripped before voicing."""
import json, sys
from pathlib import Path
P = Path(__file__).resolve().parents[1]; lang = sys.argv[1]
ONLY = next((set(map(int, a.split('=', 1)[1].split(','))) for a in sys.argv if a.startswith('--only=')), None)   # re-voice just these segments
REPO = P.parents[1]
S = json.loads((P / f'data/scene_{lang}.json').read_text(encoding='utf-8'))
RAV = 'A powerful king in his forties, deep commanding voice, cold contempt, slow and cutting, every word an insult'
RAM = 'A young prince around thirty, warm, calm and steady voice, gentle but absolutely resolute, like giving a solemn promise'
alt = {}
for i, s in enumerate(S['segments']):
    t = s['text']
    if ('A curse upon you' in t) or ('धिक्कार है तुझ पर' in t): alt[i] = RAV
    if any(q in t for q in ('Whoever comes to me even once', 'Bring him here, Sugriv', 'जो एक बार भी मेरी शरण', 'उसे ले आओ, सुग्रीव')): alt[i] = RAM
clean = lambda t: t.replace('«', '').replace('»', '')
segs = [{'text': clean(s['text']), 'style': s['style']} for s in S['segments']]
IDX = sorted(ONLY) if ONLY else list(range(len(segs)))
alt = {i: v for i, v in alt.items() if i in IDX}
code = f'''# Itihas Untold long-form #3 ({lang}, Vibhishana): VoxCPM2 narration, 2 takes per segment (narrator_{lang} ref) + designed-voice alt takes.
import subprocess, sys, os, json, time, glob
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "voxcpm"], check=True)
import soundfile as sf, torch
import voxcpm.model.voxcpm2 as V
V.pick_runtime_dtype = lambda device, dt: "float32"
from voxcpm import VoxCPM
IDX = {json.dumps(IDX)}
SEGS = json.loads({json.dumps(json.dumps(segs, ensure_ascii=False), ensure_ascii=False)})
ALT = {{int(k): v for k, v in json.loads({json.dumps(json.dumps(alt), ensure_ascii=False)}).items()}}
LANG = "{lang}"; TAKES = 2; W = "/kaggle/working"
ref = glob.glob(f"/kaggle/input/**/narrator_{{LANG}}.wav", recursive=True)[0]
print(torch.cuda.get_device_name(0), ref, len(SEGS), "segments", flush=True)
m = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False, device="cuda"); sr = m.tts_model.sample_rate
out = f"{{W}}/out/{{LANG}}"; os.makedirs(out, exist_ok=True); ts = time.time()
for k in range(TAKES):
    for i in IDX:
        s = SEGS[i]
        wav = m.generate(text=f"({{s['style']}}){{s['text']}}", reference_wav_path=ref, cfg_value=2.0, inference_timesteps=10)
        sf.write(f"{{out}}/seg_{{i:02d}}_t{{k}}.wav", wav, sr)
        print(LANG, "take", k, "seg", i, "/", len(SEGS), round(time.time() - ts), "s", flush=True)
for i, desc in ALT.items():
    for k in range(3):
        wav = m.generate(text=f"({{desc}}){{SEGS[i]['text']}}", cfg_value=2.0, inference_timesteps=10)
        sf.write(f"{{out}}/seg_{{i:02d}}_alt{{k}}.wav", wav, sr); print("alt", i, k, flush=True)
json.dump({{"gen_s": time.time() - ts, "alt": ALT, "segments": len(SEGS)}}, open(f"{{W}}/log.json", "w"), indent=1)
print("ALL DONE", flush=True)
'''
name = f'itihas-long3-{lang}' + ('-fix' if ONLY else '')
d = REPO / f'kaggle/{name}'; d.mkdir(parents=True, exist_ok=True)
(d / 'render.py').write_text(code, encoding='utf-8')
(d / 'kernel-metadata.json').write_text(json.dumps({'id': f'YOUR_KAGGLE_USERNAME/{name}', 'title': name, 'code_file': 'render.py', 'language': 'python', 'kernel_type': 'script', 'is_private': True, 'enable_gpu': True, 'enable_internet': True, 'machine_shape': 'NvidiaTeslaT4', 'dataset_sources': ['YOUR_KAGGLE_USERNAME/voice-refs'], 'competition_sources': [], 'kernel_sources': []}, indent=1))
print(d, len(segs), 'segments, alt', alt)
