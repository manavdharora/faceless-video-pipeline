"""meta.json for long-form #2 (EN + HI): titles, descriptions with chapters (from data/lines_<lang>.json section starts), sources, tags, pinned comments."""
import json
from pathlib import Path
P = Path(__file__).resolve().parents[1]
CH = {'en': {'hook': 'One verse, one way to kill him', 'the_boy_who_beat_indra': 'The boy who beat Indra', 'round_one_the_invisible_archer': 'Round one: the invisible archer',
             'round_two_the_brahmastra': 'Round two: the Brahmastra', 'valmiki_check_one_whose_shakti': 'Valmiki check: whose Shakti?', 'the_false_sita': 'The Sita who wasn\'t',
             'the_one_verse': 'The one verse', 'valmiki_check_two_fourteen_years_awake': 'Valmiki check: 14 years awake?', 'the_duel': 'The duel', 'the_other_meghnad': 'The other Meghnad', 'close': 'Who do you believe?'},
      'hi': {'hook': 'एक श्लोक, मारने का एक ही तरीक़ा', 'the_boy_who_beat_indra': 'इंद्र को हराने वाला', 'round_one_the_invisible_archer': 'पहला दौर: अदृश्य धनुर्धर',
             'round_two_the_brahmastra': 'दूसरा दौर: ब्रह्मास्त्र', 'valmiki_check_one_whose_shakti': 'वाल्मीकि चेक: शक्ति किसकी?', 'the_false_sita': 'नक़ली सीता',
             'the_one_verse': 'वो एक श्लोक', 'valmiki_check_two_fourteen_years_awake': 'वाल्मीकि चेक: 14 साल जागे?', 'the_duel': 'अंतिम युद्ध', 'the_other_meghnad': 'दूसरा मेघनाद', 'close': 'आप किसे मानते हैं?'}}
SRC = """Sources (Valmiki Ramayana, vulgate numbering)
• Uttara Kanda 7.30 (Meghanada captures Indra; named Indrajit; the boon). The Uttara Kanda is widely held to be a later addition.
• Yuddha Kanda 6.45 (serpent arrows), 6.47–48 (Sita in the Pushpaka; Trijata), 6.50 ("like two porcupines"; Garuda)
• Yuddha Kanda 6.59 and 6.101 (Ravana's spear fells Lakshmana, twice), 6.73–74 (Brahmastra; Jambavan; the first herb mountain)
• Yuddha Kanda 6.81–6.85 (the illusory Sita; Vibhishana; Brahma's condition at Nikumbhila), 6.88–6.90 (the duel; the Aindra missile and Lakshmana's oath)
• Ayodhya Kanda 2.46, 2.51, 2.56.1 ("Rama gently woke Lakshmana, who was asleep"); Bala Kanda 1.71.21–22 (Urmila)
• Tilaka commentary on 2.56.1 (tr. Sheldon Pollock, Princeton): the belief that Lakshmana neither ate nor slept for 14 years "is laid to rest by this verse"
• Tulsidas, Ramcharitmanas, Lanka Kand (doha 53–54): Meghnad's Shakti; Brahmavaivarta Purana, Krishna-janma-khanda 116.4–9
• Telugu women's songs "Urmiladevi nidra" (C. R. Sarma, The Ramayana in Telugu and Tamil, 1973); Michael Madhusudan Dutt, Meghnad Badh Kavya (1861)
Translations consulted: K. M. K. Murthy (valmikiramayan.net / sanskritdocuments.org)."""
def chapters(lang):
    L = json.loads((P / f'data/lines_{lang}.json').read_text(encoding='utf-8'))['lines']; S = json.loads((P / f'data/scene_{lang}.json').read_text(encoding='utf-8'))['segments']
    out, seen = [], set()
    for l, s in zip(L, S):
        if s['sec'] in seen: continue
        seen.add(s['sec']); t = 0 if not out else int(l['start'] - 0.5); out.append(f"{t // 60}:{t % 60:02d} {CH[lang][s['sec']]}")
    return '\n'.join(out)
