"""meta.json (titles, descriptions with chapters + sources, tags, pinned comment) and captions_<lang>.srt from the real timings.
   python tools/make_meta.py"""
import json
from pathlib import Path
P = Path(__file__).resolve().parents[1]

CHAPTERS = {   # (anchor phrase en, anchor phrase hi, title en, title hi)
    'items': [('One Ramayana says', 'एक रामायण कहती', 'One scene, five answers', 'एक दृश्य, पाँच जवाब'),
              ('Most of us grew up', 'हममें से ज़्यादातर', 'Whose idea was it?', 'विचार किसका था?'),
              ('Then comes the golden deer', 'फिर आता है सोने का हिरण', 'The deer and the words', 'हिरण और आरोप'),
              ('So where did the line come from', 'तो ये रेखा आई कहाँ से', 'Where the Lakshman Rekha came from', 'लक्ष्मण रेखा आई कहाँ से'),
              ('dressed as a wandering Brahmin', 'भिक्षुक ब्राह्मण के वेश', 'The guest and the Rig Veda test', 'अतिथि और ऋग्वेद परीक्षा'),
              ('And then, the touch', 'और फिर, वो स्पर्श', 'Did he touch her? Valmiki vs Kamban', 'क्या उसने छुआ? वाल्मीकि बनाम कंबन'),
              ('But for millions of people', 'लेकिन करोड़ों लोगों', 'The Sita who was never taken', 'वो सीता, जिनका हरण हुआ ही नहीं'),
              ('Beyond India the answers', 'भारत के बाहर जवाब', 'Jain, Buddhist and Thai tellings', 'जैन, बौद्ध और थाई कथाएँ'),
              ('So what did the film choose', 'तो फ़िल्म ने क्या चुना', 'What the film chose', 'फ़िल्म ने क्या चुना')]}
SOURCES = """Sources
• Valmiki Ramayana (vulgate numbering; Baroda Critical Edition in brackets): Aranya Kanda 3.31 [CE 3.29], 3.45 [CE 3.43], 3.46, 3.49.17–19; Yuddha Kanda 6.13.11–14; Sundara Kanda 5.20.6; Uttara Kanda 7.26
• Kamba Ramayanam, Aranya Kandam, Ravanan Soozhchi Padalam, v. 72
• Ranganatha Ramayana 3.18 (Telugu, c. 1300)
• Mahanataka 3.65 (eastern recension)
• Tulsidas, Ramcharitmanas: Aranya Kand 24.1–2; Lanka Kand 36.1
• Adhyatma Ramayana, Aranya Kanda 7.1–4; Kurma Purana
• Vimalasuri, Paumacariya ch. 14; Dasaratha Jataka (461); Ramakien
• Danuta Stasik, "A (Thin) Boundary Not to Be Crossed, or Lakṣmaṇ-rekhā", Cracow Indological Studies 21.2 (2019), doi:10.12797/CIS.21.2019.02.08
• Camille Bulcke, Ramkatha (1950)
Film references describe Ramayana: Part One (2026); no film footage is used."""

def ts(s): s = int(s); return f'{s // 60}:{s % 60:02d}'
def srt_t(s): ms = int(round(s * 1000)); return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}'

meta = {}
for lang in ('en', 'hi'):
    L = json.loads((P / f'data/lines_{lang}.json').read_text(encoding='utf-8'))['lines']
    li = 0 if lang == 'en' else 1
    ch = []
    for it in CHAPTERS['items']:
        hit = next(l for l in L if it[li] in l['text'])
        ch.append(f"{'0:00' if not ch else ts(hit['start'])} {it[2 + li]}")
    chapters = '\n'.join(ch)
    # captions: one cue per narration segment (split long ones in two at a comma or the middle)
    cues, n = [], 1
    for l in L:
        words = l['text'].split(); dur = l['end'] - l['start']
        parts = [words] if len(words) <= 14 else [words[:len(words) // 2], words[len(words) // 2:]]
        t0 = l['start']
        for p in parts:
            t1 = t0 + dur * len(p) / len(words)
            cues.append(f"{n}\n{srt_t(t0)} --> {srt_t(t1)}\n{' '.join(p)}\n"); n += 1; t0 = t1
    (P / f'renders/captions_{lang}.srt').write_text('\n'.join(cues), encoding='utf-8')
    if lang == 'en':
        meta['en'] = {
            'title': 'Did Ravana Touch Sita? 5 Ramayanas, 5 Answers',
            'description': ("One Ramayana says Ravana seized Sita by the hair. Another says he never touched her. A third says the woman he took wasn't Sita at all, and a fourth draws not one Lakshman Rekha but seven.\n\n"
                            "We follow the abduction of Sita through Valmiki, Kamban, Ranganatha, Tulsidas and the Jain Paumacariya, and score what the new film Ramayana: Part One (2026) chose.\n\n"
                            f"Chapters\n{chapters}\n\nWhich telling do you believe? Tell us in the comments.\n\n{SOURCES}\n\nOriginal shadow-puppet animation · AI narration."),
            'tags': ['ramayana', 'valmiki ramayana', 'sita haran', 'lakshman rekha', 'ravana', 'kamba ramayanam', 'ramcharitmanas', 'maya sita', 'ramayana part one', 'ramayana movie explained', 'ranbir kapoor ramayana', 'yash ravana', 'itihas untold'],
            'pinned_comment': 'Valmiki, Kamban, Ranganatha, Tulsidas, or the Jain telling: which one do you believe? 👇 Full verse references are in the description.',
            'thumbnail_text': 'NOT IN VALMIKI',
        }
    else:
        meta['hi'] = {
            'title': 'क्या रावण ने सीता को छुआ था? 5 रामायण, 5 जवाब',
            'description': ("एक रामायण कहती है कि रावण ने सीता को बालों से पकड़ा। दूसरी कहती है कि उसने उन्हें छुआ तक नहीं। तीसरी कहती है कि रावण जिसे ले गया, वो सीता थीं ही नहीं। और चौथी में एक नहीं, सात लक्ष्मण रेखाएँ हैं।\n\n"
                            "वाल्मीकि, कंबन, रंगनाथ, तुलसीदास और जैन पउमचरियं में सीता हरण, और नई फ़िल्म रामायण: पार्ट वन (2026) ने इनमें से क्या चुना।\n\n"
                            f"अध्याय\n{chapters}\n\nआप किस कथा को मानते हैं? कमेंट में बताइए।\n\n{SOURCES}\n\nमूल छाया-कठपुतली एनिमेशन · AI आवाज़।"),
            'tags': ['रामायण', 'वाल्मीकि रामायण', 'सीता हरण', 'लक्ष्मण रेखा', 'रावण', 'रामचरितमानस', 'माया सीता', 'ramayana', 'sita haran', 'lakshman rekha', 'ramayana part one', 'itihas untold'],
            'pinned_comment': 'वाल्मीकि, कंबन, रंगनाथ, तुलसीदास या जैन परंपरा: आप किस कथा को मानते हैं? 👇 पूरे स्रोत डिस्क्रिप्शन में हैं।',
            'thumbnail_text': 'वाल्मीकि में नहीं',
        }
    meta[lang]['chapters'] = chapters
    meta[lang]['upload'] = {'category': 'Education', 'made_for_kids': False, 'altered_content': 'No (stylised animation, not realistic people)', 'language': 'English' if lang == 'en' else 'Hindi'}
(P / 'meta.json').write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding='utf-8')
print(meta['en']['chapters']); print(); print(meta['hi']['chapters'])
