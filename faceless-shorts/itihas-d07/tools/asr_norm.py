"""Fair read-back for Hinglish scripts (26 Nov 2026, Tapri ep10): Whisper writes English words in Latin ("Reels", "Hotstar"),
numbers as digits ("16", "1.68 करोड") and drops nukta / chandrabindu, so a correct take scored CER 0.3 and lost to a
smoother but wrong one. This maps the transcript onto the script's own spelling before the character error:
  - Latin words -> the Devanagari word at the same position in the line's caption (caps align 1:1 with the text words)
  - digits -> Hindi number words (Indian system; "X.5 करोड" -> साढ़े X करोड़, "1.68 करोड" -> एक करोड़ अड़सठ लाख)
  - nukta, chandrabindu -> plain letters, on both sides
Use: from asr_norm import cer_line; cer_line(heard, line_dict)"""
import re

_U = ('शून्य एक दो तीन चार पाँच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस बीस इक्कीस बाईस तेईस चौबीस '
      'पच्चीस छब्बीस सत्ताईस अट्ठाईस उनतीस तीस इकतीस बत्तीस तैंतीस चौंतीस पैंतीस छत्तीस सैंतीस अड़तीस उनतालीस चालीस इकतालीस बयालीस '
      'तैंतालीस चवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास पचास इक्यावन बावन तिरपन चौवन पचपन छप्पन सत्तावन अट्ठावन उनसठ साठ '
      'इकसठ बासठ तिरसठ चौंसठ पैंसठ छियासठ सड़सठ अड़सठ उनहत्तर सत्तर इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर '
      'उन्यासी अस्सी इक्यासी बयासी तिरासी चौरासी पचासी छियासी सत्तासी अट्ठासी नवासी नब्बे इक्यानवे बानवे तिरानवे चौरानवे पचानवे छियानवे '
      'सत्तानवे अट्ठानवे निन्यानवे').split()
assert len(_U) == 100
def hindi_num(n: int) -> str:
    if n < 100: return _U[n]
    out = []
    for v, w in ((10 ** 9, 'अरब'), (10 ** 7, 'करोड़'), (10 ** 5, 'लाख'), (1000, 'हज़ार'), (100, 'सौ')):
        if n >= v: out += [hindi_num(n // v), w]; n %= v
    if n: out.append(_U[n])
    return ' '.join(out)

def _digits(s: str) -> str:
    s = re.sub(r'(?<=\d),(?=\d)', '', s)
    def dec(m):
        a, b, unit = m.group(1), m.group(2), m.group(3)
        if b == '5': return f'साढ़े {hindi_num(int(a))} {unit}'
        if unit.startswith('करोड') and len(b) <= 2: return f'{hindi_num(int(a))} करोड़ {hindi_num(int(b.ljust(2, "0")))} लाख'
        return f'{hindi_num(int(a))} दशमलव {" ".join(_U[int(c)] for c in b)} {unit}'
    s = re.sub(r'(\d+)\.(\d+)\s*(करोड़?|लाख|अरब)', dec, s)
    return re.sub(r'\d+', lambda m: hindi_num(int(m.group())), s)

def _plain(s: str) -> str:
    return s.replace('़', '').replace('ँ', 'ं').lower()

def _latin_map(line: dict) -> dict:
    text, caps = line['text'].split(), line.get('caps', '').replace('|', ' ').split()
    if len(text) != len(caps): return {}
    m = {}
    for t, c in zip(text, caps):
        k = re.sub(r'[^a-z0-9]', '', c.lower())
        if k and not k.isdigit(): m.setdefault(k, re.sub(r'[^ऀ-ॿ]', '', t))
    return m

def normalise(heard: str, line: dict) -> str:
    lm = _latin_map(line)
    def lat(m):
        k = m.group().lower()
        return lm.get(k) or lm.get(k.rstrip('s')) or lm.get(k + 's') or m.group()
    return _digits(re.sub(r'[A-Za-z]+', lat, heard))

_norm = lambda s: re.sub(r"[\s\.,!?।'\"\-–:;*|…]", '', _plain(s))
def cer(h: str, r: str) -> float:
    h, r = _norm(h), _norm(r); dp = list(range(len(r) + 1))
    for i in range(1, len(h) + 1):
        prev, dp[0] = dp[0], i
        for j in range(1, len(r) + 1): prev, dp[j] = dp[j], min(dp[j] + 1, dp[j - 1] + 1, prev + (h[i - 1] != r[j - 1]))
    return dp[-1] / max(1, len(r))

def cer_line(heard: str, line: dict) -> float:
    return cer(normalise(heard, line), line['text'])

if __name__ == '__main__':
    L = {'text': 'और इसका जवाब है रील्स! ये शो ऐसे मोमेंट्स बनाता है, जिनकी क्लिप्स सीधे तुम्हारे फ़ोन तक पहुँचती हैं।',
         'caps': 'Aur iska jawab hai *reels! | Ye show aise *moments banata hai, | jinki clips | *seedhe tumhare phone tak pahunchti hain.'}
    print(round(cer_line('और इसका जवाब है Reels, ये शो ऐसे moments बनाता है, जिनकी clips सीधे तुम्हारे phone तक पहुँचती हैं.', L), 3))
    print(_digits('5 करोड 90 लाख, 1.68 करोड, 6.5 करोड, 16 चैनलों, 21 वीडियो, 40 लाख'))
