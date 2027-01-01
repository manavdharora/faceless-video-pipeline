// Tech ki Tapri cast (epic 2D rig, modern outfits). Tapri bhaiya = the presenter; keep his design frozen
// (brand v1, 2026-11-12: teal hoodie, red-white gamchha on one shoulder, headphones round the neck, side-swept quiff, clean-shaven).
export const CAST = {
  bhaiya:  { name: 'Tapri bhaiya', skin: '#B97A52', hair: '#21160F', hairStyle: 'quiff', lower: 'pants', outfit: 'hoodie', top: '#2F5D62', low: '#2A3448', shoes: '#E2533B', headphones: true, gamchha: true, look: 0.05, h: 1.0, build: 1.05 },
  dev:     { name: 'Dev', skin: '#A86E4A', hair: '#1A120D', hairStyle: 'curly', glasses: 'round', lower: 'pants', outfit: 'tshirt', top: '#1E1E24', print: '#5FE3FF', low: '#3A3A44', shoes: '#F4F1EA', h: 0.98, build: 0.98 },
  student: { name: 'Student', female: true, skin: '#B8845C', hair: '#1A100B', hairStyle: 'ponytail', bindi: true, lower: 'pants', outfit: 'tshirt', top: '#8DBF6A', low: '#2A3448', shoes: '#F4F1EA', backpack: '#C8673A', h: 0.93, build: 0.9 },
  uncle:   { name: 'Uncle ji', old: true, skin: '#A87650', hair: '#D9D2C6', hairStyle: 'short', moustache: 'thick', glasses: 'round', lower: 'pants', outfit: 'shirt', top: '#E8DCC0', low: '#5A4630', shoes: '#3A2A1A', belly: true, h: 0.96, build: 1.1 },
  gamer:   { name: 'Gamer', skin: '#9C6A48', hair: '#1C120D', hairStyle: 'short', cap: '#E2533B', headphones: true, hpAccent: '#5FE3FF', lower: 'pants', outfit: 'hoodie', top: '#3A2A5A', low: '#1E1E24', shoes: '#5FE3FF', h: 0.97, build: 1.0 },
  hr:      { name: 'HR / interviewer', female: true, skin: '#C8956A', hair: '#1A100B', hairStyle: 'bun', glasses: 'round', lower: 'pants', outfit: 'shirt', top: '#5FA8D3', low: '#1E2A44', shoes: '#1E1E24', h: 0.94, build: 0.9 },
};
// presenter + people poses. Same conventions as the Itihas kit (radians, elbows bend forward only).
export const POSES = {
  stand:   { lean: 0, head: 0, armN: [0.14, 0.3], armF: [-0.1, 0.22], legN: [0.06, 0.03], legF: [-0.07, 0.03], expr: 'neutral' },
  explain: { lean: 0.03, head: 0.02, armN: [0.7, 1.05], armF: [0.45, 1.25], handN: 'open', handF: 'open', expr: 'smile' },
  point:   { lean: 0.05, armN: [1.5, 0.1], armF: [-0.05, 0.3], handN: 'point', legN: [0.12, 0.03], legF: [-0.1, 0.03], expr: 'determined' },
  pointUp: { lean: -0.02, head: -0.08, armN: [2.6, 0.4], armF: [-0.05, 0.3], handN: 'point', expr: 'smile' },
  wave:    { lean: 0, armN: [2.5, 0.6], armF: [-0.08, 0.25], handN: 'open', expr: 'smile' },
  thumbs:  { lean: 0.02, armN: [0.9, 1.9], armF: [-0.08, 0.25], handN: 'thumb', expr: 'smile' },
  shrug:   { lean: -0.04, head: 0.1, armN: [1.0, 1.4], armF: [0.85, 1.5], handN: 'open', handF: 'open', expr: 'sad' },
  chai:    { lean: 0.02, armN: [0.55, 2.0], armF: [-0.08, 0.25], expr: 'smile' },
  think:   { lean: 0.02, head: 0.12, armN: [0.25, 2.35], armF: [0.35, 1.5], expr: 'neutral' },
  shock:   { lean: -0.16, head: -0.06, armN: [0.9, 1.6], armF: [0.6, 1.7], handN: 'open', handF: 'open', expr: 'shock' },
  laugh:   { lean: -0.12, head: -0.12, armN: [0.6, 1.6], armF: [-0.3, 1.5], expr: 'laugh' },
  angry:   { lean: 0.1, armN: [2.2, 1.2], armF: [0.2, 1.4], expr: 'angry' },
  count:   { lean: 0.02, armN: [1.1, 1.3], armF: [0.6, 1.6], handN: 'point', handF: 'open', expr: 'neutral' },
};
