# Upload plan, 13 Dec 2026 to 1 Jan 2027 (both channels)

Written 12 Dec 2026. Times are UK (GMT in December) and IST (UK + 5:30). Nothing is posted without the owner's go-ahead.

## Where things stand (read-only API pull, 12 Dec; `research/analytics/2026-12-12.json`)

- **No post on any channel since 27 Nov** (15 days).
- **Itihas, both YouTube channels:** Shorts that got past the first test pool sit at about 1.0-2.2k views (Shabari HI 2,226; Jatayu EN 1,603). The ones that stalled are at 7-56. The four long-forms have 7-505 views.
- **Itihas, Instagram:** a steady 1.2-1.75k per Reel. Lakshman Rekha reached 9.1k.
- **Tapri:** 3 subscribers on YouTube.
  - UPI, GTA and Flow got about 0.9-1.2k on YouTube. Views, RAM and Sliding Window got 13-51.
  - Bigg Boss (110 s) got 262 views at 23% viewed.
  - On Instagram most Reels get about 150; UPI and Bigg Boss got about 1.5k.
- **Shares are about 0 almost everywhere.** The sends rule (playbook item 7) addresses this.
- **Ready to post, already in Drive:**
  - Itihas Day 6 Ahalya (HI + EN).
  - Itihas Day 7 Sushen (HI v3 voice Q + EN).
  - Tapri ep09 AI Plus, YouTube cut. Instagram has had it since 25 Nov; it is not on the YouTube channel.
- **Housekeeping for the owner in YouTube Studio:**
  - Fix two live titles. The English channel's Day 4 Short starts "· Day 4. Kya Lakshman…" (a Hindi title on the English channel). Tapri GTA "5 cheezein" repeats "6 aaj raat: story se".
  - Decide on two private leftovers: "ep04 gta final" and the private Hindi copy of long-form #1 on the English channel.

## Calendar

Slots: Itihas at **19:00 IST (13:30 UK)**, Tapri at **19:30 IST (14:00 UK)**. The two brands are separate channels, so 30 minutes apart is fine, and no channel gets two posts within an hour. Itihas always posts before 23:00 IST.

| Date | Itihas (HI + EN channels, IG) | Tapri (YouTube + IG) | Status |
|---|---|---|---|
| Sun 13 Dec | **Day 6 Ahalya**: "patthar nahi bani" + the feet reversal | **ep09 AI Plus**, YouTube only (it is already on IG). 63 s with the song, so upload private first and read Checks. The offer runs to 31 Dec; I re-check Google's page before posting. | Ready |
| Mon 14 Dec | **Vivah Panchami special** (Ram-Sita wedding day): what Valmiki says about the bow and the "swayamvar" (research gate below) | none | Stretch: build Sat-Mon. If it hasn't passed the gates by 12:00 UK Mon, post Day 7 instead |
| Tue 15 Dec | **Day 7 Sushen** (or the special, whichever is left) | none | Ready |
| Wed 16 Dec | none | **ep11: "Scam mein paise gaye? 1 Jan 2027 se RBI ka naya rule"**: fraud compensation for transactions from 1 Jan 2027. Source: the RBI circular only | Build Mon-Wed |
| Thu 17 Dec | **Day 8** (candidates below; scout first) | none | Research Sat-Mon |
| Fri 18 Dec | none | **ep12: "ITR bhoolna mat: belated return ki last date 31 Dec"**: belated return due 31 Dec 2026; revised returns after 31 Dec pay the s.234-I fee. Sources: incometax.gov.in and CBDT only | Build Wed-Fri |
| Sun 20 Dec | **Gita Jayanti special** (owner decision: Mahabharata, BORI critical edition, Bhishma Parva). If not approved: Day 9 | none | Owner decision |
| Mon 21 Dec | none | **ep13: "1 Jan se WhatsApp SIM ke bina band?"**: SIM-binding rule for messaging apps. Only if the DoT notification is found; otherwise swap to HDFC ending UPI SMS alerts at ₹500 and below from 1 Jan (HDFC's own notice) | Verify source first |
| Wed 23 Dec | **Day 9 / Day 10** | none | none |
| Thu 24 Dec | none | **ep14**: practical how-to (pick after the 48 h numbers for ep11/ep12) | none |
| Sun 27 Dec | **Long-form #4: "Valmiki Check 1-7"** compilation (HI + EN, about 7 min, chapters). Cheap: reuses the Shorts. Set it as the Related video on every Short | none | Owner decision |
| Tue 29 Dec | **Day 10 / 11** | none | none |
| Fri 1 Jan 2027 | none | **ep15: "Aaj se badle 3 rule"** (RBI fraud, SIM binding, SMS alerts), posted the same day, 18:30 IST (13:00 UK) | Reuses ep11/ep13 assets |

Cadence: Itihas 3 a week, Tapri 2-3 a week. Kaggle allows 2 GPU sessions, so one show's voice runs while the other show renders. Every video passes `final_gates.py` (now including the `picture` and `meta` gates), the retention gate, and the 2 fps by-eye check. `node studio/snapshot.mjs` runs at every session start, so the 48 h numbers feed the next pick.

## Itihas topic candidates (research gate: two sources per claim, official-API scout for saturation)

| Candidate | The widely held version | What to verify in Valmiki | Sensitivity |
|---|---|---|---|
| **Vivah Panchami: Sita's "swayamvar"** | A swayamvar hall of kings, with Ravana among them | Bala Kanda 66-67: Janaka's bow condition (वीर्यशुल्का), the earlier kings, Ram breaking the bow. Is the word "swayamvar" used for Sita? Where Ravana-at-the-swayamvar comes from (later plays) | Medium (Sita): neutral hook + verse card |
| Kaikeyi's two boons | Kaikeyi put her finger in the chariot axle | Ayodhya 2.9: the Shambara war; what Kaikeyi actually did | Low |
| Lanka burns, the grove survives | Hanuman burnt all of Lanka | Sundara 5.54-55: Hanuman's fear for Sita and how he learns she is safe | Low |
| Pushpaka vimana | "Ravan ka vimaan" | Who owned it first, and where it goes after the war | Low |

The flagged sensitive ones (Sita's abduction details, Agni Pariksha, food questions) stay off the list. Each pick still goes through the scout (`studio/ytsearch.mjs`), the claims table and Hindi lint and review before voicing.

## Owner decisions needed

1. A go-ahead for each post, with times.
2. The Vivah Panchami special for Mon 14 Dec: build it, yes or no.
3. Gita Jayanti on 20 Dec: does a one-off Mahabharata Short fit Itihas's Valmiki-only rule?
4. The long-form #4 compilation on 27 Dec.
5. Scheduled private uploads later. This needs the Google OAuth app moved to "In production" (Testing tokens expire every 7 days) plus an upload scope.

Sources for dates and Tapri topics (secondary, re-check against the official pages before scripting):
- Vivah Panchami 14 Dec: hindutone.com, haindavam.org.
- Gita Jayanti 20 Dec: prokerala.com, hindutone.com.
- ITR 31 Dec and s.234-I: taxaj.com, careerindia.com, business-standard.com.
- RBI fraud rules, SIM binding and HDFC SMS: thefederal.com, deccanherald.com, freepressjournal.in.
