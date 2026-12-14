import { planEnemy } from '../../src/game/ai';
import { alliesSaved, applyAttack, applyTransform, createBattle, endEnemyPhase, endPlayerPhase, markDone, outcome } from '../../src/game/battle';
import { addRecruits, newCampaign } from '../../src/game/campaign';
import { gainExp } from '../../src/game/progression';
import type { BattleState } from '../../src/game/types';

function side(s: BattleState, team: 'player' | 'enemy' | 'ally'): BattleState {
  for (const id of s.units.filter(u => u.team === team).map(u => u.id)) {
    const u = s.units.find(x => x.id === id); if (!u) continue;
    const plan = planEnemy(s, team === 'player' ? { ...u, ai: u.isLord || u.id === 'aurelie' ? 'hold' : ((process.env.PAI ?? 'aggressive') as any) } : u);
    const to = plan.path[plan.path.length - 1];
    s = { ...s, units: s.units.map(x => (x.id === id ? { ...x, x: to.x, y: to.y } : x)) };
    if (plan.transform) s = applyTransform(s, id) ?? s;
    if (plan.attack) s = applyAttack(s, id, plan.attack.targetId, plan.attack.weaponIdx, Math.random).state;
    if (s.units.some(x => x.id === id)) s = markDone(s, id);
    if (outcome(s) !== 'ongoing') return s;
  }
  return s;
}
const tally: Record<string, number> = {};
for (let run = 0; run < 30; run++) {
  let c = newCampaign('casual');
  for (let i = 0; i <= Number(process.env.CH ?? 4); i++) c = addRecruits(c, i);
  // roughly the levels a player has by chapter 5: four chapters of experience
  c.roster = c.roster.map(u => { let x = u; for (let k = 0; k < Number(process.env.LV ?? 4); k++) x = gainExp(x, 100, Math.random).unit; return x; });
  let s = createBattle(Number(process.env.CH ?? 4), c.roster, {});
  let o = outcome(s);
  while (o === 'ongoing' && s.turn <= 20) {
    s = side(s, 'player'); o = outcome(s); if (o !== 'ongoing') break;
    s = endPlayerPhase(s).state; s = side(s, 'ally'); s = side(s, 'enemy'); o = outcome(s); if (o !== 'ongoing') break;
    s = endEnemyPhase(s).state; o = outcome(s);
  }
  if (o === 'defeat') { const why = !s.units.some(u => u.isLord) ? 'kael' : 'aurelie'; tally[why] = (tally[why] ?? 0) + 1; }
  const k = `allies ${s.units.filter(u=>u.team==='ally').length} ${o} t${s.turn} lost ${10 - s.units.filter(u => u.team === 'player').length}`; if (o==='victory') tally['saved'+s.units.filter(u=>u.team==='ally').length]=(tally['saved'+s.units.filter(u=>u.team==='ally').length]??0)+1;
  tally[o] = (tally[o] ?? 0) + 1;
  if (o === 'victory' && alliesSaved(s)) tally.rewarded = (tally.rewarded ?? 0) + 1; // the ally reward would be paid
  if (run < 6) console.log(k);
}
console.log(tally);
