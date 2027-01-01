# Itihas Untold: Hindi narration style guide

The Hindi channel is narrated in **spoken Hindi by a storyteller talking to a friend** (तुम), not in English translated line by line. Write the Hindi first; the English version is a separate script with its own rhythm.

## The gate (every episode, before any voice render)
1. `python tools/hindi_lint.py <proj>/hi`: rule checks. **FAIL blocks the render.** WARN means read the line again.
2. `python tools/hindi_review.py <proj>/hi`: native-Hindi review by Gemini (free, on the AI Pro sign-in). It scores each line 1–5 and suggests a rewrite. **The gate is mean ≥ 4.0 with no line ≤ 2.**
   - Apply the rewrites that keep the facts, then re-lint.
   - **Stop after 2–3 rounds.** The reviewer sometimes flip-flops: it suggested "दाँत क्यों नहीं लगाए" in round 1 and called it a calque in round 2. After that, a person decides.
3. Only then push the lines to Kaggle. (Day 2 had to be re-rendered twice because we skipped this.)
4. Every new mistake a person catches goes into `tools/hindi_calques.json`, so the linter learns it.

## Rules, with real before/after examples from Day 2
| Rule | ✗ Translated | ✓ Spoken Hindi |
|---|---|---|
| Yes/no questions start with **क्या** (titles too) | राम ने शबरी के जूठे बेर खाए थे? | **क्या** राम ने शबरी के जूठे बेर खाए थे? |
| Keep the particles **तो / ही / कि / ये है** | ये सबको पता है। … ये बात नहीं है। | ये **तो** सबको पता है। … ये बात है **ही** नहीं। |
| Reported speech takes **कि** | गीता प्रेस ने खुद लिखा था, राम ने… | गीता प्रेस ने खुद लिखा था **कि** राम ने… |
| No telegraphic beats copied from English | ना बेर, ना चखना। | न बेर का ज़िक्र है, न चखने का। |
| No translated metaphors | सबसे पुराना बीज… | इसका पहला ज़िक्र… में मिलता है। |
| Say the full name the way people say it | वाल्मीकि में… / तुलसीदास में… | वाल्मीकि **रामायण** में… / **रामचरितमानस** में… |
| Devotional and idiomatic verbs | राम को देखकर… / अग्नि में उतरकर | राम के **दर्शन** करके… / अग्नि में **प्रवेश** करके |
| Verbs need their object | शबरी ने सत्कार किया | शबरी ने **उनका** सत्कार किया |
| Agreement follows the noun (आम = plural) | अच्छे थे तो दाँत क्यों नहीं लगाया? | अगर अच्छे थे तो दाँत के निशान क्यों नहीं हैं? |
| CTA in natural words | एक या दो, कमेंट में बताओ। | कमेंट में एक या दो **लिखकर** बताओ। |
| One register: **तुम** for the narrator | mixing बताओ and बताइए | तुम throughout; आप only inside a character's quote (mark it « ») |
| Numbers as words, not digits | 1988 | अस्सी के दशक / सोलहवीं सदी |
| Plain Hindi over English words written in Devanagari | लाइन, ट्विस्ट, वर्ज़न | बात, मोड़, रूप (टीवी is fine: everyone says it) |

## Length
Natural Hindi runs about 10–25% longer than the English. Accept it: **a few extra seconds beat a translated feel**. If a Short gets too long, cut a whole beat. Don't strip particles to save time.

## Captions
Latin Hinglish captions mirror the Hindi word for word (the same word count; `|` for chunk breaks, `*` gold, `^` red). They follow the spoken Hindi, not the English.
