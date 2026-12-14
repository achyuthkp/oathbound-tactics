/* Headless sanity test: validates map and documentation data, then auto-plays
   the campaign with AI controlling both sides.
   Run: npm test (or npm run sim) from the repository root. */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { CHAPTERS } from '../src/game/data/chapters';
import { TERRAIN, type TerrainDef } from '../src/game/data/terrain';
import { CLASSES } from '../src/game/data/classes';
import { WEAPONS } from '../src/game/data/weapons';
import { CHARACTERS, CHILDREN, PLAYER_TEMPLATES, buildFor, createPlayerUnit, elementOf, lookById, lookFor } from '../src/game/data/characters';
import { PROFILES } from '../src/game/data/profiles';
import { NIGHT_SCENES, SUPPORTS, SUPPORT_CLASS, SUPPORT_GIFTS, pairKey } from '../src/game/data/supports';
import { bondBonus } from '../src/game/combat';
import { planEnemy } from '../src/game/ai';
import { counterWeapon, forecast, projectHp } from '../src/game/combat';
import { computeReach, key, manhattan } from '../src/game/pathfinding';
import { defaultLineup, deploySlots, alliesSaved, applyTrade, attackableTargets, applyAttack, applyBurn, applyHeal, applyOpen, applyTransform, createBattle, endEnemyPhase, endPlayerPhase, applySteal, healTargets, markDone, outcome, parseMap, shutDoors, stealOptions, toResult } from '../src/game/battle';
import { attackWeapons, makeEnemy, shiftToHuman } from '../src/game/units';
import { defaultEnemy, exportChallenge, newChallenge, parseChallenge, playerUnits, problems, resize, setTile, toChapter, type ChallengeMap } from '../src/game/challenge';
import { addRecruits, enterCamp, linesFor, mergeBattle, newCampaign, nextChapter, romanceFull, villainRoute, visitNight } from '../src/game/campaign';
import { gainExp } from '../src/game/progression';
import type { BattleState, Campaign } from '../src/game/types';
import { PLACES, ROUTES } from '../src/components/WorldMap';

let errors = 0;
const fail = (m: string) => { errors++; console.log('ERROR', m); };

// movement rule: armour moves least, fliers most, everyone else strictly in between
{
  const all = Object.values(CLASSES);
  const slowest = Math.max(...all.filter(c => c.moveType === 'armor').map(c => c.mov));
  const fastest = Math.min(...all.filter(c => c.moveType === 'flying').map(c => c.mov));
  for (const c of all) {
    if (c.moveType !== 'armor' && c.moveType !== 'flying' && !(c.mov > slowest && c.mov < fastest)) {
      fail(`${c.name} moves ${c.mov}; must be between armour (${slowest}) and fliers (${fastest})`);
    }
  }
}

// ---- data validation
CHAPTERS.forEach((ch, ci) => {
  ch.map.forEach((r, y) => r.length !== ch.map[0].length && fail(`ch${ci} row ${y} len ${r.length}`));
  if (ch.map[0].length > 64) fail(`ch${ci} wider than 64 tiles`);
  for (const h of ch.houses ?? []) {
    if (parseMap(ch.map)[h.y]?.[h.x] !== 'house') fail(`ch${ci} house at ${h.x},${h.y} is not on a house tile`);
    if (h.weapon && !WEAPONS[h.weapon]) fail(`ch${ci} house weapon ${h.weapon}`);
    if (h.recruit && !PLAYER_TEMPLATES[h.recruit]) fail(`ch${ci} house recruit ${h.recruit}`);
  }
  for (const h of ch.chests ?? []) {
    if (parseMap(ch.map)[h.y]?.[h.x] !== 'chest') fail(`ch${ci} chest at ${h.x},${h.y} is not on a chest tile`);
    if (h.weapon && !WEAPONS[h.weapon]) fail(`ch${ci} chest weapon ${h.weapon}`);
  }
  for (const sp of [...ch.enemies, ...(ch.reinforcements ?? []).flatMap(r => r.units)]) {
    if (sp.ai === 'loot' && !CLASSES[sp.classId].steals) fail(`ch${ci} ${sp.classId} cannot loot; only thieves open chests`);
  }
  if (ch.playerStarts.length > 10) fail(`ch${ci} more than 10 player starts`);
  parseMap(ch.map).forEach((row, y) => row.forEach((t, x) => {
    if (t === 'chest' && !(ch.chests ?? []).some(h => h.x === x && h.y === y)) fail(`ch${ci} chest tile at ${x},${y} has no contents`);
    if (t === 'house' && !(ch.houses ?? []).some(h => h.x === x && h.y === y)) fail(`ch${ci} house tile at ${x},${y} has no reward`);
  }));
  const map = parseMap(ch.map);
  const seen = new Set<string>();
  const check = (x: number, y: number, cls: string, what: string) => {
    const t = map[y]?.[x];
    if (!t) return fail(`ch${ci} ${what} out of bounds ${x},${y}`);
    const mt = CLASSES[cls].moveType;
    if (!Number.isFinite(TERRAIN[t].cost[mt])) fail(`ch${ci} ${what} on impassable ${t} at ${x},${y}`);
    const k = `${x},${y}`; if (seen.has(k)) fail(`ch${ci} overlap at ${k}`); seen.add(k);
  };
  ch.playerStarts.forEach((p, i) => check(p.x, p.y, 'cavalier', `start${i}`));
  ch.enemies.forEach((e, i) => { check(e.x, e.y, e.classId, `enemy${i}`); e.weapons.forEach(w => !WEAPONS[w] && fail(`weapon ${w}`)); });
  (ch.allies ?? []).forEach((e, i) => check(e.x, e.y, e.classId, `ally${i}`));
  if (ch.enemies.length > 10) fail(`ch${ci} too many enemies`);
  for (const sp of [...ch.enemies, ...(ch.reinforcements ?? []).flatMap(r => r.units)]) {
    if (sp.ai === 'raid' && !CLASSES[sp.classId].raids) fail(`ch${ci} ${sp.classId} cannot raid; only brigands burn houses`);
  }
  if (ch.objective.type === 'seize' && map[ch.objective.y][ch.objective.x] !== 'throne') fail('seize tile');
});

// ---- AI behaviour: attacking a guard wakes the nearby post
{
  let c = newCampaign('casual');
  c = addRecruits(c, 0);
  const s = createBattle(0, c.roster, c.ranks);
  const map = parseMap(CHAPTERS[0].map);
  const lord = s.units.find(u => u.isLord);
  const guards = s.units.filter(u => u.team === 'enemy' && u.ai === 'guard');
  if (!lord || guards.length < 2) {
    fail('ai: chapter 1 needs a lord and two guards for the wake check');
  } else {
    const target = guards[0];
    const spot = [[0, -1], [1, 0], [0, 1], [-1, 0]]
      .map(([dx, dy]) => ({ x: target.x + dx, y: target.y + dy }))
      .find(p => {
        const t = map[p.y]?.[p.x];
        return !!t && Number.isFinite(TERRAIN[t].cost.foot) && !s.units.some(u => u.x === p.x && u.y === p.y);
      });
    const nearby = guards.filter(g => g.id !== target.id && manhattan(g, target) <= 4);
    if (!spot) fail('ai: no free tile beside the first guard for the wake check');
    else if (!nearby.length) fail('ai: expected a second guard within the wake radius');
    else {
      lord.x = spot.x; lord.y = spot.y;
      const after = applyAttack(s, lord.id, target.id, lord.equipped, Math.random).state;
      if (!nearby.every(g => after.units.find(u => u.id === g.id)?.ai === 'aggressive')) {
        fail('ai: attacking a guard did not wake the nearby post');
      }
    }
  }
}

