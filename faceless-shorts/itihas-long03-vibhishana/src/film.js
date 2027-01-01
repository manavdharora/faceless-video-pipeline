// "Was Vibhishana a Traitor? The Valmiki Check" shot list (research/brief.md). One list serves EN and HI: shots are anchored
// to phrases in the narration (A(key) = time the phrase is spoken). Valmiki = colour stages; later tellings = shadow screen.
// Rama and Lakshmana are divine (light form, no drawn face) via cast.js.
import * as A_ from './art.js';
import * as H from './hud.js';
const { W, FY, clamp, lerp, eio, hash, glow, ch, lying, sil, pose, ST, EP } = A_;

const AN = {
  court: ['In front of the whole court', 'भरी सभा में रावण'], fell: ['Vibhishan fell', 'विभीषण गिरे'], grew: ['the story most of us grew up with', 'यही कहानी तो हम सबने'],
  open: ["But open Valmiki's Ramayana", 'पर जब तुम वाल्मीकि रामायण'], crowned: ['a king crowned before the war', 'एक ऐसा राजा'], spear0: ['a spear meant for Vibhishan', 'एक ऐसा भाला'],
  funeral0: ['a funeral he refused', 'वो अंतिम संस्कार'], five: ['Today we check five things', 'आज हम विभीषण के बारे में'], sticks: ['the one charge that still sticks', 'बात करेंगे उस इल्ज़ाम'],
  council: ["Lanka's war council", 'लंका की युद्ध-सभा'], voice: ['One voice in the hall', 'एक ही आवाज़'], paints: ['He even paints the picture', 'आने वाले ख़तरे से आगाह'],
  mythili: ['give Mythili back to Ram', 'मैथिली को राम को लौटा दो'], thatv: ['That voice is Vibhishan', 'ये आवाज़ है विभीषण की'], answer: ["Ravan's answer, in Valmiki", 'रावण हाथ नहीं उठाता'],
  curse: ['A curse upon you', 'धिक्कार है तुझ पर'], rises: ['rises into the sky', 'आकाश में उड़ जाते हैं'], where: ['So where does the kick come from', 'तो फिर लात की बात'],
  manas: ['In the Ramcharitmanas', 'रामचरितमानस में रावण सचमुच'], clasps: ['clasps his brother', 'बार-बार भाई के पैर'], griffith: ['One honest footnote', 'यहाँ एक सच्ची बात'],
  bengal: ['the Bengal recension', 'बंगाल पाठ कहते हैं'], standard: ['So in the standard text', 'यानी जो पाठ भारत में'], chooses: ['He chooses to leave', 'उन्होंने ख़ुद जाने'],
  sc1: ['Scorecard, check one', 'पहली कसौटी का नतीजा'],
  stops: ['stops in the sky above', 'शिविर के ऊपर आकाश में'], refuge: ['I have come for refuge', 'मैं शरण माँगने आया हूँ'], sugriv1: ['The first to answer is Sugriv', 'सबसे पहले जवाब देते हैं'],
  kill: ['Kill him, along with', 'इसे इसके मंत्रियों समेत'], others: ['Others in the council urge', 'सभा में बाक़ी लोग'], hanuman: ['Only Hanuman speaks', 'सिर्फ़ हनुमान उनके पक्ष'],
  sense: ['His coming here makes sense', 'ऐसे में इनका यहाँ आना'], sugriv2: ['Sugriv tries one more', 'सुग्रीव एक और तर्क'], reply: ["Ram's reply is gentle", 'राम का जवाब नरम'],
  bharat: ['Not all brothers are like Bharat', 'सारे भाई भरत जैसे'], vow: ['And then the vow', 'और फिर आता है वो वचन'], whoever: ['Whoever comes to me', 'जो एक बार भी मेरी शरण'],
  bring: ['Bring him here, Sugriv', 'उसे ले आओ, सुग्रीव'], sc2: ['Check two: the spy', 'दूसरी कसौटी का नतीजा'],
  tv: ['the famous TV scene', 'टीवी का मशहूर धारावाहिक'], feet: ["falls at Ram's feet", 'राम के चरणों में गिर'], promises: ['Ram promises to kill Ravan', 'राम वचन देते हैं'],
  water: ['bring water from the sea', 'समुद्र का जल लाने'], consecrates: ['Ram consecrates Vibhishan', 'राम विभीषण का लंका के राजा'], notone: ['Not one arrow has been fired', 'अभी तक एक भी बाण'],
  stands: ['Lanka still stands', 'समुद्र के उस पार लंका'], throne: ['switched sides for the throne', 'गद्दी के लिए पाला'], offered: ['The crown was offered', 'मुकुट युद्ध से पहले मिला'],
  sc3: ['Check three: the crown', 'तीसरी कसौटी का नतीजा'],
  jump: ['Now jump to the last days', 'अब सीधे चलते हैं'], horses: ["kills Ravan's horses", 'रावण के घोड़ों को'], hurls: ['Ravan hurls a spear', 'रावण सीधे उन पर'],
  saves: ["Lakshman's arrows save him", 'लक्ष्मण के बाण उन्हें'], turns: ['Ravan turns to Lakshman', 'अब रावण लक्ष्मण की ओर'], second: ['he throws a second spear', 'वो दूसरा भाला फेंकता'],
  strikes: ['It strikes Lakshman', 'वो भाला लक्ष्मण को लगता'], indrajit: ['our Indrajit video', 'हमारा इंद्रजित वाला'], mountain: ['his second mountain', 'दूसरी बार पर्वत'],
  tookspear: ['the man Lakshman took a spear for', 'उसी के लिए लक्ष्मण ने'], sc4: ['Check four', 'चौथी कसौटी का नतीजा'],
  line: ["And then there's the line", 'और फिर आती है वो कहावत'], notfound: ["We couldn't find it in Valmiki", 'ये कहावत हमें वाल्मीकि'], folk: ["It's a folk proverb", 'ये एक लोक कहावत'],
  praise: ['the two texts most people know', 'जिन दो ग्रंथों की बातें'], parting: ['his parting words are a surrender', 'उनके आख़िरी शब्द'], resolve: ['Ram is true to his resolve', 'राम सत्यसंकल्प प्रभु'],
  blame: ["Don't blame me", 'मुझे दोष मत देना'], who: ['So who painted him', 'तो उन्हें गद्दार किसने'], dutt: ['Michael Madhusudan Dutt', 'माइकल मधुसूदन दत्त'],
  temple: ['leads Lakshman into the temple', 'लक्ष्मण को उस मंदिर'], kamban: ["In Kamban's Tamil Ramayana", 'कंबन की तमिल रामायण'], thai: ["Thailand's Ramakien", 'थाईलैंड की रामकियेन'],
  sc5: ['Check five', 'पाँचवीं कसौटी का नतीजा'],
  cleared: ['So is Vibhishan cleared', 'तो क्या विभीषण बेदाग़'], leaking: ['Leaking is another', 'घर के भेद बता देना'], ministers: ['His ministers slip into Lanka', 'उनके मंत्री चुपचाप'],
  nikumbhila: ['tells Ram\'s side about Nikumbhila', 'निकुंभिला के बारे में'], inside: ['from inside the family', 'परिवार के अंदरूनी राज़'], remember: ['Remember Sugriv', 'शुरुआत में कही सुग्रीव'],
  wrong: ["Sugriv wasn't entirely wrong", 'सुग्रीव पूरी तरह ग़लत नहीं'], weigh: ['But weigh it against the rest', 'तराज़ू पर भी तौलो'], cursedfor: ['He was cursed for it', 'इसके लिए उन्हें धिक्कार'],
  scene: ['And one more scene', 'और एक आख़िरी दृश्य'], refuses: ["he won't perform his funeral", 'अंतिम संस्कार करने से मना कर देते'], hostilities: ['Hostilities end with death', 'मृत्यु के साथ वैर'],
  forgive: ['told by Ravan\'s enemy to forgive', 'रावण को माफ़ करना'], traitor: ['Traitor? Or the only one', 'तो तुम क्या कहोगे'], comments: ['Tell us in the comments', 'कमेंट में लिखकर बताओ'],
};
const TX = {
  kick: ['The kick', 'लात'], check: ['Valmiki check', 'वाल्मीकि की कसौटी'], five: ['5 checks · 1 verse each', '5 कसौटियाँ · हर एक का श्लोक'],
  title: ['Was *Vibhishan* a traitor?', 'क्या *विभीषण* गद्दार थे?'], titleSub: ["checked against Valmiki's verses", 'वाल्मीकि के श्लोकों पर परखा हुआ'],
  notStd: ['Not in the standard text', 'प्रचलित पाठ में नहीं'], tulsi: ['Tulsidas · Ramcharitmanas', 'तुलसीदास · रामचरितमानस'], griffith: ['Griffith (1870s): Bengal recension', 'ग्रिफ़िथ (1870 का दशक): बंगाल पाठ'],
  spy: ['"A spy. Kill him."', '"जासूस है। मार डालो।"'], vow: ['Even Ravan himself', 'चाहे ख़ुद रावण हो'], before: ['Before the war', 'युद्ध से पहले'], noBridge: ['no bridge · no arrow', 'न सेतु · न बाण'],
  m2: ['Mountain 2', 'पर्वत 2'], proverb: ['घर का भेदी लंका ढाए', 'घर का भेदी लंका ढाए'], folk: ['folk proverb', 'लोक कहावत'], chalisa: ['Hanuman Chalisa', 'हनुमान चालीसा'],
  dutt: ['Michael Madhusudan Dutt · 1861', 'माइकल मधुसूदन दत्त · 1861'], kamban: ['Kamban · Tamil', 'कंबन · तमिल'], thai: ['Ramakien · Thailand', 'रामकियेन · थाईलैंड'],
  leave: ['Leaving', 'छोड़ना'], leak: ['Leaking', 'भेद देना'], nik: ['Nikumbhila', 'निकुंभिला'], q: ['Traitor? Or truth-teller?', 'गद्दार? या सच बोलने वाला?'],
  rows: [[['The kick', 'Bengal text · Tulsidas', 'not in standard'], ['"A spy, kill him"', 'Sugriv said it', 'Ram took him in'], ['King before the war', 'crowned by Ram', 'first move: Ram'], ['The spear', 'Lakshman fell', 'for Vibhishan'], ['Ghar ka bhedi', 'folk proverb', 'Dutt, 1861']],
         [['लात', 'बंगाल पाठ · तुलसीदास', 'प्रचलित पाठ में नहीं'], ['"जासूस, मार डालो"', 'सुग्रीव ने कहा', 'राम ने अपनाया'], ['युद्ध से पहले राजा', 'राम ने अभिषेक किया', 'पहला क़दम: राम'], ['भाला', 'लक्ष्मण गिरे', 'विभीषण के लिए'], ['घर का भेदी', 'लोक कहावत', 'दत्त, 1861']]],
  hdr: [['Who says it', 'Valmiki'], ['कौन कहता है', 'वाल्मीकि']],
};
const CARDS = {
  open: ['VALMIKI CHECK · Yuddha Kanda 6.16 to 6.111', 'वाल्मीकि की कसौटी · युद्ध कांड 6.16 से 6.111'], adv: ['Yuddha Kanda 6.14.3', 'युद्ध कांड 6.14.3'],
  curse: ['Yuddha Kanda 6.16.16 to 17', 'युद्ध कांड 6.16.16 से 17'], curseQ: ['"A curse upon you, disgrace of our race."', '"धिक्कार है तुझ पर, तू कुल का कलंक है।"'],
  manas: ['Ramcharitmanas, Sundar Kand, Doha 41', 'रामचरितमानस, सुंदरकांड, दोहा 41'], griffith: ['Griffith, Book VI, canto 16, note', 'ग्रिफ़िथ, खंड छह, सर्ग 16, टिप्पणी'],
  spy: ['Yuddha Kanda 6.17.28 to 29', 'युद्ध कांड 6.17.28 से 29'], han: ['Yuddha Kanda 6.17.58', 'युद्ध कांड 6.17.58'], bharat: ['Yuddha Kanda 6.18.15', 'युद्ध कांड 6.18.15'],
  vow: ['Yuddha Kanda 6.18', 'युद्ध कांड 6.18'], vowQ: ['"Even if it were Ravan himself."', '"चाहे वो ख़ुद रावण ही क्यों न हो।"'], crown: ['Yuddha Kanda 6.19.24 to 26', 'युद्ध कांड 6.19.24 से 26'],
  spear: ['Yuddha Kanda 6.100 · Griffith, canto 101', 'युद्ध कांड 6.100 · ग्रिफ़िथ, सर्ग 101'], doha: ['Ramcharitmanas, Sundar Kand, Doha 41', 'रामचरितमानस, सुंदरकांड, दोहा 41'],
  chalisa: ['Hanuman Chalisa, verse 17', 'हनुमान चालीसा, चौपाई 17'], dutt: ['Meghnad Badh Kavya, 1861 · not Valmiki', 'मेघनाद वध काव्य, 1861 · वाल्मीकि नहीं'],
  others: ['Kamban, Kumbhakarna Vadhai Padalam · Thai Ramakien', 'कंबन रामायण, कुंभकर्ण वध पडलम · थाई रामकियेन'], spies: ['Yuddha Kanda 6.37', 'युद्ध कांड 6.37'],
  nik: ['Yuddha Kanda 6.85', 'युद्ध कांड 6.85'], fun: ['Yuddha Kanda 6.109 to 6.111', 'युद्ध कांड 6.109 से 6.111'],
};

