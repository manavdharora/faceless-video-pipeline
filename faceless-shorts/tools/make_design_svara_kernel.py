# usage: python3 make_stage2.py ref_d1_s1,ref_d4_s2,...  [takes]
import json, re, sys
from pathlib import Path
R = Path('.'); src = (R/'kaggle/itihas-d07v2-hi-a/render.py').read_text()
refs = sys.argv[1].split(','); takes = int(sys.argv[2]) if len(sys.argv) > 2 else 2
head = src[:src.index('def svara_run')]
hi = [l['text'] for l in json.load(open(R/'faceless-shorts/itihas-d07/hi/script.json'))['lines']][:3]
head = re.sub(r'^LINES = .*$', 'LINES = ' + json.dumps(hi, ensure_ascii=False), head, count=1, flags=re.M)
head = re.sub(r'^ONLY = .*$', 'ONLY = [0, 1, 2]', head, count=1, flags=re.M)
head = re.sub(r'^REF = .*$', 'REFS = ' + json.dumps(refs) + '\nRDIR = os.path.dirname(glob.glob("/kaggle/input/**/ref_d1_s1.wav", recursive=True)[0])', head, count=1, flags=re.M)
head = head.replace('# Itihas Untold Hindi narration: svara-tts-voiceclone-beta cloned from narrator_hi', '# Voice emulation stage 2: svara clone with VoxCPM2-designed references (kernel source voice-design)')
loop = f'''
from transformers import AutoTokenizer, AutoModelForCausalLM
repo = "kenpath/svara-tts-voiceclone-beta"
tk = AutoTokenizer.from_pretrained(repo); m = AutoModelForCausalLM.from_pretrained(repo, dtype=torch.float16, attn_implementation="sdpa").to("cuda").eval()
enc = lambda s: tk(s, add_special_tokens=False).input_ids
os.makedirs(f"{{OUT}}/sv", exist_ok=True); t0 = time.time()
for r in REFS:
    RT = ref_tokens(f"{{RDIR}}/{{r}}.wav")
    for k in range({takes}):
        for i, t in enumerate(LINES):
            torch.manual_seed(9000 + k * 10 + i)
            x = torch.tensor([[BOS] + human(enc(REF_TEXT)) + [SOA, SOS] + RT + [EOS_SP, EOA, EOT] + human(enc(t)) + [SOA, SOS]]).cuda()
            with torch.no_grad():
                g = m.generate(x, max_new_tokens=min(1500, 15 * len(t) + 150), do_sample=True, temperature=0.4, top_p=0.95, repetition_penalty=1.1, use_cache=True, eos_token_id=[EOS_SP, EOA, EOT], pad_token_id=EOT)[0, x.shape[1]:].tolist()
            w = decode(g); sf.write(f"{{OUT}}/sv/sv_{{r[4:]}}_t{{k}}_L{{i}}.wav", w, 24000)
            print(r, k, i, round(len(w) / 24000, 1), "s", round(time.time() - t0), flush=True)
print("ALL DONE", round(time.time() - t0), flush=True)
'''
d = R/'kaggle/voice-design-svara'; d.mkdir(exist_ok=True)
(d/'render.py').write_text(head + loop)
json.dump({"id":"YOUR_KAGGLE_USERNAME/voice-design-svara","title":"voice-design-svara","code_file":"render.py","language":"python","kernel_type":"script","is_private":True,"enable_gpu":True,"enable_internet":True,"machine_shape":"NvidiaTeslaT4","dataset_sources":[],"competition_sources":[],"kernel_sources":["YOUR_KAGGLE_USERNAME/voice-design"]}, open(d/'kernel-metadata.json','w'), indent=1)
compile((d/'render.py').read_text(), 'k', 'exec'); print('wrote', d, refs, takes)