// ---- rules: effective weapons double might; a thief can disarm a boss
{
  const s = createBattle(0, newCampaign('casual').roster, {});
  const knight = makeEnemy({ classId: 'knight', level: 1, weapons: ['iron_lance'], x: 1, y: 0, isBoss: true }, 'k');
  const thief = { ...makeEnemy({ classId: 'thief', level: 1, weapons: ['rapier', 'iron_sword'], x: 0, y: 0 }, 't'), team: 'player' as const };
  thief.stats = { ...thief.stats, str: 30, spd: knight.stats.spd + 4 };
  s.units = [thief, knight];
  const rapier = forecast(s, thief, knight, 0).att.dmg, plain = forecast(s, thief, knight, 1).att.dmg;
  if (rapier - plain !== WEAPONS.rapier.might) fail(`rules: effective Rapier deals ${rapier} vs Iron Sword ${plain}; expected +${WEAPONS.rapier.might} (double might)`);
  if (!stealOptions(s, thief).some(o => o.targetId === 'k' && o.kind === 'weapon' && o.index === knight.equipped)) fail('rules: a thief 4 faster could not take the weapon from a boss');
}

// ---- rules: an enemy thief steals the best thing in reach; defeating it gets everything back
{
  let s = createBattle(0, newCampaign('casual').roster, {});
  const crook = makeEnemy({ classId: 'thief', level: 1, weapons: ['dagger'], x: 2, y: 0 }, 'c');
  const mark = { ...makeEnemy({ classId: 'fighter', level: 1, weapons: ['iron_axe', 'silver_sword'], x: 0, y: 0 }, 'm'), team: 'player' as const, potions: 1 };
  mark.stats = { ...mark.stats, spd: 0, str: 40, skl: 40 };
  for (const y of [0, 1]) for (const x of [0, 1, 2, 3]) s.map[y][x] = 'plains';
  s.units = [mark, crook];
  const plan = planEnemy(s, crook);
  if (plan.steal?.kind !== 'weapon' || mark.weapons[plan.steal.index].defId !== 'silver_sword') fail(`rules: enemy thief should go for the Silver Sword, planned ${JSON.stringify(plan.steal)}`);
  else {
    const to = plan.path[plan.path.length - 1];
    s.units = s.units.map(u => u.id === 'c' ? { ...u, x: to.x, y: to.y } : u);
    s = applySteal(s, 'c', plan.steal)!.state;
    s = applySteal(s, 'c', stealOptions(s, s.units.find(u => u.id === 'c')!).find(o => o.kind === 'potion')!)!.state;
    if (s.units.find(u => u.id === 'm')!.weapons.some(w => w.defId === 'silver_sword')) fail('rules: the Silver Sword was not taken');
    s.units.find(u => u.id === 'c')!.hp = 1;
    s = applyAttack(s, 'm', 'c', 0, () => 0).state;
    const back = s.units.find(u => u.id === 'm')!;
    if (s.units.some(u => u.id === 'c')) fail('rules: the thief survived the retrieval check');
    else if (!back.weapons.some(w => w.defId === 'silver_sword' && !w.stolen) || back.potions !== 1) fail('rules: defeating the thief did not return the stolen sword and vulnerary');
  }
}

// ---- data: every dragon breath names an element, so the dragon is drawn in its colours
for (const w of Object.values(WEAPONS)) if (w.type === 'breath' && !elementOf([{ defId: w.id }])) fail(`data: breath ${w.id} has no element in ELEMENTS`);

// ---- rules: a key opens a door into an open doorway and is spent
{
  const ci = CHAPTERS.findIndex(ch => parseMap(ch.map).some(r => r.includes('door')));
  const s = createBattle(ci, newCampaign('casual').roster, {});
  const door = shutDoors(s)[0];
  const lord = { ...makeEnemy({ classId: 'fighter', level: 1, weapons: ['iron_axe'], x: 0, y: 0 }, 'p'), team: 'player' as const };
  const spot = [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([dx, dy]) => ({ x: door.x + dx, y: door.y + dy })).find(p => !!s.map[p.y]?.[p.x] && Number.isFinite(TERRAIN[s.map[p.y][p.x]].cost.foot))!;
  s.units = [lord]; lord.x = spot.x; lord.y = spot.y; lord.keys = 1;
  const r = applyOpen(s, lord.id, door, 'key');
  if (!r || r.state.map[door.y][door.x] !== 'doorway' || (r.state.units[0].keys ?? 0) !== 0) fail('rules: a key did not open the door, or was not spent');
}

