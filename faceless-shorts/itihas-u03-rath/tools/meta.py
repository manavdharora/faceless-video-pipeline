"""Write meta.json, POST-Hindi.txt and POST-English.txt for this episode.  python3 tools/meta.py"""
import json
hs = json.load(open('hi/script.json')); en = json.load(open('en/script.json'))
M = {
 "hi": {"youtube": {"title": hs['title'],
  "description": "पाँच मिनट के लिए फ़ोन उठाया, और एक घंटा निकल गया। ऐसा क्यों होता है, इसका एक पुराना जवाब कठ उपनिषद में है: रथ का उदाहरण।\n\nशरीर = रथ\nइंद्रियाँ = घोड़े\nबुद्धि = सारथी\nमन = लगाम\nऔर रथ के मालिक तुम हो।\n\nस्रोत\nकठ उपनिषद 1.1.20 से 1.1.27 (तीसरा वरदान)\nकठ उपनिषद 1.3.3 से 1.3.9 (रथ का उदाहरण)\n\nफ़ोन और रील वाला उदाहरण हमारा अपना है। यमराज को हमने सिर्फ़ रोशनी के रूप में दिखाया है। AI आवाज़।\n\nउपनिषद सीरीज़ #3।",
  "hashtags": ["#kathaupanishad", "#upanishad", "#nachiketa", "#focus", "#screentime", "#itihasuntold", "#shorts"]},
  "instagram": {"description": "5 मिनट का फ़ोन, 1 घंटा कैसे बन जाता है? 📱\nकठ उपनिषद (1.3.3 से 1.3.9): शरीर रथ है, इंद्रियाँ घोड़े, बुद्धि सारथी, और मन लगाम।\nफ़ोन वाला उदाहरण हमारा अपना है।\nसच बताना, अभी तुम्हारी लगाम किसके हाथ में है? 👇",
  "hashtags": ["#kathaupanishad", "#upanishad", "#nachiketa", "#screentime", "#itihasuntold", "#reels"]},
  "pinned_comment": "रथ का उदाहरण कठ उपनिषद 1.3.3 से 1.3.9 में है। वहाँ रथ का मालिक आत्मा को कहा गया है, हमने आसान भाषा में \"तुम\" कहा। फ़ोन वाली बात हमारी अपनी है, उपनिषद की नहीं। अब सच बताना: तुम्हारी लगाम किसके हाथ में है, तुम्हारे या फ़ोन के?"},
 "upload_settings": {"YouTube": "Shorts, Education, not made for kids, altered content: YES (AI narrator voice). Post after Upanishads #2, on its own day, before 23:00 IST (17:30 UK).", "Instagram": "AI info label ON, pin the comment."},
 "en": {"youtube": {"title": en['title'],
  "description": "You picked up your phone for five minutes, and an hour was gone. The Katha Upanishad has an old answer: the picture of a chariot.\n\nBody = the chariot\nSenses = the horses\nIntellect = the driver\nMind = the reins\nAnd you own the chariot.\n\nSources\nKatha Upanishad 1.1.20 to 1.1.27 (the third wish)\nKatha Upanishad 1.3.3 to 1.3.9 (the chariot)\n\nThe phone and the reels are our own example. We show Yama only as a figure of light. AI voice.\n\nUpanishads #3.",
  "hashtags": ["#kathaupanishad", "#upanishads", "#nachiketa", "#focus", "#screentime", "#itihasuntold", "#shorts"]},
  "instagram": {"description": "How do 5 minutes of phone become 1 hour? 📱\nKatha Upanishad 1.3.3 to 1.3.9: your body is a chariot, your senses are the horses, your intellect is the driver, and your mind is the reins.\nThe phone is our own example.\nBe honest: who's holding your reins right now? 👇",
  "hashtags": ["#kathaupanishad", "#upanishads", "#nachiketa", "#screentime", "#itihasuntold", "#reels"]},
  "pinned_comment": "The chariot is in Katha Upanishad 1.3.3 to 1.3.9. There, the owner of the chariot is the Self (atman); we put it simply as \"you\". The phone is our own example, not the Upanishad's. So, honestly: who's holding your reins, you or your phone?"}}
json.dump(M, open('meta.json', 'w'), ensure_ascii=False, indent=1)
for k, n in (('hi', 'Hindi'), ('en', 'English')):
    y, i = M[k]['youtube'], M[k]['instagram']
    open(f'POST-{n}.txt', 'w').write(f"YOUTUBE TITLE\n{y['title']}\n\nYOUTUBE DESCRIPTION\n{y['description']}\n\n{' '.join(y['hashtags'])}\n\nINSTAGRAM CAPTION\n{i['description']}\n\n{' '.join(i['hashtags'])}\n\nPINNED COMMENT\n{M[k]['pinned_comment']}\n\nSETTINGS\nYouTube: {M['upload_settings']['YouTube']}\nInstagram: {M['upload_settings']['Instagram']}\n")
    assert len(y['title']) <= 100, len(y['title']); print(n, len(y['title']))
