// "The Only Way to Kill Indrajit" shot list (editor_plan.md section G). One list serves EN and HI: shots are anchored to
// phrases in the narration (A(key) = time the phrase is spoken). Valmiki = colour stages; later tellings = shadow screen.
import * as A_ from './art.js';
import * as H from './hud.js';
const { W, FY, clamp, lerp, eio, hash, glow, ch, lying, sil, pose, ST, EP } = A_;

const AN = {
  heard: ["You've probably heard", 'तुमने शायद सुना'], killI: ['could kill Indrajit', 'सोया न हो।'], never: ['Valmiki never says that', 'वाल्मीकि ऐसा कहीं नहीं'],
  cond: ['the condition for his death', 'उसकी मृत्यु की शर्त'], read: ['going to read it', 'हम पढ़ेंगे'], first: ['But first', 'पर उससे पहले'], twice: ['Twice.', 'वो भी दो बार'],
  shakti: ['And the Shakti', 'और जिस शक्ति'], ravandid: ['Ravan did', 'रावण ने चलाई थी'], invis: ['turned invisible', 'अदृश्य हो जाता था'], army: ['struck down an army', 'पूरी सेना गिरा दी'],
  watch: ['made Hanuman watch', 'हनुमान की आँखों के सामने'], except: ["Except it wasn't Sita", 'पर वो सीता थीं ही नहीं'], eye: ['Keep your eye on the fire', 'उस अग्नि पर नज़र'],
  born: ['He was born Meghanada', 'जन्म के समय'], captures: ['captures Indra', 'इंद्र को बंदी'], newname: ['Indrajit, the conqueror', 'इंद्रजित, यानी'], boon: ['With the name comes a boon', 'नाम के साथ'],
  remember: ['Remember that fire', 'ये अग्नि याद रखना'], war: ['The war for Sita', 'सीता के लिए युद्ध'], invisible: ['He becomes invisible', 'वो अदृश्य हो जाता है'],
  nowhere: ['From somewhere no one can see', 'ऐसी जगह से'], serpents: ['They are serpents', 'ये नाग हैं'], bind: ['The serpent arrows bind', 'नागपाश दोनों भाइयों'], porc: ['like two porcupines', 'जैसे दो साही'],
  pushpaka: ['Then Sita is flown', 'फिर पुष्पक विमान में'], trijata: ['Trijata who comforts', 'त्रिजटा उन्हें दिलासा'], garuda: ['saved by Garuda', 'फिर गरुड़ आकाश से'], r1: ['Round one goes', 'पहला दौर'],
  comes: ['When he comes back', 'जब वो लौटता है'], crore: ['sixty-seven crore', 'सड़सठ करोड़'], fall2: ['fall unconscious', 'बेहोश होकर'], r2: ['Round two goes', 'दूसरा दौर'],
  torches: ['search the field with torches', 'मशालें लेकर'], alive: ['is Hanuman alive', 'क्या हनुमान जीवित है'], lives: ['the army lives', 'सेना मरकर भी'],
  north: ['sends Hanuman north', 'हनुमान को उत्तर भेजते'], hide: ['The herbs hide from him', 'जड़ी-बूटियाँ हनुमान से छिप'], uproot: ['uproots the whole peak', 'पूरी चोटी उखाड़कर'], firstm: ["That's Hanuman's first mountain", 'ये हनुमान का पहला पर्वत'],
  wait: ['Wait.', 'रुको।'], manas: ['In the Ramcharitmanas', 'तुलसीदास की रामचरितमानस'], sushen: ['Sushen names the herb', 'सुषेण वैद्य'], vthrows: ['the man who throws the spear', 'शक्ति चलाने वाला रावण'],
  notonce: ['Not once, but twice', 'एक बार नहीं'], flies2: ['flies for a mountain twice', 'दो बार उड़ते हैं'], folded: ['famous scene', 'मशहूर दृश्य'],
  nextw: ["next weapon isn't an arrow", 'अगला हथियार'], woman: ['a woman who looks exactly like Sita', 'हूबहू सीता जैसी'], kills: ['in front of Hanuman, he kills her', 'हनुमान के सामने ही'],
  vsees: ["It's Vibhishana who sees", 'विभीषण ही इस चाल'], maya: ['It was maya', 'वो माया थी'], promised: ['the verse we promised', 'जिसका हमने वादा'], enemy: ['That enemy of yours', 'जो शत्रु तुम पर'],
  whole: ["That's the whole condition", 'बस इतनी सी शर्त'], reach: ['Reach him before the fire is fed', 'अग्नि जलने से पहले उस तक'], exact: ['And this exact scene', 'और इसी दृश्य'],
  where: ['So where does the fourteen', 'तो फिर चौदह साल'], tamasa: ['by the Tamasa river', 'तमसा नदी के किनारे'], ganga: ['At the Ganga', 'फिर गंगा पर'], five: ['But five chapters later', 'लेकिन पाँच सर्ग बाद'],
  tilaka: ['An eighteenth-century commentary', 'अठारहवीं सदी की'], laid: ['laid to rest by this verse', 'ख़ारिज हो जाती है'], famous: ['already famous back then', 'किंवदंती तब भी'],
  purana: ['does exist, in a Purana', 'मिलती ज़रूर है'], telugu: ["Telugu women's songs", 'तेलुगु स्त्रियों'], uinv: ['Urmila is in Valmiki', 'उर्मिला वाल्मीकि में हैं'], short: ['made a short about her', 'शॉर्ट बनाया है'],
  goes: ['So Lakshman goes to Nikumbhila', 'तो लक्ष्मण निकुंभिला जाते'], three: ['three whole chapters', 'पूरे तीन सर्ग'], weapon: ['Weapon meets weapon', 'अस्त्र से अस्त्र'],
  fits: ['Finally, Lakshman fits', 'आख़िर में लक्ष्मण'], vow: ['he makes a vow', 'सौगंध लेते हैं'], oath: ['If Ram, son of Dasharatha', 'अगर दशरथ-पुत्र राम'], flies: ['The arrow flies', 'बाण छूटता है'],
  gold: ['shining like gold', 'सोने की तरह'], conq: ['The conqueror of Indra, brought down', 'इंद्र को जीतने वाला, इंद्र के ही'],
  notall: ['Not everyone accepted', 'हर किसी को ये अंत'], dutt: ['Michael Madhusudan Dutt', 'माइकल मधुसूदन दत्त'], duttv: ["In Dutt's version", 'दत्त की कथा में विभीषण'],
  same: ['Same grove', 'यज्ञशाला भी वही'], door: ['he opens the temple door', 'मंदिर का दरवाज़ा'],
  here: ["So here is Valmiki's Indrajit", 'तो ये है वाल्मीकि का'], magic: ['He fought with magic', 'जो माया से लड़ा'], finally: ['And the Lakshman who finally', 'और जिस लक्ष्मण ने'],
  slept: ['He was a man who slept', 'वो ऐसा इंसान था'], whose: ['whose Meghnad', 'किसके मेघनाद'],
};
const TX = {   // on-screen text per language
  y14: ['14 years without sleep', '14 साल बिना नींद'], notV: ['Not in Valmiki', 'वाल्मीकि में नहीं'], twice: ['Twice', 'दो बार'], tulsi: ['Tulsidas', 'तुलसीदास'], valmiki: ['Valmiki', 'वाल्मीकि'],
  indraj: ['Indrajit · Meghnad', 'इंद्रजित · मेघनाद'], title: ['The only way to kill *Indrajit*', '*मेघनाद* को मारने का इकलौता तरीक़ा'], titleSub: ["in Valmiki's words", 'वाल्मीकि के शब्दों में'],
  conq: ['conqueror of Indra', 'इंद्र को जीतने वाला'], night1: ['Lanka · night one', 'लंका · पहली रात'], pushpaka: ['Pushpaka', 'पुष्पक'], i1: ['Indrajit 1', 'इंद्रजित 1'], i2: ['Indrajit 2', 'इंद्रजित 2'],
  brahm: ['Brahmastra', 'ब्रह्मास्त्र'], crore: ['67 crore', '67 करोड़'], rishabha: ['Rishabha', 'ऋषभ'], kailasa: ['Kailasa', 'कैलाश'], lanka: ['Lanka', 'लंका'], m1: ['Mountain 1', 'पर्वत 1'],
  check1: ['Valmiki check 1', 'वाल्मीकि चेक 1'], afterS: ['After the Shakti?', 'शक्ति के बाद?'], vRavan: ['Valmiki: Ravan', 'वाल्मीकि: रावण'], nik: ['Nikumbhila', 'निकुंभिला'],
  check2: ['Valmiki check 2', 'वाल्मीकि चेक 2'], awake: ['14 years awake?', '14 साल जागे?'], tamasa: ['Tamasa', 'तमसा'], ganga: ['Ganga', 'गंगा'], tilaka: ['Tilaka · 18th century', 'तिलक टीका · 18वीं सदी'],
  bvp: ['Brahmavaivarta Purana', 'ब्रह्मवैवर्त पुराण'], telugu: ['Telugu songs', 'तेलुगु लोकगीत'], rudra: ['Rudra', 'रुद्र'], mahe: ['Maheshvara', 'माहेश्वर'], dutt: ['Dutt · 1861', 'दत्त · 1861'],
  short: ['Short: Urmila', 'शॉर्ट: उर्मिला'], y1861: ['1861', '1861'], twiceS: ['twice', 'दो बार'],
  rows: [[['Who threw the Shakti?', 'Ravan', 'Meghnad'], ['How could he die?', 'Strike before the fire', '14 years awake'], ['Who led Lakshman in?', 'Vibhishana: the secret', 'Vibhishana: the door']],
         [['शक्ति किसने चलाई?', 'रावण', 'मेघनाद'], ['मृत्यु कैसे होती?', 'यज्ञ से पहले वार', '14 साल जागना'], ['लक्ष्मण को कौन लाया?', 'विभीषण: रहस्य', 'विभीषण: दरवाज़ा']]],
  hdr: [['Valmiki', 'Later tellings'], ['वाल्मीकि', 'बाद की कथाएँ']],
  oath: ['If Ram, son of Dasharatha, is devoted to *dharma*, *true to his word*, and unrivalled in valour, destroy this Indrajit', 'अगर दशरथ-पुत्र राम *धर्मात्मा* हैं, *सत्य के पक्के* हैं, और पराक्रम में उनका कोई सानी नहीं, तो इस इंद्रजित का अंत कर दो'],
};
const CARDS = {
  h: ['Yuddha Kanda 6.85', 'युद्ध कांड 6.85'], ut: ['Uttara Kanda 7.30 · often seen as a later addition', 'उत्तर कांड 7.30 · बाद में जोड़ा गया माना जाता है'],
  porc: ['Yuddha Kanda 6.50', 'युद्ध कांड 6.50'], porcQ: ['"like two porcupines"', '"जैसे दो साही"'], r1: ['Yuddha Kanda 6.45 · 6.47–48 · 6.50', 'युद्ध कांड 6.45 · 6.47–48 · 6.50'],
  r2: ['Yuddha Kanda 6.73–74', 'युद्ध कांड 6.73–74'], c1: ['Valmiki 6.59 · 6.74 · 6.101 · Manas, Lanka Kand 53–54', 'वाल्मीकि 6.59 · 6.74 · 6.101 · मानस, लंका कांड 53–54'],
  fs: ['Yuddha Kanda 6.81 · 6.84', 'युद्ध कांड 6.81 · 6.84'], v: ['Yuddha Kanda 6.85', 'युद्ध कांड 6.85'],
  vQ: ['"That enemy of yours who strikes while you have not arrived at Nikumbhila, or have not offered oblations to the sacred fire, will be the cause of your killing."', '"जो शत्रु तुम पर तब वार करेगा, जब तुम निकुंभिला न पहुँचे हो, या जब तुमने अग्नि में आहुति न दी हो, वही तुम्हारी मृत्यु का कारण बनेगा।"'],
  wake: ['Ayodhya Kanda 2.56.1', 'अयोध्या कांड 2.56.1'], wakeQ: ['"Rama gently woke Lakshmana, who was asleep."', '"राम ने सोए हुए लक्ष्मण को धीरे से जगाया।"'],
  c2: ['Ayodhya 2.46 · 2.51 · 2.56.1 · Tilaka · Brahmavaivarta 116', 'अयोध्या 2.46 · 2.51 · 2.56.1 · तिलक · ब्रह्मवैवर्त 116'], bala: ['Bala Kanda 1.71.21–22', 'बाल कांड 1.71.21–22'],
  duel: ['Yuddha Kanda 6.88–6.90', 'युद्ध कांड 6.88–6.90'], dutt: ['Michael Madhusudan Dutt, Meghnad Badh Kavya (1861)', 'माइकल मधुसूदन दत्त, मेघनाद वध काव्य (1861)'],
};

