# Itihas Untold Hindi narration: svara-tts-voiceclone-beta cloned from narrator_hi (user pick, round-2 blind test). 4 takes/line.
# Outputs /kaggle/working/takes/hi/hi_L<i>_t<k>.wav. Runaway tails are trimmed locally (tools/trim_runaway.py), then voice_assemble.py.
import subprocess, sys, os, json, time, gc, glob, traceback
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "-U", "transformers>=5", "snac", "soundfile", "huggingface_hub"], check=True)
import torch, soundfile as sf, numpy as np, torchaudio
from huggingface_hub import snapshot_download, login
tok = None
LINES = ["टीवी वाली रामायण में हनुमान लंका से रावण के वैद्य सुषेण को उठा लाते हैं। पर वाल्मीकि रामायण में सुषेण लंका के वैद्य थे ही नहीं, वो एक वानर थे!", "वाल्मीकि लिखते हैं कि सुषेण वरुण के पुत्र थे, और बाली की पत्नी तारा के पिता।", "और लंका के युद्ध में वो पहले से श्रीराम की सेना में थे, पश्चिमी द्वार की रखवाली कर रहे थे।", "जब रावण की शक्ति लगने से लक्ष्मण गिरे, तो सुषेण ने ही हनुमान को चार औषधियाँ लाने भेजा, और जब हनुमान उन्हें पहचान नहीं पाए, तो पूरा पर्वत ही उठा लाए।", "फिर सुषेण ने औषधि पीसकर लक्ष्मण को सुँघाई, और लक्ष्मण उठ खड़े हुए।", "तो लंका वाला वैद्य आया कहाँ से? तुलसीदास जी के रामचरितमानस में हनुमान सुषेण को उनके घर समेत लंका से उठा लाते हैं।", "तुमने कौन-से सुषेण की कहानी सुनी थी, लंका वाले या वानर वाले? कमेंट करके बताओ, फिर मिलते हैं कल, अगले वाल्मीकि चेक में!"]
ONLY = [0, 1, 2, 3, 4, 5, 6]
REF_TEXT = "बहुत समय पहले की बात है, जब जंगल घने थे और नदियाँ शांत बहती थीं, तब एक छोटे से गाँव में एक बूढ़ा कथावाचक रहता था।"
REF = glob.glob("/kaggle/input/**/narrator_hi.wav", recursive=True)[0]
OUT = "/kaggle/working/takes"; log = {}
from snac import SNAC
snac = SNAC.from_pretrained("hubertsiuzdak/snac_24khz").cuda().eval()
BOS, SOS, EOS_SP, SOH, EOH, SOA, EOA, EOT, AUD = 128000, 128257, 128258, 128259, 128260, 128261, 128262, 128009, 156939
OFF = [128266 + j * 4096 for j in range(7)]
def ref_tokens(path):
    w, sr = torchaudio.load(path); w = w.mean(0, keepdim=True)
    w = torchaudio.functional.resample(w, sr, 24000)[:, : 24000 * 12]
    with torch.no_grad(): c = snac.encode(w.unsqueeze(0).cuda())
    t = []
    for i in range(c[0].shape[1]):
        t += [c[0][0][i].item() + OFF[0], c[1][0][2*i].item() + OFF[1], c[2][0][4*i].item() + OFF[2], c[2][0][4*i+1].item() + OFF[3],
              c[1][0][2*i+1].item() + OFF[4], c[2][0][4*i+2].item() + OFF[5], c[2][0][4*i+3].item() + OFF[6]]
    return t
def human(ids): return [SOH, AUD] + ids + [EOH, EOT]
def decode(gen):
    c = [t - 128266 for t in gen if t >= 128266]; c = c[: len(c) // 7 * 7]
    l1, l2, l3 = [], [], []
    for j in range(len(c) // 7):
        b = c[7*j: 7*j+7]
        l1.append(b[0]); l2.append(b[1] - 4096); l3 += [b[2] - 8192, b[3] - 12288]; l2.append(b[4] - 16384); l3 += [b[5] - 20480, b[6] - 24576]
    codes = [torch.tensor(l, device="cuda").unsqueeze(0).clamp(0, 4095) for l in (l1, l2, l3)]
    with torch.no_grad(): return snac.decode(codes).squeeze().float().cpu().numpy()
def svara_run(repo, name, build, takes, seed0):
    from transformers import AutoTokenizer, AutoModelForCausalLM
    tk = AutoTokenizer.from_pretrained(repo); m = AutoModelForCausalLM.from_pretrained(repo, dtype=torch.float16, attn_implementation="sdpa").to("cuda").eval()
    print("model on", next(m.parameters()).device, torch.cuda.get_device_name(0), flush=True)
    os.makedirs(f"{OUT}/hi", exist_ok=True); t0 = time.time()
    enc = lambda s: tk(s, add_special_tokens=False).input_ids
    for k in range(takes):
        for i, t in enumerate(LINES):
            if i not in ONLY: continue
            torch.manual_seed(seed0 + k * 10 + i)
            x = torch.tensor([build(enc, t)]).cuda()
            with torch.no_grad():
                g0 = time.time(); g = m.generate(x, max_new_tokens=min(1500, 15 * len(t) + 150), do_sample=True, temperature=0.4, top_p=0.95, repetition_penalty=1.1, use_cache=True, eos_token_id=[EOS_SP, EOA, EOT], pad_token_id=EOT)[0, x.shape[1]:].tolist(); dt = time.time() - g0
            w = decode(g); sf.write(f"{OUT}/hi/hi_L{i}_t{k + 3}.wav", w, 24000); print(name, i, k, round(len(w) / 24000, 1), "s audio |", len(g), "tok in", round(dt), "s =", round(len(g) / dt, 1), "tok/s", flush=True)
            if dt > 400: raise RuntimeError(f"too slow: {len(g)/dt:.1f} tok/s")
    log[name] = {"ok": True, "sec": round(time.time() - t0)}
    del m; gc.collect(); torch.cuda.empty_cache()

RT = ref_tokens(REF)
svara_run("kenpath/svara-tts-voiceclone-beta", "clone",
          lambda enc, t: [BOS] + human(enc(REF_TEXT)) + [SOA, SOS] + RT + [EOS_SP, EOA, EOT] + human(enc(t)) + [SOA, SOS], 3, 10000)
json.dump({"lines": LINES, "log": log}, open(f"{OUT}/meta.json", "w"), ensure_ascii=False, indent=1)
print("ALL DONE", log, flush=True)
