"""meta.json for long-form #3 (Vibhishana, EN + HI): titles, descriptions with chapters (section starts in data/lines_<lang>.json,
minus OFFSET = the 0.85 s trimmed off the start of the final mp4), sources (research/sources.md, 2 src only), tags, pinned comments."""
import json, os
from pathlib import Path
P = Path(__file__).resolve().parents[1]; OFF = float(os.environ.get('OFFSET', '0.85'))
CH = {'en': {'hook': 'Did Ravan really kick him?', 'check_one_the_kick': 'Valmiki check 1: the kick', 'check_two_a_spy,_kill_him': 'Check 2: "A spy. Kill him."',
             'check_three_king_before_the_war': 'Check 3: king before the war', 'check_four_the_spear': 'Check 4: the spear Lakshman took',
             'check_five_ghar_ka_bhedi': 'Check 5: ghar ka bhedi', 'the_charge_that_sticks': 'The charge that sticks'},
      'hi': {'hook': 'क्या रावण ने सच में लात मारी?', 'check_one_the_kick': 'पहली कसौटी: लात', 'check_two_a_spy,_kill_him': 'दूसरी कसौटी: "जासूस है, मार डालो"',
             'check_three_king_before_the_war': 'तीसरी कसौटी: युद्ध से पहले राजा', 'check_four_the_spear': 'चौथी कसौटी: लक्ष्मण ने झेला भाला',
             'check_five_ghar_ka_bhedi': 'पाँचवीं कसौटी: घर का भेदी', 'the_charge_that_sticks': 'वो इल्ज़ाम जो बचता है'}}
SRC = """Sources (Valmiki Ramayana, vulgate numbering as on sanskritdocuments.org; checked against Griffith and the IIT Kanpur Sanskrit text)
• Yuddha Kanda 6.14.3 (Vibhishana: give Sita back before the army reaches Lanka)
• Yuddha Kanda 6.16.16–17 (Ravana's curse, words only; Vibhishana rises into the sky with a mace and four companions). Griffith notes that the Bengal recension has Ravana kick him from his seat.
• Yuddha Kanda 6.17.28–29 (Sugriva: a spy, kill him with his ministers), 6.17.58 (Hanuman speaks for him)
• Yuddha Kanda 6.18.15 ("All brothers cannot be like Bharata"), 6.18 (the refuge vow: "even if it were Ravana himself")
• Yuddha Kanda 6.19.24–26 (Lakshmana brings sea water; Rama consecrates Vibhishana king, before the war)
• Yuddha Kanda 6.37 (his ministers scout Lanka), 6.85 (Nikumbhila and Indrajit's boon)
• Yuddha Kanda 6.100 / Griffith canto 101 (Lakshmana saves Vibhishana; Ravana's next spear fells Lakshmana)
• Yuddha Kanda 6.109–6.111 (Vibhishana refuses Ravana's rites; Rama: enmity ends with death)
Other tellings, labelled in the video: Tulsidas, Ramcharitmanas, Sundar Kand, Doha 41 (the kick; the parting words) · Hanuman Chalisa, verse 17 · Michael Madhusudan Dutt, Meghnad Badh Kavya (1861) · Kamban, Ramavataram, Kumbhakarna Vadhai Padalam · Thai Ramakien (Phiphek)
"Ghar ka bhedi Lanka dhaye" is a folk proverb: we found it in no Ramayana text we checked.
Translations consulted: K. M. K. Murthy (sanskritdocuments.org), R. T. H. Griffith (1870–74), IIT Kanpur Valmiki Ramayana."""
def chapters(lang):
    L = json.loads((P / f'data/lines_{lang}.json').read_text(encoding='utf-8'))['lines']; S = json.loads((P / f'data/scene_{lang}.json').read_text(encoding='utf-8'))['segments']
    out, seen = [], set()
    for l, s in zip(L, S):
        if s['sec'] in seen: continue
        seen.add(s['sec']); t = 0 if not out else max(0, int(l['start'] - OFF - 0.5)); out.append(f"{t // 60}:{t % 60:02d} {CH[lang][s['sec']]}")
    return '\n'.join(out)
