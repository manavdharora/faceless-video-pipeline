"""Placeholder narration (Kokoro hm_omega, local) so visuals can be timed before the real voice exists.
   python tools/voice_placeholder.py .   -> data/narration.wav, data/lines.json (Shorts pacing: 0.25 s between lines)"""
import json, sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from kokoro_onnx import Kokoro
P = Path(sys.argv[1] if len(sys.argv) > 1 else '.'); S = json.loads((P / 'script.json').read_text(encoding='utf-8'))
k = Kokoro(str(Path.home() / '.faceless-shorts/kokoro/kokoro-v1.0.onnx'), str(Path.home() / '.faceless-shorts/kokoro/voices-v1.0.bin'))
LEAD, GAP, TAIL = 0.1, 0.18, 2.6
out, lines, t, sr = [np.zeros(int(LEAD * 24000), np.float32)], [], LEAD, 24000
for i, ln in enumerate(S['lines']):
    hi = S.get('lang', 'hi') == 'hi'; a, sr = k.create(ln['text'], voice='hm_omega' if hi else 'bm_george', speed=1.05, lang='hi' if hi else 'en-gb'); a = np.asarray(a, np.float32)
    lines.append({'i': i, 'text': ln['text'], 'start': round(t, 3), 'end': round(t + len(a) / sr, 3)}); out += [a, np.zeros(int(GAP * sr), np.float32)]; t += len(a) / sr + GAP
out.append(np.zeros(int(TAIL * sr), np.float32)); a = np.concatenate(out); dur = len(a) / sr
wavfile.write(P / 'data/narration.wav', sr, (np.clip(a, -1, 1) * 32767).astype(np.int16))
(P / 'data/lines.json').write_text(json.dumps({'duration': round(dur, 3), 'voice': 'kokoro hm_omega (placeholder)', 'lines': lines}, ensure_ascii=False, indent=1), encoding='utf-8')
print(f'{dur:.1f} s, {len(lines)} lines')
