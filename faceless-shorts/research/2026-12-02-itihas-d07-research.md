# Itihas Day 7 research gate: "Sushen Vaidya, Lanka's doctor? Not in Valmiki." (Valmiki Check #7, pulled 2 Dec 2026, UK time)

**How this was checked, and the gaps.** As on Day 6, this cloud can't reach the primary-text hosts: curl and WebFetch were refused for valmiki.iitk.ac.in,
valmikiramayan.net, sanskritdocuments.org, wisdomlib, wikipedia, archive.org, gretil, sacred-texts, vedapath.app, ramcharit.in and thetvdb.com. So every quote
below comes from free WebSearch results, each matched in at least two independent hits, plus our own earlier verified notes (`itihas-long02-indrajit/research/sources.md`,
20 Nov). I did NOT open the verse pages myself. No Firecrawl or paid tools. yt-dlp is blocked, so no openings were measured (scout ran with `--top 0`).
**Before the script is locked (10 min on the iPad):** open IITK/valmikiramayan.net Yuddha 6.100-101 and Kishkindha 4.42, and the Gita Press Manas Lanka Kand
around Doha 54-55 (the Tulsidas line in C8 is from memory plus secondary hits, not a fetched text).

## 0. The three candidates, and why none of them as briefed
| Cand. | Valmiki verdict | Competitor saturation (YouTube Data API, Shorts, last 730 d) | Verdict |
|---|---|---|---|
| (a) Ram Setu "राम" stones | Nala builds it (Yuddha 6.22). No name on stones found in any source; the written-name story has no text we can cite twice (Tulsidas gives Nala-Nila a sage's boon instead). | **Vivek Trivedi (90.2k) "रामसेतु बिना राम नाम लिखे कैसे तैरता रहा? 😱" 25 Nov, 182k in 7 days** (same rival as Day 6); Vedic Variable 7 Nov 210k; Aryan "What Valmiki Really Says About Ram Setu" 16 Nov 250k; Rahul Malodia "Did Stones Float in Valmiki?" 5 Nov 128k. Also a live political topic. | Reject: done, weakly sourceable |
| (b) Lakshman shakti / mountain twice | Solid (Ravana's spear 6.100; mountain 6.74 + 6.101; CE 6.88-89) | **Vivek Trivedi "लक्ष्मण को घायल करने वाला असली योद्धा कौन था? 😲" 26 Nov, 218k in 6 days** (desc: Ravana's shakti + "दो बार हिमालय"); FaithvsFact "It was Ravan who struck Lakshman" 30 Oct 100k; Vedic Variable "Valmiki Says It Came Twice" 25 Oct 132k; Puranic Storyteller 45k; AgesofGods 42k; Kahani By Manav "Meghnath Nahi… RAVAN Tha?!" 31k; Akshmatra "Sanjeevani 2 Baar" 30 Nov. | "Ravan not Meghnad" and "twice" are taken. Keep the scene, change the twist (below) |
| (c) Navel amrit | Brahmastra into the heart (6.108); amrit is Tulsidas | 8+ Valmiki busts since Oct: Youngndharmic 375k, Manthan 128k, Purana Untold 116k, Chaturyuga, Vaidik Dhara, MythvsTruth, Naimishvan, Tech Detective "श्रीराम ने रावण की नाभि में तीर नहीं मारा था!" | Reject: saturated |

**Pick: same scene as (b), new twist: Sushen Vaidya.** The image everyone holds (Tulsidas, TV Ep 68, hundreds of Ramleela clips): Lakshman falls, the cure is
in enemy territory, Hanuman flies to Lanka and carries back *Ravan's royal physician* Sushen (in Tulsidas, house and all). **In Valmiki, Sushena is not from Lanka
at all. He is a vanara: Tara's father, a troop-leader in Rama's own army, posted at Lanka's western gate. Nobody went to fetch him; he was already on the
battlefield.** Famous TV scene + famous name in the title (सुषेण वैद्य) + a clean reversal (enemy's doctor → our own monkey general), with no deity-morality
question. Not taken: of 71 Sushen Shorts found, every big one (100k-475k, Jul-Nov 2026) tells the Lanka/house version; none has this flip in its title (§2).

## 1. Claims table (vulgate = valmikiramayan.net/IITK numbering; Gita Press/vedapath is +1 in late Yuddha; CE = Baroda Critical Edition)
| # | Claim | Source 1 | Source 2 | Conf. |
|---|---|---|---|---|
| C1 | In Valmiki the spear that fells Lakshmana (the "shakti" scene) is **Ravana's**, a spear made by Maya, thrown after Lakshmana shields Vibhishana from Ravana's spears | Vulgate **6.100** (Gita Press 6.101; CE 6.88): valmikiramayan.net / sanskritdocuments sarga 100 summary: "That spear fell on the bosom of Lakshmana and made him unconscious"; Sanskrit names the weapon Maya-made | Green Message summary of 6.100 (Ravana's spear at Vibhishana, Lakshmana breaks it, then is struck); our 20 Nov notes ("Ravana's spear fells Lakshmana again… 6.101", HSE 16660) | High |
| C2 | Rama turns to **Sushena**, who says Lakshmana is not dead and sends Hanuman to the herb mountain Jambavan had described (Mahodaya, "Oshadhi"), for **vishalyakarani, savarnyakarani, sanjivakarani, sandhani** | Vulgate **6.101** (vedapath **6.102**): valmikiramayan.net prose: Sushena sends Hanuma to "Oushadhi (Mahodaya)"; sanskritdocuments 101 summary lists the herbs | **CE 6.89** (sanskritdocuments mirror `6_yuddhakanda_89`, = sacred-texts rys6089): Rama "सुषेणं वाक्यमब्रवीत्"; the herb scene sits in this sarga. Second trip is in the CE, not a vulgate add-on | High |
| C3 | Hanuman can't tell the herbs apart, so he breaks off the peak and brings it | 6.101 (prose: "failing to identify the herbs there, carries the mountain-peak itself") | Mackenzie 1913, *Indian Myth and Legend* p. 421: "tore up the mountain, and carrying it in his hand returned" | High |
| C4 | **Sushena, "best of vanaras", crushes the herb and gives it through Lakshmana's nose**: "…तामोषधिं वानरोत्तमः। लक्ष्मणस्य ददौ नस्तः सुषेणः सुमहाद्युतिः" | vedapath **6.102.37** (tr. "the foremost of the Vanaras… crushed the herbs and dropped the extract into Lakshmana's nose") | CE 6.89, last verse (sanskritdocuments mirror, same 2nd line verbatim); valmikiramayan.net prose 101: "Sushena the excellent of monkeys" | High (2nd line) · Medium (exact 1st line) |
| C5 | **Sushena is Tara's father** (Tara = Vali's queen), a troop-leader of Sugriva | Kishkindha **CE 4.41.2 / vulgate 4.42.2**: "तारायाः पितरं राजा श्वशुरं भीमविक्रमम्" (enjoylearningsanskrit 4.41.2: Sugriva summons Sushena, "a troop commander who is Tara's father") | Vali on Tara, **vulgate 4.22.13**: "सुषेणदुहिता चेयम्…" ("this daughter of Sushena", vedapath 4.22.13) | High |
| C6 | At the siege he stands with Rama's army at **Lanka's western gate** | **CE 6.32.19 / vulgate 6.42.26**: "Sushena, the father of Tara… with [a host of] monkeys surrounded the western gate" (wisdomlib Sanskrit; vedapath 6.42.26) | Hindi summary hit of the same verse ("पश्चिमी द्वार पर साठ करोड़ योद्धाओं के साथ"); 6.74 lists Sushena among the vanara leaders lying wounded on the field | High |
| C7 | Valmiki calls him a vanara by birth: "वरुणो जनयामास सुषेणं नाम वानरम्" | Bala **1.17.15** (vulgate; sanskritdocuments balasans17/balaroman17) | Shastri tr. (wisdomlib): "Varuna begat Suchena"; Wikipedia "Vanara" list: Sushena, son of Varuna | High (vulgate) · CE number not checked |
| C8 | **Tulsidas**: Meghnad hurls the shakti; Jambavan says the vaidya Sushen *lives in Lanka*; Hanuman takes a small form and brings him **with his house**: "जामवंत कह बैद सुषेना। लंकाँ रहइ को पठई लेना॥ धरि लघु रूप गयउ हनुमंता। आनेउ भवन समेत तुरंता॥" | Ramcharitmanas, Lanka Kand, chaupai before Doha 55 (Gita Press). Text from memory; search snippets didn't reach it | Our 20 Nov notes (webdunia, manassatsang): "Meghnad throws the virghatini Shakti… Sushen, Hanuman, Sanjeevani"; 40+ Hindi Shorts titled "लंका से वैद्य सुषेण को घर समेत उठा लाए" | **Medium: verify wording + doha no.** |
| C9 | **TV, Ramanand Sagar *Ramayan* (1987)**: Ep 67 "लक्ष्मण मेघनाद युद्ध। लक्ष्मण शक्ति।" · **Ep 68 "हनुमान का सुषेण वैद्य को लाना। संजीवनी बूटी लेने हिमालय पर्वत जाना।"** · Ep 69 "हनुमान द्वारा द्रोणागिरी पर्वत को उठा लाना" | Tilak official uploads (titles via Data API): EP 67 Q9AziuETNPQ, **EP 68 1BheRFttLwI (37 min)**, EP 69 oPZ4q9wI66c | Episode guides (thetvdb/episoderatings, Ep 68 "Sushen Vaidya"): "As suggested by Bibhishan, Hanuman flies to Lanka and carries Sushen Vaidya, **the royal physician**, on his back"; BollywoodLife update (15 Apr 2020 rerun): "Vibhishan suggests to bring Vaidya from Lanka" | High (eps + Lankan physician) · house in TV: unverified |

**Recension verdict.** Sushena-as-vanara is in the vulgate (Bala 1.17, Kishkindha 4.22/4.42, Yuddha 6.42/6.101) *and* in the Critical Edition (4.41.2, 6.32.19,
6.89), which is built from northern and southern manuscripts. No source of any kind puts a Lankan physician in any Valmiki recension; the Lankan Sushen appears only
in Tulsidas-based tellings and the TV show. Not checked directly: Gorresio's Bengal text and the CE apparatus. Unlike Day 5 (Griffith himself flagged the Bengal
kick), nothing points to a variant here. Two loose ends, both harmless if kept off screen: (1) the Mahabharata/other lists give "Sushena son of Dharma" (so don't
lean on the Varuna birth line beyond "Valmiki calls him a vanara"); (2) the CE puts the shakti/mountain at 6.88-89, vulgate 6.100-101, Gita Press 6.101-102.
Screen label: "Valmiki Yuddha 6.101 (Gita Press 6.102) · Critical Edition 6.89 · Kishkindha 4.42.2".

**Where the Lankan doctor likely came from (our reading, not a sourced claim):** Tulsidas moves the healer to Lanka, and the TV show (Ep 68) and Ramleela follow
him; folk add-ons go further (165k Short: "लक्ष्मण की जान बचाने वाले वैद्य को रावण ने मृत्युदंड क्यों दिया?"). Don't name an "inventor" (see Do not say).

## 2. Competitor scout (YouTube Data API via Studio read-only token, NODE_USE_ENV_PROXY=1, Shorts ≤180 s, last 730 days)
Files: `research/scout/2026-12-02-d07-{sushena,sanjeevani,setu,navel}/` (report.md + scout.json; 71 / 170 / 94 / 46 Shorts). No clips or sheet (yt-dlp blocked).

| # | Title (short) | Views | Len | Channel (subs) · posted |
|---|---|---|---|---|
| 1 | 😱🚩 जब हनुमान जी सुषेण वैद्य को ही उठा लाए! | 475,360 | 47 s | Dharm ka darpan (49.5k) · 12 Sep |
| 2 | सुषेण वैद्य को घर समेत उठा लिया हनुमानजी ने | 421,842 | 11 s | Dharmikkatha (787) · 21 Jul · 536x |
| 3 | सुषेण वैद्य के द्वारा संजीवनी बूटी लाने का परामर्श (AI) | 308,138 | 179 s | AVD Vlogs (218k) · 9 Aug |
| 4 | हनुमान जी लंका से वैद्य सुषेण को उठा लाए! | 304,594 | 38 s | Bhakti Canvas (3.1k) · 7 Nov · 99x |
| 5 | जब लक्ष्मण जी मूर्छित हुए तब हनुमानजी लंका से वैद्य सुषेण को घर समेत उठा लाए | 255,658 | 16 s | sanjana kumari (2.1k) · **25 Nov** |
| 6 | लक्ष्मण की जान बचाने वाले वैद्य को रावण ने मृत्युदंड क्यों दिया? 😱 | 164,719 | 23 s | ShonaTannu (92k) · 15 Oct |
| 7 | 🚩 लक्ष्मण के प्राण बचाने हनुमान जी उठा लाए सुषेण वैद्य का पूरा घर! | 89,200 | 50 s | laxman Ai official (156k) · 29 Aug |
| 8 | राजवैद्य सुषेण जी का संपूर्ण जीवन परिचय | 81,974 | 6 s | studygk3.0 (79.9k) · 17 Nov |
| 9 | आखिर कहाँ गायब हो गए लक्ष्मण को बचाने वाले सुषेण वैद्य ❓😨 ft Akshat Gupta | 25,996 | 28 s | The Podcast Show (777k) · Feb 2025 |
| 10 | क्या सच में हनुमान जी पूरा घर उठा लाए थे?😱 | 1,889 | 11 s | bhakti with neha (2.5k) · Jul |

Also in the wider Sanjeevani set: TV-clip uploads of the scene ("संजीवनी पर्वत उठाए पवनपुत्र" 1.06M AI BTS; Ramleela "LAKSHMAN SHAKTI BAAN" 1.83M), and the
Valmiki busts listed under (b) in §0. Small "who was Sushen?" posts exist (Noni Tv "सुषेण कौन थे !" 2.6k, 2025; "कौन थे वो वैद्य…" 1.8k) but titles don't say vanara/Tara.

**Has our exact angle been done? Not in any title or description we can see.** Risk: Vivek Trivedi's 26 Nov Short (158 s, 218k) covers this same battle and *may*
mention Sushena in passing (no transcript; Firecrawl off-limits). Even so, the Lankan-doctor myth is being re-posted right now (25 Nov 256k, 7 Nov 305k), so
the feed has fresh demand for the scene and no one owns the flip.

**3 findings for our opening and title**
1. **Open on the house in the sky.** The biggest Sushen Shorts are 11-50 s and all show the same frame: Hanuman flying with the vaidya (often his house). Build it
   in our rig (Hanuman flying with a small house; no TV footage), freeze ~1.5 s with the stamp "TV 1987 · Ep 68 / Tulsidas", then: "वाल्मीकि में सुषेण लंका से आए ही नहीं."
2. **Title with the name + a question**: HI "सुषेण वैद्य लंका के थे? वाल्मीकि में वो वानर थे 😱" / EN "Sushen Vaidya Was Never Ravan's Doctor (Valmiki)".
   Names in titles earn search views (Kumbhakarna 481 search views); 😱 is on almost every winning Hindi title.
3. **Proof device: a 3-row card "Who is Sushena?"**: Kishkindha 4.42.2 "तारा के पिता" → Yuddha 6.42.26 "पश्चिमी द्वार पर, राम की सेना में" → Yuddha 6.101
   "वानरोत्तम सुषेण" crushing the herb into Lakshman's nose. Then the loop/question: "तुम्हें किसने बताया था कि सुषेण लंका के वैद्य थे?" Keep 45-55 s.

## 3. Safe script facts (each sourced above; show the edition on screen)
- In Valmiki, the spear that fells Lakshmana in this scene is Ravana's, thrown after Lakshmana protects Vibhishana (Yuddha 6.100; Gita Press 6.101; CE 6.88). One line only: rivals have done it.
- Rama turns to Sushena, who says Lakshmana is still alive (6.101).
- Sushena sends Hanuman to the herb mountain for four herbs: vishalyakarani, savarnyakarani, sanjivakarani, sandhani (6.101; CE 6.89).
- Hanuman can't tell which herb is which, so he brings the whole peak (6.101). This part of the popular story IS in Valmiki.
- Sushena crushes the herb and gives it to Lakshmana through the nose: "लक्ष्मणस्य ददौ नस्तः सुषेणः सुमहाद्युतिः" (6.101 / Gita Press 6.102.37 / CE 6.89).
- Valmiki calls Sushena a vanara born of Varuna (Bala 1.17.15), and translations of the nose verse call him "the excellent of monkeys" (put "वानरोत्तम" on screen only after the iPad check, C4).
- Sushena is Tara's father: Sugriva sends "तारायाः पितरं… सुषेणम्" to search the west (Kishkindha 4.42.2; CE 4.41.2); Vali calls Tara "सुषेणदुहिता" (4.22.13).
- At Lanka, Sushena guards the western gate with Rama's army (Yuddha 6.42.26; CE 6.32.19). He was already there; nobody had to fetch him.
- In the Ramcharitmanas (Lanka Kand, near Doha 55, after verification), Sushen lives in Lanka and Hanuman brings him with his house. Ramanand Sagar's Ramayan, Ep 68 ("हनुमान का सुषेण वैद्य को लाना"), shows Hanuman fetching Sushen, "the royal physician", from Lanka on Vibhishan's advice.
- Hanuman flew for a herb mountain twice in Valmiki (6.74 after Indrajit's Brahmastra; 6.101 for Lakshmana). Mention at most as a tag.

## 4. Do not say
- "Sushen was a doctor of Ravan / defected from Lanka" in any Valmiki framing; "Ravan punished Sushen" (folk, no text).
- "Hanuman never lifted a mountain" or "the herb-mountain is a myth": both trips are in Valmiki (6.74, 6.101) and the CE.
- "The herbs hid from him" for the Lakshmana trip: the hiding is the first trip (6.74, after the Brahmastra). On 6.101 he simply can't identify them.
- "Dronagiri" as Valmiki's name for the carried mountain (6.101: Mahodaya/"Oshadhi"; the name Dronagiri is TV/later). Avoid "Gandhamadana" too.
- "Sanjeevani isn't in Valmiki": mrtasanjivani (6.74) and sanjivakarani (6.101) are both there.
- "Tulsidas / Ramanand Sagar invented the Lankan doctor": say "Valmiki doesn't have it". We haven't dated its first appearance.
- "In the TV show Hanuman brought the house" until someone scrubs Ep 68 (synopses say "on his back"); "house" is safe only attributed to Tulsidas, after C8 is verified.
- "Sugriva's father-in-law" without context (श्वशुर in 4.42.2 involves the Tara-Sugriva marriage; keep to "Tara's father, Vali's queen's father"). No marriage talk.
- Exact verse numbers without an edition label (vulgate 6.101 = Gita Press 6.102 = CE 6.89; Kishkindha vulgate 4.42 = CE 4.41).
- Any TV/film footage in the animation; Hanuman/Rama per our kit rules (deities as light, no drawn deity faces).

## 5. TV episode: where the scene is
- **Sagar *Ramayan* Ep 68** = Internet Archive `dli.ramayan.ep.68` (Tilak YouTube 1BheRFttLwI, 2,228 s ≈ 37 min). Ep 67 (shakti by Meghnad) = `dli.ramayan.ep.67`;
  Ep 69 (Dronagiri carried) = `dli.ramayan.ep.69`. One guide lists the shakti under 66; Tilak's own titles say 67, and Day 6's ep.05 matched Tilak numbering.
- Position (from synopsis order only, not watched): Vibhishan's advice → Hanuman flies to Lanka, carries Sushen back → diagnosis "Sanjeevani before sunrise" →
  Hanuman leaves → lake / Kalnemi. So the Sushen fetch is in the **first third** (after the recap and title song); scrub ~2:00-12:00 first. Tilak also has
  a 9.6-min clip "रामायण कथा | हनुमान जी वैद्य सुषेण को लाए लंका से" (blsTJkDuyO4) cut from it. Content ID: credit on screen, ≤5-6 s, as on Day 6.
