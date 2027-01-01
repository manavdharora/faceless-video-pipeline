# Itihas Untold Hindi narration: svara-tts-voiceclone-beta cloned from narrator_hi (user pick, round-2 blind test). 4 takes/line.
# Outputs /kaggle/working/takes/hi/hi_L<i>_t<k>.wav. Runaway tails are trimmed locally (tools/trim_runaway.py), then voice_assemble.py.
import subprocess, sys, os, json, time, gc, glob, traceback
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "-U", "transformers>=5", "snac", "soundfile", "huggingface_hub"], check=True)
import torch, soundfile as sf, numpy as np, torchaudio
from huggingface_hub import snapshot_download, login
tok = None
LINES = ["क्या रावण ने सच में भरी सभा में विभीषण को लात मारी थी? वाल्मीकि रामायण में तो ऐसी किसी लात का ज़िक्र तक नहीं मिलता।", "विभीषण ने रावण से कहा, सीता जी को लौटा दीजिए। इस पर रावण बोला, धिक्कार है तुझ पर, तू कुल का कलंक है!", "वाल्मीकि रामायण में रावण सिर्फ़ कड़वी बातें सुनाता है, लात मारने का कहीं कोई ज़िक्र नहीं है। फिर विभीषण गदा उठाकर अपने चार साथियों के साथ आकाश में उड़ जाते हैं।", "तो लात वाली बात आई कहाँ से? ये बात सोलहवीं सदी के रामचरितमानस से आई है। उसमें रावण सचमुच लात मारता है, और विभीषण फिर भी बार-बार उनके चरण छूते हैं।", "वैसे अनुवादक ग्रिफ़िथ बताते हैं कि वाल्मीकि रामायण के एक पुराने बांग्ला संस्करण में लात का ज़िक्र मिलता है। लेकिन प्रचलित वाल्मीकि रामायण में विभीषण अपनी मर्ज़ी से लंका छोड़ते हैं।", "और सबसे दिलचस्प बात ये है कि श्रीराम ने उन्हें युद्ध से पहले ही लंका का राजा बना दिया था।", "तो तुम्हारे हिसाब से विभीषण ग़द्दार थे या धर्मात्मा? कमेंट में ज़रूर बताओ।"]
ONLY = [3]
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
                g0 = time.time(); g = m.generate(x, max_new_tokens=min(1500, 15 * len(t) + 150), do_sample=True, temperature=0.35, top_p=0.95, repetition_penalty=1.1, use_cache=True, eos_token_id=[EOS_SP, EOA, EOT], pad_token_id=EOT)[0, x.shape[1]:].tolist(); dt = time.time() - g0
            w = decode(g); sf.write(f"{OUT}/hi/hi_L{i}_t{k + 10}.wav", w, 24000); print(name, i, k, round(len(w) / 24000, 1), "s audio |", len(g), "tok in", round(dt), "s =", round(len(g) / dt, 1), "tok/s", flush=True)
            if dt > 400: raise RuntimeError(f"too slow: {len(g)/dt:.1f} tok/s")
    log[name] = {"ok": True, "sec": round(time.time() - t0)}
    del m; gc.collect(); torch.cuda.empty_cache()

RT = ref_tokens(REF)
svara_run("kenpath/svara-tts-voiceclone-beta", "clone",
          lambda enc, t: [BOS] + human(enc(REF_TEXT)) + [SOA, SOS] + RT + [EOS_SP, EOA, EOT] + human(enc(t)) + [SOA, SOS], 6, 8000)
json.dump({"lines": LINES, "log": log}, open(f"{OUT}/meta.json", "w"), ensure_ascii=False, indent=1)
print("ALL DONE", log, flush=True)
