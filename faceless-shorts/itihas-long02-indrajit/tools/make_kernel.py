"""Write the Kaggle VoxCPM2 kernel for one language: python tools/make_kernel.py <lang>  -> ~/ai/kaggle/itihas-long2-<lang>/"""
import json, sys
from pathlib import Path
P = Path(__file__).resolve().parents[1]; lang = sys.argv[1]
S = json.loads((P / f'data/scene_{lang}.json').read_text(encoding='utf-8'))
VIB = 'A man in his fifties, low and grave voice, calm but urgent, quiet as if telling a dangerous secret, slight rasp, measured pace'
LAK = 'A young man around twenty-five, clear and resonant voice, firm and controlled, slow and deliberate like taking a sacred vow, never shouting'
alt = {}
for i, s in enumerate(S['segments']):
    t = s['text']
    if ('That enemy of yours' in t) or ('जो शत्रु तुम पर' in t): alt[i] = VIB
    if ('If Ram, son of Dasharatha' in t) or ('अगर दशरथ-पुत्र राम' in t): alt[i] = LAK
segs = [{'text': s['text'], 'style': s['style']} for s in S['segments']]
code = f'''# Itihas Untold long-form #2 ({lang}): VoxCPM2 narration, 2 takes per segment (narrator_{lang} ref) + designed-voice alt takes.
import subprocess, sys, os, json, time, glob
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "voxcpm"], check=True)
import soundfile as sf, torch
import voxcpm.model.voxcpm2 as V
V.pick_runtime_dtype = lambda device, dt: "float32"
from voxcpm import VoxCPM
SEGS = json.loads({json.dumps(json.dumps(segs, ensure_ascii=False), ensure_ascii=False)})
ALT = {{int(k): v for k, v in json.loads({json.dumps(json.dumps(alt), ensure_ascii=False)}).items()}}
LANG = "{lang}"; TAKES = 2; W = "/kaggle/working"
ref = glob.glob(f"/kaggle/input/**/narrator_{{LANG}}.wav", recursive=True)[0]
print(torch.cuda.get_device_name(0), ref, flush=True)
m = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False, device="cuda"); sr = m.tts_model.sample_rate
out = f"{{W}}/out/{{LANG}}"; os.makedirs(out, exist_ok=True); ts = time.time()
for k in range(TAKES):
    for i, s in enumerate(SEGS):
        wav = m.generate(text=f"({{s['style']}}){{s['text']}}", reference_wav_path=ref, cfg_value=2.0, inference_timesteps=10)
        sf.write(f"{{out}}/seg_{{i:02d}}_t{{k}}.wav", wav, sr)
        print(LANG, "take", k, "seg", i, "/", len(SEGS), round(time.time() - ts), "s", flush=True)
for i, desc in ALT.items():
    for k in range(3):
        wav = m.generate(text=f"({{desc}}){{SEGS[i]['text']}}", cfg_value=2.0, inference_timesteps=10)
        sf.write(f"{{out}}/seg_{{i:02d}}_alt{{k}}.wav", wav, sr); print("alt", i, k, flush=True)
json.dump({{"gen_s": time.time() - ts, "alt": ALT}}, open(f"{{W}}/log.json", "w"), indent=1)
print("ALL DONE", flush=True)
'''
d = Path.home() / f'ai/kaggle/itihas-long2-{lang}'; d.mkdir(parents=True, exist_ok=True)
(d / 'render.py').write_text(code, encoding='utf-8')
(d / 'kernel-metadata.json').write_text(json.dumps({'id': f'YOUR_KAGGLE_USERNAME/itihas-long2-{lang}', 'title': f'itihas-long2-{lang}', 'code_file': 'render.py', 'language': 'python', 'kernel_type': 'script', 'is_private': True, 'enable_gpu': True, 'enable_internet': True, 'machine_shape': 'NvidiaTeslaT4', 'dataset_sources': ['YOUR_KAGGLE_USERNAME/voice-refs'], 'competition_sources': [], 'kernel_sources': []}, indent=1))
print(d, len(segs), 'segments, alt', alt)
