// Shot list for "Did Ravana Touch Sita?" on the lamp & leather stage.
// Shots are anchored to phrases in the narration (EN and HI segment splits differ), so one list serves both languages.
// A(name, off) = time the anchored phrase is spoken (+off s). Boards/cites carry { en, hi } text.
import * as K from './core/puppet.js';
import * as X from './core/props.js';
const { PW, FLOOR, clamp, eio, lerp } = K;

const AN = {
  hook1: ['grabbed her by the hair', 'बालों से पकड़ा'], hook2: ['never touched her at all', 'छुआ तक नहीं'], hook3: ["wasn't Sita", 'सीता थीं ही नहीं'],
  hook4: ['but seven', 'सात रेखाएँ खिंची'], hook5: ['same moment', 'पल एक ही है'], hook6: ['new film had to choose', 'नई फ़िल्म को'],
  many: ['never just one Ramayana', 'रामायण कभी एक नहीं'], bulcke: ['Camille Bulcke', 'कामिल बुल्के'], today: ['Today we follow', 'आज हम एक ही'],
  revenge: ['Most of us grew up', 'हममें से ज़्यादातर'], spy: ['a spy named Akampana', 'अकंपन नाम'], wife: ['Rama has a wife', 'राम की पत्नी'],
  alone: ['Take her while she is alone', 'जब वो अकेली हों'], plan: ['Ravana likes the plan', 'रावण को योजना'], shurp: ['Only after this does Shurpanakha', 'इसके बाद शूर्पणखा'],
  idea: ["So the idea wasn't hers", 'यानी विचार उसका'], deer: ['Then comes the golden deer', 'फिर आता है सोने का हिरण'], nospell: ['In Valmiki there is no spell', 'वाल्मीकि में कोई जादू नहीं'],
  chase: ['Rama goes after it', 'राम उसके पीछे'], soften: ['most retellings soften', 'नरम कर देती'], turns: ['turns on him', 'बरस पड़ती'],
  accuse: ['accuses him of wanting her', 'आरोप लगाती'], arrows: ['red-hot iron arrows', 'तपे हुए लोहे'], goes: ['And he goes', 'और वो चले जाते'],
  norekha: ["He doesn't draw anything", 'वो कुछ नहीं खींचते'], where: ['So where did the line come from', 'तो ये रेखा आई कहाँ से'],
  khotan: ['Khotan', 'खोतान'], mahanataka: ['Mahanataka', 'महानाटक'], ramadraws: ["it's Rama himself", 'रेखा ख़ुद राम'],
  ranga: ['Telugu poet Ranganatha', 'तेलुगु कवि रंगनाथ'], seven: ['He draws seven', 'सात रेखाएँ खींचते'], tulsi: ['And Tulsidas?', 'और तुलसीदास?'],
  mandodari: ['when Mandodari taunts', 'जब मंदोदरी'], spread: ['From there it spreads', 'वहाँ से ये कृत्तिवास'], stasik: ['Danuta Stasik', 'दानुता स्तासिक'],
  blame: ['changes who is to blame', 'दोष बदल देती'], crosses: ['In Valmiki she crosses nothing', 'वाल्मीकि में वो कुछ नहीं लाँघतीं'],
  guest: ['dressed as a wandering Brahmin', 'भिक्षुक ब्राह्मण के वेश'], virtue: ['her hospitality is her virtue', 'अतिथि-सत्कार उनका गुण'],
  test: ['adds a test', 'परीक्षा जोड़'], recites: ['he recites it', 'वो पाठ करता है'], steps: ['steps over the line herself', 'रेखा के बाहर क़दम'],
  tv: ['on television', 'टेलीविज़न पर'], touch: ['And then, the touch', 'और फिर, वो स्पर्श'], hair: ['seized Sita by the hair', 'सीता के केश'],
  mules: ['drawn by mules', 'खच्चरों से जुता'], hard: ['hard to read', 'पढ़ना कठिन'], kamban: ["Kamban's Tamil Ramayana", 'कंबन की तमिल रामायण'],
  earth: ['tore up the earth', 'धरती एक योजन'], why: ['Kamban gives the reason', 'कंबन उसी पद में'], yuddha: ['Yuddha Kanda', 'युद्ध कांड'],
  punjika: ['Punjikasthala', 'पुंजिकस्थला'], uttara: ['A later book, the Uttara Kanda', 'उत्तर कांड एक दूसरा'], sundara: ['Sundara Kanda', 'सुंदर कांड'],
  seeds: ['The seeds of Kamban', 'कंबन की कथा के बीज'], millions: ['But for millions of people', 'लेकिन करोड़ों लोगों'],
  manas: ['North India reads every day', 'उत्तर भारत रोज़ पढ़ता'], fire: ['dwell inside the fire', 'तुम्ह पावक महुँ'], reflection: ['leaves her reflection', 'अपना प्रतिबिंब छोड़'],
  adhyatma: ['The Adhyatma Ramayana', 'अध्यात्म रामायण भी'], kurma: ['Kurma Purana', 'कूर्म पुराण'], never: ['Ravana never touches Sita', 'रावण सीता को छूता ही नहीं, क्योंकि'],
  shadowtaken: ['He carries away a shadow', 'वो एक छाया ले जाता'], lanka: ['When Sita walks into the fire in Lanka', 'लंका में जब सीता अग्नि'],
  givesback: ['gives her back', 'अग्नि उन्हें लौटाती'], happened: ["It's simply what happened", 'यही हुआ था'], beyond: ['Beyond India', 'भारत के बाहर'],
  jain: ['Jain Paumacariya', 'जैन पउमचरियं'], vow: ['keeps his vow', 'व्रत नहीं तोड़ता'], jataka: ['Dasaratha Jataka', 'दशरथ जातक'], ramakien: ["Thailand's Ramakien", 'थाईलैंड की रामकियेन'],
  choose: ['So what did the film choose', 'तो फ़िल्म ने क्या चुना'], cuts: ['The film cuts away', 'फ़िल्म उसे दिखाती ही नहीं'], twothousand: ['For two thousand years', 'दो हज़ार साल से'],
  refuses: ['refuses to show us', 'दिखाने से ही इनकार'], heads: ['ten heads arguing', 'दस सिर'], sage: ['the sage in him answers', 'भीतर का साधु'],
  shraap: ['शाप लेगा', 'शाप लेगा'], answer: ["So the film's answer is there", 'तो फ़िल्म का जवाब वहीं'], closest: ['closest to Kamban', 'कंबन के सबसे क़रीब'],
  threeworlds: ['no one in the three worlds', 'तीनों लोकों'], bharata: ['sent by Bharata', 'भरत ने उन्हें'], godavari: ['Godavari', 'गोदावरी'],
  seat: ['offers him a seat', 'आसन देती'], alone2: ['Rama speaks to Sita alone', 'राम सीता से अकेले में'], humanpart: ['play a human part', 'ललित नरलीला'],
  notfirst: ["she isn't the first", 'सबसे पहले शूर्पणखा नहीं'], adrift: ['set adrift as a baby', 'नदी में बहा दिया'],
  r_deer: ['The deer comes from a spell', 'हिरण जादू से'], r_acc: ["Sita's accusation is gone", 'सीता का आरोप ग़ायब'],
  r_line: ['The line comes from', 'रेखा अगस्त्य'], r_rig: ['Rig Veda test is', 'ऋग्वेद वाली परीक्षा'],
  which: ['Which telling do you believe', 'आप किस कथा को मानते'], next: ['next time: Ahalya', 'अगली बार: अहल्या'],
};

