import { newCampaign, addRecruits, enterCamp } from '../../src/game/campaign';
import { summarize } from '../../src/game/saves';
const out: any = {};
for (const next of [Number(process.argv[2] ?? 8)]) { // chapter index, 0-based, side chapter at 6
  let c = newCampaign('classic' as any);
  for (let i = 0; i < next; i++) c = addRecruits(c, i);
  c = { ...c, flags: ['saltmere_guards'] };
  c = enterCamp(c, next);
  out[next] = { version: 2, slot: 'slot3', savedAt: 1, where: 'camp', summary: summarize('camp', c), campaign: c };
}
console.log(JSON.stringify(out));