export function buildFilm(lines, lang) {
  const hi = lang === 'hi', L = hi ? 1 : 0, tx = (k) => TX[k][L], cd = (k) => CARDS[k][L];
  const nz = (s) => s.normalize('NFC').replace(/़/g, '').replace(/[’‘]/g, "'");
  const A = (key, off = 0) => { const ph = nz(AN[key][L]); const l = lines.lines.find((x) => nz(x.text).includes(ph));
    if (!l) throw new Error(`anchor "${key}" (${ph}) not found in ${lang}`); const fr = nz(l.text).indexOf(ph) / Math.max(1, nz(l.text).length); return l.start + fr * (l.end - l.start) + off; };
  const LE = (key, off = 0) => { const ph = nz(AN[key][L]); const l = lines.lines.find((x) => nz(x.text).includes(ph)); return l.end + off; };
  const shots = [], hud = [], cues = [];
  const shot = (id, at, draw, o = {}) => shots.push({ id, at, draw, ...o });
  const cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const H2 = (fn) => hud.push(fn);
  const k = (t, a, d = 0.8) => clamp((t - a) / d);
  const KF = (...rows) => rows;                     // camK keyframes [t, zoom, x, y]
  const pAt = (t, keys, d = 0.5) => EP.poseAt ? null : null; // (poses eased below with mix)
  const mixPose = (t, a, b, t0, d = 0.5) => { const u = eio(k(t, t0, d)), out = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[key], y = b[key]; out[key] = Array.isArray(x) && Array.isArray(y) ? x.map((v, i) => lerp(v, y[i], u)) : typeof x === 'number' && typeof y === 'number' ? lerp(x, y, u) : u < 0.5 ? x ?? y : y ?? x; } return out; };
  const P = A_.P;

  // ================= HOOK =================
  const tH = A('heard', -0.15) < 0.05 ? 0 : A('heard', -0.15);
  shot('h1', 0, (g, lt, t) => { A_.grove(g, t, { fire: 1 }); A_.altar(g, 960, FY + 10, 1.25, t);
    ch(g, 'indrajit', 1250, FY + 6, 0.85, t, { face: -1, pose: pose('kneel', { expr: 'calm', blink: t < A('eye') ? 1 : 0 }) });
    A_.smoke(g, t, 960, FY - 200, { col: '110,60,140', a: 0.16 }); A_.embers(g, t, 50); },
    { cam: KF([0, 2.3, 960, 720], [1.3, 1.55, 1000, 600], [2.7, 1.8, 1150, 520], [A('killI'), 1.5, 1050, 560], [A('never') + 0.4, 1.35, 1080, 560]), note: 'grove: fire ECU, pull back to Indrajit kneeling', look: { bloom: 0.85, chroma: 0.0012 } });
  H2((o, t) => { H.burn && null; });
  H2((o, t) => H.title(o, t, 0.6, A('never') + 1.2, tx('y14'), 110, 330, { size: 74 }));
  H2((o, t) => H.stamp(o, t, A('never'), A('never') + 1.4, tx('notV'), 470, 400, { size: 60 }));
  H2((o, t) => H.label(o, t, A('killI'), A('cond') - 0.2, tx('indraj'), 1290, 180, { gold: false }));
  cue(0, 'crackle', { len: 40 }); cue(A('never'), 'slam'); cue(A('never'), 'braam'); cue(A('cond') - 0.5, 'whoosh');
  shot('h2', A('cond') - 0.1, (g, lt, t) => { A_.manuscript(g, t, { glowLeaf: 1 }); },
    { xf: 0.25, cam: KF([A('cond') - 0.1, 1.6, 960, 450], [A('read'), 1.0, 960, 540], [A('read') + 0.2, 1.6, 960, 450], [A('first') - 0.1, 1.7, 960, 450]), note: 'push through fire -> manuscript', lookFn: (lt) => ({ flash: Math.max(0, 0.9 - lt * 3) }) });
  H2((o, t) => { if (t < A('read') || t > A('first')) return; const kk = k(t, A('read'), 0.4); o.save(); o.globalAlpha = kk; o.fillStyle = 'rgba(240,184,58,0.9)'; o.fillRect(560, 470, 800, 90); o.restore(); });
  H2((o, t) => H.label(o, t, A('read'), A('first'), cd('h'), 960, 360, { align: 'center', size: 44, gold: true }));
  cue(A('read'), 'hit');
  // brothers fall under purple arrows
  shot('h3', A('first'), (g, lt, t) => { ST.back(g, 'battle', t); g.fillStyle = 'rgba(10,8,30,0.55)'; g.fillRect(0, 0, W, 1080);
    const fall = k(t, A('first') + 1.2, 0.6);
    for (let i = 0; i < 9; i++) A_.arrow(g, 300 + i * 160, -40, 860 + (i % 3) * 90, FY - 120, ((t - A('first') - i * 0.12) / 0.7), { col: '190,110,230' });
    if (fall < 1) { ch(g, 'rama', 820, FY, 0.82, t, { pose: mixPose(t, P.drawBow, P.shock, A('first') + 0.8) }); ch(g, 'lakshmana', 1080, FY, 0.82, t, { pose: mixPose(t, P.guard, P.shock, A('first') + 0.8) }); }
    else { lying(g, 'rama', 760, FY, 0.82, t); lying(g, 'lakshmana', 1060, FY + 20, 0.82, t); }
    A_.pennant(g, 1640, FY - 380, t, 1); },
    { cam: KF([A('first'), 1.12, 960, 520], [A('twice') - 0.1, 1.2, 960, 560]), note: 'battlefield: arrows, brothers fall', look: { thr: 0.6 } });
  cue(A('first') + 0.2, 'whoosh'); cue(A('first') + 1.2, 'boom');
  shot('h4', A('twice') - 0.05, (g, lt, t) => { ST.back(g, 'battle', t); lying(g, 'rama', 760, FY, 0.82, t); lying(g, 'lakshmana', 1060, FY + 20, 0.82, t); A_.pennant(g, 1640, FY - 380, t, 2);
    g.fillStyle = `rgba(255,250,235,${0.4 * (1 - k(t, A('twice'), 0.8))})`; g.fillRect(0, 0, W, 1080); },
    { cam: KF([A('twice'), 1.25, 960, 600]), note: 'whip: Brahmastra-bleached field', lookFn: (lt) => ({ flash: Math.max(0, 0.25 - lt * 0.5) }) });
  H2((o, t) => H.kinetic(o, t, A('twice'), A('shakti') - 0.1, tx('twice'), 960, 300, { size: 150 }));
  cue(A('twice'), 'boom');
  shot('h5', A('shakti') - 0.1, (g, lt, t) => { A_.screen(g, t); const u = clamp((t - A('shakti') - 0.6) / 0.8);
    sil(g, 'indrajitS', 620, FY, 0.85, t, { pose: mixPose(t, P.guard, P.point, A('shakti') + 0.3, 0.3) });
    if (t < A('ravandid') - 1.4) A_.arrow(g, 760, FY - 360, 1260, FY - 330, u, { col: '255,140,60', len: 180 });
    sil(g, 'lakshmana', 1300, FY, 0.85, t, { light: true, face: -1, pose: P.guard }); },
    { xf: 0.2, cam: KF([A('shakti'), 1.3, 960, 540], [A('ravandid') - 1, 1.12, 960, 540]), note: 'shadow: Tulsidas Meghnad throws', look: { bloom: 0.6, thr: 0.75 } });
  H2((o, t) => H.label(o, t, A('shakti') + 0.2, A('ravandid') - 0.1, tx('tulsi'), 960, 110, { align: 'center' }));
  cue(A('shakti') - 0.1, 'swell');
  shot('h6', A('ravandid') - 0.15, (g, lt, t) => { ST.back(g, 'lanka', t); ch(g, 'ravan', 980, FY, 0.95, t, { pose: mixPose(t, P.angry, P.point, A('ravandid'), 0.3), face: -1 }); ST.front(g, 'lanka', t); },
    { cam: KF([A('ravandid') - 0.15, 1.6, 980, 430], [A('invis') - 0.2, 1.45, 980, 460]), note: 'Valmiki: Ravan did', look: { thr: 0.7 } });
  H2((o, t) => H.label(o, t, A('ravandid'), A('invis') - 0.2, tx('valmiki'), 960, 110, { align: 'center', gold: true }));
  cue(A('ravandid'), 'slam');
  shot('h7', A('invis') - 0.2, (g, lt, t) => { ST.back(g, 'battle', t); g.fillStyle = 'rgba(10,8,30,0.5)'; g.fillRect(0, 0, W, 1080);
    const d = k(t, A('invis') + 0.3, 1.2); ch(g, 'indrajit', 1000, FY - 30, 0.9, t, { pose: P.drawBow, alpha: 1 - d });
    if (d > 0 && d < 1) { glow(g, 1000, FY - 300, 360, '150,70,190', 0.6 * Math.sin(d * Math.PI)); } },
    { cam: KF([A('invis') - 0.2, 1.5, 1000, 520]), note: 'invisible dissolve', lookFn: (lt, t) => ({ chroma: 0.0012 + 0.01 * Math.sin(clamp((t - A('invis') - 0.3) / 1.2) * Math.PI) }) });
  cue(A('invis'), 'whoosh', { rev: true });
  shot('h8', A('army') - 0.1, (g, lt, t) => { ST.back(g, 'battle', t); g.fillStyle = 'rgba(20,30,60,0.45)'; g.fillRect(0, 0, W, 1080);
    const u = k(t, A('army') + 0.5, 1.5); A_.army(g, t, { fall: u * 1.4 }); A_.orb(g, 960, 300 + 0 * u, 70, t, { k: 1 - u * 0.6 }); A_.shockwave(g, 960, FY, u); },
    { cam: KF([A('army') - 0.1, 1.15, 960, 520]), note: 'Brahmastra: army topples', shake: (t) => (t > A('army') + 0.5 && t < A('army') + 1.3 ? 8 : 0) });
  cue(A('army') + 0.3, 'riser'); cue(A('army') + 0.5, 'boom');
  shot('h9', A('watch') - 0.1, (g, lt, t) => { ST.back(g, 'battle', t); g.fillStyle = 'rgba(180,170,190,0.35)'; g.fillRect(0, 0, W, 1080); A_.mist(g, t, FY - 60);
    ch(g, 'indrajit', 1240, FY - 20, 0.7, t, { face: -1, pose: mixPose(t, P.stand, P.swordUp, A('watch') + 0.6, 0.4) });
    ch(g, 'sita', 1080, FY - 20, 0.66, t, { pose: P.sad });
    ch(g, 'hanuman', 360, FY + 160, 1.25, t, { pose: P.shock }); },
    { cam: KF([A('watch') - 0.1, 1.3, 900, 540], [A('except') - 0.4, 1.3, 900, 540], [A('except') - 0.3, 1.75, 380, 420]), note: 'false Sita: cut on the raise' });
  cue(A('watch'), 'heartbeat');
  shot('h10', A('except') - 0.05, (g, lt, t) => { ST.back(g, 'battle', t); g.fillStyle = 'rgba(180,170,190,0.35)'; g.fillRect(0, 0, W, 1080);
    const u = k(t, A('except'), 1.0); ch(g, 'indrajit', 1240, FY - 20, 0.7, t, { face: -1, pose: P.swordUp }); ch(g, 'sita', 1080, FY - 20, 0.66, t, { pose: P.sad, alpha: 1 - u });
    A_.smoke(g, t * 2, 1080, FY - 160, { col: '150,90,200', a: 0.35 * u, spread: 200 }); },
    { cam: KF([A('except'), 1.5, 1120, 520]), note: 'maya shatters', lookFn: (lt) => ({ chroma: 0.0012 + 0.012 * Math.max(0, 1 - lt * 1.5) }) });
  cue(A('except'), 'hush');
  shot('h11', A('eye') - 0.15, (g, lt, t) => { A_.grove(g, t, { fire: 1 }); A_.altar(g, 960, FY + 10, 1.25, t);
    ch(g, 'indrajit', 1250, FY + 6, 0.85, t, { face: -1, pose: pose('kneel', { expr: t > A('eye') + 0.8 ? 'angry' : 'calm', blink: t > A('eye') + 0.6 ? 0 : 1 }) }); A_.embers(g, t, 60); },
    { xf: 0.4, cam: KF([A('eye') - 0.15, 1.4, 1150, 520], [LE('eye') + 0.4, 1.85, 960, 720], [LE('eye') + 3.5, 1.95, 960, 700]), note: 'eyes open, push to fire, title' });
  H2((o, t) => H.title(o, t, LE('eye') + 0.3, A('born') - 0.3, tx('title'), 120, 360, { size: 104, sub: tx('titleSub') }));
  cue(LE('eye'), 'riser'); cue(LE('eye') + 1.3, 'boom');

  // ================= THE BOY WHO BEAT INDRA (shadow) =================
  shot('u1', A('born') - 0.3, (g, lt, t) => { A_.screen(g, t, { hot: [960, 360] });
    for (let i = 0; i < 4; i++) { const x = ((t * 30 + i * 520) % 2400) - 300; g.fillStyle = 'rgba(60,30,12,0.5)'; g.beginPath(); g.ellipse(x, 200 + i * 40, 220, 50, 0, 0, Math.PI * 2); g.fill(); }
    const wx = lerp(500, 820, k(t, A('born'), 6)); sil(g, 'indrajitS', wx, FY, 0.8, t, { pose: pose('stand', { walk: 1 }) }); sil(g, 'rama', wx + 300, FY, 0.78, t, { light: true, pose: pose('sad', { walk: 1 }) });
    if (t > A('captures') - 0.5) { const r = k(t, A('captures') - 0.5, 0.8), x0 = wx + 70, y0 = FY - 250, x1 = lerp(x0, wx + 250, r), y1 = FY - 230; g.save(); g.strokeStyle = '#1A1210'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, y0 + 60, x1, y1); g.stroke(); g.restore(); } },
    { xf: 0.3, cam: KF([A('born') - 0.3, 1.45, 700, 520], [A('newname'), 1.2, 900, 540]), note: 'Uttara: young Meghanada leads Indra', look: { bloom: 0.55, thr: 0.78 } });
  H2((o, t) => H.card(o, t, A('captures'), A('boon') - 0.2, cd('ut'), '', { hi }));
  H2((o, t) => H.title(o, t, A('newname'), A('boon') + 0.2, hi ? '*इंद्रजित*' : '*Indrajit*', 1180, 260, { size: 130, sub: tx('conq') }));
  cue(A('born') - 0.3, 'swell');
  shot('u2', A('boon') - 0.1, (g, lt, t) => { A_.screen(g, t, { hot: [960, 420] }); sil(g, 'indrajitS', 820, FY, 0.85, t, { pose: pose('kneel', {}) });
    const grow = k(t, A('remember'), 2.5); A_.flame(g, 1080, FY - 4, 0.35 + grow * 1.2, t); },
    { cam: KF([A('boon') - 0.1, 1.3, 900, 560], [A('remember'), 1.8, 1060, 700], [A('war') - 0.2, 1.95, 1080, 650]), note: 'boon tied to fire; flame grows', look: { bloom: 0.8, thr: 0.7 } });
  cue(A('remember'), 'crackle', { len: 6 });

  // ================= ROUND ONE =================
  shot('r1', A('war') - 0.3, (g, lt, t) => { ST.back(g, 'battle', t); g.fillStyle = 'rgba(10,8,34,0.55)'; g.fillRect(0, 0, W, 1080);
    const d = k(t, A('invisible'), 1.1); ch(g, 'indrajit', 980, FY - 40, 0.9, t, { pose: P.drawBow, alpha: 1 - d }); ch(g, 'guard', 640, FY, 0.8, t, { pose: P.guard }); ch(g, 'guard', 1380, FY, 0.8, t, { face: -1, pose: P.guard });
    A_.embers(g, t, 40); A_.pennant(g, 1640, FY - 380, t, 0); if (d > 0 && d < 1) glow(g, 980, FY - 320, 340, '150,70,190', 0.6 * Math.sin(d * Math.PI)); },
    { xf: 0.5, cam: KF([A('war') - 0.3, 1.2, 960, 520], [A('invisible') - 0.5, 1.5, 980, 500]), note: 'round one: Indrajit vanishes', lookFn: (lt, t) => ({ chroma: 0.0012 + 0.01 * Math.sin(clamp((t - A('invisible')) / 1.1) * Math.PI) }) });
  shot('r2', A('nowhere') - 0.1, (g, lt, t) => { ST.back(g, 'battle', t); g.fillStyle = 'rgba(10,8,34,0.55)'; g.fillRect(0, 0, W, 1080);
    const bound = k(t, A('bind'), 0.8);
    if (t < A('bind') + 0.8) { ch(g, 'rama', 820, FY, 0.85, t, { pose: mixPose(t, P.guard, P.shock, A('serpents'), 0.4) }); ch(g, 'lakshmana', 1100, FY, 0.85, t, { pose: mixPose(t, P.drawBow, P.shock, A('serpents'), 0.4) }); }
    else { lying(g, 'rama', 760, FY, 0.85, t); lying(g, 'lakshmana', 1060, FY + 20, 0.85, t); A_.coils(g, 760, FY - 20, 360, 1, t); A_.coils(g, 1060, FY, 360, 1, t); }
    for (let i = 0; i < 7; i++) A_.serpent(g, 200 + i * 230, -60, 840 + (i % 2) * 260, FY - 260, (t - A('nowhere') - 0.4 - i * 0.35) / 1.0, t, { i });
    if (bound > 0 && t < A('bind') + 0.8) { A_.coils(g, 820, FY, 380, bound, t, { vertical: true }); A_.coils(g, 1100, FY, 380, bound, t, { vertical: true }); } },
    { cam: KF([A('nowhere') - 0.1, 1.3, 960, 300], [A('serpents'), 1.35, 960, 560], [A('bind') + 1, 1.35, 920, 700], [A('porc') - 0.3, 1.45, 900, 720], [A('pushpaka') - 0.3, 1.75, 860, 740]), note: 'serpent arrows; bound, fallen', look: { thr: 0.8 } });
  H2((o, t) => H.card(o, t, A('porc') - 0.2, A('pushpaka') - 0.2, cd('porc'), cd('porcQ'), { hi }));
  cue(A('nowhere') + 0.4, 'whoosh'); cue(A('serpents'), 'whoosh'); cue(A('bind') + 0.8, 'boom');
  shot('r3', A('pushpaka') - 0.1, (g, lt, t) => { A_.nightSky(g, t, { hor: '#2A1E3A', glowA: 0.2 }); for (let i = 0; i < 6; i++) { const x = ((-t * 60 + i * 420) % 2400 + 2400) % 2400 - 240; g.fillStyle = 'rgba(80,70,110,0.55)'; g.beginPath(); g.ellipse(x, 760 + (i % 3) * 60, 360, 70, 0, 0, Math.PI * 2); g.fill(); }
    const vx = lerp(-200, 1200, k(t, A('pushpaka'), 9)); A_.EP && null; import_vimana(g, vx, 520, t);
    ch(g, 'sita', vx - 20, 470, 0.5, t, { pose: P.sad }); ch(g, 'trijata', vx + 110, 470, 0.5, t, { face: -1, pose: t > A('trijata') ? P.talk : P.stand, talk: t > A('trijata') ? 0.6 : 0 }); },
    { cam: KF([A('pushpaka') - 0.1, 1.45, 500, 500], [A('garuda') - 0.3, 1.45, 1100, 480]), note: 'Pushpaka with Sita and Trijata' });
  cue(A('pushpaka'), 'wind');
  shot('r4', A('garuda') - 0.2, (g, lt, t) => { ST.back(g, 'battle', t); g.fillStyle = 'rgba(10,8,34,0.45)'; g.fillRect(0, 0, W, 1080);
    const free = k(t, A('garuda') + 1.6, 1.2), gy = lerp(-200, 260, eio(k(t, A('garuda'), 1.6)));
    if (free < 1) { lying(g, 'rama', 760, FY, 0.85, t); lying(g, 'lakshmana', 1060, FY + 20, 0.85, t); A_.coils(g, 760, FY - 20, 360, 1 - free, t); A_.coils(g, 1060, FY, 360, 1 - free, t); }
    else { ch(g, 'rama', 820, FY, 0.85, t, { pose: P.stand }); ch(g, 'lakshmana', 1100, FY, 0.85, t, { pose: P.stand }); }
    import_garuda(g, 960, gy, 0.9, t); },
    { cam: KF([A('garuda') - 0.2, 1.1, 960, 520], [A('r1') - 0.5, 1.35, 960, 560]), note: 'Garuda frees them', look: { bloom: 0.5, thr: 0.8 } });
  cue(A('garuda'), 'wind'); cue(A('garuda') + 1.6, 'swell');
  shot('r5', A('r1') - 0.15, (g, lt, t) => { ST.back(g, 'battle', t); g.fillStyle = 'rgba(10,8,34,0.5)'; g.fillRect(0, 0, W, 1080);
    ch(g, 'indrajit', 1020, FY - 40, 1.0, t, { pose: pose('stand', { expr: 'smirk' }) }); A_.pennant(g, 1380, FY - 120, t, t > A('r1') + 0.9 ? 1 : 0, { s: 1.1 }); },
    { cam: KF([A('r1') - 0.15, 1.75, 1020, 360], [A('r1') + 0.8, 1.5, 1220, 460]), note: 'round one tally' });
  H2((o, t) => H.label(o, t, A('r1') + 0.9, A('comes') - 0.3, tx('i1'), 1500, 140, { size: 44 }));
  H2((o, t) => H.card(o, t, A('r1') + 0.2, A('comes') - 0.2, cd('r1'), '', { hi }));
  cue(A('r1') + 0.9, 'hit');

  // ================= ROUND TWO =================
  shot('b1', A('comes') - 0.25, (g, lt, t) => { ST.back(g, 'battle', t); g.fillStyle = 'rgba(20,36,70,0.55)'; g.fillRect(0, 0, W, 1080);
    const fall = k(t, A('crore'), 1.6); A_.army(g, t, { fall: fall * 1.4 }); ch(g, 'indrajit', 1500, FY - 60, 0.75, t, { face: -1, pose: P.swordUp });
    A_.orb(g, 1440, FY - 630, 34, t, { k: clamp(1 - fall * 1.5) + k(t, A('comes') + 0.5, 1) * 0 }); A_.shockwave(g, 960, FY, k(t, A('crore') - 0.2, 1.8));
    if (t > A('fall2')) { lying(g, 'rama', 760, FY + 60, 0.8, t); lying(g, 'lakshmana', 1040, FY + 80, 0.8, t); } },
    { xf: 0.2, cam: KF([A('comes') - 0.25, 1.7, 1480, 420], [A('crore') - 0.4, 1.12, 960, 560], [A('fall2'), 1.3, 900, 700]), note: 'Brahmastra; 67 crore fall', shake: (t) => (t > A('crore') && t < A('crore') + 1 ? 7 : 0), look: { cold: 0.35 } });
  H2((o, t) => H.label(o, t, A('comes') + 0.6, A('crore') - 0.3, tx('brahm'), 1500, 140));
  H2((o, t) => { if (t < A('crore') || t > A('r2') - 0.2) return; const v = Math.round(67 * eio(k(t, A('crore'), 1.6))); H.title(o, t, A('crore'), A('r2') - 0.2, (hi ? `${v} करोड़` : `${v} crore`), 120, 160, { size: 120 }); });
  cue(A('comes'), 'riser'); cue(A('crore') - 0.2, 'boom');
  shot('b2', A('r2') - 0.1, (g, lt, t) => { ST.back(g, 'battle', t); g.fillStyle = 'rgba(20,36,70,0.5)'; g.fillRect(0, 0, W, 1080);
    ch(g, 'indrajit', 1020, FY - 40, 1.0, t, { pose: P.laugh }); A_.pennant(g, 1380, FY - 120, t, t > A('r2') + 0.6 ? 2 : 1, { s: 1.1 }); },
    { cam: KF([A('r2') - 0.1, 1.5, 1120, 420]), note: 'round two tally' });
  H2((o, t) => H.label(o, t, A('r2') + 0.6, A('torches') - 0.4, tx('i2'), 1500, 140, { size: 44 }));
  cue(A('r2') + 0.6, 'hit');
  shot('b3', A('torches') - 0.2, (g, lt, t) => { ST.back(g, 'night', t); g.fillStyle = 'rgba(6,6,20,0.45)'; g.fillRect(0, 0, W, 1080);
    A_.army(g, t, { fall: 2, tint: '#120C0A' }); const wx = lerp(260, 900, k(t, A('torches'), 6));
    ch(g, 'vibhishana', wx, FY, 0.82, t, { pose: pose('stand', { walk: t < A('torches') + 6 ? 1 : 0 }) }); ch(g, 'hanuman', wx - 200, FY, 0.86, t, { pose: pose('stand', { walk: t < A('torches') + 6 ? 1 : 0 }) });
    A_.flame(g, wx + 46, FY - 300, 0.16, t); A_.flame(g, wx - 150, FY - 320, 0.16, t); glow(g, wx, FY - 280, 300, '255,170,80', 0.16);
    lying(g, 'jambavan', 1360, FY + 30, 0.82, t, { expr: 'sad' }); },
    { cam: KF([A('torches') - 0.2, 1.3, 600, 560], [A('alive') - 1.5, 1.4, 1100, 600], [A('alive') - 0.2, 1.85, 1300, 700]), note: 'torch search; Jambavan', look: { thr: 0.86, bloom: 0.5 } });
  shot('b4', A('alive') - 0.15, (g, lt, t) => { ST.back(g, 'night', t); g.fillStyle = 'rgba(6,6,20,0.45)'; g.fillRect(0, 0, W, 1080);
    ch(g, 'jambavan', 1000, FY + 80, 1.15, t, { pose: pose('sad', { expr: t > A('lives') ? 'determined' : 'sad', blink: 1 }), talk: 0.5 }); glow(g, 700, FY - 300, 400, '255,170,80', 0.35); },
    { cam: KF([A('alive') - 0.15, 1.75, 1000, 600], [A('north') - 0.3, 1.5, 980, 620]), note: 'is Hanuman alive?' });
  cue(A('alive'), 'hush');
  shot('b5', A('north') - 0.2, (g, lt, t) => { A_.map(g, t, { route: eio(k(t, A('north') + 0.6, 4.5)) }); },
    { xf: 0.3, cam: KF([A('north') - 0.2, 1.9, 1080, 900], [A('hide') - 0.4, 1.15, 960, 560]), note: 'map route north' });
  H2((o, t) => { if (t < A('north') || t > A('hide') - 0.3) return; H.label(o, t, A('north') + 0.5, A('hide') - 0.3, tx('lanka'), 1150, 920, { size: 34 }); H.label(o, t, A('north') + 3.6, A('hide') - 0.3, tx('rishabha'), 640, 150, { size: 34 }); H.label(o, t, A('north') + 3.9, A('hide') - 0.3, tx('kailasa'), 930, 120, { size: 34 }); });
  cue(A('north') + 0.6, 'zip');
  shot('b6', A('hide') - 0.25, (g, lt, t) => { ST.back(g, 'kailash', t); g.fillStyle = 'rgba(40,90,60,0.25)'; g.fillRect(0, 0, W, 1080);
    const up = eio(k(t, A('uproot') - 0.3, 2.2));
    g.save(); g.translate(960, FY - 20 - up * 420); g.fillStyle = '#3E6A3A'; g.strokeStyle = '#24160F'; g.lineWidth = 5; g.beginPath(); g.moveTo(-380, 0); g.lineTo(-120, -380); g.lineTo(0, -460); g.lineTo(150, -330); g.lineTo(380, 0); g.closePath(); g.fill(); g.stroke();
    for (let i = 0; i < 22; i++) { const x = (hash(i) - 0.5) * 520, y = -hash(i + 9) * 300 - 30; glow(g, x, y, 26, '160,255,160', 0.7 + 0.3 * Math.sin(t * 3 + i)); } g.restore();
    ch(g, 'hanuman', 960, FY + 30 - up * 60, 1.0, t, { pose: up > 0.05 ? P.lift : P.think });
    if (up > 0 && up < 1) for (let i = 0; i < 14; i++) { const a = hash(i) * 6.28; glow(g, 960 + Math.cos(a) * 400 * up, FY - 40 + Math.sin(a) * 60, 30, '200,180,150', 0.4 * (1 - up)); } },
    { cam: KF([A('hide') - 0.25, 1.4, 960, 560], [A('uproot'), 1.25, 960, 520], [A('firstm') - 0.3, 1.5, 960, 340]), note: 'herb mountain uprooted', shake: (t) => (t > A('uproot') - 0.3 && t < A('uproot') + 1 ? 6 : 0), look: { thr: 0.72 } });
  cue(A('uproot') - 0.3, 'boom'); cue(A('uproot'), 'wind');
  shot('b7', A('firstm') - 0.2, (g, lt, t) => { A_.map(g, t, { route: 1, back: eio(k(t, A('firstm'), 2.5)) }); },
    { cam: KF([A('firstm') - 0.2, 1.4, 1100, 600]), note: 'mountain 1 back' });
  H2((o, t) => H.label(o, t, A('firstm') + 0.3, A('wait') - 0.4, tx('m1'), 1300, 600, { size: 44, gold: true }));
  H2((o, t) => H.card(o, t, A('firstm') + 0.4, A('wait') - 0.3, cd('r2'), '', { hi }));

  // ================= VALMIKI CHECK ONE =================
  const stinger = (id, at, until, numKey, qKey) => {
    shot(id, at, (g, lt, t) => { A_.screen(g, t); g.fillStyle = 'rgba(20,10,4,0.55)'; g.fillRect(0, 0, W, 1080); A_.embers(g, t, 40, { col: '255,170,90' }); },
      { cam: KF([at, 1.12, 960, 540], [until, 1.18, 960, 540]), note: 'Valmiki check stinger', lookFn: (lt) => ({ flash: Math.max(0, 0.3 - lt * 0.8) }) });
    H2((o, t) => { if (t < at || t > until) return; const u = clamp((t - at) / 0.5), sx = Math.abs(Math.cos(u * Math.PI)); o.save(); o.translate(960, 420); o.scale(Math.max(0.02, sx), 1); o.fillStyle = '#E9D6A8'; o.beginPath(); o.roundRect(-640, -70, 1280, 140, 30); o.fill(); o.strokeStyle = H.PAL.gold; o.lineWidth = 5; o.stroke();
      if (u > 0.5) { o.fillStyle = H.PAL.ink; o.font = `400 96px ${H.FONT.disp}`; o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillText(tx(numKey), 0, 8); } o.restore(); });
    H2((o, t) => H.kinetic(o, t, at + 0.9, until, tx(qKey), 960, 700, { size: 110, col: H.PAL.fire }));
    cue(at, 'whoosh'); cue(at + 0.5, 'braam');
  };
  stinger('c0', A('wait') - 0.3, A('manas') - 0.1, 'check1', 'afterS');
  shot('c1', A('manas') - 0.1, (g, lt, t) => { A_.screen(g, t); const thr = A('manas') + 2.2;
    sil(g, 'indrajitS', 520, FY, 0.85, t, { pose: mixPose(t, P.guard, P.point, thr, 0.3) });
    A_.arrow(g, 660, FY - 360, 1180, FY - 330, (t - thr) / 0.6, { col: '255,140,60', len: 200 });
    if (t < thr + 0.6) sil(g, 'lakshmana', 1250, FY, 0.85, t, { light: true, face: -1, pose: P.guard }); else lying(g, 'lakshmana', 1180, FY, 0.85, t, { light: true });
    if (t > A('sushen')) { sil(g, 'sage', 1550, FY, 0.8, t, { face: -1, pose: P.point }); const hx = lerp(1900, 300, k(t, A('sushen') + 1.5, 3.5)); sil(g, 'hanuman', hx, 640, 0.62, t, { light: true, pose: P.lift }); import_mountainGlyph(g, hx + 6, 640 - 0.62 * 600 - 40, t); } },
    { cam: KF([A('manas') - 0.1, 1.3, 760, 540], [A('sushen'), 1.15, 1100, 540]), note: 'Tulsidas: Meghnad throws; Sushen; Sanjeevani', look: { bloom: 0.6, thr: 0.75 } });
  H2((o, t) => H.label(o, t, A('manas') + 0.3, A('vthrows') - 0.4, hi ? 'तुलसीदास · रामचरितमानस' : 'Tulsidas · Ramcharitmanas', 960, 90, { align: 'center' }));
  shot('c2', A('vthrows') - 0.3, (g, lt, t) => { ST.back(g, 'battle', t); g.fillStyle = 'rgba(10,8,34,0.4)'; g.fillRect(0, 0, W, 1080);
    const t1 = A('vthrows') + 0.6, t2 = A('notonce') + 0.4;
    ch(g, 'ravan', 640, FY, 0.95, t, { pose: (t > t1 && t < t1 + 0.6) || (t > t2 && t < t2 + 0.6) ? P.point : P.angry });
    A_.arrow(g, 820, FY - 400, 1340, FY - 330, (t - t1) / 0.5, { col: '255,140,60' }); A_.arrow(g, 820, FY - 400, 1340, FY - 330, (t - t2) / 0.5, { col: '255,140,60' });
    if (t > A('flies2')) { g.fillStyle = 'rgba(14,10,8,0.6)'; g.fillRect(0, 0, W, 1080); const u = Math.max(0, t - A('flies2') - 0.4) / 2.8; A_.map(g, t, { route: u >= 2 ? 1 : 0.5 - 0.5 * Math.cos(Math.PI * Math.min(u, 2) * 2 + Math.PI) }); } },
    { cam: KF([A('vthrows') - 0.3, 1.5, 700, 440], [A('flies2') - 0.2, 1.4, 900, 480], [A('flies2'), 1.15, 960, 540]), note: 'Valmiki: Ravan twice; two mountains' });
  H2((o, t) => H.label(o, t, A('vthrows'), A('flies2') - 0.2, tx('valmiki'), 960, 90, { align: 'center', gold: true }));
  H2((o, t) => H.kinetic(o, t, A('notonce'), A('flies2') - 0.2, tx('twiceS'), 1500, 300, { size: 110, col: H.PAL.fire }));
  H2((o, t) => { if (t < A('flies2')) return; const u = (t - A('flies2') - 0.4) / 2.8; H.label(o, t, A('flies2') + 0.4, A('flies2') + 3.1, hi ? 'पहला पर्वत' : 'Mountain 1', 1450, 300, { size: 40 }); H.label(o, t, A('flies2') + 3.2, A('folded') - 0.4, hi ? 'दूसरा पर्वत' : 'Mountain 2', 1450, 300, { size: 40, gold: true }); });
  cue(A('vthrows') + 0.6, 'whoosh'); cue(A('notonce') + 0.4, 'whoosh');
  shot('c3', A('folded') - 0.3, (g, lt, t) => { A_.screen(g, t); g.fillStyle = 'rgba(20,10,4,0.6)'; g.fillRect(0, 0, W, 1080); },
    { cam: KF([A('folded') - 0.3, 1.12, 960, 540]), note: 'scoreboard row 1 + stamp' });
  H2((o, t) => H.scoreboard(o, t, A('folded'), A('nextw') - 0.3, Object.assign(TX.rows[L].map((r) => r), { hdr: TX.hdr[L] }), { show: [clamp((t - A('folded') - 0.8) / 0.5), 0, 0] }));
  H2((o, t) => H.stamp(o, t, A('folded') + 2.2, A('nextw') - 0.3, tx('vRavan'), 1460, 300, { size: 56 }));
  H2((o, t) => H.card(o, t, A('folded') + 1.2, A('nextw') - 0.3, cd('c1'), '', { hi }));
  cue(A('folded') + 2.2, 'slam');

  // ================= THE FALSE SITA =================
  shot('s1', A('nextw') - 0.2, (g, lt, t) => { ST.back(g, 'battle', t); g.fillStyle = 'rgba(190,170,190,0.38)'; g.fillRect(0, 0, W, 1080); A_.mist(g, t, FY - 40, { a: 0.3 });
    const wx = lerp(1700, 1250, k(t, A('nextw'), 4)), raise = A('kills');
    ch(g, 'indrajit', wx + 130, FY - 20, 0.7, t, { face: -1, pose: t > raise ? mixPose(t, P.stand, P.swordUp, raise, 0.4) : pose('stand', { walk: t < A('nextw') + 4 ? 1 : 0 }) });
    ch(g, 'sita', wx - 40, FY - 20, 0.66, t, { pose: P.sad, face: -1 });
    ch(g, 'hanuman', 340, FY + 170, 1.25, t, { pose: t > raise ? P.shock : P.guard }); },
    { xf: 0.15, cam: KF([A('nextw') - 0.2, 1.15, 960, 540], [A('woman'), 1.3, 1100, 520], [A('kills') + 0.6, 1.3, 1100, 520], [A('kills') + 0.7, 1.8, 360, 420]), note: 'false Sita, cut on the raise' });
  cue(A('woman'), 'heartbeat'); cue(A('kills') + 0.7, 'hit');
  shot('s2', A('vsees') - 0.2, (g, lt, t) => { ST.back(g, 'night', t); g.fillStyle = 'rgba(6,6,20,0.4)'; g.fillRect(0, 0, W, 1080);
    A_.flame(g, 760, FY + 10, 0.55, t); A_.embers(g, t, 30, { x0: 600, x1: 920, y0: FY, hgt: 500 });
    ch(g, 'vibhishana', 1040, FY, 0.95, t, { face: -1, pose: t > A('maya') + 1.2 ? P.point : t > A('vsees') + 0.6 ? P.talk : P.think, talk: t > A('vsees') + 0.6 ? 0.6 : 0 });
    if (t > A('maya')) { A_.smoke(g, t * 2, 1500, FY - 380, { col: '150,90,200', a: 0.25, spread: 80, rise: 300 }); } },
    { cam: KF([A('vsees') - 0.2, 1.5, 980, 440], [A('maya') + 1, 1.35, 1150, 460]), note: 'Vibhishana: it was maya', look: { thr: 0.86, bloom: 0.5 } });
  H2((o, t) => H.label(o, t, A('maya') + 1.3, A('promised') - 0.3, tx('nik'), 1500, 180, { gold: true }));
  H2((o, t) => H.card(o, t, A('vsees') + 0.4, A('promised') - 0.3, cd('fs'), '', { hi }));

  // ================= THE ONE VERSE =================
  shot('v1', A('promised') - 0.3, (g, lt, t) => { A_.manuscript(g, t, { glowLeaf: 1 }); A_.smoke(g, t, 300, 1100, { col: '150,90,200', a: 0.2 * (1 - k(t, A('promised'), 1.5)) }); },
    { xf: 0.4, cam: KF([A('promised') - 0.3, 1.6, 960, 450], [A('enemy') - 0.2, 1.0, 960, 540], [A('whole') - 0.2, 1.12, 960, 540]), note: 'the one verse', look: { bloom: 0.75 } });
  H2((o, t) => H.card(o, t, A('enemy') - 0.1, A('whole') - 0.15, cd('v'), cd('vQ'), { hero: true, hi }));
  H2((o, t) => H.label(o, t, A('promised') + 0.3, A('enemy') - 0.2, cd('v'), 960, 360, { align: 'center', size: 44, gold: true }));
  cue(A('enemy') - 0.3, 'hush', { len: 12 });
  shot('v2', A('whole') - 0.15, (g, lt, t) => { A_.grove(g, t, { fire: 0.4 + 0.6 * k(t, A('reach'), 1.5) }); A_.altar(g, 960, FY + 10, 1.1, t, { fire: 0.4 + 0.6 * k(t, A('reach'), 1.5) });
    const wx = lerp(1700, 1240, k(t, A('whole'), 5)); ch(g, 'indrajit', wx, FY + 6, 0.82, t, { face: -1, pose: pose('stand', { walk: t < A('whole') + 5 ? 1 : 0 }) });
    if (t > A('exact') + 1.2 && t < A('exact') + 2.0) { A_.screen(g, t); sil(g, 'indrajitS', 960, FY, 0.82, t, { pose: P.namaste }); } },
    { cam: KF([A('whole') - 0.15, 1.12, 960, 540], [A('reach'), 1.4, 1100, 560], [A('exact'), 1.3, 1000, 560]), note: 'grove; Indrajit walks to the fire; 1861 flash' });
  H2((o, t) => H.title(o, t, A('whole'), A('reach') - 0.2, tx('y14'), 110, 260, { size: 74 }));
  H2((o, t) => H.stamp(o, t, A('whole') + 1.1, A('reach') - 0.2, tx('notV'), 470, 330, { size: 60 }));
  H2((o, t) => H.scoreboard(o, t, A('reach') + 0.2, A('exact') - 0.1, Object.assign(TX.rows[L].map((r) => r), { hdr: TX.hdr[L] }), { show: [1, clamp((t - A('reach') - 0.9) / 0.5), 0] }));
  H2((o, t) => H.title(o, t, A('exact') + 1.2, LE('exact'), tx('y1861'), 1500, 200, { size: 120 }));
  cue(A('whole') + 1.1, 'slam'); cue(A('exact') + 1.2, 'swell');

  // ================= VALMIKI CHECK TWO =================
  stinger('w0', A('where') - 0.3, A('tamasa') - 1.2, 'check2', 'awake');
  shot('w1', A('tamasa') - 1.2, (g, lt, t) => { ST.back(g, 'night', t);
    if (t < A('ganga')) { ch(g, 'lakshmana', 1100, FY, 0.9, t, { pose: P.guard, face: -1 }); lying(g, 'rama', 640, FY + 40, 0.75, t); lying(g, 'sita', 820, FY + 60, 0.72, t); }
    else { A_.flame(g, 760, FY + 10, 0.5, t); ch(g, 'guha', 520, FY, 0.9, t, { pose: P.talk, talk: 0.5 }); ch(g, 'lakshmana', 1100, FY, 0.9, t, { face: -1, pose: mixPose(t, P.guard, P.stand, A('ganga') + 2, 0.4) }); lying(g, 'rama', 1450, FY + 40, 0.72, t); }
    A_.fireflies(g, t, 30); },
    { xf: 0.3, cam: KF([A('tamasa') - 1.2, 1.12, 960, 540], [A('tamasa') + 1, 1.45, 1080, 480], [A('ganga'), 1.15, 900, 540], [A('five') - 0.5, 1.4, 1100, 480]), note: 'Tamasa watch; Ganga, Guha' });
  shot('w2', A('five') - 0.3, (g, lt, t) => { ST.back(g, 'forest', t); g.fillStyle = 'rgba(255,200,140,0.12)'; g.fillRect(0, 0, W, 1080);
    const sw = k(t, A('five'), 4); g.save(); g.globalCompositeOperation = 'lighter'; const gx = lerp(-400, 2300, sw); const lg = g.createLinearGradient(gx - 300, 0, gx + 300, 0); lg.addColorStop(0, 'rgba(255,220,160,0)'); lg.addColorStop(0.5, 'rgba(255,220,160,0.22)'); lg.addColorStop(1, 'rgba(255,220,160,0)'); g.fillStyle = lg; g.fillRect(0, 0, W, 1080); g.restore();
    lying(g, 'lakshmana', 860, FY + 30, 0.9, t, { expr: 'calm' }); ch(g, 'rama', 1180, FY + 20, 0.9, t, { face: -1, pose: pose('kneel', { armN: [1.2, 0.4] }) }); },
    { cam: KF([A('five') - 0.3, 1.35, 1000, 640], [A('tilaka') - 0.5, 1.7, 1000, 720]), note: 'dawn: Ram wakes Lakshman', look: { thr: 0.88, bloom: 0.4 } });
  H2((o, t) => H.card(o, t, A('five') + 1.4, A('tilaka') - 0.2, cd('wake'), cd('wakeQ'), { hi }));
  cue(A('five') + 2.2, 'hush');
  shot('w3', A('tilaka') - 0.2, (g, lt, t) => { A_.manuscript(g, t, { glowLeaf: 0.4 });
    if (t > A('famous')) { const d = k(t, A('famous'), 0.6); g.fillStyle = `rgba(10,6,3,${0.55 * d})`; g.fillRect(0, 0, W, 1080);   // the legend spreads: copies of the leaf multiply across the frame
      const n = Math.floor(k(t, A('famous'), 3.2) * 12); for (let i = 0; i < n; i++) { const pop = k(t, A('famous') + i * 0.26, 0.25); g.save(); g.translate(300 + (i % 4) * 440, 230 + Math.floor(i / 4) * 300); g.rotate(((i * 37) % 11 - 5) * 0.03); g.scale(0.7 + 0.3 * pop, 0.7 + 0.3 * pop); g.globalAlpha = pop;
        g.fillStyle = '#E2CC98'; g.strokeStyle = '#7A5A2A'; g.lineWidth = 3; g.beginPath(); g.roundRect(-170, -42, 340, 84, 14); g.fill(); g.stroke(); g.fillStyle = '#6A4A22'; for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) if ((r * 7 + c + i) % 5) g.fillRect(-140 + c * 40, -24 + r * 18, 28, 5); g.restore(); } } },
    { xf: 0.25, cam: KF([A('tilaka') - 0.2, 1.6, 960, 400], [A('laid'), 1.3, 960, 480], [A('famous'), 1.05, 960, 540]), note: 'Tilaka commentary; multiply' });
  H2((o, t) => H.label(o, t, A('tilaka') + 0.4, A('purana') - 0.4, tx('tilaka'), 960, 760, { align: 'center', gold: true }));
  H2((o, t) => H.stamp(o, t, A('laid'), A('purana') - 0.4, tx('notV'), 1400, 330, { size: 60 }));
  cue(A('laid'), 'slam');
  shot('w4', A('purana') - 0.3, (g, lt, t) => { A_.screen(g, t);
    if (t < A('telugu')) { sil(g, 'lakshmana', 960, FY, 0.85, t, { light: true, pose: P.guard }); for (let i = 0; i < 14; i++) { const u = (k(t, A('purana'), 7) * 14 - i); if (u < 0) continue; const a = Math.PI * (1 - clamp(u)); A_.glow(g, 960 + Math.cos(a) * 760, 820 - Math.sin(a) * 620, 50, '255,200,90', 0.8 * clamp(1 - Math.abs(u - 0.5) * 1.2)); } }
    else { const nx = lerp(700, 1300, k(t, A('telugu') + 1, 4)); sil(g, 'lakshmana', 480, FY, 0.8, t, { light: true, pose: P.guard }); sil(g, 'urmila', 1500, FY + 40, 0.75, t, { face: -1, pose: P.kneel }); A_.glow(g, nx, 420, 120, '255,240,210', 0.7); sil(g, 'sita', nx, 520, 0.45, t, { light: true, pose: P.bless }); } },
    { xf: 0.3, cam: KF([A('purana') - 0.3, 1.25, 960, 520], [A('telugu'), 1.15, 960, 540]), note: 'Purana: 14 suns; Telugu: Nidra Devi to Urmila', look: { bloom: 0.7, thr: 0.72 } });
  H2((o, t) => H.label(o, t, A('purana') + 0.4, A('telugu') - 0.2, tx('bvp'), 960, 90, { align: 'center' })); H2((o, t) => H.label(o, t, A('telugu'), A('uinv') - 0.3, tx('telugu'), 960, 90, { align: 'center' }));
  H2((o, t) => H.scoreboard(o, t, A('purana') + 3, A('telugu') - 0.2, Object.assign(TX.rows[L].map((r) => r), { hdr: TX.hdr[L] }), { y: 300, show: [1, 1, 0] }));
  shot('w5', A('uinv') - 0.3, (g, lt, t) => { ST.back(g, 'palace', t); ch(g, 'janaka', 700, FY, 0.9, t, { pose: P.bless }); ch(g, 'urmila', 960, FY, 0.86, t, { pose: P.namaste }); ch(g, 'lakshmana', 1250, FY, 0.9, t, { face: -1, pose: P.namaste });
    if (t > A('short') - 1.5) { g.fillStyle = 'rgba(10,6,4,0.55)'; g.fillRect(0, 0, W, 1080); ch(g, 'urmila', 900, FY + 40, 0.95, t, { pose: pose('kneel', { expr: 'sad' }) }); A_.diya(g, 1120, FY + 20, 1.2, t); } },
    { xf: 0.3, cam: KF([A('uinv') - 0.3, 1.35, 960, 520], [A('short') - 1.5, 1.5, 980, 600]), note: 'Urmila in Valmiki (Bala); short plug', look: { thr: 0.93, bloom: 0.3 } });
  H2((o, t) => H.card(o, t, A('uinv') + 0.5, A('short') - 0.2, cd('bala'), '', { hi }));
  H2((o, t) => { const a = A('short') - 0.2, b = A('goes') - 0.2; if (t < a || t > b) return; const u = eio(k(t, a, 0.6)); o.save(); o.translate(1920 - 360 * u, 160); o.fillStyle = '#1A1210'; o.strokeStyle = H.PAL.gold; o.lineWidth = 4; o.beginPath(); o.roundRect(0, 0, 300, 533, 24); o.fill(); o.stroke(); o.fillStyle = H.PAL.cream; o.font = `600 34px ${H.FONT.sup}`; o.textAlign = 'center'; o.fillText(tx('short'), 150, 280); o.restore(); });
  H2((o, t) => H.card(o, t, A('telugu') + 2.5, A('uinv') - 0.4, cd('c2'), '', { hi }));

  // ================= THE DUEL =================
  shot('d1', A('goes') - 0.2, (g, lt, t) => { A_.grove(g, t, { fire: 1 }); A_.altar(g, 1180, FY + 10, 1.0, t);
    const lx = lerp(-100, 520, k(t, A('goes'), 3)); ch(g, 'lakshmana', lx, FY, 0.85, t, { pose: pose('drawBow', { walk: t < A('goes') + 3 ? 0.8 : 0 }) });
    ch(g, 'indrajit', 1420, FY + 6, 0.85, t, { face: -1, pose: t < A('three') ? pose('kneel', { expr: 'calm' }) : mixPose(t, P.kneel, P.drawBow, A('three'), 0.6) }); },
    { xf: 0.2, cam: KF([A('goes') - 0.2, 1.12, 960, 540], [A('three') - 0.2, 1.3, 900, 540], [A('three') + 0.6, 1.75, 1420, 380]), note: 'grove: Lakshman arrives; Indrajit rises' });
  H2((o, t) => { const a = A('three'), b = A('weapon') - 0.2; if (t < a || t > b) return; ['6.88', '6.89', '6.90'].forEach((s, i) => H.label(o, t, a + i * 0.35, b, (hi ? 'सर्ग ' : 'Sarga ') + s, 80 + i * 260, 900, { gold: true, size: 34 })); });
  cue(A('goes'), 'crackle', { len: 50 });
  shot('d2', A('weapon') - 0.2, (g, lt, t) => { A_.grove(g, t); A_.altar(g, 1180, FY + 10, 1.0, t, { fire: 0.6 }); ch(g, 'lakshmana', 520, FY, 0.85, t, { pose: P.drawBow }); ch(g, 'indrajit', 1420, FY + 6, 0.85, t, { face: -1, pose: P.drawBow });
    const u = k(t, A('weapon') + 0.6, 1.4); const xa = lerp(1340, 960, u), xb = lerp(600, 960, u);
    if (u < 1) { A_.orb(g, xa, FY - 380, 40, t, { col: '140,190,255' }); A_.orb(g, xb, FY - 380, 40, t, { col: '255,170,90' }); } A_.shockwave(g, 960, FY - 380, k(t, A('weapon') + 2.0, 1.2), { maxR: 900 }); },
    { cam: KF([A('weapon') - 0.2, 1.12, 960, 540], [A('fits') - 0.3, 1.2, 960, 500]), note: 'Rudra vs Maheshvara', shake: (t) => (t > A('weapon') + 2 && t < A('weapon') + 2.6 ? 8 : 0) });
  H2((o, t) => H.label(o, t, A('weapon') + 0.6, A('weapon') + 2.0, tx('rudra'), 1300, 240, { size: 40 })); H2((o, t) => H.label(o, t, A('weapon') + 0.6, A('weapon') + 2.0, tx('mahe'), 380, 240, { size: 40 }));
  cue(A('weapon') + 0.6, 'riser'); cue(A('weapon') + 2.0, 'boom');
  shot('d3', A('fits') - 0.3, (g, lt, t) => { A_.grove(g, t, { fire: 0.6 }); ch(g, 'lakshmana', 760, FY, 1.0, t, { pose: P.drawBow }); const ig = k(t, A('vow'), 1.5); A_.orb(g, 1010, FY - 452, 22, t, { k: ig, col: '255,236,180' }); },
    { cam: KF([A('fits') - 0.3, 1.5, 860, 420], [A('vow'), 1.85, 960, 400]), note: 'Indra weapon fitted; vow', lookFn: (lt, t) => ({ bloom: 0.75 + 0.6 * k(t, A('vow'), 2) }) });
  cue(A('vow') + 0.3, 'inhale'); cue(A('vow'), 'hush', { len: 16 });
  // the special moment: the oath pan
  shot('d4', A('oath') - 0.3, (g, lt, t) => { A_.grove(g, t, { fire: 0.5 }); g.fillStyle = 'rgba(8,6,14,0.55)'; g.fillRect(0, 0, W, 1080); const u = k(t, A('oath'), LE('oath') - A('oath'));
    g.save(); g.globalCompositeOperation = 'lighter'; const lg = g.createLinearGradient(0, 540, W, 540); lg.addColorStop(0, 'rgba(255,220,150,0)'); lg.addColorStop(u, 'rgba(255,236,190,0.9)'); lg.addColorStop(Math.min(1, u + 0.02), 'rgba(255,220,150,0.1)'); lg.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = lg; g.fillRect(0, 596, W, 8); g.restore(); },
    { cam: KF([A('oath') - 0.3, 1.1, 960, 540]), note: 'oath pan (special moment)', lookFn: (lt, t) => ({ bloom: 0.9 + 0.5 * k(t, A('oath'), 6) }) });
  H2((o, t) => { const a = A('oath'), b = LE('oath') + 0.6; if (t < a - 0.2 || t > b) return; const words = tx('oath').split(' '); o.save(); o.font = `400 92px ${H.FONT.disp}`;
    const ws = words.map((w) => o.measureText(w.replace(/\*/g, '') + ' ').width), tot = ws.reduce((s, x) => s + x, 0), u = clamp((t - a) / (LE('oath') - a)), cam = lerp(-200, tot - 1400, eio(u)) ;
    let x = 0; const fade = clamp((b - t) / 0.4);
    words.forEach((w, i) => { const sx = 260 + x - cam, d = (sx - 960) / 960, sc = 1 - Math.min(0.35, Math.abs(d) * 0.3), passed = x + ws[i] / 2 < cam + 960 - 260 + 120;
      o.save(); o.translate(sx, 560 + d * d * 40); o.scale(sc, sc); o.globalAlpha = (passed ? 1 : 0.2) * fade; o.fillStyle = w.includes('*') ? H.PAL.fire : H.PAL.cream; o.shadowColor = 'rgba(0,0,0,0.7)'; o.shadowBlur = 20; o.fillText(w.replace(/\*/g, ''), 0, 0); o.restore(); x += ws[i]; });
    o.restore(); });
  shot('d5', A('flies') - 0.1, (g, lt, t) => { A_.grove(g, t, { fire: clamp(1 - k(t, A('gold'), 3)) * 0.6 }); A_.altar(g, 1180, FY + 10, 1.0, t, { fire: clamp(1 - k(t, A('gold'), 3)) * 0.6 });
    A_.arrow(g, 200, 520, 1800, 520, (t - A('flies')) / 0.25, { col: '255,240,200', len: 900 }); if (t > A('flies') + 0.6) A_.crown(g, 1320, FY + 40, 1.0, t, { roll: eio(k(t, A('flies') + 0.6, 2.0)) }); },
    { cam: KF([A('flies') - 0.1, 1.3, 960, 540], [A('flies') + 0.6, 1.9, 1300, 780], [A('conq'), 1.9, 1320, 800], [A('notall') - 0.4, 1.15, 1100, 560]), note: 'arrow; crown rolls (no body)', lookFn: (lt, t) => ({ flash: clamp(1 - Math.abs(t - A('flies') - 0.3) * 3) * 0.95 }) });
  H2((o, t) => H.card(o, t, A('conq') + 0.5, A('notall') - 0.2, cd('duel'), '', { hi }));
  cue(A('flies'), 'whoosh', { long: true }); cue(A('flies') + 0.3, 'boom'); cue(A('gold'), 'hush', { len: 3 });

  // ================= THE OTHER MEGHNAD (Dutt, 1861) =================
  shot('m1', A('notall') - 0.3, (g, lt, t) => { g.fillStyle = '#0C0806'; g.fillRect(0, 0, W, 1080); A_.diya(g, 1500, 860, 1.5, t); glow(g, 1500, 820, 700, '255,170,80', 0.35);
    g.save(); g.translate(880, 560); g.rotate(-0.05); g.fillStyle = '#5A1E1A'; g.fillRect(-300, -400, 600, 800); g.strokeStyle = '#E2A93B'; g.lineWidth = 6; g.strokeRect(-270, -370, 540, 740);
    g.fillStyle = '#E2A93B'; g.font = `400 64px "Rozha One"`; g.textAlign = 'center'; g.fillText(hi ? 'मेघनाद वध' : 'Meghnad', 0, -120); g.fillText(hi ? 'काव्य' : 'Badh Kavya', 0, -40); g.font = `600 44px Mukta`; g.fillText('1861', 0, 120); g.restore();
    if (t > A('duttv') - 0.8) { const u = k(t, A('duttv') - 0.8, 0.8); g.save(); g.beginPath(); g.rect(880 - 300 - u * 700, 160 - u * 500, 600 + u * 1400, 800 + u * 1000); g.clip(); A_.screen(g, t); g.restore(); } },
    { cam: KF([A('notall') - 0.3, 1.1, 900, 560], [A('duttv') - 0.8, 1.4, 880, 560]), note: 'Dutt book; mask reveal' });
  H2((o, t) => H.card(o, t, A('dutt'), A('duttv') - 0.8, cd('dutt'), '', { hi }));
  shot('m2', A('duttv') - 0.05, (g, lt, t) => { A_.screen(g, t); g.save(); g.translate(W, 0); g.scale(-1, 1);
    sil(g, 'indrajitS', 560, FY, 0.85, t, { pose: P.namaste }); A_.flame(g, 760, FY - 4, 0.35, t);
    sil(g, 'vibhishanaS', 1350, FY, 0.85, t, { face: -1, pose: P.point }); const lx = lerp(1700, 1100, k(t, A('duttv') + 1, 3)); sil(g, 'lakshmana', lx, FY, 0.85, t, { light: true, face: -1, pose: pose('drawBow', { walk: 0.8 }) }); g.restore(); },
    { cam: KF([A('duttv'), 1.3, 900, 540], [A('same') - 0.3, 1.15, 960, 540]), note: 'Dutt: unarmed Meghnad in the temple', look: { bloom: 0.6, thr: 0.75 } });
  H2((o, t) => H.label(o, t, A('duttv') + 0.3, A('same') - 0.2, tx('dutt'), 960, 90, { align: 'center' }));
  shot('m3', A('same') - 0.2, (g, lt, t) => { A_.screen(g, t); g.fillStyle = 'rgba(20,10,4,0.55)'; g.fillRect(0, 0, W, 1080); sil(g, 'vibhishanaS', 1300, FY, 0.8, t, { pose: P.point, face: -1 });
    ch(g, 'vibhishana', 640, FY + 40, 1.05, t, { pose: t < A('door') ? P.talk : P.think, talk: 0.4 }); },
    { cam: KF([A('same') - 0.2, 1.35, 800, 500], [A('door'), 1.35, 1150, 520]), note: 'same uncle: colour vs shadow' });
  H2((o, t) => H.scoreboard(o, t, A('door') - 0.2, A('here') - 0.2, Object.assign(TX.rows[L].map((r) => r), { hdr: TX.hdr[L] }), { y: 360, show: [1, 1, clamp((t - A('door') + 0.2 - 0.8) / 0.5)] }));

  // ================= CLOSE =================
  shot('e1', A('here') - 0.2, (g, lt, t) => { const seg = Math.floor(clamp((t - A('here')) / ((A('finally') - A('here')) / 3), 0, 2.99));
    if (seg === 0) { ST.back(g, 'battle', t); g.fillStyle = 'rgba(10,8,34,0.5)'; g.fillRect(0, 0, W, 1080); lying(g, 'rama', 760, FY, 0.85, t); lying(g, 'lakshmana', 1060, FY + 20, 0.85, t); A_.coils(g, 760, FY - 20, 360, 1, t); }
    else if (seg === 1) { ST.back(g, 'battle', t); g.fillStyle = 'rgba(20,36,70,0.5)'; g.fillRect(0, 0, W, 1080); A_.army(g, t, { fall: 2 }); A_.orb(g, 960, 300, 60, t); }
    else { ST.back(g, 'battle', t); g.fillStyle = 'rgba(190,170,190,0.38)'; g.fillRect(0, 0, W, 1080); A_.mist(g, t, FY - 40); A_.smoke(g, t * 2, 1080, FY - 160, { col: '150,90,200', a: 0.35 }); ch(g, 'indrajit', 1240, FY - 20, 0.7, t, { face: -1, pose: P.swordUp }); } },
    { cam: KF([A('here') - 0.2, 1.2, 960, 540], [A('finally') - 0.3, 1.3, 960, 520]), note: 'recap inserts' });
  shot('e2', A('finally') - 0.3, (g, lt, t) => { ST.back(g, 'forest', t); g.fillStyle = 'rgba(255,200,140,0.12)'; g.fillRect(0, 0, W, 1080); const up = A('slept') + 1.2;
    if (t < up) lying(g, 'lakshmana', 860, FY + 30, 0.9, t, { expr: 'calm' }); else { const wx = lerp(900, 1500, k(t, up + 1.2, 4)); ch(g, 'lakshmana', wx, FY, 0.9, t, { pose: t < up + 1.2 ? P.stand : pose('drawBow', { walk: 0.8 }) }); }
    if (t < up) ch(g, 'rama', 1180, FY + 20, 0.9, t, { face: -1, pose: pose('kneel', { armN: [1.2, 0.4] }) }); },
    { xf: 0.3, cam: KF([A('finally') - 0.3, 1.4, 1000, 600], [A('slept') + 1.2, 1.45, 1000, 560], [A('whose') - 0.4, 1.3, 1300, 540]), note: 'he slept, was woken, kept going', look: { thr: 0.88, bloom: 0.4 } });
  shot('e3', A('whose') - 0.4, (g, lt, t) => { A_.grove(g, t, { fire: 0.15 }); g.fillStyle = 'rgba(8,6,14,0.6)'; g.fillRect(0, 0, W, 1080); A_.embers(g, t, 70); },
    { cam: KF([A('whose') - 0.4, 1.12, 960, 540], [lines.duration, 1.2, 960, 540]), note: 'close: full board (end-screen thirds clear)' });
  H2((o, t) => H.scoreboard(o, t, A('whose') - 0.2, null, Object.assign(TX.rows[L].map((r) => r), { hdr: TX.hdr[L] }), { y: 470, w: 800, show: [1, 1, 1] }));
  cue(A('whose'), 'swell');

  return { shots, hud, cues, dur: lines.duration };
}
// late-bound prop helpers (props2d uses portrait-era imports; wrap them here)
import * as PR from './core/props2d.js';
function import_vimana(g, x, y, t) { PR.vimana(g, x, y, 1.1, t, { face: 1 }); }
function import_garuda(g, x, y, s, t) { PR.garuda(g, x, y, s, t, { glow: 0.45 }); }
function import_mountainGlyph(g, x, y, t) { g.save(); g.translate(x, y); g.fillStyle = '#5A3A1A'; g.beginPath(); g.moveTo(-90, 40); g.lineTo(0, -80); g.lineTo(90, 40); g.closePath(); g.fill(); g.restore(); }
