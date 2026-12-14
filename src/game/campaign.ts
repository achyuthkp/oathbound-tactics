import { CHAPTERS } from './data/chapters';
import { CHILDREN, createChild, createPlayerUnit } from './data/characters';
import { CLASSES } from './data/classes';
import { MAX_STONES } from './units';
import { gainExp } from './progression';
import { SUPPORTS, initialBonds, pairKey } from './data/supports';
import type { BattleResult } from './battle';
import type { Campaign, GameMode, SupportPair, Unit } from './types';

export const AP_PER_CAMP = 3;
export const START_GOLD = 800;

export function newCampaign(mode: GameMode): Campaign {
  return { mode, chapterIndex: 0, roster: [], fallen: [], gold: START_GOLD, bonds: initialBonds(), ranks: {}, ap: 0 };
}

/** Someone the story took away comes back caught up: levelled (with ordinary level-up rolls) to the army's average if they fell behind it. */
function caughtUp(u: Unit, roster: Unit[], rng: () => number): Unit {
  const avg = Math.round(roster.reduce((n, x) => n + x.level, 0) / Math.max(1, roster.length));
  return avg > u.level ? gainExp({ ...u, exp: 0 }, (avg - u.level) * 100, rng).unit : u;
}

/** Adds the chapter's recruits to the roster (once), and awakens whoever the chapter awakens. */
export function addRecruits(c: Campaign, chapterIndex: number, rng: () => number = Math.random): Campaign {
  const ch = CHAPTERS[chapterIndex];
  const ids = ch.recruits ?? [];
  const add = ids.filter(id => !c.roster.some(u => u.id === id) && !c.fallen.includes(id)).map(id => {
    const held = c.captive?.find(u => u.id === id);
    return held ? caughtUp(held, c.roster, rng) : createPlayerUnit(id);
  });
  if (add.length && c.captive) c = { ...c, captive: c.captive.filter(u => !ids.includes(u.id)) };
  let roster = add.length ? [...c.roster, ...add] : c.roster;
  const aw = ch.awaken;
  if (aw && roster.some(u => u.id === aw.id && u.classId !== aw.classId)) {
    roster = roster.map(u => (u.id === aw.id ? { ...u, classId: aw.classId, stones: Math.min(MAX_STONES, (u.stones ?? 0) + aw.stones) } : u));
  }
  return roster === c.roster ? c : { ...c, roster };
}

/** Whether a campaign has a story flag. */
export const hasFlag = (c: Pick<Campaign, 'flags'>, flag: string): boolean => (c.flags ?? []).includes(flag);

/** The chapter after this one, skipping side chapters the campaign has not unlocked. CHAPTERS.length means the story is over. */
export function nextChapter(c: Pick<Campaign, 'flags'>, chapterIndex: number): number {
  let n = chapterIndex + 1;
  while (n < CHAPTERS.length && CHAPTERS[n].requires && !hasFlag(c, CHAPTERS[n].requires!)) n++;
  return n;
}

/**
 * Dialogue lines this campaign should see: the dead (Classic mode's `fallen`) say nothing, and a line with `when` needs
 * that character in the army, or that flag. Not "speaker in the roster": captives and characters yet to join still speak.
 * `when: 'bond:a|b'` (ids in pairKey order) needs that pair at the S bond; a leading `!` turns any condition round.
 */
export const linesFor = <T extends { when?: string; speaker?: string }>(c: Pick<Campaign, 'flags' | 'roster'> & Partial<Pick<Campaign, 'fallen' | 'ranks'>>, lines: T[]): T[] => {
  const met = (w: string): boolean => w.startsWith('!') ? !met(w.slice(1))
    : w.startsWith('bond:') ? (c.ranks?.[w.slice(5)] ?? 0) >= 4
    : hasFlag(c, w) || c.roster.some(u => u.id === w);
  return lines.filter(l => !(l.speaker && c.fallen?.includes(l.speaker)) && (!l.when || met(l.when)));
};