// ---- documentation drift: canonical tables live in docs/manual.md
type DocTable = { header: string[]; rows: string[][] };
const docCells = (line: string): string[] => {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|')) s = s.slice(0, -1);
  return s.split('|').map(c => c.trim());
};
// first markdown table whose header has every named column
const docTable = (lines: string[], columns: string[]): DocTable | null => {
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].trim().startsWith('|')) continue;
    const header = docCells(lines[i]);
    if (!columns.every(w => header.some(h => h.toLowerCase() === w.toLowerCase()))) continue;
    const rows: string[][] = [];
    for (let j = i + 1; j < lines.length && lines[j].trim().startsWith('|'); j++) {
      if (/^\|[\s:|-]+\|?$/.test(lines[j].trim())) continue; // separator
      rows.push(docCells(lines[j]));
    }
    return { header, rows };
  }
  return null;
};
// '+1' / '0' / '-' mean numbers, 'blocked' means Infinity; anything else is NaN
const docNumber = (cell: string): number => {
  const v = cell.trim();
  if (/^blocked$/i.test(v)) return Number.POSITIVE_INFINITY;
  if (/^[–—−-]$/.test(v)) return 0;
  return /^[+-]?\d+$/.test(v) ? Number(v) : NaN;
};
const docNumberText = (n: number) => Number.isFinite(n) ? String(n) : 'blocked';
// the npm scripts run at the repo root; walk up so a bundle under node_modules/.cache still works
const findRoot = (from: string): string => {
  let dir = resolve(from);
  for (;;) {
    if (existsSync(join(dir, 'src', 'game', 'data', 'terrain.ts'))) return dir;
    const up = dirname(dir);
    if (up === dir) return resolve(from);
    dir = up;
  }
};
{
  const root = findRoot(process.cwd());
  const docPath = join(root, 'docs', 'manual.md');
  const docName = 'docs/manual.md';
  if (!existsSync(docPath)) {
    fail(`docs: ${docName} not found under ${root}; it holds the canonical rules tables`);
  } else {
    const text = readFileSync(docPath, 'utf8');
    const lines = text.split(/\r?\n/);

    const terrain = docTable(lines, ['Terrain', 'Def', 'Avoid', 'Foot', 'Armour', 'Horse', 'Flying']);
    if (!terrain) {
      fail(`docs: ${docName} has no terrain table (| Terrain | Def | Avoid | Foot | Armour | Horse | Flying |)`);
    } else {
      const labels = ['Def', 'Avoid', 'Foot', 'Armour', 'Horse', 'Flying'];
      const cols = labels.map(label => terrain.header.findIndex(h => h.toLowerCase() === label.toLowerCase()));
      for (const row of terrain.rows) {
        if (cols.some(i => i >= row.length)) {
          fail(`docs: ${docName} terrain row has ${row.length} columns: ${row.join(' | ')}`);
          continue;
        }
        const names = row[0].replace(/\([^)]*\)/g, '').split(',').map(s => s.trim()).filter(Boolean);
        if (!names.length) { fail(`docs: ${docName} terrain row has no name: ${row.join(' | ')}`); continue; }
        const values = cols.map(i => docNumber(row[i]));
        const bad = values.findIndex(v => Number.isNaN(v));
        if (bad >= 0) {
          fail(`docs: ${docName} terrain "${row[0]}" has unreadable ${labels[bad]} value "${row[cols[bad]]}"`);
          continue;
        }
        for (const name of names) {
          const key = name.toLowerCase() as keyof typeof TERRAIN;
          const t: TerrainDef | undefined = TERRAIN[key];
          if (!t) { fail(`docs: ${docName} terrain "${name}" is not in TERRAIN`); continue; }
          if (t.id !== key || t.name.toLowerCase() !== name.toLowerCase()) {
            fail(`docs: ${docName} terrain "${name}" does not match TERRAIN id "${t.id}" (name "${t.name}")`);
          }
          const actual = [t.def, t.avo, t.cost.foot, t.cost.armor, t.cost.horse, t.cost.flying];
          labels.forEach((label, i) => {
            if (values[i] !== actual[i]) fail(`docs: terrain ${t.id} ${label} is ${docNumberText(values[i])}, data is ${docNumberText(actual[i])}`);
          });
        }
      }
    }

    for (const ch of CHAPTERS) {
      if (!text.includes(ch.title)) fail(`docs: ${docName} never names chapter ${ch.number} "${ch.title}"`);
    }
    const words: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
    const count = /\b(one|two|three|four|five|six|seven|eight|nine|ten|\d+)\s+(?:story\s+)?chapters\b/i.exec(text);
    if (count) {
      const n = words[count[1].toLowerCase()] ?? Number(count[1]);
      const story = CHAPTERS.filter(c => !c.requires).length; // side chapters are not counted
      if (n !== story) fail(`docs: ${docName} says "${count[0]}", the story has ${story} chapters`);
    }

    const table = docTable(lines, ['Chapter', 'Houses']);
    if (!table) {
      fail(`docs: ${docName} has no chapter table (| Chapter | Setting | Houses |)`);
    } else {
      const housesCol = table.header.findIndex(h => h.toLowerCase() === 'houses');
      const listed = new Set<number>();
      for (const row of table.rows) {
        if (row.length <= housesCol) { fail(`docs: ${docName} chapter row has ${row.length} columns: ${row.join(' | ')}`); continue; }
        const m = /^(\d+)\b/.exec(row[0].trim());
        if (!m) { fail(`docs: ${docName} chapter row "${row[0]}" does not start with a number`); continue; }
        const n = Number(m[1]);
        if (listed.has(n)) fail(`docs: ${docName} lists chapter ${n} twice`);
        listed.add(n);
        const ch = CHAPTERS.find(c => c.number === n && !c.requires);
        if (!ch) { fail(`docs: ${docName} chapter ${n} is not in CHAPTERS`); continue; }
        const cell = row[housesCol].trim();
        const lead = /^(\d+)/.exec(cell);
        let houses: number;
        if (/^none$/i.test(cell)) houses = 0;
        else if (lead) houses = Number(lead[1]);
        else if (cell) houses = 1; // descriptive cell such as "a woodward's lone cabin"
        else { fail(`docs: ${docName} chapter ${n} has an empty Houses cell`); continue; }
        const actual = ch.houses?.length ?? 0;
        if (houses !== actual) fail(`docs: chapter ${n} documents ${houses} house(s), data has ${actual}`);
      }
      for (const ch of CHAPTERS.filter(c => !c.requires)) {
        if (!listed.has(ch.number)) fail(`docs: ${docName} chapter table omits chapter ${ch.number} (${ch.title})`);
      }
    }
  }
}

// ---- auto-play
function playerTurn(s: BattleState): BattleState {
  for (const id of s.units.filter(u => u.team === 'player').map(u => u.id)) {
    const u = s.units.find(x => x.id === id); if (!u) continue;
    const ht = healTargets(s, u);
    if (ht.length) { s = applyHeal(s, u.id, ht[0].id, Math.random).state; s = markDone(s, u.id); continue; }
    // Cautious lord: only fights from where he stands, and only if the counter can't kill him.
    let plan = planEnemy(s, { ...u, ai: u.isLord ? 'hold' : 'aggressive' });
    if (u.isLord && plan.attack) {
      const t = s.units.find(x => x.id === plan.attack!.targetId)!;
      const fc = forecast(s, u, t, plan.attack.weaponIdx);
      if (fc.def.dmg * fc.def.attacks >= u.hp) plan = { unitId: id, path: [{ x: u.x, y: u.y }] };
    }
    if (u.isLord && !plan.attack && s.turn > 3) { const p2 = planEnemy(s, { ...u, ai: 'aggressive' }); if (p2.attack) { const t = s.units.find(x => x.id === p2.attack!.targetId)!; const fc = forecast(s, u, t, p2.attack.weaponIdx, p2.path[p2.path.length-1]); if (fc.def.dmg * fc.def.attacks < u.hp * 0.6) plan = p2; } }
    const to = plan.path[plan.path.length - 1];
    s = { ...s, units: s.units.map(x => x.id === id ? { ...x, x: to.x, y: to.y } : x) };
    if (plan.attack) s = applyAttack(s, id, plan.attack.targetId, plan.attack.weaponIdx, Math.random).state;
    if (plan.steal) s = applySteal(s, id, plan.steal)?.state ?? s;
    if (s.units.some(x => x.id === id)) s = markDone(s, id);
    if (outcome(s) !== 'ongoing') return s;
  }
  return s;
}
function enemyTurn(s: BattleState): BattleState {
  s = endPlayerPhase(s).state;
  for (const id of s.units.filter(u => u.team === 'enemy').map(u => u.id)) {
    const u = s.units.find(x => x.id === id); if (!u) continue;
    const plan = planEnemy(s, u);
    if (plan.transform) { const t = applyTransform(s, id); if (!t) fail('transform plan that cannot transform'); else s = t; }
    const to = plan.path[plan.path.length - 1];
    if (plan.path.length > 1 && s.units.some(o => o.id !== id && o.x === to.x && o.y === to.y)) fail('AI moved onto occupied tile');
    s = { ...s, units: s.units.map(x => x.id === id ? { ...x, x: to.x, y: to.y } : x) };
    if (plan.raid) { const b = applyBurn(s, id); if (!b) fail('raid plan with nothing to burn'); else s = b; }
    if (plan.loot) { const o = applyOpen(s, id, plan.loot, 'pick'); if (!o) fail('loot plan with nothing to open'); else s = o.state; }
    if (plan.steal) { const r = applySteal(s, id, plan.steal); if (!r) fail('steal plan that cannot steal'); else s = r.state; }
    if (plan.attack) s = applyAttack(s, id, plan.attack.targetId, plan.attack.weaponIdx, Math.random).state;
    if (s.units.some(x => x.id === id)) s = markDone(s, id);
    if (outcome(s) !== 'ongoing') return s;
  }
  return endEnemyPhase(s).state;
}

function runCampaign(): string {
  let c: Campaign = newCampaign('casual');
  const notes: string[] = [];
  for (let ci = 0; ci < CHAPTERS.length;) {
    c = addRecruits(c, ci);
    let s = createBattle(ci, c.roster, c.ranks);
    let o = outcome(s);
    while (o === 'ongoing' && s.turn <= 40) { s = playerTurn(s); o = outcome(s); if (o !== 'ongoing') break; s = enemyTurn(s); o = outcome(s); }
    notes.push(`ch${ci + 1}:${o[0]}${s.turn}`); if (o === "ongoing") notes.push(s.units.map(u => `${u.name}@${u.x},${u.y}:${u.hp}`).join(" "));
    if (o !== 'victory') return notes.join(' ');
    c = mergeBattle(c, toResult(s), ci);
    const next = nextChapter(c, ci);
    c = enterCamp(c, next);
    ci = next;
    // emulate camp: full rest + train two units
    c.roster = c.roster.map(u => ({ ...u, hp: u.stats.hp }));
    for (let k = 0; k < 2; k++) { const i = Math.floor(Math.random() * c.roster.length); c.roster[i] = gainExp(c.roster[i], 50, Math.random).unit; }
  }
  return notes.join(' ') + ' | lv ' + c.roster.map(u => `${u.id}${u.level}`).join(',');
}

