export type WeaponType = 'sword' | 'lance' | 'axe' | 'bow' | 'staff' | 'breath' | 'tome';
/** 'ally': green units on the player's side that act on their own (the Ally phase, between player and enemy). */
export type Team = 'player' | 'enemy' | 'ally';
export type MoveType = 'foot' | 'armor' | 'horse' | 'flying';
export type TerrainId =
  | 'plains' | 'road' | 'forest' | 'hills' | 'mountain' | 'water' | 'desert' | 'wall' | 'fort' | 'bridge' | 'throne' | 'house' | 'building' | 'ruins' | 'chest' | 'door' | 'gate' | 'doorway' | 'gateway';
/** `asleep` does nothing at all until a fight within GUARD_WAKE_RADIUS wakes it (then aggressive), or reinforcements arrive (then guard). */
export type AIMode = 'aggressive' | 'guard' | 'hold' | 'raid' | 'loot' | 'asleep';
export type StatKey = 'hp' | 'str' | 'skl' | 'spd' | 'lck' | 'def';
export type Stats = Record<StatKey, number>;

export const STAT_KEYS: StatKey[] = ['hp', 'str', 'skl', 'spd', 'lck', 'def'];
export const STAT_LABEL: Record<StatKey, string> = {
  hp: 'HP', str: 'Str', skl: 'Skl', spd: 'Spd', lck: 'Lck', def: 'Def',
};

export interface Pos { x: number; y: number; }

export interface WeaponDef {
  id: string;
  name: string;
  type: WeaponType;
  might: number;
  hit: number;
  crit: number;
  weight: number;
  minRange: number;
  maxRange: number;
  price: number;
  /** Shop tier. 99 = personal / enemy-only, never sold. */
  tier: number;
  heal?: number;
  /** Double might against units that move this way: 'armor' knights, 'horse' cavalry, 'flying' pegasi and wyverns. */
  effective?: MoveType[];
  desc?: string;
}

export interface WeaponInstance {
  uid: string; defId: string; forge: number;
  /** Uses left before it breaks. Unset means untouched (see maxUses); personal weapons never wear. */
  uses?: number;
  /** Taken by an enemy thief; whoever defeats the thief gets it back. */
  stolen?: boolean;
  /** Only exists while in dragon form (a Dragon Sage's chosen breath); removed on changing back. */
  temp?: boolean;
}

export interface ClassDef {
  id: string;
  name: string;
  weapons: WeaponType[];
  moveType: MoveType;
  mov: number;
  /** This class can burn houses (see ai 'raid'). */
  raids?: boolean;
  /** This class can steal from adjacent enemies and open treasure chests. */
  steals?: boolean;
  /** This class takes dragon form by spending a dragonstone. */
  shifts?: boolean;
  /** Chooses which kind of dragon to become on each transformation, instead of carrying one breath. */
  forms?: boolean;
  base: Stats;
  growth: Stats;
  desc: string;
}

export interface Unit {
  id: string;
  name: string;
  classId: string;
  team: Team;
  level: number;
  exp: number;
  stats: Stats;
  growth: Stats;
  hp: number;
  weapons: WeaponInstance[];
  equipped: number;
  potions: number;
  /** Dragonstones carried (shifting classes only). */
  stones?: number;
  /** In dragon form: own turns remaining. The form's stat bonus is already added to `stats`. */
  dragon?: number;
  /** Gold's worth of treasure an enemy thief is carrying; dropped when it is defeated. */
  loot?: number;
  /** Lockpicks carried, as uses left on each. Every lockpick is its own item; only thieves can use them. */
  picks?: number[];
  /** Keys carried. Each opens one chest, door or gate. An enemy's key goes to whoever defeats (or robs) it. */
  keys?: number;
  /** Left at camp: not deployed in the next battle. */
  reserve?: boolean;
  isLord?: boolean;
  isBoss?: boolean;
  ai?: AIMode;
  /** Character id used for portrait art (bosses / named NPCs). */
  lookId?: string;
  x: number;
  y: number;
  done: boolean;
}

export type Objective =
  | { type: 'rout' }
  | { type: 'boss' }
  | { type: 'survive'; turns: number }
  | { type: 'seize'; x: number; y: number };

export interface EnemySpawn {
  classId: string;
  level: number;
  weapons: string[];
  x: number;
  y: number;
  ai?: AIMode;
  name?: string;
  isBoss?: boolean;
  lookId?: string;
  /** Carries a key. */
  key?: boolean;
  /** Vulneraries carried; dropped to whoever defeats it. */
  potions?: number;
  statBonus?: Partial<Stats>;
}

export interface Reinforcement { turn: number; units: EnemySpawn[]; }

