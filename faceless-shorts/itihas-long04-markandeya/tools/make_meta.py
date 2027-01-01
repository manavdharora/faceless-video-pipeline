"""meta.json for long-form #4 (Markandeya, EN + HI): titles, descriptions with chapters (section starts in data/lines_<lang>.json), sources (research/sources.md), tags, pinned comments."""
import json, os
from pathlib import Path
P = Path(__file__).resolve().parents[1]; OFF = float(os.environ.get('OFFSET', '0'))
CH = {'en': {'hook': 'One man left alive', 'one_how_it_ends': 'How the world ends', 'two_the_child_on_the_tree': 'The child on the tree', 'three_the_world_inside': 'The world inside him', 'four_how_long_is_a_night': 'How long is a night of Brahma?',
             'five_the_other_ending': 'The other ending', 'six_one_of_many': 'One universe of many', 'the_last_line': 'The last line'},
      'hi': {'hook': 'सिर्फ़ एक आदमी बचा', 'one_how_it_ends': 'दुनिया कैसे ख़त्म होती है', 'two_the_child_on_the_tree': 'बरगद पर बैठा बच्चा', 'three_the_world_inside': 'उसके भीतर की दुनिया', 'four_how_long_is_a_night': 'ब्रह्मा की एक रात कितनी लंबी है?',
             'five_the_other_ending': 'कहानी का दूसरा अंत', 'six_one_of_many': 'अनगिनत ब्रह्मांड', 'the_last_line': 'आख़िरी बात'}}
SRC = """Sources
• Mahabharata, Vana Parva, the Markandeya section (sections 187-188 in K. M. Ganguli's translation; chapters 188-189 in M. N. Dutt's): the drought, the seven suns, the Samvartaka fire, the elephant-like clouds, the child on the banyan, the world inside him, "I am Narayana", and Krishna. The twelve years of rain is from Ganguli.
• Bhagavata Purana 12.9.10-34 (the second ending) · 10.8.32-39 (Yashoda) · 9.3.28-32 (Kakudmi and Revati) · 10.87.41 (countless universes like dust). Read in the Vedabase and G. V. Tagare translations.
• Bhagavad Gita 8.17 (Brahma's day and night) · Vishnu Purana 1.3, 4.1, 6.3 (H. H. Wilson)
• Rigveda 10.129.7 (R. T. H. Griffith)
• NASA Science: the Sun is slowly brightening; the oceans start to evaporate about 2 billion years from now
• USGS: age of the Earth, 4.54 billion years
Verse numbers differ between editions."""
def chapters(lang):
    L = json.loads((P / f'data/lines_{lang}.json').read_text(encoding='utf-8'))['lines']; S = json.loads((P / f'data/scene_{lang}.json').read_text(encoding='utf-8'))['segments']
    out, seen = [], set()
    for l, s in zip(L, S):
        if s['sec'] in seen: continue
        seen.add(s['sec']); t = 0 if not out else max(0, int(l['start'] - OFF - 0.5)); out.append(f"{t // 60}:{t % 60:02d} {CH[lang][s['sec']]}")
    return '\n'.join(out)
UP = {'category': 'Education', 'made_for_kids': False, 'altered_content': 'YES (AI narrator voice)', 'end_screen': 'left: long-form #3 (Vibhishana) · right: subscribe'}
meta = {'en': {'title': 'The Man Who Outlived the Universe (Mahabharata)',
  'description': "The universe has ended. Only black water is left, and one old man is still alive in it. Then he sees a tree, and on its branch, a child.\n\n"
                 "This is Markandeya's story from the Mahabharata: seven suns, a fire that burns through the earth, twelve years of rain, and a whole living world inside a small boy. We also look at how long one night of Brahma is, the second ending the Bhagavata Purana gives this story, and the verse that says our universe is one of countless others.\n\nChapters\n{CH}\n\n"
                 "Did Markandeya really live through the end of the world, or was he shown it? One or two, tell us in the comments.\n\n" + SRC + "\n\nOriginal animation · AI narration.",
  'tags': ['markandeya', 'markandeya story', 'pralaya', 'mahabharata', 'end of the universe', 'narayana', 'krishna', 'banyan tree child', 'bhagavata purana', 'day of brahma', 'kakudmi revati', 'hindu cosmology', 'multiverse in puranas', 'itihas untold'],
  'pinned_comment': "One: he lived it. Two: he was shown it. Which one, and why? Every source is in the description.", 'upload': {**UP, 'language': 'English'}},
 'hi': {'title': 'प्रलय के बाद भी ज़िंदा: ऋषि मार्कण्डेय की कहानी',
  'description': "पूरी सृष्टि ख़त्म हो चुकी है। बस काला पानी बचा है, और उसमें एक बूढ़ा आदमी अब भी ज़िंदा है। तभी उसे एक पेड़ दिखता है, और उसकी डाल पर एक बच्चा।\n\n"
                 "ये महाभारत में ऋषि मार्कण्डेय की सुनाई कहानी है: सात सूरज, धरती को चीरती आग, बारह साल की बारिश, और एक छोटे से बालक के भीतर बसी पूरी दुनिया। साथ में ये भी कि ब्रह्मा की एक रात कितनी लंबी होती है, भागवत पुराण इस कहानी को कैसे ख़त्म करता है, और वो श्लोक जो कहता है कि हमारे जैसे अनगिनत ब्रह्मांड हैं।\n\nअध्याय\n{CH}\n\n"
                 "क्या मार्कण्डेय ने सच में प्रलय देखी, या उन्हें वो सब बस दिखाया गया? कमेंट में एक या दो लिखो।\n\n" + SRC + "\n\nमूल एनिमेशन · AI आवाज़।",
  'tags': ['मार्कण्डेय', 'ऋषि मार्कण्डेय', 'प्रलय', 'महाभारत', 'नारायण', 'कृष्ण', 'भागवत पुराण', 'ब्रह्मा का एक दिन', 'राजा ककुद्मी रेवती', 'सृष्टि का अंत', 'markandeya rishi', 'pralay', 'mahabharat', 'itihas untold'],
  'pinned_comment': "एक: उन्होंने जिया। दो: उन्हें दिखाया गया। तुम्हें क्या लगता है, और क्यों? सारे स्रोत डिस्क्रिप्शन में हैं।", 'upload': {**UP, 'language': 'Hindi'}}}
for lang in ('en', 'hi'): meta[lang]['chapters'] = chapters(lang); meta[lang]['description'] = meta[lang]['description'].replace('{CH}', meta[lang]['chapters'])
meta['upload_settings'] = {'YouTube': 'Long-form, Education, not made for kids, AI narration (disclosed in the description), altered content: YES (AI narrator voice). Post 12:30 UK (18:00 IST).',
                           'Thumbnail': 'renders/markandeya-en-thumb.jpg / markandeya-hi-thumb.jpg (1280x720)', 'Subtitles': 'renders/markandeya-<lang>.srt (upload "with timing")'}
(P / 'meta.json').write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding='utf-8'); print(meta['en']['chapters']); print(meta['hi']['chapters'])
