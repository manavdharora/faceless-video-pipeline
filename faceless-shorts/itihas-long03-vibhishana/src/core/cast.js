// Itihas Untold epic 2D cast. One entry = one frozen character design (keep them on-model across episodes).
// Fields (all optional): name, skin, hair, hairStyle long|bun|braid|jata|short|wild|none, crown mukut|small|tiara|band|crescent,
//   heads (10 = Ravan), head human|vanara|monkey, mask (vanara face colour), female, old, moustache curl|thick|thin, beard short|long,
//   fangs, brow fierce|soft, bindi, tilak, nosering, earring hoop|stud, outfit royal|armor|ascetic|bark|saree|pitambar|tiger,
//   top, low, trim, pallu, lowLen knee|shin|ankle, hold {near: staff|sword|mace|trishul|spear, far: bow|kamandal}, quiver, tail,
//   h (height x), build (width x), belly, hunch, divine (light form: aura + halo, face washed out in light: no drawn deity face),
//   aura (colour), sil (solid silhouette, for distant or mysterious figures). Sources: Valmiki descriptions where given.
const G = '#E2A93B';
export const CAST = {
  // ---- Lanka ----
  ravan:       { name: 'Ravan', skin: '#A3613F', hair: '#1C120D', hairStyle: 'long', crown: 'mukut', heads: 10, moustache: 'curl', brow: 'fierce', earring: 'hoop', outfit: 'royal', top: '#B8322A', low: '#2C3E7A', h: 1.06, build: 1.1 },
  ravanSage:   { name: 'Ravan (as a sage)', skin: '#A3613F', hair: '#2A1C14', hairStyle: 'jata', beard: 'long', moustache: 'thick', brow: 'fierce', outfit: 'ascetic', low: '#C8692A', lowLen: 'shin', tilak: true, hold: { near: 'staff', far: 'kamandal' }, h: 1.02, build: 1.0 },   // Valmiki 3.46: a wandering mendicant
  kumbhakarna: { name: 'Kumbhakarna', skin: '#8A5236', hair: '#1C120D', hairStyle: 'wild', crown: 'band', moustache: 'thick', fangs: true, brow: 'fierce', earring: 'hoop', outfit: 'armor', top: '#3F6B4A', low: '#5A3A22', belly: true, hold: { near: 'mace' }, h: 1.5, build: 1.55 },
  vibhishana:  { name: 'Vibhishana', skin: '#9C6646', hair: '#1C120D', hairStyle: 'long', crown: 'small', beard: 'short', moustache: 'thin', brow: 'soft', tilak: true, earring: 'stud', outfit: 'royal', top: '#B98E52', low: '#2F6F73', h: 1.0, build: 1.0 },
  indrajit:    { name: 'Indrajit (Meghnad)', skin: '#A86A44', hair: '#1C120D', hairStyle: 'long', crown: 'small', moustache: 'thin', brow: 'fierce', earring: 'hoop', outfit: 'armor', top: '#6B2A6E', low: '#2A2440', hold: { far: 'bow' }, quiver: true, h: 1.02, build: 1.02 },
  mandodari:   { name: 'Mandodari', female: true, skin: '#B07A52', hair: '#1A100B', hairStyle: 'bun', crown: 'tiara', bindi: true, nosering: true, earring: 'hoop', outfit: 'saree', top: '#B8322A', low: '#B8322A', pallu: G, h: 0.95, build: 0.9 },
  shurpanakha: { name: 'Shurpanakha', female: true, skin: '#8E5A3E', hair: '#1A100B', hairStyle: 'wild', fangs: true, brow: 'fierce', earring: 'hoop', outfit: 'saree', top: '#5A2A5A', low: '#5A2A5A', pallu: '#8E3A6A', h: 0.96, build: 0.9 },
  maricha:     { name: 'Maricha', skin: '#7E5A44', hair: '#2A1C14', hairStyle: 'jata', beard: 'short', fangs: true, brow: 'fierce', outfit: 'bark', low: '#6E5232', lowLen: 'shin', hold: { near: 'staff' }, h: 0.98, build: 0.95 },
  guard:       { name: 'Rakshasa guard', skin: '#7A4A34', hair: '#1C120D', hairStyle: 'short', crown: 'band', moustache: 'thick', fangs: true, brow: 'fierce', outfit: 'armor', top: '#7A2A22', low: '#3A2A20', hold: { near: 'spear' }, h: 1.04, build: 1.15 },
  // ---- Ayodhya ----
  dasharatha:  { name: 'Dasharatha', old: true, skin: '#B4805A', hair: '#EDE6DA', hairStyle: 'long', crown: 'mukut', beard: 'long', moustache: 'thick', brow: 'soft', tilak: true, earring: 'hoop', outfit: 'royal', top: '#F1E6CC', low: '#7A2A22', h: 1.0, build: 1.02 },
  kaikeyi:     { name: 'Kaikeyi', female: true, skin: '#B8845C', hair: '#1A100B', hairStyle: 'braid', crown: 'tiara', bindi: true, nosering: true, earring: 'hoop', outfit: 'saree', top: '#2E7A55', low: '#2E7A55', pallu: G, h: 0.95, build: 0.9 },
  manthara:    { name: 'Manthara', female: true, old: true, skin: '#9C6A48', hair: '#D9D2C6', hairStyle: 'bun', brow: 'fierce', outfit: 'saree', top: '#6E5A7A', low: '#6E5A7A', pallu: '#4E4058', hunch: true, h: 0.82, build: 0.88 },   // Valmiki 2.7: the hunchbacked maid
  // ---- Kishkindha (vanaras: not worshipped as deities, drawn in colour) ----
  sugriva:     { name: 'Sugriva', head: 'vanara', skin: '#8A5A34', mask: '#E8B888', hair: '#6E4424', crown: 'small', earring: 'hoop', outfit: 'royal', top: '#C8692A', low: '#5A4630', tail: true, h: 0.98, build: 1.02 },
  bali:        { name: 'Bali', head: 'vanara', skin: '#9A6A3A', mask: '#F0C890', hair: '#7A5028', crown: 'mukut', brow: 'fierce', earring: 'hoop', outfit: 'armor', top: '#C9973F', low: '#7A2A22', tail: true, h: 1.08, build: 1.2 },   // Indra's golden garland
  urmila:      { name: 'Urmila', female: true, skin: '#C8956A', hair: '#1A100B', hairStyle: 'braid', crown: 'tiara', bindi: true, nosering: true, earring: 'hoop', outfit: 'saree', top: '#2F5FA8', low: '#2F5FA8', pallu: '#E2A93B', h: 0.93, build: 0.88 },   // Janaka's daughter, Lakshmana's wife (Bala 1.71)
  janaka:      { name: 'Janaka', old: true, skin: '#B88A62', hair: '#EDE6DA', hairStyle: 'long', crown: 'mukut', beard: 'long', moustache: 'thick', brow: 'soft', tilak: true, earring: 'hoop', outfit: 'royal', top: '#F1E6CC', low: '#2E6A5A', h: 1.0, build: 1.0 },
  guha:        { name: 'Guha (Nishada chief)', skin: '#6E4630', hair: '#1C120D', hairStyle: 'wild', crown: 'band', moustache: 'thick', brow: 'soft', earring: 'hoop', outfit: 'bark', low: '#5A4630', lowLen: 'knee', hold: { far: 'bow' }, quiver: true, h: 1.0, build: 1.08 },
  trijata:     { name: 'Trijata', female: true, old: true, skin: '#8E5A3E', hair: '#3A2A22', hairStyle: 'bun', brow: 'soft', earring: 'hoop', outfit: 'saree', top: '#3E5A4A', low: '#3E5A4A', pallu: '#6E4A3A', h: 0.94, build: 0.92 },
  indrajitS:   { name: 'Indrajit (shadow)', skin: '#A86A44', hair: '#1C120D', hairStyle: 'long', crown: 'mukut', moustache: 'thin', brow: 'fierce', earring: 'hoop', outfit: 'armor', top: '#6B2A6E', low: '#2A2440', hold: { far: 'bow' }, quiver: true, h: 1.02, build: 1.02 },
  vibhishanaS: { name: 'Vibhishana (shadow)', skin: '#9C6646', hair: '#1C120D', hairStyle: 'long', crown: 'mukut', beard: 'short', moustache: 'thin', brow: 'soft', outfit: 'royal', top: '#E8DCC0', low: '#2F6F73', h: 1.0, build: 1.0 },
  jambavan:    { name: 'Jambavan', head: 'bear', old: true, skin: '#4A3426', mask: '#B8A896', hair: '#E6DED2', hairStyle: 'none', brow: 'soft', earring: 'stud', outfit: 'bark', low: '#6E5232', lowLen: 'shin', hold: { near: 'staff' }, belly: true, h: 0.96, build: 1.28 },   // king of the bears, oldest of the army (Valmiki 6.74)
  angad:       { name: 'Angad', head: 'vanara', skin: '#9A6A3A', mask: '#F0C890', hair: '#7A5028', crown: 'band', earring: 'stud', outfit: 'royal', top: '#B8322A', low: '#3E5A2A', tail: true, h: 0.94, build: 0.96 },
  // ---- sages, people ----
  valmiki:     { name: 'Valmiki', old: true, skin: '#A87650', hair: '#F2EEE6', hairStyle: 'jata', beard: 'long', moustache: 'thick', brow: 'soft', tilak: true, outfit: 'ascetic', low: '#E8DCC0', lowLen: 'ankle', hold: { far: 'kamandal' }, h: 0.96, build: 0.95 },
  sage:        { name: 'Rishi', old: true, skin: '#A87650', hair: '#EDE6DA', hairStyle: 'jata', beard: 'long', brow: 'soft', tilak: true, outfit: 'ascetic', low: '#C8692A', lowLen: 'shin', hold: { near: 'staff' }, h: 0.96, build: 0.95 },
  shabari:     { name: 'Shabari', female: true, old: true, skin: '#8A5E3C', hair: '#E9E2D4', hairStyle: 'jata', outfit: 'bark', top: '#7A5A36', low: '#7A5A36', lowLen: 'ankle', hold: { near: 'staff' }, h: 0.84, build: 0.86, hunch: true },   // Valmiki 3.74
  man:         { name: 'Villager', skin: '#9C6A48', hair: '#1C120D', hairStyle: 'short', moustache: 'thin', outfit: 'ascetic', low: '#E8DCC0', h: 0.96, build: 0.96 },
  woman:       { name: 'Villager (f)', female: true, skin: '#A87650', hair: '#1A100B', hairStyle: 'bun', bindi: true, outfit: 'saree', top: '#2F6F73', low: '#C8692A', pallu: '#2F6F73', h: 0.92, build: 0.88 },
  // ---- divine: light form (aura + halo, the face is washed out in light) ----
  rama:        { name: 'Rama', divine: true, skin: '#4E6E9E', hair: '#1C120D', hairStyle: 'long', crown: 'mukut', outfit: 'pitambar', low: '#F0B83A', hold: { far: 'bow' }, quiver: true, h: 1.04, build: 1.02 },
  lakshmana:   { name: 'Lakshmana', divine: true, skin: '#C89A6E', hair: '#1C120D', hairStyle: 'long', crown: 'small', outfit: 'pitambar', low: '#C8492A', hold: { far: 'bow' }, quiver: true, h: 1.0, build: 1.0 },
  sita:        { name: 'Sita', divine: true, female: true, skin: '#D8A57A', hair: '#1A100B', hairStyle: 'braid', crown: 'tiara', outfit: 'saree', top: '#D6402E', low: '#F0B83A', pallu: '#D6402E', h: 0.94, build: 0.88 },
  hanuman:     { name: 'Hanuman', divine: true, head: 'vanara', skin: '#C8692A', mask: '#F2B878', hair: '#A84E1E', crown: 'band', outfit: 'pitambar', low: '#D84A24', tail: true, hold: { near: 'mace' }, h: 1.04, build: 1.12, aura: '#FFB65A' },
  shiva:       { name: 'Shiva', divine: true, skin: '#7F93AE', hair: '#2A2230', hairStyle: 'jata', crown: 'crescent', outfit: 'tiger', low: '#D98A2B', hold: { near: 'trishul' }, h: 1.06, build: 1.08, aura: '#BFE3FF' },
  nandi:       { name: 'Nandi', divine: true, head: 'monkey', skin: '#8A6A4A', mask: '#D8B890', hair: '#3A2A20', hairStyle: 'jata', outfit: 'ascetic', low: '#E8DCC0', tail: true, hold: { near: 'staff' }, h: 1.0, build: 1.05 },   // Shiva's gana; Valmiki 7.16: monkey-like form
};