// ---- hidden romance rule (docs/story.md): Kael may hold three S bonds; any two of them side by side are jealous
{
  const ranks = (r: Record<string, number>) => ({ ranks: r });
  if (romanceFull(ranks({}), 'kael') || romanceFull(ranks({ 'kael|lyra': 4, 'kael|mira': 4 }), 'kael')) fail('romance: Kael should be able to hold a third S bond');
  if (!romanceFull(ranks({ 'kael|lyra': 4, 'kael|mira': 4, 'aurelie|kael': 4 }), 'kael')) fail('romance: Kael should be full after three S bonds');
  if (villainRoute({ children: ['kael|lyra', 'kael|mira', 'ilse|rei'] }) || !villainRoute({ children: ['kael|lyra', 'kael|mira', 'aurelie|kael'] })) fail('villain route: needs a child with each of Kael\'s three romances');
  if (!romanceFull(ranks({ 'kael|lyra': 4 }), 'lyra')) fail('romance: everyone else holds one S bond');
  const c = addRecruits(addRecruits(newCampaign('casual'), 0), 1);
  const s = createBattle(0, c.roster, { 'kael|lyra': 4, 'kael|mira': 4 });
  const lyra = s.units.find(u => u.id === 'lyra')!, mira = s.units.find(u => u.id === 'mira')!, kael = s.units.find(u => u.isLord)!;
  for (const u of s.units) if (u.team === 'enemy') u.hp = 0;
  kael.x = 0; kael.y = 0; lyra.x = 5; lyra.y = 5; mira.x = 6; mira.y = 5;
  const others = s.units.filter(u => u.team === 'player' && ![kael, lyra, mira].includes(u));
  others.forEach((u, i) => { u.x = 15 + i; u.y = 12; });
  if (bondBonus(s, lyra, lyra).hit !== -10 || bondBonus(s, mira, mira).avo !== -10) fail('romance: two romances side by side should be jealous (-10 hit and avoid)');
  mira.x = 7;
  if (bondBonus(s, lyra, lyra).hit !== 0) fail('romance: two tiles apart there is no jealousy');
  kael.x = 5; kael.y = 4;
  if (bondBonus(s, lyra, lyra).hit !== 20) fail(`romance: Kael next to Lyra should give +20 hit, got ${bondBonus(s, lyra, lyra).hit}`);
  const single = createBattle(0, c.roster, { 'kael|lyra': 4 });
  const l2 = single.units.find(u => u.id === 'lyra')!, m2 = single.units.find(u => u.id === 'mira')!;
  single.units.forEach((u, i) => { u.x = i; u.y = 13; });
  l2.x = 5; l2.y = 5; m2.x = 6; m2.y = 5;
  if (bondBonus(single, l2, l2).hit < 0) fail('romance: with only one romance there is no jealousy');
}

// ---- the dragonkin who join later: playable, drawn in their own element
for (const [id, el] of [['nerys', 'water'], ['garrow', 'earth'], ['kestrel', 'wind'], ['aurelie', 'light']] as const) {
  const u = createPlayerUnit(id);
  if (!CLASSES[u.classId].shifts) fail(`dragonkin: ${id} should be a dragonkin`);
  if (buildFor({ id, classId: u.classId }).element !== el) fail(`dragonkin: ${id} should be drawn as ${el}`);
  if (!PROFILES[id]) fail(`dragonkin: ${id} has no profile`);
}
if (!SUPPORTS.some(p => p.romance && pairKey(p.a, p.b) === pairKey('kael', 'aurelie'))) fail('romance: Kael and Aurelie should be a romance');

// ---- green allies (chapter 6): enemies hunt them, the army heals them and hands them vulneraries; all three alive opens the side chapter
{
  const ci = CHAPTERS.findIndex(c => c.allies?.length);
  if (ci < 0) fail('allies: no chapter has green allies');
  else {
    let c = newCampaign('casual');
    for (let i = 0; i <= ci; i++) c = addRecruits(c, i);
    const s = createBattle(ci, c.roster, {});
    const allies = s.units.filter(u => u.team === 'ally');
    if (allies.length !== 3) fail(`allies: expected 3 green allies, got ${allies.length}`);
    if (!alliesSaved(s)) fail('allies: all alive at the start should count as saved');
    const a = allies[0], foe = s.units.find(u => u.team === 'enemy')!, mira = s.units.find(u => u.id === 'mira')!;
    foe.x = a.x + 1; foe.y = a.y; foe.hp = foe.stats.hp;
    if (!attackableTargets(s, foe).some(t => t.id === a.id)) fail('allies: enemies should be able to attack green allies');
    mira.x = a.x - 1; mira.y = a.y; a.hp = 5;
    if (attackableTargets(s, mira).some(t => t.id === a.id)) fail('allies: the army must not attack its allies');
    if (!healTargets(s, mira).some(t => t.id === a.id)) fail('allies: a healer should be able to heal a green ally');
    if (!applyTrade(s, mira.id, a.id, { kind: 'potions' })) fail('allies: handing a green ally a vulnerary should work');
    if (applyTrade(s, a.id, mira.id, { kind: 'weapon', index: 0 })) fail('allies: a green ally must not hand over its weapons');
    const p = planEnemy(applyTrade(s, mira.id, a.id, { kind: 'potions' })!, { ...a, potions: 1 });
    if (!p.potion) fail('allies: a badly hurt ally with a vulnerary should drink it');
    const lost = { ...s, units: s.units.filter(u => u.id !== a.id) };
    if (alliesSaved(lost)) fail('allies: losing one should not count as saved');
    const flag = CHAPTERS[ci].allyReward!.flag;
    const won = mergeBattle(c, toResult(s), ci), missed = mergeBattle(c, toResult(lost), ci);
    if (!won.flags?.includes(flag) || won.gold - missed.gold !== CHAPTERS[ci].allyReward!.gold) fail('allies: saving them all should pay the reward and set the flag');
    const side = CHAPTERS.findIndex(ch => ch.requires === flag);
    if (side < 0 || nextChapter(won, ci) !== side) fail('allies: saving them all should lead to the side chapter');
    if (nextChapter(missed, ci) === side || CHAPTERS[nextChapter(missed, ci)].requires) fail('allies: missing one should skip the side chapter for good');
    if (!CHAPTERS[side].recruits?.includes('vesper')) fail('side chapter: Vesper should join there');
  }
}

// ---- Solenne: Aurelie joins, is on the field, and the battle is lost if she falls
{
  const ci = CHAPTERS.findIndex(c => c.protect?.includes('aurelie'));
  if (ci < 0) fail('solenne: no chapter protects Aurelie');
  else {
    const c = addRecruits({ ...newCampaign('casual'), roster: [createPlayerUnit('kael'), createPlayerUnit('lyra')] }, ci);
    const s = createBattle(ci, c.roster, {});
    if (!s.units.some(u => u.id === 'aurelie' && u.team === 'player')) fail('solenne: Aurelie should be deployed');
    if (outcome(s) !== 'ongoing') fail('solenne: the battle should start undecided');
    if (outcome({ ...s, units: s.units.filter(u => u.id !== 'aurelie') }) !== 'defeat') fail('solenne: losing Aurelie should lose the battle');
    if (outcome({ ...s, turn: 9 }) !== 'victory') fail('solenne: outlasting turn 8 should win');
  }
}