meta = {'en': {'title': 'Was Vibhishana a Traitor? 5 Myths vs the Actual Verses',
  'description': "Did Ravan really kick Vibhishan out of Lanka? Five things everyone believes about Vibhishan, checked against Valmiki's own verses, and the one charge that still sticks.\n\n"
                 "In the standard Valmiki text there is no kick, only a curse. Sugriv really did call him a spy. Ram crowned him king of Lanka before a single arrow was fired. Lakshman took a spear meant for him. And the 'traitor' portrait comes from a poem written in 1861.\n\nChapters\n{CH}\n\n"
                 "Traitor, or the only one in Lanka who told the truth? Tell us in the comments.\n\n" + SRC + "\n\nOriginal animation · AI narration.",
  'tags': ['vibhishana', 'vibhishan', 'vibhishana traitor', 'ghar ka bhedi lanka dhaye', 'ravan kicked vibhishan', 'valmiki ramayana', 'ramcharitmanas', 'vibhishana coronation',
           'sugriva', 'lakshman spear', 'meghnad badh kavya', 'ramayana', 'ramayana movie', 'itihas untold'],
  'pinned_comment': "Traitor, or the only one in Lanka who told the truth? Every verse we checked is in the description. And if you think we missed one, send it and we'll check it.",
  'upload': {'category': 'Education', 'made_for_kids': False, 'altered_content': 'No (stylised animation, not realistic people)', 'language': 'English',
             'end_screen': 'left: The Only Way to Kill Indrajit (long-form #2) · right: subscribe', 'card': 'at "If you watched our Indrajit video" (4:18): the Indrajit long-form'}},
 'hi': {'title': 'क्या विभीषण गद्दार थे? 5 बातें जो वाल्मीकि ने कभी नहीं लिखीं',
  'description': "क्या रावण ने सच में विभीषण को लात मारकर लंका से निकाला था? विभीषण के बारे में पाँच बातें जो लगभग सब मानते हैं, वाल्मीकि के अपने श्लोकों पर परखी हुई, और वो एक इल्ज़ाम जो फिर भी बचता है।\n\n"
                 "प्रचलित वाल्मीकि पाठ में लात नहीं, सिर्फ़ धिक्कार है। सुग्रीव ने सचमुच उन्हें जासूस कहा था। राम ने एक भी बाण चलने से पहले उनका लंका के राजा के रूप में अभिषेक किया। लक्ष्मण ने उनके लिए भाला झेला। और 'गद्दार' वाली छवि अठारह सौ इकसठ की एक कविता से आई।\n\nअध्याय\n{CH}\n\n"
                 "गद्दार, या पूरी लंका में अकेला वो इंसान जिसने सच बोला? कमेंट में लिखकर बताओ।\n\n" + SRC + "\n\nमूल एनिमेशन · AI आवाज़।",
  'tags': ['विभीषण', 'विभीषण गद्दार', 'घर का भेदी लंका ढाए', 'रावण विभीषण', 'वाल्मीकि रामायण', 'रामचरितमानस', 'विभीषण राज्याभिषेक', 'सुग्रीव', 'लक्ष्मण',
           'vibhishan', 'ghar ka bhedi lanka dhaye', 'valmiki ramayan', 'itihas untold'],
  'pinned_comment': "गद्दार, या पूरी लंका में अकेला वो इंसान जिसने सच बोला? जितने श्लोक हमने परखे, सब डिस्क्रिप्शन में हैं। और अगर कोई श्लोक छूट गया हो, तो भेजो, हम उसे भी परखेंगे।",
  'upload': {'category': 'Education', 'made_for_kids': False, 'altered_content': 'No (stylised animation, not realistic people)', 'language': 'Hindi',
             'end_screen': 'left: मेघनाद long-form (#2) · right: subscribe', 'card': 'at "हमारा इंद्रजित वाला वीडियो" (4:49): the Indrajit long-form'}}}
for lang in ('en', 'hi'): meta[lang]['chapters'] = chapters(lang); meta[lang]['description'] = meta[lang]['description'].replace('{CH}', meta[lang]['chapters'])
meta['upload_settings'] = {'YouTube': 'Long-form, Education, not made for kids, altered content: No (stylised animation). Post 12:30 UK (18:00 IST).',
                           'Thumbnail': 'renders/vibhishana-en-thumb.jpg / vibhishana-hi-thumb.jpg (1280x720)', 'Subtitles': 'renders/vibhishana-<lang>.srt (upload "with timing")'}
(P / 'meta.json').write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding='utf-8'); print(meta['en']['chapters']); print(meta['hi']['chapters'])