export function mergeBattle(c: Campaign, r: BattleResult, chapterIndex: number, rng: () => number = Math.random): Campaign {
  const fallenIds = new Set(r.fallen.map(u => u.id));
  const roster: Unit[] = [];
  for (const old of c.roster) {
    const live = r.units.find(u => u.id === old.id);
    const dead = r.fallen.find(u => u.id === old.id);
    const src = live ?? dead;
    if (dead && c.mode === 'classic') continue;
    if (!src) { roster.push(old); continue; }
    roster.push({ ...old, level: src.level, exp: src.exp, stats: { ...src.stats }, hp: live ? src.hp : 1,
      weapons: src.weapons.map(w => ({ ...w })), equipped: src.equipped, potions: src.potions, stones: src.stones, picks: src.picks, keys: src.keys, done: false });
  }
  for (const id of r.recruits ?? []) {
    if (!roster.some(u => u.id === id) && !c.fallen.includes(id)) roster.push(createPlayerUnit(id));
  }
  const bonds = { ...c.bonds };
  for (const [k, v] of Object.entries(r.bondGains)) bonds[k] = (bonds[k] ?? 0) + v;
  const taken = CHAPTERS[chapterIndex].captures ?? [];
  for (const id of CHAPTERS[chapterIndex].frees ?? []) {
    const held = c.captive?.find(u => u.id === id);
    if (held && !roster.some(u => u.id === id)) roster.push(caughtUp(held, roster, rng));
  }
  const freed = CHAPTERS[chapterIndex].frees ?? [];
  const bonus = r.alliesSaved ? CHAPTERS[chapterIndex].allyReward : undefined;
  return {
    ...c, roster: roster.filter(u => !taken.includes(u.id)), bonds,
    captive: taken.length || freed.length ? [...(c.captive ?? []).filter(u => !freed.includes(u.id)), ...roster.filter(u => taken.includes(u.id))] : c.captive,
    fallen: c.mode === 'classic' ? [...c.fallen, ...[...fallenIds]] : c.fallen,
    gold: c.gold + r.gold + CHAPTERS[chapterIndex].reward + (bonus?.gold ?? 0),
    flags: bonus && !hasFlag(c, bonus.flag) ? [...(c.flags ?? []), bonus.flag] : c.flags,
  };
}

/** Arriving at the rest area: everyone recovers half their missing HP and gets fresh activity points. */
export function enterCamp(c: Campaign, nextChapter: number): Campaign {
  return {
    ...c, chapterIndex: nextChapter, ap: AP_PER_CAMP, visited: [],
    roster: c.roster.map(u => ({ ...u, hp: u.hp + Math.ceil((u.stats.hp - u.hp) / 2) })),
  };
}

/**
 * HIDDEN (docs/story.md): a couple's night at the secret camp spot. One a night counts; on a number rolled once per couple
 * (3 to 10) their grown child arrives through a portal, at the army's level. One child per couple, ever.
 */
export function visitNight(c: Campaign, key: string, rng: () => number = Math.random): { c: Campaign; child?: Unit } {
  if (c.visited?.includes(key)) return { c };
  if (!CHILDREN[key] || c.children?.includes(key)) return { c: { ...c, visited: [...(c.visited ?? []), key] } };
  const goal = c.visitGoal?.[key] ?? 3 + Math.floor(rng() * 8);
  const n = (c.visits?.[key] ?? 0) + 1;
  const next = { ...c, visits: { ...c.visits, [key]: n }, visitGoal: { ...c.visitGoal, [key]: goal }, visited: [...(c.visited ?? []), key] };
  if (n < goal) return { c: next };
  const child = caughtUp(createChild(key, c.roster, rng), c.roster, rng);
  return { c: { ...next, roster: [...c.roster, child], children: [...(c.children ?? []), key] }, child };
}

export function activePairs(c: Campaign): SupportPair[] {
  return SUPPORTS.filter(p => c.roster.some(u => u.id === p.a) && c.roster.some(u => u.id === p.b));
}

/**
 * How many S-rank (romance) bonds a unit may hold; everyone else holds one.
 * HIDDEN EASTER EGG (docs/story.md): Kael can hold three (Lyra, Mira, Aurelie). Never explain this in game text or the manual.
 */
export const ROMANCE_LIMIT: Record<string, number> = { kael: 3 };

/**
 * HIDDEN (docs/story.md): the villain ending opens only for a Kael who has a child with every one of his romances.
 * Nothing in the game may hint at it before the choice itself.
 */
export const villainRoute = (c: Pick<Campaign, 'children'>): boolean =>
  Object.keys(CHILDREN).filter(k => k.split('|').includes('kael')).every(k => c.children?.includes(k));

/** A unit's S-rank partners, in bond order. */
export const sPartners = (c: Pick<Campaign, 'ranks'>, id: string): string[] =>
  SUPPORTS.filter(p => (p.a === id || p.b === id) && (c.ranks[pairKey(p.a, p.b)] ?? 0) >= 4).map(p => (p.a === id ? p.b : p.a));

/** First S-rank partner of a unit, if any. */
export const sPartner = (c: Pick<Campaign, 'ranks'>, id: string): string | null => sPartners(c, id)[0] ?? null;

/** No more S bonds for this unit. */
export const romanceFull = (c: Pick<Campaign, 'ranks'>, id: string): boolean => sPartners(c, id).length >= (ROMANCE_LIMIT[id] ?? 1);
