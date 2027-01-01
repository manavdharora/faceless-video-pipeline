"""Rule checks for Hindi narration that sounds translated from English. Fast, offline; run before any voice render.
   python tools/hindi_lint.py <proj>/hi            -> prints per-line PASS/WARN/FAIL, writes <proj>/hi/data/hindi_lint.json
Rules (FAIL blocks the render, WARN needs a human look):
  FAIL yesno     a yes/no question (ends in ?) with no question word -> start with क्या  (choice questions with या are WARN)
  FAIL calque    a phrase from tools/hindi_calques.json (translated metaphors, English fragments, English words)
  FAIL digits    digits in the TTS text (write numbers as words)
  FAIL capsync   caption word count differs from the text
  WARN ki        reported speech without कि (लिखा/कहा/बताया/माना ... ,)
  WARN fragment  a sentence of <= 3 words with no verb-like ending (telegraphic English beat)
  WARN register  तुम-forms and आप-forms both used by the narrator (quotes excluded only if marked with « »)
  WARN long      a sentence over 22 words (breath, pace)
The canonical copy lives in itihas-d02-shabari/tools; copy it into new episodes with the other tools."""
import json, re, sys
from pathlib import Path

P = Path(sys.argv[1]); S = json.loads((P / 'script.json').read_text(encoding='utf-8'))
CAL = json.loads((Path(__file__).parent / 'hindi_calques.json').read_text(encoding='utf-8'))['calques']
QW = r'(क्या|कौन|कौनसा|कैसे|कैसा|कैसी|कहाँ|क्यों|कब|कितना|कितने|कितनी|किस|किसने|किसको|किसे)'
VERBISH = r'(है|हैं|था|थे|थी|थीं|गया|गई|गए|दिया|दिए|किया|कहा|लिखा|हो|होगा|होगी|गी|गा|गे|ता|ती|ते|ना|ो|ओ|िए|ए|ी|इए)$'
TUM = r'(^|\s)(तुम|तुम्हें|तुम्हारा|तुम्हारी|तुम्हारे|बताओ|देखो|सोचो|सुनो|ढूँढो|करो|जाओगे|लिखो)(?=[\s,।?!]|$)'
AAP = r'(^|\s)(आप|आपको|आपका|आपकी|आपके|बताइए|देखिए|सोचिए|सुनिए|कीजिए|लिखिए)(?=[\s,।?!]|$)'
norm_words = lambda s: re.findall(r'\S+', re.sub(r'[,.।?!:]', ' ', s))
out, tum_any, aap_any = [], False, False
for i, ln in enumerate(S['lines']):
    t = ln['text']; issues = []
    narr = re.sub(r'«[^»]*»', ' ', t)                       # text inside « » is a character speaking
    for sent in [x.strip() for x in re.split(r'(?<=[।?!])\s*', t) if x.strip()]:
        w = norm_words(sent)
        if sent.endswith('?') and not re.search(QW, sent):
            issues.append(('WARN' if re.search(r'(^|\s)या(\s|$)', sent) else 'FAIL', 'yesno', f'"{sent}" — yes/no question: start with क्या'))
        if len(w) <= 3 and not re.search(VERBISH, w[-1] if w else ''):
            issues.append(('WARN', 'fragment', f'"{sent}" — fragment with no verb; spoken Hindi usually completes it'))
        if len(w) > 22: issues.append(('WARN', 'long', f'{len(w)} words in one sentence'))
    for c in CAL:
        for sent in re.split(r'(?<=[।?!])\s*', t):
            if re.search(c['pattern'], sent.strip()): issues.append(('FAIL', 'calque', f'"{c["pattern"]}" ({c["why"]}) → {c["suggest"]}'))
    if re.search(r'\d', t): issues.append(('FAIL', 'digits', 'write numbers as words for the TTS'))
    if re.search(r'(लिखा|कहा|बताया|माना|सोचा|पूछा)\s*(था|है|थे|थी)?\s*,\s*(?!कि)', narr) and 'कि' not in narr:
        issues.append(('WARN', 'ki', 'reported speech: consider "... लिखा था कि ..."'))
    if 'caps' in ln and len(norm_words(t)) != len(re.sub(r'[|*^]', ' ', ln['caps']).split()):
        issues.append(('FAIL', 'capsync', f'caps {len(re.sub(r"[|*^]", " ", ln["caps"]).split())} words vs text {len(norm_words(t))}'))
    tum_any |= bool(re.search(TUM, narr)); aap_any |= bool(re.search(AAP, narr))
    ok = set(ln.get('lint_ok', [])); issues = [x for x in issues if x[1] not in ok]   # human-reviewed exceptions (e.g. casual Tapri register)
    out.append({'i': i, 'key': ln.get('key') or ln.get('tag', ''), 'text': t, 'issues': [{'level': a, 'rule': b, 'msg': c} for a, b, c in issues]})
glob_issues = [{'level': 'WARN', 'rule': 'register', 'msg': 'narrator mixes तुम and आप forms (mark character quotes with « »)'}] if tum_any and aap_any else []
worst = 'FAIL' if any(x['level'] == 'FAIL' for o in out for x in o['issues']) else 'WARN' if any(o['issues'] for o in out) or glob_issues else 'PASS'
for o in out:
    lv = 'FAIL' if any(x['level'] == 'FAIL' for x in o['issues']) else 'WARN' if o['issues'] else 'PASS'
    print(f'L{o["i"]} {o["key"]:<8} {lv}'); [print(f'     {x["level"]} {x["rule"]}: {x["msg"]}') for x in o['issues']]
for g in glob_issues: print(f'ALL  {g["level"]} {g["rule"]}: {g["msg"]}')
print('RESULT', worst)
(P / 'data').mkdir(exist_ok=True)
(P / 'data/hindi_lint.json').write_text(json.dumps({'result': worst, 'lines': out, 'global': glob_issues}, ensure_ascii=False, indent=1), encoding='utf-8')
sys.exit(1 if worst == 'FAIL' else 0)
