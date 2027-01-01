// node studio/ytsearch.mjs <afterISO|-> <lang|-> "q1" "q2" ...  -> JSON array on stdout (deduped)
import * as YTM from './youtube.mjs';
const [after, lang, ...qs] = process.argv.slice(2), seen = new Map();
for (const q of qs) { try { for (const v of await YTM.searchShorts(q, { after: after === '-' ? undefined : after, lang: lang === '-' ? undefined : lang })) if (!seen.has(v.id)) seen.set(v.id, v); } catch (e) { console.error(q, e.message); } }
process.stdout.write(JSON.stringify([...seen.values()]));