// ---- Galewatch: Kestrel joins and is deployed, and the bound dragonkin there breathe wind
{
  const ci = CHAPTERS.findIndex(c => c.recruits?.includes('kestrel'));
  if (ci < 0) fail('galewatch: no chapter recruits Kestrel');
  else {
    const c = addRecruits({ ...newCampaign('casual'), roster: [createPlayerUnit('kael'), createPlayerUnit('lyra')] }, ci);
    const s = createBattle(ci, c.roster, {});
    if (!s.units.some(u => u.id === 'kestrel' && u.team === 'player')) fail('galewatch: Kestrel should be deployed');
    if (!s.units.some(u => u.team === 'enemy' && u.weapons.some(w => w.defId === 'wind_breath'))) fail('galewatch: should have wind dragonkin enemies');
    if (s.units.filter(u => u.team === 'ally').length !== 2) fail('galewatch: two Sky Guard allies expected');
  }
}

// ---- Nightfall: Aurelie is taken after the battle and comes back as she was when a chapter recruits her again
{
  const ci = CHAPTERS.findIndex(c => c.captures?.includes('aurelie'));
  if (ci < 0) fail('nightfall: no chapter captures Aurelie');
  else {
    const au = { ...createPlayerUnit('aurelie'), level: 15 };
    const c = { ...newCampaign('casual'), roster: [createPlayerUnit('kael'), au] };
    const after = mergeBattle(c, { units: c.roster, fallen: [], gold: 0, bondGains: {} } as any, ci);
    const big = [...Array.from({ length: 12 }, () => createPlayerUnit('lyra')), au, createPlayerUnit('kael')];
    if (!createBattle(ci, big, {}).units.some(u => u.id === 'aurelie')) fail('nightfall: Aurelie must be deployed even from the back of a full roster');
    if (after.roster.some(u => u.id === 'aurelie')) fail('nightfall: Aurelie should leave the roster');
    if (after.captive?.[0]?.level !== 15) fail('nightfall: Aurelie should be kept as a captive, level and all');
    const back = addRecruits(after, CHAPTERS.findIndex(c => c.recruits?.includes('aurelie')));
    if (back.roster.find(u => u.id === 'aurelie')?.level !== 15 || back.captive?.length) fail('nightfall: recruiting her again should bring the same Aurelie back');
    // the army moved on while she was held: she comes back at its average level, with the stats to match
    const ahead = addRecruits({ ...after, roster: [{ ...createPlayerUnit('kael'), level: 18 }, { ...createPlayerUnit('lyra'), level: 20 }] }, CHAPTERS.findIndex(c => c.recruits?.includes('aurelie')), () => 0);
    const au2 = ahead.roster.find(u => u.id === 'aurelie')!;
    if (au2.level !== 19 || au2.stats.hp <= au.stats.hp) fail('nightfall: Aurelie should come back levelled up to the army');
  }
}

// ---- bond ranks that change a class (Mira leaves her order at S): the target class and the pair must exist, and a healer keeps her staves
for (const [k, t] of Object.entries(SUPPORT_CLASS)) {
  const [a, b, r] = k.split('|');
  if (!SUPPORTS.some(p => pairKey(p.a, p.b) === `${a}|${b}` && p.convos.some(c => c.rank === r))) fail(`bond class change ${k}: no such bond rank`);
  if (!CLASSES[t.classId]) fail(`bond class change ${k}: unknown class ${t.classId}`);
  else if (createPlayerUnit(t.unitId).weapons.some(w => !CLASSES[t.classId].weapons.includes(WEAPONS[w.defId].type))) fail(`bond class change ${k}: ${t.unitId} could no longer use what she carries`);
  if (!SUPPORT_GIFTS[k] || !CLASSES[t.classId].weapons.includes(WEAPONS[SUPPORT_GIFTS[k].weaponId].type)) fail(`bond class change ${k}: should come with a weapon the new class can use`);
}

// ---- playtest fixes: late waves wait for room, and nobody breathes in human form (not even to counter)
{
  const ci = CHAPTERS.findIndex(c => c.protect?.includes('aurelie'));
  const c = addRecruits({ ...newCampaign('casual'), roster: [createPlayerUnit('kael'), createPlayerUnit('lyra')] }, ci);
  let s = createBattle(ci, c.roster, {});
  const wave = CHAPTERS[ci].reinforcements![0];
  const filler = s.units.find(u => u.team === 'enemy')!;
  // fill the enemy side to the cap, one turn before the first wave
  s = { ...s, turn: wave.turn - 1, units: [...s.units, ...Array.from({ length: 10 }, (_, i) => ({ ...filler, id: 'pad' + i, x: 0, y: i }))].filter((u, i, all) => u.team !== 'enemy' || all.filter(x => x.team === 'enemy').indexOf(u) < 10) };
  const held = endEnemyPhase(s);
  if (held.spawned.length || held.state.waiting?.length !== wave.units.length) fail('reinforcements: a wave with no room should wait, not vanish');
  if (outcome({ ...held.state, turn: 99 }) === 'victory' && CHAPTERS[ci].objective.type !== 'survive') fail('reinforcements: waiting units should count as pending');
  const freed = endEnemyPhase({ ...held.state, units: held.state.units.filter(u => u.team !== 'enemy') });
  if (freed.spawned.length !== wave.units.length || freed.state.waiting?.length) fail('reinforcements: the waiting wave should arrive once there is room');
  const au = createPlayerUnit('aurelie');
  if (counterWeapon(au, 1) !== null) fail('dragonkin: no breath counter in human form');
  if (counterWeapon({ ...au, dragon: 3 } as any, 1) === null) fail('dragonkin: a dragon should counter with breath');
}

// ---- The dead say nothing: a fallen speaker's lines are dropped, but a captive (not fallen, not in the roster) still speaks
{
  const ci = CHAPTERS.findIndex(c => c.captures?.includes('aurelie'));
  const c = { ...newCampaign('classic'), roster: [createPlayerUnit('kael'), createPlayerUnit('tomas')], fallen: ['sable'], captive: [createPlayerUnit('aurelie')] };
  const said = (who: string) => CHAPTERS[ci].post.some(l => l.speaker === who);
  const kept = (who: string) => linesFor(c, CHAPTERS[ci].post).some(l => l.speaker === who);
  if (!said('sable') || !said('tomas') || !said('aurelie')) fail('fallen: the chapter that captures Aurelie should have closing lines for Sable, Tomas and Aurelie');
  if (kept('sable')) fail('fallen: a fallen character must not speak');
  if (!kept('tomas')) fail('fallen: a living character must keep his lines');
  if (!kept('aurelie')) fail('fallen: Aurelie, captive and out of the roster, must still speak in the scene that takes her');
  if (linesFor(c, CHAPTERS[ci].post).some(l => l.when === 'sable')) fail('fallen: lines that answer a fallen character must go with her');
  if (linesFor({ roster: [] }, CHAPTERS[ci].post).length === 0) fail('fallen: linesFor must work without a fallen list');
}

// ---- from the chapter Aurelie joins to the one that captures her, every chapter must keep her alive (or the capture chapter cannot be won)
{
  const from = CHAPTERS.findIndex(c => c.recruits?.includes('aurelie')), to = CHAPTERS.findIndex(c => c.captures?.includes('aurelie'));
  for (let i = from; i <= to; i++) if (!CHAPTERS[i].protect?.includes('aurelie')) fail(`ch${i}: Aurelie can die here, before the chapter that captures her`);
}

