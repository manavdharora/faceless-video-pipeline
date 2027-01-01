"""Write meta.json, POST-Hindi.txt and POST-English.txt for this episode.  python3 tools/meta.py"""
import json
hs = json.load(open('hi/script.json')); en = json.load(open('en/script.json'))
M = {
 "hi": {"youtube": {"title": hs['title'],
  "description": "मौत के घर तीन रात भूखा बैठा रहा एक बच्चा, और लौटकर यमराज ने उसी के आगे सिर झुकाया। ये कठ उपनिषद के नचिकेता की कहानी है।\n\n\"अतिथि देवो भव\" के शब्द तैत्तिरीय उपनिषद से हैं: माता, पिता, आचार्य और अतिथि, चारों को देवता मानो।\n\nस्रोत\nकठ उपनिषद 1.1.1 से 1.1.10\nतैत्तिरीय उपनिषद 1.11\n\nयमराज को हमने सिर्फ़ रोशनी के रूप में दिखाया है। AI आवाज़।\n\nउपनिषद सीरीज़ #2। अगली कहानी: तीसरा वरदान, और मन की लगाम।",
  "hashtags": ["#atithidevobhava", "#upanishad", "#nachiketa", "#yamraj", "#kathaupanishad", "#itihasuntold", "#shorts"]},
  "instagram": {"description": "मौत ने एक बच्चे के आगे सिर झुकाया, क्योंकि घर आया मेहमान भूखा रह गया था 🙏\nनचिकेता की कहानी: कठ उपनिषद 1.1।\n\"अतिथि देवो भव\" के शब्द: तैत्तिरीय उपनिषद 1.11।\nतुम होते, तो मौत से क्या माँगते? 👇",
  "hashtags": ["#atithidevobhava", "#upanishad", "#nachiketa", "#yamraj", "#itihasuntold", "#reels"]},
  "pinned_comment": "नचिकेता की कहानी कठ उपनिषद 1.1 में है, और \"अतिथि देवो भव\" तैत्तिरीय उपनिषद 1.11 में। दो बातें वीडियो में नहीं आईं: मूल मंत्रों (1.1.7 से 1.1.9) में मेहमान को ब्राह्मण अतिथि कहा गया है। और यमराज घर पर नहीं थे, ये बात शंकराचार्य की टीका से है। तुम होते, तो मौत से क्या माँगते?"},
 "upload_settings": {"YouTube": "Shorts, Education, not made for kids, altered content: YES (AI narrator voice). Post after Upanishads #1, on its own day, before 23:00 IST (17:30 UK).", "Instagram": "AI info label ON, pin the comment."},
 "en": {"youtube": {"title": en['title'],
  "description": "A boy sat hungry at Death's door for three nights. When Yama came home, he was the one who bowed. This is the story of Nachiketa, from the Katha Upanishad.\n\nThe words \"Atithi Devo Bhava\" are from the Taittiriya Upanishad: treat your mother, your father, your teacher and your guest as gods.\n\nSources\nKatha Upanishad 1.1.1 to 1.1.10\nTaittiriya Upanishad 1.11\n\nWe show Yama only as a figure of light. AI voice.\n\nUpanishads #2. Next: the third wish, and the reins of the mind.",
  "hashtags": ["#atithidevobhava", "#upanishads", "#nachiketa", "#yama", "#mythology", "#itihasuntold", "#shorts"]},
  "instagram": {"description": "Death bowed to a child, because a guest in his house had gone hungry 🙏\nNachiketa's story: Katha Upanishad 1.1.\nThe words \"Atithi Devo Bhava\": Taittiriya Upanishad 1.11.\nWhat would you ask Death for? 👇",
  "hashtags": ["#atithidevobhava", "#upanishads", "#nachiketa", "#mythology", "#itihasuntold", "#reels"]},
  "pinned_comment": "Nachiketa's story is in Katha Upanishad 1.1, and \"Atithi Devo Bhava\" is in Taittiriya 1.11. Two things we left out of the video: the verses (1.1.7 to 1.1.9) call the guest a Brahmana guest, and the detail that Yama was away comes from Shankara's commentary. What would you ask Death for?"}}
json.dump(M, open('meta.json', 'w'), ensure_ascii=False, indent=1)
for k, n in (('hi', 'Hindi'), ('en', 'English')):
    y, i = M[k]['youtube'], M[k]['instagram']
    open(f'POST-{n}.txt', 'w').write(f"YOUTUBE TITLE\n{y['title']}\n\nYOUTUBE DESCRIPTION\n{y['description']}\n\n{' '.join(y['hashtags'])}\n\nINSTAGRAM CAPTION\n{i['description']}\n\n{' '.join(i['hashtags'])}\n\nPINNED COMMENT\n{M[k]['pinned_comment']}\n\nSETTINGS\nYouTube: {M['upload_settings']['YouTube']}\nInstagram: {M['upload_settings']['Instagram']}\n")
    assert len(y['title']) <= 100, len(y['title']); print(n, len(y['title']))
