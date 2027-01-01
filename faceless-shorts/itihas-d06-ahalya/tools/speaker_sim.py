"""Speaker consistency (ECAPA-TDNN speaker embeddings, speechbrain/spkrec-ecapa-voxceleb, local, CPU).
   python tools/speaker_sim.py takes <takes_dir> [--ref ref.wav]
        -> <takes_dir>/_spk.json {"file:size": {"emb_sim_ref": x|null, "emb_sim_centroid": y}}
           centroid = mean embedding of all takes in the dir; emb_sim_ref = cosine to the reference clip (null without --ref).
           Embeddings are cached by name:size in <takes_dir>/_spk_emb.json (like utmos.py), so re-runs only embed new takes.
   python tools/speaker_sim.py lines <proj>/<lang> [--ref ref.wav] [--wav narration_raw.wav] [--lines lines.json]
        -> per-line cosine of each assembled line to the episode centroid (mean of the line embeddings), the leave-one-out
           centroid, the min pairwise similarity; writes <proj>/<lang>/data/speaker.json
Cosine of L2-normalised 192-d ECAPA embeddings: same speaker ~0.6-0.9 on short clips, different speakers usually < 0.4.
Env: ~/ai/envs/indicmos (speechbrain 1.1.2 installed --no-deps against torch 2.4.1)."""
import argparse, json, os, sys, warnings
from pathlib import Path
warnings.filterwarnings('ignore')
import numpy as np, soundfile as sf, torch
from scipy.signal import resample_poly
torch.set_num_threads(8)
from speechbrain.inference.speaker import EncoderClassifier

_SAVE = next((d for d in (Path(__import__('os').path.expanduser('~/ai/models/spkrec-ecapa-voxceleb')), Path.home() / 'ai/models/spkrec-ecapa-voxceleb') if (d / 'embedding_model.ckpt').exists()),
             Path(__import__('os').path.expanduser('~/ai/models/spkrec-ecapa-voxceleb')))
M = EncoderClassifier.from_hparams(source='speechbrain/spkrec-ecapa-voxceleb', savedir=str(_SAVE), run_opts={'device': 'cpu'}); M.eval()

def embed(x, sr):
    x = x.mean(1) if x.ndim > 1 else x
    y = resample_poly(x.astype(np.float32), 16000, sr).astype(np.float32) if sr != 16000 else x.astype(np.float32)
    with torch.no_grad(): e = M.encode_batch(torch.from_numpy(y)[None]).squeeze().numpy().astype(np.float64)
    return e / np.linalg.norm(e)

def embed_file(p): x, sr = sf.read(p, dtype='float32'); return embed(x, sr)
def unit(v): v = np.asarray(v, dtype=np.float64); return v / np.linalg.norm(v)
def cos(a, b): return round(float(np.dot(unit(a), unit(b))), 4)

ap = argparse.ArgumentParser(); ap.add_argument('mode', choices=['takes', 'lines']); ap.add_argument('path')
ap.add_argument('--ref'); ap.add_argument('--wav', default='narration_raw.wav'); ap.add_argument('--lines', default='lines.json')
ap.add_argument('--min-ref', type=float, default=0.50, help='lines mode: flag a line whose cosine to --ref is below this')
ap.add_argument('--min-pair', type=float, default=0.52, help='lines mode: flag line pairs whose cosine is below this')
a = ap.parse_args()
R = embed_file(a.ref) if a.ref else None