// ---- Emberhold: winning it brings the captive Aurelie back, levelled to the army; and its reunion has exactly one version per campaign
{
  const cap = CHAPTERS.findIndex(c => c.captures?.includes('aurelie')), free = CHAPTERS.findIndex(c => c.frees?.includes('aurelie'));
  if (free <= cap) fail('emberhold: a chapter after the capture must free Aurelie');
  else {
    const held = { ...createPlayerUnit('aurelie'), level: 10 };
    const c = { ...newCampaign('casual'), roster: [{ ...createPlayerUnit('kael'), level: 16 }], captive: [held] };
    const won = mergeBattle(c, { units: c.roster, fallen: [], gold: 0, bondGains: {} } as any, free, () => 0);
    if (won.roster.find(u => u.id === 'aurelie')?.level !== 16 || won.captive?.length) fail('emberhold: victory should return Aurelie at the army\'s level and empty the cell');
    const k = pairKey('kael', 'aurelie');
    const plain = linesFor(won, CHAPTERS[free].post), close = linesFor({ ...won, ranks: { [k]: 4 } }, CHAPTERS[free].post);
    const bonded = (ls: typeof plain) => ls.filter(l => l.when === 'bond:' + k).length, unbonded = (ls: typeof plain) => ls.filter(l => l.when === '!bond:' + k).length;
    if (linesFor(won, CHAPTERS[free].night ?? []).length || !linesFor({ ...won, ranks: { [k]: 4 } }, CHAPTERS[free].night ?? []).length) fail('emberhold: the night scene is for the bonded pair only');
    if (Object.keys(NIGHT_SCENES).sort().join() !== Object.keys(CHILDREN).sort().join()) fail('camp: every couple needs one hidden scene and one child');
    for (const key of Object.keys(CHILDREN)) {
      if (!SUPPORTS.some(p => p.romance && pairKey(p.a, p.b) === key)) fail(`camp: ${key} is not a romance`);
      const [pa, pb] = key.split('|'), kid = CHILDREN[key].id;
      let cc: any = { ...newCampaign('casual'), roster: [pa, pb].map(id => ({ ...createPlayerUnit(id), level: 12 })) };
      let nights = 0, born: any;
      cc = visitNight(visitNight(cc, key, () => 0.5).c, key, () => 0.5).c; // twice in one night counts once
      if (cc.visits[key] !== 1) fail('camp: only one visit a night should count');
      for (nights = 1; nights < 12 && !born; nights++) { const r = visitNight(enterCamp(cc, 3), key, () => 0.5); cc = r.c; born = r.child; }
      if (!born || nights !== cc.visitGoal[key] || nights < 3 || nights > 10) fail(`camp: ${kid} should arrive on the rolled night, 3 to 10 (came after ${nights})`);
      else {
        const from = [pa, pb].find(id => createPlayerUnit(id).classId === born.classId)!, other = from === pa ? pb : pa;
        if (!from || lookFor(born).hair !== lookFor(createPlayerUnit(other)).hair || born.level !== 12 || born.isLord) fail(`camp: ${kid} should have one parent's class, the other's hair, and the army's level`);
        if (visitNight(enterCamp(cc, 4), key).child || cc.roster.filter((u: any) => u.id === kid).length !== 1) fail('camp: one child per couple');
        if (SUPPORTS.some(p => (p.a === kid || p.b === kid) && (!p.romance || [pa, pb, ...Object.entries(CHILDREN).filter(([k2]) => k2.split('|').some(x => x === pa || x === pb)).map(([, x]) => x.id)].includes(p.a === kid ? p.b : p.a)))) fail(`camp: ${kid} may bond with anyone but relatives`);
        if (key === 'ilse|rei' && SUPPORTS.filter(p => p.a === kid || p.b === kid).filter(p => Object.values(CHILDREN).some(x => x.id === (p.a === kid ? p.b : p.a))).length !== 3) fail('camp: Wren should be able to bond with the three unrelated children');
        if (key === 'aurelie|kael' && !lookFor(born).horns) fail('camp: Elowen is a half dragon and keeps her horns');
      }
    }
    if (!unbonded(plain) || bonded(plain) || !bonded(close) || unbonded(close)) fail('emberhold: the reunion should play one version, by the Kael and Aurelie bond');
    if (CHAPTERS.some(ch => [...ch.pre, ...ch.post, ...(ch.night ?? [])].some(l => l.when?.replace('!', '').startsWith('bond:') && !SUPPORTS.some(p => p.romance && 'bond:' + pairKey(p.a, p.b) === l.when!.replace('!', ''))))) fail('scenes: a bond condition names a pair that has no bond');
  }
}

// ---- Emberhold's garrison: asleep until a fight nearby or the alarm; and the forecast and line-up fixes
{
  const ci = CHAPTERS.findIndex(c => c.frees?.includes('aurelie'));
  const s0 = createBattle(ci, [{ ...createPlayerUnit('kael'), level: 20 }], {});
  const sleepers = s0.units.filter(u => u.team === 'enemy' && u.ai === 'asleep');
  if (sleepers.length !== 9) fail('emberhold: nine of the garrison should be asleep');
  const z = sleepers[0], kael = s0.units.find(u => u.isLord)!;
  kael.x = z.x; kael.y = z.y + 1; // right beside a sleeper
  if (planEnemy(s0, z).attack || planEnemy(s0, z).path.length > 1) fail('emberhold: a sleeper must not act, even with Kael beside it');
  const hit = applyAttack(s0, kael.id, z.id, 0, () => 0.99).state;
  const near = hit.units.filter(u => u.team === 'enemy' && u.hp > 0 && u.id !== z.id && Math.abs(u.x - z.x) + Math.abs(u.y - z.y) <= 4);
  if (hit.units.find(u => u.id === z.id)?.ai === 'asleep' || near.some(u => u.ai === 'asleep')) fail('emberhold: a fight should wake the sleeper and those within four tiles');
  let t = s0; for (let i = 0; i < 5; i++) t = endEnemyPhase(endPlayerPhase(t).state).state;
  if (t.turn >= 5 && t.units.some(u => u.team === 'enemy' && u.ai === 'asleep')) fail('emberhold: the alarm should wake everyone');
  const fc = { att: { attacks: 2, dmg: 15 }, def: { attacks: 1, dmg: 16 } } as any;
  const p = projectHp(fc, 30, 7), q = projectHp(fc, 30, 40);
  if (p.att !== 30 || p.def !== 0 || q.att !== 14 || q.def !== 10) fail('forecast: a foe killed by the first blow deals nothing back');
  const roster = ['kael', 'lyra', 'brann'].map(id => createPlayerUnit(id)); roster[2].reserve = true;
  if (defaultLineup(CHAPTERS[ci], roster).length !== 3) fail('line-up: a gap should be filled from the reserve');
}

