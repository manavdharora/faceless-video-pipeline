// Portrait epic sets on a 16:9 stage: the 1080-wide portrait set is scaled uniformly (K = 1920/1080) and a 607-px band
// around the floor is shown. Characters are drawn in BAND coordinates (stage px), so the set's floor y maps to FY.
import * as S from './core/sets.js';
import { FLOOR } from './core/puppet.js';
export const K = 1920 / 1080, Y0 = FLOOR - 470;            // portrait y at the top of the band -> floor sits at 470*K = 836 px
export const FY = (FLOOR - Y0) * K;                         // stage y of the floor (836)
export function back(g, name, t, o = {}) { g.save(); g.scale(K, K); g.translate(0, -Y0 - (o.dy || 0)); S.back(g, name, t, o); g.restore(); }
export function front(g, name, t, o = {}) { g.save(); g.scale(K, K); g.translate(0, -Y0 - (o.dy || 0)); S.front(g, name, t, o); g.restore(); }
export { S };