if a.mode == 'takes':
    D = Path(a.path); CE = D / '_spk_emb.json'; emb = json.loads(CE.read_text()) if CE.exists() else {}
    files = sorted(D.glob('*_L*_t*.wav')); keys = [f'{p.name}:{p.stat().st_size}' for p in files]
    for p, k in zip(files, keys):
        if k not in emb: emb[k] = [round(float(v), 6) for v in embed_file(p)]; print('embedded', p.name, flush=True)
    emb = {k: emb[k] for k in keys}; CE.write_text(json.dumps(emb))   # drop stale entries (re-trimmed takes)
    C = unit(np.mean([unit(emb[k]) for k in keys], axis=0))
    out = {k: {'emb_sim_ref': cos(emb[k], R) if R is not None else None, 'emb_sim_centroid': cos(emb[k], C)} for k in keys}
    (D / '_spk.json').write_text(json.dumps(out, indent=0))
    for k in keys: print(f"{k.split(':')[0]:16s} ref {out[k]['emb_sim_ref'] if R is not None else '-':>6}  centroid {out[k]['emb_sim_centroid']:.3f}")
    cs = [v['emb_sim_centroid'] for v in out.values()]; rs = [v['emb_sim_ref'] for v in out.values() if v['emb_sim_ref'] is not None]
    print(f'{D}: {len(keys)} takes | centroid mean {np.mean(cs):.3f} min {min(cs):.3f}' + (f' | ref mean {np.mean(rs):.3f} min {min(rs):.3f}' if rs else '')
          + (f' | ref~centroid {cos(R, C):.3f}' if R is not None else ''))
else:
    P = Path(a.path); wav = P / 'data' / a.wav; lj = P / 'data' / a.lines
    x, sr = sf.read(wav, dtype='float32'); L = json.loads(lj.read_text(encoding='utf-8'))
    E = np.array([embed(x[int(l['start'] * sr):int(l['end'] * sr)], sr) for l in L['lines']]); n = len(E)
    C = unit(E.mean(0)); sim = [cos(e, C) for e in E]
    loo = [cos(E[i], E[np.arange(n) != i].mean(0)) for i in range(n)]
    S = E @ E.T; iu = np.triu_indices(n, 1); j = int(np.argmin(S[iu])); mp = (int(iu[0][j]), int(iu[1][j]))
    picks = [p.get('take') for p in L.get('picks', [])] or [None] * n
    res = {'wav': wav.name, 'model': 'speechbrain/spkrec-ecapa-voxceleb', 'mean': round(float(np.mean(sim)), 4), 'min': round(min(sim), 4),
           'loo_min': round(min(loo), 4), 'min_pair': round(float(S[mp]), 4), 'min_pair_lines': list(mp),
           'lines': [{'i': i, 'take': picks[i] if i < len(picks) else None, 'sim_centroid': sim[i], 'sim_loo': loo[i],
                      'sim_ref': cos(E[i], R) if R is not None else None} for i in range(n)],
           'pairwise': [[round(float(v), 3) for v in row] for row in S]}
    res['gate'] = {'min_ref': a.min_ref, 'min_pair': a.min_pair,
                   'ref_fail': [l['i'] for l in res['lines'] if l['sim_ref'] is not None and l['sim_ref'] < a.min_ref],
                   'pair_fail': [[int(i), int(k), round(float(S[i, k]), 3)] for i, k in zip(*iu) if S[i, k] < a.min_pair]}
    res['gate']['pass'] = not res['gate']['ref_fail'] and not res['gate']['pair_fail']
    (P / 'data' / 'speaker.json').write_text(json.dumps(res, indent=1))
    print(f'{P.resolve().parent.name}/{P.name} {wav.name}: ' + ' '.join(f'L{i} {s:.2f}' for i, s in enumerate(sim))
          + f'  | mean {res["mean"]:.2f} min {res["min"]:.2f} | loo min {res["loo_min"]:.2f} | min pair {res["min_pair"]:.2f} (L{mp[0]}-L{mp[1]})'
          + (' | ref ' + ' '.join(f'{l["sim_ref"]:.2f}' for l in res['lines']) if R is not None else ' | (no --ref: ref check skipped)'))
    g = res['gate']; print('speaker gate', 'PASS' if g['pass'] else 'FAIL', '| lines off-ref:', ' '.join(f'L{i} {res["lines"][i]["sim_ref"]:.2f}' for i in g['ref_fail']) or '-',
                           '| pairs:', ' '.join(f'L{i}-L{k} {v:.2f}' for i, k, v in g['pair_fail']) or '-')