// ---- Emberhold's cell: locked, the keys are a detour away, and they can never run out
{
  const ci = CHAPTERS.findIndex(c => c.frees?.includes('aurelie')), ch = CHAPTERS[ci], goal = ch.objective as { x: number; y: number };
  const s0 = createBattle(ci, [createPlayerUnit('kael')], {});
  const kael = s0.units.find(u => u.isLord)!;
  const walk = (s: typeof s0) => computeReach({ ...s, units: [kael] }, kael, 999); // the map alone, nobody in the way
  const shut = walk(s0);
  if (shut.has(key(goal.x, goal.y))) fail('emberhold: the cell must be behind a locked door');
  const cellDoors = shutDoors(s0).filter(d => { const m = s0.map.map(r => [...r]); m[d.y][d.x] = 'doorway'; return walk({ ...s0, map: m }).has(key(goal.x, goal.y)); });
  if (cellDoors.length !== 1) fail('emberhold: exactly one door should stand between the hall and the cell');
  const door = cellDoors[0] ?? goal;
  const carriers = ch.enemies.filter(e => e.key);
  if (carriers.filter(e => shut.has(key(e.x, e.y))).length < 2) fail('emberhold: key carriers must be reachable without opening any door');
  if (carriers.some(e => e.isBoss || Math.abs(e.x - door.x) + Math.abs(e.y - door.y) < 12)) fail('emberhold: no key may start near the cell door; the keys are the detour');
  if ((ch.reinforcements ?? []).some(w => !w.units.some(e => e.key))) fail('emberhold: every wave must bring a key');
  const keys = carriers.length + (ch.reinforcements ?? []).flatMap(w => w.units).filter(e => e.key).length;
  const otherLocks = (ch.chests ?? []).length + shutDoors(s0).length - 1;
  if (keys < otherLocks + 2) fail(`emberhold: ${keys} keys for ${otherLocks} other locks; the cell key could be spent elsewhere`);
}

// ---- Ashmark: Aurelie's light turns sleeping dragonkin near her into allies as the player's turn begins
{
  const ci = CHAPTERS.findIndex(c => c.wakes === 'aurelie');
  if (ci < 0) fail('ashmark: no chapter wakes dragonkin');
  else {
    const ch12 = CHAPTERS[ci];
    const s0 = createBattle(ci, ['kael', 'aurelie'].map(id => ({ ...createPlayerUnit(id), level: 20 })), {});
    const bound = s0.units.filter(u => u.team === 'enemy' && u.ai === 'asleep');
    const au = s0.units.find(u => u.id === 'aurelie')!;
    au.x = bound[0].x; au.y = bound[0].y + 1;
    const next = endEnemyPhase(endPlayerPhase(s0).state).state;
    const freed = next.units.filter(u => u.team === 'ally');
    if (bound.length !== 6 || !freed.some(u => u.id === bound[0].id) || freed.some(u => Math.abs(u.x - au.x) + Math.abs(u.y - au.y) > 3)) fail('ashmark: only dragonkin within three tiles of Aurelie should change sides');
    if (planEnemy(next, freed[0]).attack && next.units.find(u => u.id === planEnemy(next, freed[0]).attack!.targetId)?.team !== 'enemy') fail('ashmark: a freed dragonkin must fight the enemy');
    let h = s0; for (let i = 0; i < 12 && !(ch12.reinforcements ?? []).some(r => r.turn === h.turn); i++) h = endEnemyPhase(endPlayerPhase(h).state).state;
    if (h.units.some(u => u.team === 'enemy' && CLASSES[u.classId].shifts && u.ai !== 'aggressive')) fail('ashmark: the horn should set every sleeper left on the player');
    const alone = { ...next, units: next.units.filter(u => u.team !== 'enemy' || u.ai === 'asleep') };
    const p = planEnemy(alone, freed[0]);
    if (p.attack || p.transform) fail('ashmark: a freed dragonkin must leave sleepers alone and keep its stone');
  }
}

// ---- An enemy dragonkin changes shape and strikes in one turn, and keeps its stone while nobody is near
{
  const ci = CHAPTERS.findIndex(c => c.wakes === 'aurelie');
  const s0 = createBattle(ci, [{ ...createPlayerUnit('kael'), level: 20 }], {});
  const d = s0.units.find(u => u.team === 'enemy' && CLASSES[u.classId].shifts)!, k = s0.units.find(u => u.id === 'kael')!;
  d.ai = 'aggressive';
  const far = planEnemy({ ...s0, units: [d, { ...k, x: d.x, y: d.y + 12 > s0.height - 1 ? 0 : d.y + 12 }] }, d);
  const near = planEnemy({ ...s0, units: [d, { ...k, x: d.x, y: d.y + 1 }] }, d);
  if (far.transform) fail('dragonkin: no transforming with nobody in reach');
  if (!near.transform || !near.attack) fail('dragonkin: should transform and attack in the same turn');
}

// ---- The King's Mile: the Imperial general is a green ally with his own look; only he has to live for the reward, and he never joins
{
  const ci = CHAPTERS.findIndex(c => c.allyReward?.only === 'corvin');
  if (ci < 0) fail('kingsmile: no chapter rewards keeping Corvin alive');
  else {
    const ch = CHAPTERS[ci], c = { ...newCampaign('casual'), roster: ['kael', 'aurelie'].map(id => createPlayerUnit(id)) };
    const s = createBattle(ci, c.roster, {});
    const gen = s.units.find(u => u.lookId === 'corvin');
    if (!gen || gen.team !== 'ally' || gen.isBoss || !CHARACTERS.corvin || !PROFILES.corvin) fail('kingsmile: Corvin should be a green ally with his own look and profile');
    else {
      if (planEnemy(s, gen).path.length !== 1) fail('kingsmile: Corvin holds his ground');
      const fewer = { ...s, units: s.units.filter(u => u.team !== 'ally' || u.id === gen.id) }, without = { ...s, units: s.units.filter(u => u.id !== gen.id) };
      if (!alliesSaved(s) || !alliesSaved(fewer)) fail('kingsmile: losing his soldiers must not cost the reward');
      if (alliesSaved(without) || outcome(without) !== 'ongoing') fail('kingsmile: losing Corvin costs the reward, not the battle');
      const won = mergeBattle(c, toResult(s), ci), lost = mergeBattle(c, toResult(without), ci);
      if (won.gold - lost.gold !== ch.allyReward!.gold || won.roster.length !== c.roster.length) fail('kingsmile: his survival pays gold and he does not join the army');
      const said = (cc: typeof won) => linesFor(cc, ch.post).some(l => l.speaker === 'corvin');
      if (!said(won) || said(lost)) fail('kingsmile: Corvin speaks in the closing scene only if he lived');
    }
    if (!s.units.some(u => u.team === 'enemy' && u.weapons.some(w => w.defId === 'dark_breath'))) fail('kingsmile: should have dark dragonkin enemies');
    if (outcome({ ...s, units: s.units.filter(u => u.id !== 'aurelie') }) !== 'defeat') fail('kingsmile: losing Aurelie should lose the battle');
  }
}

// ---- Vesper: a Mage until chapter 7 finds her a stone; then a Dragon Sage choosing her dragon each time
{
  const ci = CHAPTERS.findIndex(c => c.awaken?.id === 'vesper');
  if (ci < 0) fail('vesper: no chapter awakens her');
  else {
    const base = { ...newCampaign('casual'), roster: [createPlayerUnit('kael')] };
    if (createPlayerUnit('vesper').stones) fail('vesper: she starts with no dragonstones');
    const without = addRecruits(base, ci);
    if (without.roster.some(u => u.id === 'vesper')) fail('vesper: she must not appear without the side chapter');
    if (linesFor(without, CHAPTERS[ci].pre).some(l => l.speaker === 'vesper')) fail('vesper: her chapter 7 scene must be hidden when she never joined');
    const withV = addRecruits({ ...base, roster: [...base.roster, createPlayerUnit('vesper')] }, ci);
    const v = withV.roster.find(u => u.id === 'vesper')!;
    if (v.classId !== 'dragonsage' || v.stones !== 1) fail(`vesper: chapter 7 should make her a Dragon Sage with one stone, got ${v.classId} ${v.stones}`);
    const s = createBattle(ci, withV.roster, {});
    if (applyTransform(s, 'vesper', 'light' as never)) fail('vesper: light dragons are Aurelie\'s alone');
    const t = applyTransform(s, 'vesper', 'water');
    const d = t?.units.find(u => u.id === 'vesper');
    if (!d?.dragon || elementOf(d.weapons) !== 'water') fail('vesper: transforming as water should give water breath');
    else {
      if (attackWeapons(d).some(i => WEAPONS[d.weapons[i].defId].type !== 'breath')) fail('vesper: in dragon form only breath attacks');
      shiftToHuman(d);
      if (d.weapons.some(w => w.defId.endsWith('_breath'))) fail('vesper: the chosen breath should vanish on changing back');
      if (!attackWeapons(d).length) fail('vesper: back in human form she casts her tomes');
    }
  }
}