export function buildFilm(lines, lang) {
  const L = lang === 'hi' ? 1 : 0, tx = (k) => TX[k][L], cd = (k) => CARDS[k][L];
  const nz = (s) => s.normalize('NFC').replace(/़/g, '').replace(/[’‘]/g, "'").replace(/[«»]/g, '');
  const find = (key) => { const ph = nz(AN[key][L]); const l = lines.lines.find((x) => nz(x.text).includes(ph)); if (!l) throw new Error(`anchor "${key}" (${ph}) not found in ${lang}`); return [l, ph]; };
  const A = (key, off = 0) => { const [l, ph] = find(key); const fr = nz(l.text).indexOf(ph) / Math.max(1, nz(l.text).length); return l.start + fr * (l.end - l.start) + off; };
  const LE = (key, off = 0) => find(key)[0].end + off;
  const shots = [], hud = [], cues = [];
  const shot = (id, at, draw, o = {}) => shots.push({ id, at, draw, ...o });
  const cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const H2 = (fn) => hud.push(fn);
  const k = (t, a, d = 0.8) => clamp((t - a) / d);
  const KF = (...rows) => rows;
  const mixPose = (t, a, b, t0, d = 0.5) => { const u = eio(k(t, t0, d)), out = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[key], y = b[key];
    out[key] = Array.isArray(x) && Array.isArray(y) ? x.map((v, i) => lerp(v, y[i], u)) : (typeof x === 'number' && typeof y === 'number' ? lerp(x, y, u) : (u < 0.5 ? x ?? y : y ?? x)); } return out; };
  const P = A_.P;
  const card = (a, b, ref, q = '') => H2((o, t) => H.card(o, t, a, b, cd(ref), q ? cd(q) : '', { hi: !!L }));
  const verdict = (a, b, n) => H2((o, t) => H.scoreboard(o, t, a, b, Object.assign(TX.rows[L].slice(0, n), { hdr: TX.hdr[L] }), { y: 380, show: TX.rows[L].slice(0, n).map((_, i) => (i < n - 1 ? 1 : clamp((t - a - 0.5) / 0.5))) }));
  // reusable drawing bits
  const court = (g, t) => { ST.back(g, 'lanka', t); };
  const vibhFly = (g, x, y, s, t) => { glow(g, x, y - 200 * s, 260 * s, '255,214,150', 0.25); ch(g, 'vibhishana', x, y, s, t, { pose: pose('namaste', { lean: -0.05 }), hold: { far: 'mace' } }); };
  const companions = (g, x, y, s, t, face = 1) => { [-470, -290, 290, 470].forEach((dx, i) => ch(g, 'guard', x + dx * s, y + 60 * s + (i % 2) * 40 * s, s * 0.72, t + i, { face: dx < 0 ? 1 : -1, pose: P.stand })); };
  const seaWater = (g, x0, y0, x1, y1, u, t) => { if (u <= 0) return; g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) { const p = ((i / 26 + t * 0.9) % 1); if (p > u) continue; const x = lerp(x0, x1, p) + Math.sin(i * 3.1 + t * 6) * 8, y = lerp(y0, y1, p) + Math.sin(p * Math.PI) * -60;
      g.fillStyle = `rgba(150,215,255,${0.75 - p * 0.4})`; g.beginPath(); g.arc(x, y, 7 + 4 * hash(i), 0, Math.PI * 2); g.fill(); } g.restore(); };
  const spear = (g, x0, y0, x1, y1, u, col = '255,170,90') => A_.arrow(g, x0, y0, x1, y1, u, { col, len: 320 });
  const scoreBg = (g, lt, t) => { ST.back(g, 'night', t); A_.fireflies(g, t, 30); ch(g, 'vibhishana', 1640, FY, 0.85, t, { face: -1, pose: P.think, alpha: 0.55 }); g.fillStyle = 'rgba(8,6,20,0.45)'; g.fillRect(0, 0, W, 1080); };
  const skyline = (g, t) => { const hy = FY - 330; g.save(); g.fillStyle = 'rgba(60,24,40,0.92)';      // Lanka on the far shore: towers + a flickering window glow
    g.fillStyle = 'rgba(42,20,38,0.88)'; g.fillRect(980, hy - 30, 900, 50);
    for (let i = 0; i < 22; i++) { const x = 990 + i * 40 + 12 * hash(i + 5), w = 22 + 16 * hash(i), h = 30 + 120 * Math.pow(hash(i + 7), 1.5); g.fillRect(x, hy - h, w, h); g.beginPath(); g.ellipse(x + w / 2, hy - h, w * 0.62, w * 0.55, 0, Math.PI, 0); g.fill(); g.fillRect(x + w / 2 - 1.5, hy - h - w * 0.55 - 26, 3, 26); }
    g.restore(); for (let i = 0; i < 9; i++) glow(g, 1080 + i * 90, hy - 40 - 90 * hash(i + 2), 26, '255,170,90', 0.35 + 0.2 * Math.sin(t * 3 + i)); };

  // ================= HOOK =================
  shot('h1', 0, (g, lt, t) => { court(g, t); const kick = A('fell') - 0.35;
    ch(g, 'ravan', 760, FY, 1.0, t, { pose: t < kick ? P.angry : mixPose(t, pose('angry', { legN: [0.95, 0.15], lean: -0.08 }), P.angry, kick + 0.45, 0.4) });
    const fx = lerp(1060, 1240, eio(k(t, kick, 0.5))); if (t < kick + 0.3) ch(g, 'vibhishana', 1060, FY, 0.95, t, { face: -1, pose: P.talk }); else if (t < A('fell') + 1.1) lying(g, 'vibhishana', fx, FY + 10, 0.95, t, { face: -1 }); else ch(g, 'vibhishana', 1260, FY, 0.95, t, { face: 1, pose: pose('stand', { walk: 0.8 }) });
    ST.front(g, 'lanka', t); A_.embers(g, t, 45, { y0: FY + 40 }); },
    { cam: KF([0, 3.2, 720, 300], [0.85, 3.0, 730, 310], [2.4, 1.25, 960, 530], [A('fell') - 0.4, 1.25, 950, 540], [A('fell') + 0.2, 1.45, 1150, 600], [A('grew') - 0.3, 1.2, 1050, 540]), note: 'the popular story: tight on Ravan, fast pull-out (retention gate), kick, fall, walk off', lookFn: (lt) => ({ flash: Math.max(0, 0.3 - Math.abs(lt - 1.0) * 0.6) }), shake: (t) => (Math.abs(t - A('fell') + 0.3) < 0.25 ? 9 : 0), look: { thr: 0.72 } });
  H2((o, t) => H.title(o, t, A('grew'), A('open') - 0.1, tx('title'), 110, 300, { size: 92, sub: tx('titleSub') }));
  cue(A('fell') - 0.35, 'slam'); cue(A('fell'), 'boom'); cue(0, 'crackle', { len: 8 });
  shot('h2', A('open') - 0.1, (g, lt, t) => { A_.manuscript(g, t, { glowLeaf: 1, reveal: k(t, A('open'), 1.2) }); },
    { xf: 0.25, cam: KF([A('open') - 0.1, 1.6, 960, 450], [A('crowned') - 0.2, 1.05, 960, 540]), note: 'open Valmiki' });
  H2((o, t) => H.stamp(o, t, A('open') + 1.0, A('crowned') - 0.1, tx('check'), 1350, 380, { size: 58 }));
  cue(A('open') + 1.0, 'hit');
  shot('h3', A('crowned') - 0.1, (g, lt, t) => { const seg = t < A('spear0') ? 0 : t < A('funeral0') ? 1 : 2;
    if (seg === 0) { ST.back(g, 'shore', t); ch(g, 'rama', 820, FY, 0.85, t, { pose: P.bless }); ch(g, 'vibhishana', 1120, FY + 10, 0.85, t, { face: -1, pose: P.kneel }); seaWater(g, 760, FY - 380, 1120, FY - 300, k(t, A('crowned'), 0.8), t); A_.crown(g, 1120, FY - 330, 0.6, t, { roll: k(t, A('crowned') + 0.4, 0.6) }); }
    else if (seg === 1) { ST.back(g, 'battle', t); ch(g, 'vibhishana', 1280, FY, 0.85, t, { face: -1, pose: P.shock }); ch(g, 'lakshmana', 1000, FY, 0.85, t, { face: -1, pose: P.guard }); spear(g, 300, FY - 380, 1000, FY - 300, k(t, A('spear0') + 0.2, 0.7)); }
    else { ST.back(g, 'night', t); A_.altar(g, 960, FY + 10, 1.0, t, { fire: 0.2 }); ch(g, 'vibhishana', 1260, FY, 0.85, t, { face: -1, pose: P.sad }); A_.embers(g, t, 30); } },
    { xf: 0.2, cam: KF([A('crowned') - 0.1, 1.25, 960, 540], [A('five') - 0.2, 1.3, 1000, 520]), note: 'teasers: crown / spear / funeral', look: { thr: 0.86, bloom: 0.45 } });
  cue(A('spear0') + 0.2, 'whoosh'); cue(A('funeral0'), 'swell');
  shot('h4', A('five') - 0.2, (g, lt, t) => { A_.manuscript(g, t, { glowLeaf: 1 }); A_.embers(g, t, 40); },
    { xf: 0.25, cam: KF([A('five') - 0.2, 1.1, 960, 540], [A('council') - 0.3, 1.25, 960, 500]), note: 'five checks board' });
  H2((o, t) => H.kinetic(o, t, A('five') + 0.2, A('sticks') + 0.2, tx('five'), 960, 300, { size: 90 }));
  card(A('five') + 0.6, A('council') - 0.4, 'open');

  // ================= CHECK 1: THE KICK =================
  shot('k1', A('council') - 0.3, (g, lt, t) => { court(g, t); ch(g, 'ravan', 960, FY - 20, 1.05, t, { pose: P.think });
    ch(g, 'indrajit', 600, FY + 20, 0.8, t, { pose: P.stand }); ch(g, 'guard', 1380, FY + 20, 0.8, t, { face: -1, pose: P.stand }); ST.front(g, 'lanka', t); },
    { xf: 0.3, cam: KF([A('council') - 0.3, 1.15, 960, 520], [A('voice') - 0.1, 1.3, 960, 500]), note: 'Lanka war council' });
  shot('k2', A('voice') - 0.1, (g, lt, t) => { court(g, t); ch(g, 'ravan', 640, FY - 20, 1.0, t, { pose: P.think });
    ch(g, 'vibhishana', 1220, FY, 1.0, t, { face: -1, pose: t < A('paints') ? P.talk : P.point, talk: 0.6 });
    if (t > A('paints')) { g.save(); g.globalAlpha = 0.5 * k(t, A('paints'), 0.8); for (let i = 0; i < 7; i++) { g.fillStyle = '#3A2614'; g.beginPath(); g.moveTo(1500 + i * 70, FY - 40); g.lineTo(1535 + i * 70, FY - 260 - 60 * hash(i)); g.lineTo(1570 + i * 70, FY - 40); g.fill(); } g.restore(); }
    ST.front(g, 'lanka', t); },
    { cam: KF([A('voice') - 0.1, 1.3, 1100, 520], [A('paints'), 1.45, 1250, 480], [A('thatv') - 0.2, 1.35, 1150, 500]), note: 'Vibhishan: give Sita back (mountain-like monkeys)' });
  card(A('mythili') - 0.3, A('answer') - 0.2, 'adv');
  H2((o, t) => H.label(o, t, A('thatv'), A('answer') - 0.2, 'Vibhishan' === 'x' ? '' : (L ? 'विभीषण' : 'Vibhishan'), 1240, 170, { gold: true }));
  shot('k3', A('answer') - 0.2, (g, lt, t) => { court(g, t); ch(g, 'ravan', 780, FY - 10, 1.05, t, { pose: t < A('curse') ? P.think : P.angry, talk: t > A('curse') ? 0.8 : 0 });
    ch(g, 'vibhishana', 1180, FY, 1.0, t, { face: -1, pose: t < A('curse') + 0.6 ? P.stand : P.sad }); ST.front(g, 'lanka', t); },
    { cam: KF([A('answer') - 0.2, 1.3, 980, 520], [A('curse'), 1.6, 820, 430], [A('rises') - 0.2, 1.4, 1000, 500]), note: 'words only: Ravan curses' });
  card(A('curse'), A('rises') + 1.5, 'curse', 'curseQ');
  cue(A('curse'), 'slam');
  shot('k4', A('rises') - 0.2, (g, lt, t) => { ST.back(g, 'night', t); A_.fireflies(g, t, 20); const u = eio(k(t, A('rises'), 2.2)); companions(g, 960, lerp(FY, FY - 180, u), 0.9, t); vibhFly(g, 960, lerp(FY, FY - 210, u), 0.9, t); },
    { xf: 0.2, cam: KF([A('rises') - 0.2, 1.2, 960, 560], [A('where') - 0.2, 1.12, 960, 520]), note: 'rises into the sky, mace, four companions' });
  cue(A('rises'), 'riser');
  shot('k5', A('where') - 0.2, (g, lt, t) => { A_.screen(g, t, { label: '' }); const kick = A('manas') + 0.8;
    sil(g, 'ravan', 780, FY, 0.9, t, { pose: t < kick ? P.angry : mixPose(t, pose('angry', { legN: [0.9, 0.15] }), P.angry, kick + 0.5, 0.4) });
    sil(g, 'vibhishanaS', t < A('clasps') ? 1080 : 980, FY + (t > kick && t < A('clasps') ? 60 : 0), 0.9, t, { face: -1, pose: t < A('clasps') ? P.talk : P.kneel }); },
    { xf: 0.25, cam: KF([A('where') - 0.2, 1.25, 960, 540], [A('griffith') - 0.2, 1.3, 920, 560]), note: 'shadow: Tulsidas kick; clasps feet', look: { bloom: 0.6, thr: 0.75 } });
  H2((o, t) => H.label(o, t, A('manas'), A('griffith') - 0.2, tx('tulsi'), 960, 100, { align: 'center' }));
  card(A('clasps'), A('griffith') - 0.2, 'manas'); cue(A('manas') + 0.8, 'thud');
  shot('k6', A('griffith') - 0.2, (g, lt, t) => { A_.manuscript(g, t, { glowLeaf: 0.6 }); A_.diya(g, 1620, FY + 40, 0.9, t); },
    { xf: 0.25, cam: KF([A('griffith') - 0.2, 1.3, 960, 500], [A('standard') - 0.2, 1.15, 960, 540]), note: 'footnote: Bengal recension' });
  H2((o, t) => H.label(o, t, A('griffith') + 0.4, A('standard') - 0.2, tx('griffith'), 960, 170, { align: 'center', gold: true }));
  card(A('bengal'), A('standard') - 0.2, 'griffith');
  shot('k7', A('standard') - 0.2, (g, lt, t) => { ST.back(g, 'night', t); companions(g, 1180, FY - 250, 0.8, t); vibhFly(g, 1180, FY - 280, 0.8, t); A_.mist(g, t, FY - 60); },
    { xf: 0.25, cam: KF([A('standard') - 0.2, 1.1, 1000, 470], [A('sc1') - 0.3, 1.15, 1050, 470]), note: 'he chooses to leave' });
  H2((o, t) => H.stamp(o, t, A('chooses'), A('sc1') - 0.2, tx('notStd'), 520, 330, { size: 54 }));
  shot('k8', A('sc1') - 0.3, scoreBg,
    { xf: 0.2, cam: KF([A('sc1') - 0.3, 1.1, 960, 540]), note: 'scorecard 1' });
  verdict(A('sc1') - 0.1, A('stops') - 0.2, 1); cue(A('sc1'), 'hit');

  // ================= CHECK 2: A SPY, KILL HIM =================
  shot('s1', A('stops') - 0.2, (g, lt, t) => { ST.back(g, 'shore', t); companions(g, 1300, FY - 270, 0.75, t, -1); vibhFly(g, 1300, FY - 300, 0.75, t);
    ch(g, 'sugriva', 640, FY, 0.95, t, { pose: t < A('sugriv1') ? P.stand : P.angry, talk: t > A('sugriv1') ? 0.7 : 0 }); ch(g, 'hanuman', 420, FY + 20, 0.9, t, { pose: P.stand }); ch(g, 'angad', 860, FY + 20, 0.85, t, { pose: P.guard }); },
    { xf: 0.3, cam: KF([A('stops') - 0.2, 1.15, 1150, 420], [A('sugriv1'), 1.3, 700, 520], [A('kill'), 1.55, 640, 480], [A('others') - 0.2, 1.3, 700, 520]), note: 'Vibhishan in the sky; Sugriv: spy, kill him', look: { thr: 0.86, bloom: 0.45 } });
  H2((o, t) => H.stamp(o, t, A('kill'), A('others') + 0.3, tx('spy'), 1250, 760, { size: 56 }));
  card(A('kill') - 0.2, A('others') + 0.3, 'spy'); cue(A('kill'), 'slam');
  shot('s2', A('others') - 0.2, (g, lt, t) => { ST.back(g, 'shore', t); ch(g, 'jambavan', 520, FY + 10, 0.9, t, { pose: P.think }); ch(g, 'angad', 760, FY + 10, 0.85, t, { pose: P.think });
    ch(g, 'hanuman', 1060, FY, 0.95, t, { pose: t < A('hanuman') ? P.stand : P.talk, talk: t > A('hanuman') ? 0.6 : 0 }); ch(g, 'rama', 1420, FY, 0.9, t, { face: -1, pose: P.stand }); },
    { cam: KF([A('others') - 0.2, 1.15, 900, 520], [A('hanuman'), 1.35, 1150, 500], [A('sugriv2') - 0.2, 1.3, 1200, 520]), note: 'council: caution; Hanuman argues for him', look: { thr: 0.86, bloom: 0.45 } });
  card(A('sense') - 0.5, A('sugriv2') - 0.1, 'han');
  shot('s3', A('sugriv2') - 0.2, (g, lt, t) => { ST.back(g, 'shore', t); ch(g, 'sugriva', 700, FY, 0.95, t, { pose: P.point, talk: t < A('reply') ? 0.7 : 0 });
    ch(g, 'rama', 1180, FY, 0.95, t, { face: -1, pose: t < A('reply') ? P.stand : P.talk, talk: t > A('reply') ? 0.4 : 0 }); },
    { cam: KF([A('sugriv2') - 0.2, 1.35, 760, 500], [A('reply'), 1.35, 1150, 500], [A('vow') - 0.2, 1.3, 1100, 500]), note: 'Sugriv: whom won\'t he leave? Ram: not all brothers are like Bharat', look: { thr: 0.86, bloom: 0.45 } });
  card(A('bharat'), A('vow') - 0.1, 'bharat');
  shot('s4', A('vow') - 0.2, (g, lt, t) => { ST.back(g, 'shore', t); g.fillStyle = 'rgba(255,214,150,0.08)'; g.fillRect(0, 0, W, 1080); ch(g, 'rama', 960, FY, 1.05, t, { pose: P.bless });
    A_.orb(g, 960, FY - 520, 30, t, { k: k(t, A('whoever'), 1.2) }); },
    { xf: 0.3, cam: KF([A('vow') - 0.2, 1.2, 960, 520], [A('bring'), 1.5, 960, 430], [A('sc2') - 0.2, 1.35, 960, 450]), note: 'the refuge vow', look: { thr: 0.86, bloom: 0.55 } });
  H2((o, t) => H.kinetic(o, t, A('bring') + 0.6, A('sc2') - 0.1, tx('vow'), 960, 220, { size: 96 }));
  card(A('whoever'), A('sc2') - 0.1, 'vow', 'vowQ'); cue(A('bring') + 0.6, 'swell');
  shot('s5', A('sc2') - 0.2, scoreBg, { xf: 0.2, cam: KF([A('sc2') - 0.2, 1.1, 960, 540]), note: 'scorecard 2' });
  verdict(A('sc2'), A('tv') - 0.2, 2); cue(A('sc2'), 'hit');

  // ================= CHECK 3: KING BEFORE THE WAR =================
  shot('c1', A('tv') - 0.2, (g, lt, t) => { ST.back(g, 'shore', t); ch(g, 'rama', 820, FY, 0.95, t, { pose: t < A('promises') ? P.stand : P.bless });
    ch(g, 'vibhishana', t < A('feet') ? 1300 : 1080, FY + (t > A('feet') ? 10 : 0), 0.95, t, { face: -1, pose: t < A('feet') ? pose('stand', { walk: 0.6 }) : P.kneel }); },
    { xf: 0.3, cam: KF([A('tv') - 0.2, 1.1, 1000, 540], [A('feet'), 1.35, 960, 560], [A('water') - 0.2, 1.3, 900, 540]), note: 'falls at Ram\'s feet; promise', look: { thr: 0.86, bloom: 0.45 } });
  shot('c2', A('water') - 0.2, (g, lt, t) => { ST.back(g, 'shore', t); const back = A('consecrates') - 0.6;
    const lx = t < back ? lerp(560, 260, eio(k(t, A('water'), 1.2))) : lerp(260, 640, eio(k(t, back - 0.6, 0.8)));
    ch(g, 'lakshmana', lx, FY + 10, 0.9, t, { face: t < back - 0.6 ? -1 : 1, pose: pose('stand', { walk: 0.7 }) }); ch(g, 'rama', 860, FY, 0.95, t, { pose: P.bless });
    ch(g, 'vibhishana', 1120, FY + 10, 0.95, t, { face: -1, pose: P.kneel }); ch(g, 'sugriva', 1420, FY + 20, 0.85, t, { face: -1, pose: P.namaste }); ch(g, 'hanuman', 1620, FY + 30, 0.8, t, { face: -1, pose: P.namaste });
    seaWater(g, 820, FY - 420, 1120, FY - 300, k(t, A('consecrates') + 0.3, 1.2), t); A_.crown(g, 1120, FY - 320, 0.65, t, { roll: k(t, A('consecrates') + 1.2, 0.8) }); },
    { cam: KF([A('water') - 0.2, 1.15, 760, 540], [A('consecrates'), 1.3, 1000, 520], [A('consecrates') + 1.2, 1.6, 1080, 420], [A('notone') - 0.2, 1.3, 1050, 480]), note: 'sea-water coronation on the shore', look: { thr: 0.86, bloom: 0.5 } });
  card(A('consecrates') + 0.4, A('stands') + 0.6, 'crown'); cue(A('consecrates') + 0.3, 'swell'); cue(A('consecrates') + 1.2, 'sparkle');
  shot('c3', A('notone') - 0.2, (g, lt, t) => { ST.back(g, 'shore', t); skyline(g, t); A_.mist(g, t, FY - 100); },
    { xf: 0.3, cam: KF([A('notone') - 0.2, 1.1, 960, 540], [A('throne') - 0.2, 1.35, 1400, 420]), note: 'Lanka still stands across the water', look: { thr: 0.86, bloom: 0.45 } });
  H2((o, t) => H.label(o, t, A('notone'), A('throne') - 0.2, tx('noBridge'), 960, 160, { align: 'center', gold: true }));
  H2((o, t) => H.stamp(o, t, A('throne') - 0.1, A('sc3') - 0.2, tx('before'), 1460, 280, { size: 60 }));
  shot('c4', A('throne') - 0.2, (g, lt, t) => { ST.back(g, 'shore', t); ch(g, 'vibhishana', 960, FY, 1.0, t, { pose: P.namaste }); A_.crown(g, 960, FY - 520, 0.7, t, { roll: 1 }); glow(g, 960, FY - 520, 200, '255,214,150', 0.4); },
    { cam: KF([A('throne') - 0.2, 1.2, 960, 520], [A('sc3') - 0.2, 1.32, 960, 470]), note: 'the crown came from Ram', look: { thr: 0.86, bloom: 0.45 } });
  shot('c5', A('sc3') - 0.2, scoreBg, { xf: 0.2, cam: KF([A('sc3') - 0.2, 1.1, 960, 540]), note: 'scorecard 3' });
  verdict(A('sc3'), A('jump') - 0.2, 3); cue(A('sc3'), 'hit');

  // ================= CHECK 4: THE SPEAR =================
  shot('p1', A('jump') - 0.2, (g, lt, t) => { ST.back(g, 'battle', t); A_.army(g, t, { n: 160 }); A_.smoke(g, t, 960, FY - 200, { a: 0.14 });
    const hit = A('horses') + 0.6; ch(g, 'vibhishana', 760, FY, 0.95, t, { pose: t < hit ? P.swordUp : P.guard, hold: { far: 'mace' } });
    if (t > hit && t < hit + 0.7) A_.shockwave(g, 1000, FY - 120, k(t, hit, 0.7), { maxR: 520 }); if (t > hit) A_.smoke(g, (t - hit) * 3, 1050, FY - 60, { col: '150,110,80', a: 0.28 * (1 - k(t, hit + 0.8, 1.5)), spread: 200, rise: 260 }); },
    { xf: 0.3, cam: KF([A('jump') - 0.2, 1.1, 960, 540], [A('horses'), 1.3, 900, 520], [A('hurls') - 0.2, 1.25, 960, 520]), note: 'Vibhishan kills Ravan\'s horses', shake: (t) => (Math.abs(t - A('horses') - 0.6) < 0.2 ? 8 : 0) });
  cue(A('horses') + 0.6, 'boom');
  shot('p2', A('hurls') - 0.2, (g, lt, t) => { ST.back(g, 'battle', t); ch(g, 'ravan', 1500, FY, 0.95, t, { face: -1, pose: t < A('hurls') + 0.3 ? P.swordUp : P.point });
    ch(g, 'vibhishana', 760, FY, 0.95, t, { pose: P.shock }); ch(g, 'lakshmana', 420, FY, 0.9, t, { pose: P.drawBow });
    const u = k(t, A('hurls') + 0.3, 0.9), cut = A('saves') + 0.2; if (t < cut) spear(g, 1420, FY - 380, 820, FY - 330, Math.min(u, 0.75));
    for (let i = 0; i < 3; i++) A_.arrow(g, 480, FY - 360, 1180, FY - 360 - i * 20, k(t, A('saves') + i * 0.12, 0.35), { col: '255,236,180', len: 160 });
    if (t > cut && t < cut + 0.5) A_.shockwave(g, 1180, FY - 360, k(t, cut, 0.5), { maxR: 300 }); },
    { cam: KF([A('hurls') - 0.2, 1.1, 960, 540], [A('saves'), 1.3, 900, 520], [A('turns') - 0.2, 1.2, 960, 540]), note: 'spear at Vibhishan; Lakshman\'s arrows save him' });
  cue(A('hurls') + 0.3, 'whoosh'); cue(A('saves') + 0.2, 'hit');
  shot('p3', A('turns') - 0.2, (g, lt, t) => { ST.back(g, 'battle', t); g.fillStyle = 'rgba(30,10,8,0.35)'; g.fillRect(0, 0, W, 1080);
    ch(g, 'ravan', 1450, FY, 1.0, t, { face: -1, pose: t < A('second') ? P.angry : P.swordUp, talk: t < A('second') ? 0.8 : 0 });
    const hit = A('strikes') - 0.1; if (t < hit) ch(g, 'lakshmana', 640, FY, 0.95, t, { pose: P.guard }); else lying(g, 'lakshmana', 600, FY + 20, 0.95, t);
    spear(g, 1380, FY - 400, 700, FY - 340, k(t, A('second') + 0.3, hit - A('second') - 0.3), '255,120,70');
    if (t > hit) glow(g, 640, FY - 300, 320, '255,236,200', 0.7 * (1 - k(t, hit, 0.8))); },
    { cam: KF([A('turns') - 0.2, 1.3, 1350, 500], [A('second'), 1.15, 1000, 520], [A('strikes'), 1.45, 640, 560], [A('indrajit') - 0.2, 1.3, 700, 560]), note: 'second spear: Lakshman falls', lookFn: (lt, t) => ({ flash: Math.max(0, 0.35 - (t - A('strikes')) * 0.6) * (t > A('strikes') ? 1 : 0) }) });
  card(A('strikes') + 0.4, A('mountain') + 0.6, 'spear'); cue(A('second') + 0.3, 'whoosh'); cue(A('strikes') - 0.1, 'boom');
  shot('p4', A('indrajit') - 0.2, (g, lt, t) => { const m = A_.map; m(g, t, { route: k(t, A('mountain'), 2.0), back: 0, marker: 'hanuman' }); },
    { xf: 0.3, cam: KF([A('indrajit') - 0.2, 1.15, 960, 540], [A('tookspear') - 0.2, 1.2, 960, 520]), note: 'callback: second mountain' });
  H2((o, t) => H.label(o, t, A('mountain'), A('tookspear') - 0.2, tx('m2'), 1500, 200, { gold: true }));
  shot('p5', A('tookspear') - 0.2, (g, lt, t) => { ST.back(g, 'battle', t); g.fillStyle = 'rgba(10,8,30,0.4)'; g.fillRect(0, 0, W, 1080); lying(g, 'lakshmana', 860, FY + 20, 0.95, t);
    ch(g, 'vibhishana', 1200, FY + 10, 0.95, t, { face: -1, pose: P.kneel }); },
    { cam: KF([A('tookspear') - 0.2, 1.35, 1000, 580], [A('sc4') - 0.2, 1.45, 1050, 560]), note: 'Vibhishan kneels by fallen Lakshman' });
  shot('p6', A('sc4') - 0.2, scoreBg, { xf: 0.2, cam: KF([A('sc4') - 0.2, 1.1, 960, 540]), note: 'scorecard 4' });
  verdict(A('sc4'), A('line') - 0.2, 4); cue(A('sc4'), 'hit');

  // ================= CHECK 5: GHAR KA BHEDI =================
  shot('g1', A('line') - 0.2, (g, lt, t) => { ST.back(g, 'night', t); A_.fireflies(g, t, 30); A_.diya(g, 960, FY + 20, 1.1, t); },
    { xf: 0.3, cam: KF([A('line') - 0.2, 1.15, 960, 520], [A('praise') - 0.2, 1.25, 960, 520]), note: 'the proverb' });
  H2((o, t) => H.kinetic(o, t, A('line') + 0.6, A('notfound') + 0.6, tx('proverb'), 960, 320, { size: 110 }));
  H2((o, t) => H.stamp(o, t, A('folk'), A('praise') - 0.1, tx('folk'), 1300, 520, { size: 56 }));
  shot('g2', A('praise') - 0.2, (g, lt, t) => { A_.screen(g, t); sil(g, 'ravan', 620, FY, 0.95, t, { pose: t < A('blame') ? P.angry : P.stand }); sil(g, 'vibhishanaS', 1180, FY, 0.95, t, { face: -1, pose: t < A('blame') ? P.talk : P.namaste, light: t > A('blame') });
    A_.flame(g, 1400, FY - 4, 0.35, t); },
    { xf: 0.25, cam: KF([A('praise') - 0.2, 1.2, 900, 540], [A('blame'), 1.35, 1100, 500], [A('who') - 0.2, 1.4, 1150, 500]), note: 'Manas: parting words = surrender', look: { bloom: 0.6, thr: 0.75 } });
  H2((o, t) => H.label(o, t, A('parting'), A('who') - 0.2, tx('tulsi'), 960, 100, { align: 'center' }));
  card(A('resolve'), A('who') - 0.2, 'doha');
  shot('g3', A('who') - 0.2, (g, lt, t) => { A_.screen(g, t); g.save(); g.translate(W, 0); g.scale(-1, 1);
    sil(g, 'indrajitS', 560, FY, 0.85, t, { pose: P.namaste }); A_.flame(g, 760, FY - 4, 0.35, t);
    sil(g, 'vibhishanaS', 1350, FY, 0.85, t, { face: -1, pose: P.point }); sil(g, 'lakshmana', lerp(1700, 1120, k(t, A('temple'), 3)), FY, 0.85, t, { light: true, face: -1, pose: pose('drawBow', { walk: 0.8 }) }); g.restore(); },
    { xf: 0.25, cam: KF([A('who') - 0.2, 1.2, 960, 540], [A('kamban') - 0.2, 1.3, 900, 540]), note: 'Dutt 1861: led into the temple', look: { bloom: 0.6, thr: 0.75 } });
  H2((o, t) => H.label(o, t, A('dutt'), A('kamban') - 0.2, tx('dutt'), 960, 90, { align: 'center' }));
  card(A('temple') + 0.5, A('kamban') - 0.2, 'dutt');
  shot('g4', A('kamban') - 0.2, (g, lt, t) => { const thai = t > A('thai') - 0.1; A_.screen(g, t);
    if (!thai) { sil(g, 'kumbhakarna', 760, FY, 1.0, t, { pose: P.namaste }); sil(g, 'rama', 1260, FY, 0.85, t, { light: true, face: -1, pose: P.bless }); }
    else { sil(g, 'vibhishanaS', 900, FY, 0.9, t, { pose: P.point }); A_.orb(g, 1300, FY - 520, 40, t, { col: '200,210,255' }); } },
    { xf: 0.25, cam: KF([A('kamban') - 0.2, 1.15, 960, 540], [A('sc5') - 0.2, 1.2, 1000, 520]), note: 'Kamban: Kumbhakarna asks Ram to protect him; Ramakien: astrologer', look: { bloom: 0.6, thr: 0.75 } });
  H2((o, t) => H.label(o, t, A('kamban'), A('thai') - 0.2, tx('kamban'), 960, 100, { align: 'center' }));
  H2((o, t) => H.label(o, t, A('thai'), A('sc5') - 0.2, tx('thai'), 960, 100, { align: 'center' }));
  card(A('thai') + 0.5, A('sc5') - 0.2, 'others');
  shot('g5', A('sc5') - 0.2, scoreBg, { xf: 0.2, cam: KF([A('sc5') - 0.2, 1.1, 960, 540]), note: 'scorecard 5' });
  verdict(A('sc5'), A('cleared') - 0.2, 5); cue(A('sc5'), 'hit');

  // ================= THE CHARGE THAT STICKS =================
  shot('v1', A('cleared') - 0.2, (g, lt, t) => { ST.back(g, 'night', t); ch(g, 'vibhishana', 960, FY, 1.0, t, { pose: P.think }); A_.mist(g, t, FY - 40); },
    { xf: 0.3, cam: KF([A('cleared') - 0.2, 1.2, 960, 520], [A('ministers') - 0.2, 1.4, 960, 450]), note: 'not cleared: leaving vs leaking' });
  H2((o, t) => { if (t < A('leaking') - 1.2 || t > A('ministers')) return; H.label(o, t, A('leaking') - 1.2, A('ministers'), tx('leave'), 560, 300, { size: 64 }); H.label(o, t, A('leaking'), A('ministers'), tx('leak'), 1280, 300, { size: 64, gold: true }); });
  shot('v2', A('ministers') - 0.2, (g, lt, t) => { ST.back(g, 'lanka', t); g.fillStyle = 'rgba(8,10,30,0.5)'; g.fillRect(0, 0, W, 1080);
    for (let i = 0; i < 4; i++) { const u = k(t, A('ministers') + i * 0.3, 2.4); ch(g, 'guard', lerp(-100 - i * 120, 1700, u), FY + 20, 0.6, t + i, { pose: pose('stand', { walk: 1 }), alpha: 0.75 }); } },
    { xf: 0.2, cam: KF([A('ministers') - 0.2, 1.15, 960, 540], [A('nikumbhila') - 0.2, 1.2, 1000, 540]), note: 'ministers scout Lanka' });
  card(A('ministers') + 0.6, A('nikumbhila') - 0.2, 'spies');
  shot('v3', A('nikumbhila') - 0.2, (g, lt, t) => { A_.grove(g, t, { fire: 1 }); A_.altar(g, 960, FY + 10, 1.1, t); A_.smoke(g, t, 960, FY - 200, { col: '110,60,140', a: 0.16 }); },
    { xf: 0.25, cam: KF([A('nikumbhila') - 0.2, 1.3, 960, 520], [A('remember') - 0.2, 1.15, 960, 540]), note: 'Nikumbhila grove (callback LF2)' });
  H2((o, t) => H.label(o, t, A('nikumbhila') + 0.4, A('remember') - 0.2, tx('nik'), 960, 160, { align: 'center', gold: true }));
  card(A('nikumbhila') + 0.6, A('remember') - 0.2, 'nik');
  shot('v4', A('remember') - 0.2, (g, lt, t) => { ST.back(g, 'shore', t); g.save(); g.globalAlpha = 0.55; vibhFly(g, 1450, FY - 300, 0.6, t); g.restore(); g.fillStyle = 'rgba(20,14,30,0.35)'; g.fillRect(0, 0, W, 1080); ch(g, 'sugriva', 900, FY, 1.0, t, { pose: P.point, talk: t < A('wrong') ? 0.6 : 0 }); },
    { xf: 0.25, cam: KF([A('remember') - 0.2, 1.3, 900, 500], [A('weigh') - 0.2, 1.4, 900, 480]), note: 'Sugriv was half right (flashback flyer)', look: { thr: 0.86, bloom: 0.45 } });
  shot('v5', A('weigh') - 0.2, (g, lt, t) => { const s2 = t > A('cursedfor'); court(g, t); ch(g, 'ravan', 760, FY - 10, 1.0, t, { pose: s2 ? P.angry : P.think }); ch(g, 'vibhishana', 1180, FY, 1.0, t, { face: -1, pose: s2 ? P.sad : P.talk, talk: s2 ? 0 : 0.5 }); ST.front(g, 'lanka', t);
    if (t > A('cursedfor') + 1.6) A_.crown(g, 1180, FY - 520, 0.55, t, { roll: k(t, A('cursedfor') + 1.6, 0.6) }); },
    { xf: 0.25, cam: KF([A('weigh') - 0.2, 1.2, 960, 520], [A('scene') - 0.2, 1.3, 1100, 480]), note: 'warned in open court; cursed, not paid' });
  shot('v6', A('scene') - 0.2, (g, lt, t) => { ST.back(g, 'battle', t); g.fillStyle = 'rgba(10,8,20,0.45)'; g.fillRect(0, 0, W, 1080); lying(g, 'ravan', 760, FY + 20, 1.0, t);
    ch(g, 'vibhishana', 1150, FY + 10, 0.95, t, { face: -1, pose: t < A('refuses') ? P.sad : P.angry, talk: t > A('refuses') ? 0.5 : 0 }); },
    { xf: 0.3, cam: KF([A('scene') - 0.2, 1.15, 960, 560], [A('refuses'), 1.4, 1100, 500], [A('hostilities') - 0.2, 1.3, 1000, 520]), note: 'grief, then refusal of the rites' });
  shot('v7', A('hostilities') - 0.2, (g, lt, t) => { ST.back(g, 'night', t); A_.altar(g, 960, FY + 10, 1.0, t, { fire: k(t, A('forgive') - 0.3, 2) });
    ch(g, 'rama', 660, FY, 0.95, t, { pose: P.bless, talk: t < A('forgive') ? 0.4 : 0 }); ch(g, 'vibhishana', 1260, FY, 0.95, t, { face: -1, pose: t < A('forgive') ? P.sad : P.namaste }); A_.embers(g, t, 40); },
    { xf: 0.3, cam: KF([A('hostilities') - 0.2, 1.3, 760, 500], [A('forgive'), 1.2, 960, 520], [A('traitor') - 0.2, 1.3, 960, 460]), note: 'Ram: hostilities end with death; pyre lit', look: { bloom: 0.85 } });
  card(A('hostilities') + 0.3, A('traitor') - 0.2, 'fun'); cue(A('forgive') - 0.3, 'crackle', { len: 6 });
  shot('v8', A('traitor') - 0.2, (g, lt, t) => { A_.grove(g, t, { fire: 0.15 }); g.fillStyle = 'rgba(8,6,14,0.6)'; g.fillRect(0, 0, W, 1080); A_.embers(g, t, 70); },
    { xf: 0.3, cam: KF([A('traitor') - 0.2, 1.12, 960, 540], [lines.duration, 1.2, 960, 540]), note: 'close: full board + question (end-screen thirds clear)' });
  H2((o, t) => H.scoreboard(o, t, A('traitor') - 0.1, null, Object.assign(TX.rows[L], { hdr: TX.hdr[L] }), { y: 600, w: 900, show: [1, 1, 1, 1, 1] }));
  H2((o, t) => H.kinetic(o, t, A('traitor') + 0.4, A('comments') + 1.5, tx('q'), 960, 150, { size: 62 }));
  cue(A('traitor'), 'swell');

  for (const sh of shots) sh.look = { thr: 0.78, ...(sh.look || {}) };   // QA: white/cream costumes bloomed at the engine default 0.66
  return { shots, hud, cues, dur: lines.duration };
}