export function buildShots(lines, lang) {
  const hi = lang === 'hi', li = hi ? 1 : 0, cues = [];
  const A = (name, off = 0) => {
    const nz = (s) => s.normalize('NFC').replace(/़/g, '').replace(/[’‘]/g, "'"), ph = nz(AN[name][li]);
    const l = lines.lines.find((x) => nz(x.text).includes(ph));
    if (!l) throw new Error(`anchor "${name}" (${ph}) not found in ${lang} narration`);
    const fr = nz(l.text).indexOf(ph) / Math.max(1, nz(l.text).length);
    return l.start + fr * (l.end - l.start) + off;
  };
  const tx = (o) => (typeof o === 'string' ? o : hi ? o.hi : o.en);
  const shots = [];
  const shot = (id, at, draw, o = {}) => shots.push({ id, at, draw, zoom: 0.06, cam: [PW / 2 + (shots.length % 2 ? 180 : -180), 560], ...o });
  const kin = (t, a, d = 0.8) => clamp((t - a) / d);           // 0->1 ramp starting at absolute time a
  const B = (g, t, text, a, o = {}) => K.board(g, o.cx ?? 960, tx(text), { k: kin(t, a), t, hi, ...o });
  const Cc = (g, t, text, a) => K.cite(g, tx(text), { k: kin(t, a, 0.6), hi });
  const stage = (g, t, o) => K.screen(g, t, o), top = (g, t) => K.frame(g, t);

  // ---------------- HOOK ----------------
  shot('h1', 0, (g, lt, d, t) => {              // Valmiki: a hand reaches, the lamp dims (never show contact)
    stage(g, t, { hot: [960, 470], warm: 0.95 });
    X.diya(g, 960, FLOOR - 10, 0.5, t, { flame: clamp(t / 1.2) });
    K.puppet(g, 1180, FLOOR, 0.95, { look: 'sita', t, glow: 0.4 });
    K.puppet(g, lerp(560, 760, eio(clamp(lt / 3))), FLOOR, 1.0, { look: 'ravan', pose: { sh: [lerp(0.3, 1.2, eio(clamp(lt / 2.5))), 0.2], el: [0.3, 0.3] }, t });
    top(g, t);
  }, { xf: 0.01, note: 'hook: hair' });
  shot('h2', A('hook2', -0.3), (g, lt, d, t) => {  // Kamban: he lifts the ground she stands on
    stage(g, t, { hot: [960, 450] });
    const lift = eio(clamp(lt / 2.5)) * 120;
    X.slab(g, 1150, FLOOR + 6, 340, lift, t);
    K.puppet(g, 1150, FLOOR - lift - 6, 0.85, { look: 'sita', t, glow: 0.4 });
    K.puppet(g, 760, FLOOR, 1.0, { look: 'ravan', pose: { sh: [1.3, 1.1], el: [0.4, 0.5] }, t });
    top(g, t);
  }, { note: 'hook: earth' });
  shot('h3', A('hook3', -0.3), (g, lt, d, t) => {  // the shadow: Sita steps into the flame, her shadow stays behind
    stage(g, t, { hot: [960, 480], warm: 1.08 });
    X.diya(g, 1260, FLOOR - 10, 0.9, t, { flame: 1 });
    const k = eio(clamp(lt / 2.6));
    K.puppet(g, 940, FLOOR, 0.92, { look: 'sita', t, alpha: 0.9 });                                   // shadow stays
    K.puppet(g, lerp(940, 1250, k), FLOOR, 0.92, { look: 'sita', t, alpha: 1 - k * 0.95, glow: 1 });   // the real Sita goes into Agni
    top(g, t);
  }, { note: 'hook: shadow' });
  shot('h4', A('hook4', -1.0), (g, lt, d, t) => {  // seven lines
    stage(g, t, { hot: [980, 460] }); K.hut(g, 1000, FLOOR, 1.15);
    K.puppet(g, 1000, FLOOR - 4, 0.88, { look: 'sita', t, glow: 0.6 });
    K.rings(g, 1000, FLOOR - 6, clamp(lt / 2.2), t, { n: 7, r0: 290, dr: 40 });
    top(g, t);
  }, { note: 'hook: seven lines' });
  shot('h5', A('hook5', -0.2), (g, lt, d, t) => {  // five tellings
    stage(g, t, { hot: [960, 420] });
    X.manuscripts(g, 960, 640, clamp(lt / 3), hi ? ['वाल्मीकि', 'कंबन', 'रंगनाथ', 'तुलसीदास', 'जैन'] : ['VALMIKI', 'KAMBAN', 'RANGANATHA', 'TULSIDAS', 'JAIN'], t, { hi, gap: 340, s: 1.2 });
    top(g, t); B(g, t, { en: 'ONE SCENE. FIVE ANSWERS.', hi: 'एक दृश्य, पाँच जवाब' }, A('hook5', 0.6));
  }, { note: 'five tellings' });
  shot('h6', A('hook6', -0.2), (g, lt, d, t) => {  // the film as the sixth telling (no film assets: a board only)
    stage(g, t, { hot: [960, 440], warm: 1.04 });
    X.manuscripts(g, 960, 640, 1, hi ? ['वाल्मीकि', 'कंबन', 'रंगनाथ', 'तुलसीदास', 'जैन'] : ['VALMIKI', 'KAMBAN', 'RANGANATHA', 'TULSIDAS', 'JAIN'], t, { hi, gap: 340, s: 1.2 });
    top(g, t); B(g, t, { en: 'RAMAYANA: PART ONE (2026)\nWHICH DID IT CHOOSE?', hi: 'रामायण: पार्ट वन (2026)\nइसने क्या चुना?' }, A('hook6', 0.2), { size: 40 });
  }, { note: 'the film' });

  // ---------------- MANY RAMAYANAS ----------------
  shot('m1', A('many', -0.2), (g, lt, d, t) => {
    stage(g, t, { hot: [960, 500] });
    const pts = [{ x: -40, y: -200, en: 'Valmiki · Sanskrit', hi: 'वाल्मीकि · संस्कृत', lx: -26 }, { x: 60, y: -180, en: 'Tulsidas · Awadhi', hi: 'तुलसीदास · अवधी' },
      { x: 220, y: -170, en: 'Krittivasa · Bengali', hi: 'कृत्तिवास · बांग्ला' }, { x: 60, y: 40, en: 'Ranganatha · Telugu', hi: 'रंगनाथ · तेलुगु' }, { x: 20, y: 180, en: 'Kamban · Tamil', hi: 'कंबन · तमिल' }];
    X.india(g, 900, 560, 1.15, clamp(lt / 4), t, pts, { hi });
    top(g, t); B(g, t, { en: 'NEVER JUST ONE RAMAYANA', hi: 'रामायण कभी एक नहीं थी' }, A('many', 0.3));
    Cc(g, t, { en: 'CAMILLE BULCKE · RAMKATHA (1950)', hi: 'कामिल बुल्के · रामकथा (1950)' }, A('bulcke'));
    if (t >= A('today', -0.2)) B(g, t, { en: 'TODAY: ONE SCENE, FIVE TELLINGS', hi: 'आज: एक दृश्य, पाँच कथाएँ' }, A('today', -0.2), { y: 300, size: 34 });
  }, { cam: [900, 560], zoom: 0.1, note: 'map of tellings' });

  // ---------------- ACT 1: whose idea? ----------------
  const court = (g, t) => { stage(g, t, { hot: [900, 430], warm: 1.05 }); X.diya(g, 1700, FLOOR - 10, 0.45, t); K.palace(g, 1250, FLOOR, 1.15, t); };
  shot('a1', A('revenge', -0.3), (g, lt, d, t) => {
    court(g, t);
    K.puppet(g, 700, FLOOR, 1.05, { look: 'ravan', pose: { sh: [0.3, 0.1], el: [0.6, 0.3] }, t });
    const k = eio(clamp(lt / 2.5));
    K.puppet(g, lerp(1700, 1180, k), FLOOR, 0.9, { look: 'shurpanakha', face: -1, pose: { sh: [1.5, 0.3], el: [1.4, 0.4], walk: lt * 3 * (1 - k) }, t });
    top(g, t);
    if (t < A('notfirst', -0.6)) B(g, t, { en: 'REVENGE FOR HIS SISTER?', hi: 'बहन का बदला?' }, A('revenge', 0.8));
    else B(g, t, { en: 'BUT IN VALMIKI...', hi: 'लेकिन वाल्मीकि में...' }, A('notfirst', -0.6));
  }, { note: 'popular belief: Shurpanakha' });
  shot('a2', A('spy', -0.4), (g, lt, d, t) => {
    court(g, t);
    K.puppet(g, 700, FLOOR, 1.05, { look: 'ravan', pose: { sh: [0.3, 0.1], el: [0.6, 0.3] }, t });
    const k = eio(clamp(lt / 1.8));
    K.puppet(g, lerp(1900, 1220, k), FLOOR, 0.92, { look: 'spy', face: -1, pose: { sh: [0.7, 0.3], el: [1.4, 1.1], lean: 0.4 + (1 - k) * 0.3, walk: lt * 8 * (1 - k) }, t });
    top(g, t); B(g, t, { en: 'AKAMPANA, THE SPY', hi: 'गुप्तचर अकंपन' }, A('spy', 0.5));
    Cc(g, t, { en: 'VALMIKI · ARANYA KANDA 3.31', hi: 'वाल्मीकि · अरण्य कांड 3.31' }, A('spy', 0.5));
  }, { note: 'Akampana arrives' });
  shot('a3', A('wife', -0.3), (g, lt, d, t) => {
    court(g, t);
    K.puppet(g, 700, FLOOR, 1.05, { look: 'ravan', pose: { sh: [0.95, 0.2], el: [0.55, 0.35] }, t });
    K.puppet(g, 1220, FLOOR, 0.92, { look: 'spy', face: -1, pose: { sh: [1.3, 0.3], el: [0.6, 1.1], lean: 0.3 }, t });
    K.puppet(g, 1000, FLOOR - 150, 0.45, { look: 'sita', t, glow: 0.7, alpha: clamp(lt / 1.5) * 0.85 });   // the idea, as a small shadow between them
    top(g, t); B(g, t, { en: '"TAKE HER WHILE SHE IS ALONE"', hi: '"जब वो अकेली हों, उठा लाओ"' }, A('alone', 0), { size: 40 });
    Cc(g, t, { en: 'VALMIKI · ARANYA 3.31.29–31  [CE 3.29]', hi: 'वाल्मीकि · अरण्य 3.31.29–31' }, A('wife'));
  }, { note: 'the plan' });
  shot('a4', A('plan', -0.2), (g, lt, d, t) => {   // to Maricha, who refuses
    stage(g, t, { hot: [960, 450] }); K.tree(g, 1500, FLOOR, 1.1, t); K.hut(g, 1650, FLOOR, 0.8);
    K.puppet(g, 760, FLOOR, 1.05, { look: 'ravan', pose: { sh: [0.8, 0.2], el: [0.6, 0.3] }, t });
    const no = Math.sin(lt * 5) * 0.15 * clamp(lt / 1.5);
    K.puppet(g, 1200, FLOOR, 0.95, { look: 'maricha', face: -1, pose: { sh: [0.9 + no, 0.2], el: [0.7, 0.3], lean: -0.1 }, t });
    top(g, t); B(g, t, { en: 'MARICHA SAYS NO', hi: 'मारीच मना करता है' }, A('plan', 1.5));
    Cc(g, t, { en: 'VALMIKI · ARANYA 3.31.42–49', hi: 'वाल्मीकि · अरण्य 3.31.42–49' }, A('plan', 1.5));
  }, { note: 'Maricha refuses' });
  shot('a5', A('shurp', -0.3), (g, lt, d, t) => {
    court(g, t);
    K.puppet(g, 700, FLOOR, 1.05, { look: 'ravan', pose: { sh: [0.2, 0.1], el: [1.6, 0.3] }, t });
    const k = eio(clamp(lt / 2));
    K.puppet(g, lerp(1800, 1160, k), FLOOR, 0.9, { look: 'shurpanakha', face: -1, pose: { sh: [1.2, 0.8], el: [0.3, 0.5], walk: lt * 3 * (1 - k) }, t });
    top(g, t); Cc(g, t, { en: 'VALMIKI · ARANYA 3.32–34', hi: 'वाल्मीकि · अरण्य 3.32–34' }, A('shurp', 0.5));
  }, { note: 'only then Shurpanakha' });
  shot('a6', A('idea', -0.2), (g, lt, d, t) => {
    court(g, t);
    K.puppet(g, 860, FLOOR, 1.05, { look: 'ravan', pose: { sh: [0.3, 0.1], el: [0.5, 0.3] }, t });
    top(g, t); B(g, t, { en: 'STRATEGY FIRST.\nDESIRE SECOND.', hi: 'पहले रणनीति,\nइच्छा बाद में' }, A('idea', 0.6));
  }, { note: 'idea summary' });

  // ---------------- ACT 2: the deer and the line ----------------
  const forest = (g, t, o = {}) => { stage(g, t, { hot: [980, 460], ...o }); K.tree(g, 260, FLOOR, 1.2, t); K.tree(g, 1700, FLOOR, 1.0, t); K.hut(g, 1080, FLOOR, 1.2); };
  shot('b1', A('deer', -0.3), (g, lt, d, t) => {
    forest(g, t);
    K.puppet(g, 1080, FLOOR - 4, 0.9, { look: 'sita', pose: { sh: [1.35, 0.1], el: [0.2, 0.3] }, t, glow: 0.4 });
    X.deer(g, lerp(1900, 1500, eio(clamp(lt / 2.5))), FLOOR, 0.9, t, { run: lt < 2.5 ? 1 : 0.15, face: -1 });
    top(g, t);
    B(g, t, { en: 'FILM: A SPELL', hi: 'फ़िल्म: जादू' }, A('deer', 1.5), { cx: 560, size: 38 });
    B(g, t, { en: 'VALMIKI: HER OWN WISH', hi: 'वाल्मीकि: उनकी अपनी इच्छा' }, A('nospell', 0), { cx: 1360, size: 38 });
  }, { note: 'golden deer' });
  shot('b2', A('chase', -0.3), (g, lt, d, t) => {
    forest(g, t);
    K.puppet(g, 1080, FLOOR - 4, 0.9, { look: 'sita', t, glow: 0.4 });
    K.puppet(g, 760, FLOOR, 0.95, { look: 'lakshmana', t });
    const k = clamp(lt / 3.5);
    X.deer(g, lerp(1500, 2200, k), FLOOR, 0.9, t, { run: 1 });
    K.puppet(g, lerp(1280, 2050, k), FLOOR, 1.0, { look: 'rama', pose: { sh: [0.6, -0.3], el: [0.3, 0.2], walk: lt * 6 }, t });
    top(g, t); B(g, t, { en: '"HA SITA! HA LAKSHMANA!"', hi: '"हा सीते! हा लक्ष्मण!"' }, A('chase', 3.2), { size: 42 });
  }, { note: 'Rama chases' });
  shot('b3a', A('soften', -0.4), (g, lt, d, t) => {   // Lakshmana refuses to leave
    forest(g, t);
    K.puppet(g, 1080, FLOOR - 4, 0.9, { look: 'sita', face: -1, pose: { sh: [0.9, 0.3], el: [0.5, 0.4] }, t, glow: 0.3 });
    K.puppet(g, 760, FLOOR, 0.95, { look: 'lakshmana', pose: { sh: [0.15, 0.1], el: [0.2, 0.2] }, t });
    top(g, t); B(g, t, { en: 'HE REFUSES TO LEAVE', hi: 'लक्ष्मण जाने से मना करते हैं' }, A('soften', 1.8));
    B(g, t, { en: 'NO ONE CAN HARM RAMA', hi: 'राम का कोई कुछ नहीं बिगाड़ सकता' }, A('threeworlds', 0), { y: 300, size: 34 });
  }, { cam: [760, 600], zoom: 0.07, note: 'Lakshmana refuses' });
  shot('b3', A('turns', -0.6), (g, lt, d, t) => {   // the quarrel
    forest(g, t, { warm: 1.1 });
    K.puppet(g, 1080, FLOOR - 4, 0.9, { look: 'sita', face: -1, pose: { sh: [1.2, 0.5], el: [0.3, 0.6] }, t, glow: 0.3 });
    K.puppet(g, 760, FLOOR, 0.95, { look: 'lakshmana', pose: { sh: [0.4, 0.2], el: [1.4, 0.3] }, t });
    X.arrows(g, 1020, 600, 830, 560, clamp((t - A('arrows', -0.5)) / 2.2), t, 4);
    top(g, t); Cc(g, t, { en: 'VALMIKI · ARANYA 3.45  [CE 3.43]', hi: 'वाल्मीकि · अरण्य 3.45' }, A('accuse', 0));
    const bd = t >= A('arrows', 0.2) ? [{ en: '"RED-HOT IRON ARROWS"', hi: '"तपे हुए लोहे के बाण"' }, A('arrows', 0.2)]
      : t >= A('godavari', -0.3) ? [{ en: 'GODAVARI · POISON · FIRE', hi: 'गोदावरी · विष · अग्नि' }, A('godavari', -0.3)]
      : [{ en: "WANTING HER? BHARATA'S AGENT?", hi: 'मन में खोट? भरत का भेजा?' }, A('accuse', 0.6)];
    B(g, t, bd[0], bd[1], { size: 40 });
  }, { cam: [1080, 600], zoom: 0.1, note: 'the accusation' });
  shot('b4', A('goes', -0.2), (g, lt, d, t) => {     // he leaves. no line.
    forest(g, t);
    K.puppet(g, 1080, FLOOR - 4, 0.9, { look: 'sita', t, glow: 0.3 });
    K.puppet(g, lerp(760, 120, clamp(lt / 4)), FLOOR, 0.95, { look: 'lakshmana', face: -1, pose: { sh: [0.3, -0.2], el: [0.2, 0.2], walk: lt * 5 }, t });
    top(g, t); B(g, t, { en: 'NO LAKSHMAN REKHA', hi: 'कोई लक्ष्मण रेखा नहीं' }, A('norekha', 0.4));
  }, { note: 'no line in Valmiki' });
  const tl = [{ en: 'Khotan', hi: 'खोतान', date: 'c. 9th c.' }, { en: 'Mahanataka', hi: 'महानाटक', date: '10th–14th c.' }, { en: 'Ranganatha', hi: 'रंगनाथ', date: 'c. 1300' },
    { en: 'Krittivasa', hi: 'कृत्तिवास', date: '15th c.' }, { en: 'Tulsidas', hi: 'तुलसीदास', date: '1570s' }, { en: 'Keshavdas', hi: 'केशवदास', date: '1601' }, { en: 'Radheshyam', hi: 'राधेश्याम', date: '20th c.' }, { en: 'Television', hi: 'टेलीविज़न', date: '1987' }];
  shot('b5', A('where', -0.2), (g, lt, d, t) => {
    stage(g, t, { hot: [960, 420] });
    const lit = t >= A('mahanataka', -0.3) ? 1 : t >= A('khotan', -0.3) ? 0 : -1;
    X.timeline(g, tl, clamp(lt / 4), t, { hi, y: 330, lit });   // camera follows (see cam fn below)
    if (t >= A('mahanataka', 0)) {
      const drawer = t >= A('ramadraws', -0.2) ? 'rama' : 'lakshmana';
      K.puppet(g, 760, FLOOR, 0.9, { look: drawer, pose: { sh: [1.1, 0.2], el: [0.5, 0.2] }, t });
      K.rings(g, 1100, FLOOR - 6, clamp((t - A('mahanataka', 0.8)) / 1.5), t, { n: 1, r0: 320 });
      K.puppet(g, 1100, FLOOR - 4, 0.85, { look: 'sita', t, glow: 0.4 });
    }
    top(g, t); B(g, t, { en: 'WHERE DID THE LINE COME FROM?', hi: 'रेखा आई कहाँ से?' }, A('where', 0), { y: 104, size: 38 });
    Cc(g, t, { en: 'D. STASIK, CRACOW INDOLOGICAL STUDIES 21.2 (2019)', hi: 'दानुता स्तासिक, क्राकोव इंडोलॉजिकल स्टडीज़ (2019)' }, A('khotan', 0));
  }, { zoom: 0.14, cam: [960, 420], note: 'timeline of the line' });
  shot('b6', A('ranga', -0.3), (g, lt, d, t) => {   // seven lines (music hush lands on "He draws seven")
    stage(g, t, { hot: [980, 460] }); K.tree(g, 300, FLOOR, 1.2, t); K.tree(g, 1660, FLOOR, 1.0, t); K.hut(g, 1080, FLOOR, 1.25);
    K.puppet(g, 1080, FLOOR - 4, 0.92, { look: 'sita', t, glow: 0.8 });
    K.puppet(g, 470, FLOOR, 0.95, { look: 'lakshmana', pose: { sh: [1.0, 0.2], el: [0.5, 0.2] }, t });
    K.rings(g, 1080, FLOOR - 6, clamp((t - A('seven', -1.5)) / 2.2), t, { n: 7, r0: 300, dr: 40 });
    top(g, t); B(g, t, { en: 'SEVEN LINES', hi: 'सात रेखाएँ' }, A('seven', 0.3));
    Cc(g, t, { en: 'RANGANATHA RAMAYANA · 3.18 (TELUGU, c. 1300)', hi: 'रंगनाथ रामायण · 3.18 (तेलुगु, लगभग 1300)' }, A('ranga', 0.4));
  }, { note: 'Ranganatha: seven' });
  shot('b7', A('tulsi', -0.2), (g, lt, d, t) => {   // Mandodari's taunt
    court(g, t);
    K.puppet(g, 640, FLOOR, 1.05, { look: 'ravan', pose: { sh: [0.2, 0.1], el: [0.4, 0.3], lean: -0.1 }, t });
    K.puppet(g, 1140, FLOOR, 0.92, { look: 'mandodari', face: -1, pose: { sh: [1.3, 0.3], el: [0.3, 0.4] }, t, alpha: clamp((t - A('mandodari', -0.8)) / 0.8) });
    top(g, t);
    B(g, t, '"रामानुज लघु रेख खचाई।\nसोउ नहिं नाघेहु असि मनुसाई॥"', A('mandodari', 0.3), { hi: true, size: 38 });
    Cc(g, t, { en: 'RAMCHARITMANAS · LANKA KAND 36.1', hi: 'रामचरितमानस · लंका कांड 36.1' }, A('mandodari', 0.3));
  }, { note: 'Mandodari taunt' });
  shot('b8', A('spread', -0.2), (g, lt, d, t) => {   // camera travels along the rope as each telling lights up
    const lit = Math.min(7, 3 + Math.floor(lt / 1.6)), u = clamp((lt - 0.5) / Math.max(1, d - 1));
    g.save(); g.translate(PW / 2, 540); g.scale(1.45, 1.45); g.translate(-lerp(820, 1560, eio(u)), -470);
    stage(g, t, { hot: [960, 420] }); X.timeline(g, tl, 1, t, { hi, y: 330, lit }); g.restore();
    top(g, t); B(g, t, { en: 'FROM STAGE TO SCREEN', hi: 'मंच से टीवी तक' }, A('spread', 0.4), { y: 300, size: 34 });
  }, { zoom: 0.0, note: 'spread to TV' });
  shot('b9', A('stasik', -0.2), (g, lt, d, t) => {   // who is to blame: two stages side by side
    stage(g, t, { hot: [960, 460] });
    K.hut(g, 520, FLOOR, 0.85); K.rings(g, 520, FLOOR - 6, 1, t, { n: 1, r0: 230 });
    K.puppet(g, lerp(520, 800, eio(clamp((t - A('blame', 1.5)) / 2))), FLOOR - 4, 0.75, { look: 'sita', t, glow: 0.3 });
    K.hut(g, 1400, FLOOR, 0.85); K.puppet(g, 1400, FLOOR - 4, 0.75, { look: 'sita', t, glow: 0.3, alpha: clamp((t - A('crosses', -0.5)) / 0.8) });
    top(g, t);
    if (t < A('blame', 0.6)) B(g, t, { en: 'WHO IS TO BLAME?', hi: 'दोष किसका?' }, A('stasik', 0.4));
    B(g, t, { en: 'LATER: SHE CROSSES', hi: 'बाद में: वो लाँघती हैं' }, A('blame', 0.6), { cx: 520, size: 34 });
    B(g, t, { en: 'VALMIKI: TAKEN AT HOME', hi: 'वाल्मीकि: घर से उठाई गईं' }, A('crosses', 0), { cx: 1400, size: 34 });
    Cc(g, t, { en: 'D. STASIK (2019)', hi: 'दानुता स्तासिक (2019)' }, A('stasik', 0.3));
  }, { note: 'who is to blame' });

  // ---------------- THE GUEST ----------------
  shot('g1', A('guest', -0.3), (g, lt, d, t) => {
    forest(g, t);
    const k = eio(clamp(lt / 2.5));
    K.puppet(g, lerp(1900, 1420, k), FLOOR, 1.0, { look: 'disguise', face: -1, pose: { sh: [0.4, 0.2], el: [1.2, 0.3], walk: lt * 4 * (1 - k) }, t });
    const off = eio(clamp((t - A('seat', 0)) / 1.2));
    K.puppet(g, 1080, FLOOR - 4, 0.9, { look: 'sita', pose: { sh: [lerp(0.6, 1.25, off), 0.2], el: [lerp(1.2, 0.5, off), 0.3] }, t, glow: 0.3 });
    X.kalash(g, lerp(1160, 1270, off), FLOOR - 2 - off * 150, 0.9);
    top(g, t); Cc(g, t, { en: 'VALMIKI · ARANYA 3.46', hi: 'वाल्मीकि · अरण्य 3.46' }, A('guest', 0.8));
    if (t < A('virtue', 0)) B(g, t, { en: 'A SEAT · WATER · FOOD', hi: 'आसन · जल · भोजन' }, A('seat', 0), { size: 40 });
    else B(g, t, { en: 'HOSPITALITY: HER VIRTUE', hi: 'अतिथि-सत्कार: उनका गुण' }, A('virtue', 0), { size: 40 });
  }, { note: 'the guest in Valmiki' });
  shot('g2', A('test', -0.4), (g, lt, d, t) => {
    forest(g, t);
    K.rings(g, 1080, FLOOR - 6, 1, t, { n: 1, r0: 300 });
    const back = clamp((t - A('recites', 1.2)) / 1.5), out = eio(clamp((t - A('steps', -0.5)) / 2));
    K.puppet(g, lerp(1450, 1600, back), FLOOR, 1.0, { look: 'disguise', face: back > 0.4 && out < 0.5 ? 1 : -1, pose: { sh: [0.4, 0.2], el: [1.2, 0.3] }, t });
    K.puppet(g, lerp(1080, 1420, out), FLOOR - 4, 0.9, { look: 'sita', pose: { sh: [1.0, 0.2], el: [1.0, 0.3], walk: out > 0 && out < 1 ? t * 4 : 0 }, t, glow: 0.3 });
    top(g, t);
    if (t < A('recites', 0)) B(g, t, { en: '"RECITE THE RIG VEDA"', hi: '"ऋग्वेद का पाठ करो"' }, A('test', 0.8));
    else if (t < A('steps', -0.4)) B(g, t, { en: 'HE RECITES IT', hi: 'वो पाठ करता है' }, A('recites', 0));
    else B(g, t, { en: 'SHE STEPS OUT', hi: 'वो बाहर क़दम रखती हैं' }, A('steps', -0.4));
    Cc(g, t, { en: 'RAMAYANA: PART ONE (2026)', hi: 'रामायण: पार्ट वन (2026)' }, A('test', 0));
  }, { cam: [1250, 600], zoom: 0.08, note: 'the film adds a test' });
  shot('g3', A('tv', -1.5), (g, lt, d, t) => {     // the TV telling: alms refused across the line
    forest(g, t, { warm: 0.97 });
    K.rings(g, 1080, FLOOR - 6, 1, t, { n: 1, r0: 300 });
    const out = eio(clamp((lt - 4) / 2.5));
    K.puppet(g, 1480, FLOOR, 1.0, { look: 'disguise', face: -1, pose: { sh: [1.4, 0.2], el: [0.1, 0.3] }, t });
    K.puppet(g, lerp(1080, 1400, out), FLOOR - 4, 0.9, { look: 'sita', pose: { sh: [1.0, 0.2], el: [1.0, 0.3] }, t, glow: 0.3 });
    top(g, t); B(g, t, { en: 'TV: NO ALMS ACROSS THE LINE', hi: 'टीवी: रेखा के भीतर से भिक्षा नहीं' }, A('tv', 0), { size: 38 });
  }, { cam: [1250, 600], zoom: 0.05, note: 'the TV telling' });

  // ---------------- ACT 3: the touch ----------------
  shot('c1', A('touch', -0.3), (g, lt, d, t) => {
    stage(g, t, { hot: [960, 460], warm: 0.85 });
    const rise = eio(clamp((t - A('mules', -0.8)) / 3));
    X.chariot(g, 1250, FLOOR, 0.95, t, { rise, rider: (gg) => { if (rise > 0) { K.puppet(gg, 0, -190, 0.6, { look: 'sita', t, glow: 0.5 }); } } });
    if (rise === 0) K.puppet(g, 760, FLOOR, 1.05, { look: 'ravan', pose: { sh: [lerp(0.3, 1.25, eio(clamp((t - A('hair', -0.5)) / 1.5))), 0.2], el: [0.3, 0.3] }, t });
    top(g, t); Cc(g, t, { en: 'VALMIKI · ARANYA 3.49.17–19', hi: 'वाल्मीकि · अरण्य 3.49.17–19' }, A('hair', 0));
    B(g, t, { en: 'A GOLD CHARIOT DRAWN BY MULES', hi: 'खच्चरों से जुता सोने का रथ' }, A('mules', 0.4), { size: 36 });
  }, { note: 'Valmiki: the seizure (no contact shown)' });
  shot('c2', A('kamban', -0.4), (g, lt, d, t) => {
    stage(g, t, { hot: [960, 450] });
    const lift = eio(clamp((t - A('earth', -0.3)) / 2.5)) * 140;
    X.slab(g, 1150, FLOOR + 6, 360, lift, t);
    K.puppet(g, 1150, FLOOR - lift - 6, 0.85, { look: 'sita', t, glow: 0.5 });
    K.puppet(g, 760, FLOOR, 1.05, { look: 'ravan', pose: { sh: [1.3, 1.1], el: [0.4, 0.5] }, t });
    top(g, t); B(g, t, { en: 'HE NEVER TOUCHED HER', hi: 'उसने उन्हें नहीं छुआ' }, A('kamban', 1.2));
    Cc(g, t, { en: 'KAMBA RAMAYANAM · RAVANAN SOOZHCHI PADALAM, v. 72', hi: 'कंब रामायणम · रावणन सूळ्च्चि पडलम, पद 72' }, A('earth', 0));
  }, { note: 'Kamban: the earth' });
  shot('c3', A('why', -0.2), (g, lt, d, t) => {
    stage(g, t, { hot: [960, 430], warm: 1.05 });
    X.lotus(g, 960, 560 - eio(clamp(lt / 3)) * 60, 1.1, t, { glow: 0.7 + 0.3 * Math.sin(t * 2) });
    if (t > A('punjika', 2)) X.shatter(g, 1450, 640, 1.2, clamp((t - A('punjika', 2.5)) / 1.5), t);
    K.puppet(g, 520, FLOOR, 1.0, { look: 'ravan', pose: { sh: [0.1, 0.0], el: [1.9, 0.3], lean: -0.15 }, t });
    top(g, t);
    if (t < A('yuddha', 0)) B(g, t, { en: "BRAHMA'S WORD", hi: 'ब्रह्मा का वचन' }, A('why', 1.0));
    else if (t < A('punjika', 2)) B(g, t, { en: 'RAVANA ADMITS IT', hi: 'रावण ख़ुद मानता है' }, A('yuddha', 0));
    else B(g, t, { en: "BRAHMA'S CURSE", hi: 'ब्रह्मा का शाप' }, A('punjika', 2));
    Cc(g, t, { en: 'VALMIKI · YUDDHA KANDA 6.13.11–14', hi: 'वाल्मीकि · युद्ध कांड 6.13.11–14' }, A('yuddha', 0));
  }, { note: 'Brahma curse (Yuddha 6.13)' });
  shot('c4', A('uttara', -0.2), (g, lt, d, t) => {
    stage(g, t, { hot: [960, 430] });
    X.manuscripts(g, 960, 640, 1, hi ? ['युद्ध कांड', 'उत्तर कांड (बाद का)'] : ['YUDDHA KANDA', 'UTTARA KANDA (LATER)'], t, { hi, gap: 520, lit: 1 });
    top(g, t); B(g, t, { en: 'A SECOND CURSE: NALAKUBARA', hi: 'दूसरा शाप: नलकूबर' }, A('uttara', 0.8), { size: 40 });
    Cc(g, t, { en: 'VALMIKI · UTTARA KANDA 7.26', hi: 'वाल्मीकि · उत्तर कांड 7.26' }, A('uttara', 0.8));
  }, { note: 'Nalakubara' });
  shot('c5', A('sundara', -0.3), (g, lt, d, t) => {
    stage(g, t, { hot: [980, 450], warm: 0.95 });
    X.ashoka(g, 1250, FLOOR, 1.25, t);
    K.puppet(g, 1240, FLOOR - 4, 0.85, { look: 'sita', face: -1, t, glow: 0.4 });
    K.puppet(g, 620, FLOOR, 1.05, { look: 'ravan', pose: { sh: [0.7, 0.5], el: [0.9, 0.9] }, t });
    top(g, t); B(g, t, { en: '"I WILL NOT TOUCH YOU\nAGAINST YOUR WILL"', hi: '"तुम्हारी इच्छा के बिना\nमैं तुम्हें नहीं छुऊँगा"' }, A('sundara', 1.5), { size: 38 });
    Cc(g, t, { en: 'VALMIKI · SUNDARA KANDA 5.20.6', hi: 'वाल्मीकि · सुंदर कांड 5.20.6' }, A('sundara', 0.5));
  }, { note: 'Ashoka grove promise' });

  // ---------------- ACT 4: the Sita who was never taken ----------------
  shot('d0', A('millions', -0.6), (g, lt, d, t) => {
    stage(g, t, { hot: [960, 520], warm: 1.1 });
    X.diya(g, 960, FLOOR - 10, 0.8, t, { flame: clamp(lt / 1.5) });
    X.manuscripts(g, 960, 560, clamp((t - A('manas', 0)) / 1), hi ? ['रामचरितमानस'] : ['RAMCHARITMANAS'], t, { hi, lit: 0, s: 1.6 });
    top(g, t); B(g, t, { en: 'THE MOST IMPORTANT ANSWER', hi: 'सबसे अहम जवाब' }, A('millions', 0.5));
  }, { cam: [960, 520], zoom: 0.08, note: 'act 4 opener' });
  shot('d1', A('alone2', -0.4), (g, lt, d, t) => {
    stage(g, t, { hot: [960, 520], warm: 1.12 });
    X.diya(g, 1320, FLOOR - 10, 1.1, t, { flame: clamp(lt / 1.5) });
    const into = eio(clamp((t - A('fire', 0.5)) / 3));
    K.puppet(g, 620, FLOOR, 1.0, { look: 'rama', pose: { sh: [0.9, 0.2], el: [0.6, 0.3] }, t, glow: 0.4 });
    if (t >= A('reflection', -0.2)) K.puppet(g, 960, FLOOR, 0.92, { look: 'sita', face: -1, t, alpha: 0.9 });     // the reflection stays
    K.puppet(g, lerp(960, 1310, into), FLOOR, 0.92, { look: 'sita', face: into > 0 ? 1 : -1, t, glow: 1, alpha: 1 - into * 0.95 });
    top(g, t);
    if (t < A('fire', 0)) B(g, t, '"मैं कछु करबि ललित नरलीला"', A('humanpart', -0.2), { hi: true, size: 38 });
    else B(g, t, '"तुम्ह पावक महुँ करहु निवासा।\nजौ लगि करौं निसाचर नासा॥"', A('fire', 0), { hi: true, size: 38 });
    Cc(g, t, { en: 'RAMCHARITMANAS · ARANYA KAND 24.1–2', hi: 'रामचरितमानस · अरण्य कांड 24.1–2' }, A('manas', 0));
  }, { note: 'Maya Sita: into the fire' });
  shot('d2', A('adhyatma', -0.2), (g, lt, d, t) => {
    stage(g, t, { hot: [960, 500], warm: 1.1 });
    X.diya(g, 1320, FLOOR - 10, 1.0, t);
    K.puppet(g, 960, FLOOR, 0.92, { look: 'sita', face: -1, t, alpha: 0.9 });
    X.manuscripts(g, 480, 560, 1, hi ? ['अध्यात्म रामायण'] : ['ADHYATMA RAMAYANA'], t, { hi, lit: t < A('kurma', -0.3) ? 0 : -1 }); X.manuscripts(g, 480, 760, clamp((t - A('kurma', -0.5)) / 0.6), hi ? ['कूर्म पुराण'] : ['KURMA PURANA'], t, { hi, lit: 0 });
    top(g, t); Cc(g, t, { en: 'ADHYATMA RAMAYANA · ARANYA 7.1–4  ·  KURMA PURANA', hi: 'अध्यात्म रामायण · अरण्य 7.1–4  ·  कूर्म पुराण' }, A('adhyatma', 0.3));
    if (t < A('kurma', -0.5)) B(g, t, { en: 'THE SAME IN THE ADHYATMA', hi: 'अध्यात्म रामायण में भी यही' }, A('adhyatma', 0.4), { size: 38 });
    else B(g, t, { en: 'EVEN OLDER: KURMA PURANA', hi: 'और भी पुराना: कूर्म पुराण' }, A('kurma', -0.5), { size: 38 });
  }, { note: 'Adhyatma + Kurma' });
  shot('d3', A('never', -0.3), (g, lt, d, t) => {   // he carries away a shadow
    stage(g, t, { hot: [960, 460], warm: 0.95 });
    const rise = eio(clamp((t - A('shadowtaken', -0.5)) / 3));
    X.chariot(g, 1150, FLOOR, 0.95, t, { rise, rider: (gg) => K.puppet(gg, 0, -190, 0.6, { look: 'sita', t, alpha: 0.55 }) });
    top(g, t); B(g, t, { en: 'HE CARRIED AWAY A SHADOW', hi: 'वो एक छाया ले गया' }, A('shadowtaken', 0.2), { size: 40 });
  }, { note: 'a shadow taken' });
  shot('d4', A('lanka', -0.3), (g, lt, d, t) => {   // Agni returns the real Sita
    stage(g, t, { hot: [960, 520], warm: 1.15 });
    X.diya(g, 960, FLOOR - 10, 1.4, t, { flame: 1 });
    const back = eio(clamp((t - A('givesback', -0.5)) / 2.5));
    K.puppet(g, lerp(960, 1300, back), FLOOR, 0.92, { look: 'sita', t, glow: 1.2 * back, alpha: back });
    top(g, t); B(g, t, { en: 'THE FIRE GIVES HER BACK', hi: 'अग्नि उन्हें लौटाती है' }, A('givesback', 0.3));
  }, { note: 'Agni-pariksha recast' });
  shot('d5', A('happened', -1.2), (g, lt, d, t) => {
    stage(g, t, { hot: [960, 500], warm: 1.1 });
    X.manuscripts(g, 960, 640, 1, hi ? ['रामचरितमानस'] : ['RAMCHARITMANAS'], t, { hi, lit: 0 });
    top(g, t); B(g, t, { en: 'FOR MANAS READERS: WHAT HAPPENED', hi: 'मानस पढ़ने वालों के लिए: यही हुआ था' }, A('happened', -0.4), { size: 36 });
  }, { note: 'respectful close of act 4' });

  // ---------------- THE FARTHEST TELLINGS ----------------
  shot('e1', A('beyond', -0.3), (g, lt, d, t) => {
    stage(g, t, { hot: [960, 450] });
    K.puppet(g, 760, FLOOR, 1.0, { look: 'vidyadhara', pose: { sh: [0.9, 0.9], el: [1.6, 1.6] }, t });
    K.puppet(g, 1200, FLOOR, 0.95, { look: 'sage', face: -1, pose: { sh: [0.8, 0.2], el: [0.8, 0.2] }, t });
    top(g, t); B(g, t, { en: 'THE VOW', hi: 'व्रत' }, A('jain', 1.5));
    Cc(g, t, { en: 'VIMALASURI · PAUMACARIYA, CH. 14', hi: 'विमलसूरि · पउमचरियं, अध्याय 14' }, A('jain', 0));
  }, { note: 'Jain vow' });
  shot('e1b', A('vow', -2.0), (g, lt, d, t) => {
    stage(g, t, { hot: [960, 450] }); K.palace(g, 1350, FLOOR, 1.0, t);
    K.puppet(g, 700, FLOOR, 1.0, { look: 'vidyadhara', pose: { sh: [0.2, 0.1], el: [0.3, 0.3] }, t });
    K.puppet(g, 1400, FLOOR - 4, 0.85, { look: 'sita', face: -1, t, glow: 0.4 });
    top(g, t); B(g, t, { en: 'HE KEEPS HIS VOW', hi: 'वो व्रत नहीं तोड़ता' }, A('vow', -0.5));
  }, { note: 'Jain: vow kept' });
  shot('e2', A('jataka', -0.3), (g, lt, d, t) => {
    stage(g, t, { hot: [960, 450] });
    X.manuscripts(g, 960, 640, 1, hi ? ['दशरथ जातक (461)'] : ['DASARATHA JATAKA (461)'], t, { hi, lit: 0 });
    top(g, t); B(g, t, { en: 'NO ABDUCTION AT ALL', hi: 'हरण होता ही नहीं' }, A('jataka', 0.5));
  }, { note: 'Jataka' });
  shot('e3', A('ramakien', -0.3), (g, lt, d, t) => {
    stage(g, t, { hot: [960, 450], warm: 0.95 });
    K.palace(g, 1500, 770, 0.7, t); X.river(g, 760, t, { basket: clamp(lt / 8) });
    top(g, t);
    if (t < A('adrift', -0.3)) B(g, t, { en: 'RAMAKIEN: HIS OWN DAUGHTER', hi: 'रामकियेन: उसकी अपनी बेटी' }, A('ramakien', 0.6), { size: 40 });
    else B(g, t, { en: 'SET ADRIFT AS A BABY', hi: 'बचपन में नदी में बहा दी गई' }, A('adrift', -0.3), { size: 40 });
    Cc(g, t, { en: 'RAMAKIEN (THAILAND)', hi: 'रामकियेन (थाईलैंड)' }, A('ramakien', 0.6));
  }, { note: 'Ramakien' });

  // ---------------- SCORECARD ----------------
  const rowsAt = (t) => {
    const R = [[{ en: 'Motive', hi: 'कारण' }, { en: 'mostly revenge', hi: 'ज़्यादातर बदला' }, { en: 'Valmiki: a spy, then desire', hi: 'वाल्मीकि: गुप्तचर, फिर इच्छा' }],
      [{ en: 'The deer', hi: 'हिरण' }, { en: 'a spell', hi: 'जादू' }, { en: 'Valmiki: her own wish', hi: 'वाल्मीकि: अपनी इच्छा' }],
      [{ en: 'The accusation', hi: 'सीता का आरोप' }, { en: 'cut', hi: 'हटा दिया' }, { en: 'Valmiki: 3.45', hi: 'वाल्मीकि: 3.45' }],
      [{ en: 'The line', hi: 'रेखा' }, { en: "Agastya's power", hi: 'अगस्त्य की शक्ति' }, { en: 'Mahanataka → TV', hi: 'महानाटक → टीवी' }],
      [{ en: 'Rig Veda test', hi: 'ऋग्वेद परीक्षा' }, { en: "the film's own", hi: 'फ़िल्म की अपनी' }, ''],
      [{ en: 'The touch', hi: 'स्पर्श' }, { en: t >= A('closest', -1) ? 'not shown · the curse' : 'not shown', hi: t >= A('closest', -1) ? 'नहीं दिखाया · शाप' : 'नहीं दिखाया' }, t >= A('closest', -1) ? { en: 'closest to KAMBAN', hi: 'कंबन के सबसे क़रीब' } : '', true]];
    return R.map((r) => [tx(r[0]), tx(r[1]), r[2] ? tx(r[2]) : '', r[3]]);
  };
  const rowT = () => [A('choose', 1.2), A('r_deer', -0.2), A('r_acc', -0.2), A('r_line', -0.2), A('r_rig', -0.2), A('cuts', -0.5)];
  shot('f1', A('choose', -0.3), (g, lt, d, t) => {
    stage(g, t, { hot: [960, 460] });
    top(g, t); X.scorecard(g, rowsAt(t), clamp(lt / 0.9), t, { hi, title: hi ? 'फ़िल्म ने क्या चुना?' : 'WHAT THE FILM CHOSE', reveal: rowT().map((a) => clamp((t - a) / 0.5)) });
  }, { note: 'scorecard' });
  shot('f2', A('cuts', -0.3), (g, lt, d, t) => {   // the curtain: the film cuts away
    forest(g, t);
    K.rings(g, 1080, FLOOR - 6, 1, t, { n: 1, r0: 300 });
    K.puppet(g, lerp(1080, 1400, eio(clamp(lt / 1.8))), FLOOR - 4, 0.9, { look: 'sita', t, glow: 0.3 });
    top(g, t); X.curtain(g, clamp((lt - 1.6) / 1.0));
    B(g, t, { en: 'THE FILM CUTS AWAY', hi: 'फ़िल्म यहीं कट जाती है' }, A('cuts', 1.2), { y: 300 });
  }, { note: 'film cuts away' });
  shot('f3', A('twothousand', -0.3), (g, lt, d, t) => {
    stage(g, t, { hot: [960, 420] });
    X.manuscripts(g, 960, 640, 1, hi ? ['वाल्मीकि', 'कंबन', 'रंगनाथ', 'तुलसीदास', 'जैन'] : ['VALMIKI', 'KAMBAN', 'RANGANATHA', 'TULSIDAS', 'JAIN'], t, { hi, gap: 340, s: 1.2, lit: 'all' });
    top(g, t); B(g, t, { en: 'DID HE TOUCH HER?', hi: 'क्या उसने छुआ?' }, A('twothousand', 1.0));
    B(g, t, { en: 'THE FILM: NO ANSWER', hi: 'फ़िल्म: कोई जवाब नहीं' }, A('refuses', 0), { y: 300, size: 36 });
  }, { note: 'two thousand years' });
  shot('f4', A('heads', -0.8), (g, lt, d, t) => {   // the ten heads close-up
    stage(g, t, { hot: [960, 420], warm: 1.12 });
    K.puppet(g, 900, FLOOR + 420, 1.75, { look: 'ravan', pose: { sh: [0.4, 0.1], el: [1.6, 0.4] }, t });
    top(g, t);
    B(g, t, { en: '"AUR KITNE\nSHRAAP LEGA?"', hi: '"और कितने\nशाप लेगा?"' }, A('shraap', -0.3), { cx: 1450, y: 300, size: 40 });
    Cc(g, t, { en: 'RAMAYANA: PART ONE (2026) · THE TEN HEADS', hi: 'रामायण: पार्ट वन (2026) · दस सिर' }, A('heads', 0));
  }, { note: 'ten heads' });
  shot('f5', A('answer', -0.3), (g, lt, d, t) => {
    stage(g, t, { hot: [960, 460] });
    top(g, t); X.scorecard(g, rowsAt(t), 1, t, { hi, title: hi ? 'फ़िल्म ने क्या चुना?' : 'WHAT THE FILM CHOSE', glowLast: clamp((t - A('closest', -1)) / 0.6) });
  }, { cam: [960, 820], zoom: 0.16, note: 'scorecard final' });
  shot('f5b', A('closest', 1.2), (g, lt, d, t) => {     // payoff: back to Kamban's lifted earth
    stage(g, t, { hot: [960, 450], warm: 1.08 });
    const lift = 60 + eio(clamp(lt / 3)) * 80;
    X.slab(g, 1150, FLOOR + 6, 360, lift, t);
    K.puppet(g, 1150, FLOOR - lift - 6, 0.85, { look: 'sita', t, glow: 0.7 });
    K.puppet(g, 760, FLOOR, 1.05, { look: 'ravan', pose: { sh: [1.3, 1.1], el: [0.4, 0.5] }, t });
    top(g, t); B(g, t, { en: 'CLOSEST TO KAMBAN', hi: 'कंबन के सबसे क़रीब' }, A('closest', 1.2));
  }, { note: 'payoff: Kamban' });
  shot('f6', A('which', -0.3), (g, lt, d, t) => {
    stage(g, t, { hot: [960, 420], warm: 1.05 });
    X.manuscripts(g, 960, 640, clamp(lt / 2), hi ? ['वाल्मीकि', 'कंबन', 'रंगनाथ', 'तुलसीदास', 'जैन'] : ['VALMIKI', 'KAMBAN', 'RANGANATHA', 'TULSIDAS', 'JAIN'], t, { hi, gap: 340, s: 1.2, lit: Math.floor(lt / 0.9) % 5 });
    top(g, t); B(g, t, { en: 'WHICH TELLING DO YOU BELIEVE?', hi: 'आप किस कथा को मानते हैं?' }, A('which', 0), { size: 40 });
  }, { note: 'question' });
  shot('f7', A('next', -0.3), (g, lt, d, t) => {
    stage(g, t, { hot: [960, 480] });
    X.diya(g, 960, FLOOR - 10, 0.6, t);
    top(g, t); B(g, t, { en: 'NEXT: AHALYA\nSTONE, OR INVISIBLE?', hi: 'अगली बार: अहल्या\nपत्थर, या अदृश्य?' }, A('next', 0.2), { y: 220 });
  }, { note: 'end card' });

  return { shots, cues };
}