export type Mood = 'neutral' | 'happy' | 'angry' | 'sad' | 'surprised';
/** `when`: only shown if the army has this character, or the campaign has this flag. */
export interface DialogueLine { speaker: string; text: string; mood?: Mood; when?: string; }

/** A house a player unit can visit once, by ending a move on it. Exactly one reward. */
export interface House {
  x: number;
  y: number;
  /** What the occupant says. */
  text: string;
  gold?: number;
  /** Weapon id; goes to the visitor, or is sold for half price if their pack is full. */
  weapon?: string;
  /** A vulnerary. */
  potion?: boolean;
  /** Character id who joins the army after the battle (rare). */
  recruit?: string;
}

export interface Chapter {
  number: number;
  title: string;
  map: string[];
  objective: Objective;
  objectiveText: string;
  /** Player units whose fall loses the battle, on top of the Lord (a story character the plot still needs). */
  protect?: string[];
  /** Characters the story takes away after this chapter: they leave the roster (kept in Campaign.captive) until a later chapter recruits them again. */
  captures?: string[];
  /** A player unit whose light wakes sleeping (`asleep`) enemy dragonkin to the player's side: see WAKE_LIGHT in battle.ts. */
  wakes?: string;
  /** Captives this chapter's victory brings back to the roster (levelled up to the army, as with recruits). */
  frees?: string[];
  playerStarts: Pos[];
  enemies: EnemySpawn[];
  reinforcements?: Reinforcement[];
  recruits?: string[];
  houses?: House[];
  /** Treasure chests (on 'chest' tiles). Opened from the tile or beside it, by a thief's lockpick or anyone's key. */
  chests?: House[];
  pre: DialogueLine[];
  post: DialogueLine[];
  /** A camp scene that night, after `post`. Skipped when no line survives its `when` (so it can belong to one bond). */
  night?: DialogueLine[];
  reward: number;
  backdrop: string;
  /** How the player loses: the lord (leader) falling, the default, or the whole army falling. */
  loseRule?: 'leader' | 'all';
  /** Green units fighting on the player's side, moved by the game. */
  allies?: EnemySpawn[];
  /** Paid, and the flag set, if every ally is alive at victory; with `only`, if the ally with that `lookId` is. */
  allyReward?: { gold: number; flag: string; only?: string };
  /** A side chapter: only played when the campaign has this flag, otherwise skipped. */
  requires?: string;
  /** At the start of this chapter, this character changes class and gains dragonstones. */
  awaken?: { id: string; classId: string; stones: number };
}

export type RankLetter = 'C' | 'B' | 'A' | 'S';
export interface SupportConvo { rank: RankLetter; lines: DialogueLine[]; }
export interface SupportPair {
  a: string;
  b: string;
  romance: boolean;
  start: number;
  convos: SupportConvo[];
  ending?: string;
}

export type GameMode = 'classic' | 'casual';

export interface Campaign {
  mode: GameMode;
  /** Index of the next chapter to play. */
  chapterIndex: number;
  roster: Unit[];
  fallen: string[];
  gold: number;
  bonds: Record<string, number>;
  ranks: Record<string, number>;
  ap: number;
  /** Story flags earned along the way (side chapters unlocked). */
  flags?: string[];
  /** Units the story has taken away (Chapter.captures), kept as they were so they come back with their levels and bonds. */
  captive?: Unit[];
  /** Hidden camp scenes (NIGHT_SCENES): nights spent per couple, the number that opens the portal (3 to 10, rolled on the first), who has been tonight, and whose child has come. */
  visits?: Record<string, number>;
  visitGoal?: Record<string, number>;
  visited?: string[];
  children?: string[];
}

export interface BattleState {
  chapterIndex: number;
  /** A custom map (challenge mode) played instead of CHAPTERS[chapterIndex]. */
  custom?: Chapter;
  map: TerrainId[][];
  width: number;
  height: number;
  units: Unit[];
  turn: number;
  phase: Team;
  ranks: Record<string, number>;
  bondGains: Record<string, number>;
  goldEarned: number;
  kills: number;
  fallenUnits: Unit[];
  log: string[];
  seized: boolean;
  enemyCounter: number;
  /** Reinforcements whose turn has come but who had no room (the 10-unit cap, or no free tile): they arrive as soon as there is. */
  waiting?: EnemySpawn[];
  /** Houses already visited, as "x,y". */
  visited?: string[];
  /** Chests already opened, as "x,y". */
  opened?: string[];
  /** Houses burned down by raiders, as "x,y". Their rewards are lost. */
  burned?: string[];
  /** Characters who agreed to join after this battle. */
  recruited?: string[];
}