// ---- preparations: Kael and the chapter's recruits lead the default line-up, which never exceeds the slots
{
  let c = newCampaign('casual');
  for (let i = 0; i < CHAPTERS.length; i++) c = addRecruits(c, i);
  for (const ch of CHAPTERS) {
    const ids = defaultLineup(ch, c.roster);
    if (ids.length > deploySlots(ch)) fail(`prep: ${ch.title} line-up has ${ids.length} for ${deploySlots(ch)} slots`);
    if (ids[0] !== 'kael') fail(`prep: ${ch.title} line-up should start with Kael`);
    const ci = CHAPTERS.indexOf(ch);
    const benched = c.roster.map(u => ({ ...u, reserve: !u.isLord }));
    const deployed = createBattle(ci, benched, {}).units.filter(u => u.team === 'player').map(u => u.id);
    for (const r of ch.recruits ?? []) if (!deployed.includes(r)) fail(`prep: ${ch.title} must deploy its recruit ${r} even if set to reserve`);
    for (const r of ch.recruits ?? []) if (!ids.includes(r)) fail(`prep: ${ch.title} line-up should include its recruit ${r}`);
  }
}

// ---- challenge mode: a default map is playable, rules hold, files round-trip
{
  let m = newChallenge();
  if (problems(m).length) fail(`challenge: the default map is not playable: ${problems(m).join('; ')}`);
  const ch = toChapter(m);
  let s = createBattle(0, playerUnits(m), {}, ch);
  if (s.units.filter(u => u.team === 'player').length !== m.players.length) fail('challenge: not every placed unit was deployed');
  if (s.units.find(u => u.isLord)?.name !== 'Kael') fail('challenge: the leader should be the lord');
  if (outcome(s) !== 'ongoing') fail('challenge: a fresh battle is not ongoing');
  if (outcome({ ...s, units: s.units.filter(u => !u.isLord) }) !== 'defeat') fail('challenge: losing the leader should lose the map');
  const all = createBattle(0, playerUnits({ ...m, loseRule: 'all' }), {}, toChapter({ ...m, loseRule: 'all' }));
  if (all.units.some(u => u.isLord)) fail('challenge: no unit should be a leader under the whole-army rule');
  if (outcome(all) !== 'ongoing' || outcome({ ...all, units: all.units.filter(u => u.team === 'enemy') }) !== 'defeat') fail('challenge: whole-army rule should lose only when everyone falls');

  // a reinforcement arrives on its turn, not before
  m = { ...m, enemies: [...m.enemies, { ...defaultEnemy(13, 8), turn: 3 }] };
  s = createBattle(0, playerUnits(m), {}, toChapter(m));
  const foes = () => s.units.filter(u => u.team === 'enemy').length;
  if (foes() !== 2) fail(`challenge: ${foes()} enemies on turn 1, expected 2`);
  s = endEnemyPhase(endPlayerPhase(s).state).state; s = endEnemyPhase(endPlayerPhase(s).state).state;
  if (s.turn !== 3 || foes() !== 3) fail(`challenge: the turn-3 reinforcement did not arrive (turn ${s.turn}, ${foes()} enemies)`);

  // problems are caught
  const bad = (mm: ChallengeMap, needle: string) => { if (!problems(mm).some(p => p.includes(needle))) fail(`challenge: expected a problem mentioning "${needle}"`); };
  bad({ ...m, players: m.players.map(p => ({ ...p, leader: false })) }, 'leader');
  bad({ ...m, objective: 'seize' }, 'throne');
  bad({ ...m, objective: 'boss' }, 'boss');
  bad(setTile(m, m.players[0].x, m.players[0].y, 'water'), 'cannot enter');
  bad({ ...m, players: [...m.players, { ...m.players[0], y: 0 }] }, 'twice');
  if (problems({ ...setTile(m, 15, 0, 'throne'), objective: 'seize' }).length) fail('challenge: a seize map with a throne should be playable');
  const withHouse = setTile(m, 5, 5, 'house');
  if (withHouse.houses.length !== 1 || setTile(withHouse, 5, 5, 'plains').houses.length) fail('challenge: painting a house should add its contents, painting over it remove them');
  if (resize(m, 8, 8).enemies.some(e => e.x >= 8 || e.y >= 8)) fail('challenge: shrinking the map should drop units outside it');

  // export and import give back the same map
  const back = parseChallenge(exportChallenge({ ...m, best: 4 }));
  if (!back.ok || JSON.stringify({ ...back.map }) !== JSON.stringify({ ...m, best: undefined })) fail('challenge: exported map did not import back unchanged');
  if (parseChallenge('{"version":1,"tiles":["..Z"]}').ok) fail('challenge: a map with unknown tiles should be refused');
  if (parseChallenge('not json').ok) fail('challenge: a non-JSON file should be refused');

  // the AI can play a challenge to the end without breaking anything
  s = createBattle(0, playerUnits(m), {}, toChapter(m));
  let o = outcome(s);
  while (o === 'ongoing' && s.turn <= 30) { s = playerTurn(s); o = outcome(s); if (o !== 'ongoing') break; s = enemyTurn(s); o = outcome(s); }
  console.log(`challenge auto-play: ${o} on turn ${s.turn}`);
}

// Mira's hood comes off with her vow (SUPPORT_CLASS makes her a healer); nobody else's look follows their class
{
  const mira = createPlayerUnit('mira'), lay = { ...mira, classId: 'healer' }, kael = createPlayerUnit('kael');
  if (lookFor(mira).style !== 'hood' || lookById('mira').style !== 'hood') fail('look: Mira the cleric should wear her hood');
  if (lookFor(lay).style === 'hood' || lookById('mira', [lay]).style === 'hood') fail('look: Mira the healer should not wear a hood');
  if (lookFor(lay).hair !== lookFor(mira).hair || lookFor(lay).art !== 'mira-healer') fail('look: Mira the healer should keep her colours and be named mira-healer for art');
  if (lookFor({ ...kael, classId: 'healer' }) !== lookFor(kael)) fail('look: a class without an override changed a look');
}

// World map: one march per chapter, each starting where the road's drawing starts.
if (ROUTES.length !== CHAPTERS.length) fail(`world map has ${ROUTES.length} routes for ${CHAPTERS.length} chapters`);
ROUTES.forEach((r, i) => {
  const a = PLACES[r.from], b = PLACES[r.to];
  if (!r.d.startsWith(`M${a.x} ${a.y} `) || !r.d.endsWith(` ${b.x} ${b.y}`)) fail(`world map route ${i} does not run from ${a.name} to ${b.name}`);
});

const results: string[] = [];
for (let i = 0; i < 40; i++) results.push(runCampaign());
const wins = results.filter(r => r.includes(`ch${CHAPTERS.length}:v`)).length;
results.slice(0, 8).forEach(r => console.log(r));
const furthest: Record<string, number> = {};
results.forEach(r => { const last = r.split(' | ')[0].split(' ').pop()!; furthest[last.slice(0, 5)] = (furthest[last.slice(0, 5)] ?? 0) + 1; });
console.log('AI-vs-AI full clears:', wins, '/ 40. Stopping points:', furthest);
console.log(errors ? `${errors} errors` : 'data OK');