meta = {'en': {'title': 'The Only Way to Kill Indrajit (It Wasn\'t 14 Years Without Sleep)',
  'description': "The real fight between Lakshman and Indrajit, in Valmiki's own words, with every verse cited.\n\nYou've heard that only a man who never slept for fourteen years could kill Indrajit, and that it was Meghnad's Shakti that nearly killed Lakshman. Valmiki says neither. His Indrajit brings Ram and Lakshman down twice, kills an illusory Sita in front of Hanuman, and can only be stopped by one condition, written in a single verse.\n\nChapters\n{CH}\n\nValmiki, Tulsidas or Dutt: whose Meghnad do you believe? Tell us in the comments.\n\n" + SRC + "\n\nOriginal animation · AI narration.",
  'tags': ['indrajit', 'meghnad', 'meghnad vadh', 'lakshman meghnad yudh', 'valmiki ramayana', 'ramcharitmanas', 'lakshman shakti', 'hanuman sanjeevani', 'nikumbhila', 'brahmastra', 'urmila', 'lakshman 14 years sleep', 'meghnad badh kavya', 'ramayana', 'itihas untold'],
  'pinned_comment': "Valmiki, Tulsidas or Dutt: whose Meghnad do you believe? The one verse is Yuddha Kanda 6.85, and every reference is in the description. Our short on Lakshman's 14-year sleep: [link]",
  'upload': {'category': 'Education', 'made_for_kids': False, 'altered_content': 'No (stylised animation, not realistic people)', 'language': 'English', 'end_screen': 'left: Did Ravana Touch Sita? (long-form #1) · right: subscribe', 'card': 'at "We\'ve made a short about her": the Day 4 Short'}},
 'hi': {'title': 'क्या मेघनाद को वही मार सकता था जो 14 साल न सोया हो? वाल्मीकि का जवाब',
  'description': "लक्ष्मण और मेघनाद की असली लड़ाई, वाल्मीकि के अपने शब्दों में, हर श्लोक के संदर्भ के साथ।\n\nआपने सुना होगा कि मेघनाद को सिर्फ़ वही मार सकता था जो चौदह साल न सोया हो, और लक्ष्मण को शक्ति मेघनाद ने मारी थी। वाल्मीकि इनमें से कुछ नहीं कहते। उनका इंद्रजित राम और लक्ष्मण को दो बार गिराता है, हनुमान के सामने नक़ली सीता को मारता है, और उसकी मृत्यु की शर्त एक ही श्लोक में लिखी है।\n\nअध्याय\n{CH}\n\nवाल्मीकि, तुलसीदास या दत्त: आप किसके मेघनाद को मानते हैं? कमेंट में बताइए।\n\n" + SRC + "\n\nमूल एनिमेशन · AI आवाज़।",
  'tags': ['मेघनाद', 'इंद्रजित', 'लक्ष्मण मेघनाद युद्ध', 'वाल्मीकि रामायण', 'रामचरितमानस', 'लक्ष्मण शक्ति', 'संजीवनी', 'उर्मिला', 'meghnad', 'indrajit', 'valmiki ramayan', 'itihas untold'],
  'pinned_comment': "वाल्मीकि, तुलसीदास या दत्त: आप किसके मेघनाद को मानते हैं? वो एक श्लोक है युद्ध कांड 6.85, सारे संदर्भ डिस्क्रिप्शन में हैं। लक्ष्मण की 14 साल की नींद पर हमारा शॉर्ट: [link]",
  'upload': {'category': 'Education', 'made_for_kids': False, 'altered_content': 'No (stylised animation, not realistic people)', 'language': 'Hindi'}}}
for lang in ('en', 'hi'): meta[lang]['chapters'] = chapters(lang); meta[lang]['description'] = meta[lang]['description'].replace('{CH}', meta[lang]['chapters'])
meta['upload_settings'] = {'YouTube': 'Long-form, Education, not made for kids, altered content: No (stylised animation). Post 12:30 UK (18:00 IST).', 'Thumbnail': 'renders/indrajit-en-thumb.jpg / indrajit-hi-thumb.jpg (1280x720)'}
(P / 'meta.json').write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding='utf-8'); print(meta['en']['chapters'])