// poses (radians; arm [shoulder, elbow]: 0 = hanging, + = swung forward; elbows bend forward only. leg [hip, knee]: knee bends back).
// handN/handF: fist | open. drop: lower the whole body (kneel). Use with poseAt() for eased changes.
export const POSES = {
  stand:   { lean: 0, head: 0, armN: [0.14, 0.3], armF: [-0.1, 0.22], legN: [0.06, 0.03], legF: [-0.07, 0.03], expr: 'neutral' },
  guard:   { lean: 0.02, armN: [0.5, 0.7], armF: [-0.05, 0.25], legN: [0.12, 0.03], legF: [-0.12, 0.03], expr: 'neutral' },
  talk:    { lean: 0.03, armN: [0.75, 0.9], armF: [-0.05, 0.3], handN: 'open', legN: [0.08, 0.03], legF: [-0.08, 0.03], expr: 'neutral' },
  point:   { lean: 0.04, armN: [1.45, 0.12], armF: [-0.08, 0.3], legN: [0.14, 0.03], legF: [-0.1, 0.03], expr: 'angry' },
  laugh:   { lean: -0.13, head: -0.12, armN: [1.35, 0.3], armF: [-0.3, 1.5], legN: [0.12, 0.08], legF: [-0.1, 0.05], expr: 'laugh' },
  shock:   { lean: -0.16, head: -0.06, armN: [0.9, 1.6], armF: [0.6, 1.7], handN: 'open', handF: 'open', legN: [0.2, 0.1], legF: [-0.2, 0.05], expr: 'shock' },
  angry:   { lean: 0.1, head: 0.05, armN: [2.2, 1.2], armF: [0.2, 1.4], legN: [0.18, 0.05], legF: [-0.16, 0.04], expr: 'angry' },
  namaste: { lean: 0.04, head: 0.08, armN: [0.35, 2.3], armF: [0.25, 2.3], handN: 'open', handF: 'open', expr: 'calm' },
  bless:   { lean: 0, armN: [0.9, 1.5], armF: [-0.05, 0.3], handN: 'open', expr: 'calm' },
  think:   { lean: 0.02, head: 0.1, armN: [0.25, 2.35], armF: [0.35, 1.5], expr: 'neutral' },
  sad:     { lean: 0.1, head: 0.22, armN: [0.05, 0.2], armF: [-0.02, 0.15], expr: 'sad' },
  swordUp: { lean: 0.05, armN: [2.9, 0.15], armF: [0.4, 1.2], legN: [0.3, 0.05], legF: [-0.25, 0.08], expr: 'angry' },
  lift:    { lean: -0.08, head: -0.2, armN: [2.85, 0.25], armF: [2.75, 0.35], handN: 'open', handF: 'open', legN: [0.22, 0.12], legF: [-0.22, 0.12], expr: 'determined' },
  crushed: { lean: 0.55, head: 0.3, armN: [2.9, 0.1], armF: [2.8, 0.1], legN: [0.5, 1.1], legF: [-0.1, 1.2], drop: 60, expr: 'fear' },
  kneel:   { lean: 0.08, head: 0.12, armN: [0.35, 2.3], armF: [0.25, 2.3], handN: 'open', handF: 'open', legN: [1.45, 1.5], legF: [-0.05, 1.6], drop: 105, expr: 'calm' },
  drawBow: { lean: 0.02, armN: [1.45, 2.35], armF: [1.55, 0.05], legN: [0.3, 0.05], legF: [-0.3, 0.05], expr: 'determined' },
};
