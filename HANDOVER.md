# Handover

Written 2026-11-26, last updated 2026-12-15, for whoever picks this project up next: a person, or
any coding agent (the sessions so far were run with Claude; nothing here depends on that tool).
It covers what the other docs do not: where the work stands, what was decided and why, what is
unfinished, and how the owner likes to work. For how the game plays see
[docs/manual.md](docs/manual.md); for code layout, scripts and conventions see
[docs/contributing.md](docs/contributing.md); for the story plan and every hidden rule see
[docs/story.md](docs/story.md).

**Start here:** read "How the owner works", then "Decisions that are easy to get wrong", then
"Unfinished work". Run `npm ci`, `npm test` (must print `data OK`) and `npm run dev` before changing anything.

## State

- Repo: `https://github.com/achyuthkp/oathbound-tactics.git`, branch `main`, worked on directly
  (no feature branches in use). Check `git log origin/main..main` to see what is not pushed yet.
- `npx tsc --noEmit`, `npm test` (the headless sim; it must print `data OK`) and
  `npm run release` all pass at the time of writing.
- The game is a single-page React 18 + TypeScript + Vite app that builds to one HTML file
  (`dist/index.html`, copied to the committed `Oathbound.html` by `npm run release`). Every
  sprite, portrait and tile is pixel art rasterised to SVG paths at runtime, unless an image in
  `art-overrides/` replaces it (see [art-overrides/README.md](art-overrides/README.md)).
- Built: chapters 1 to 13 and the side chapter. Chapters 14 and 15 are not started.
- **Not yet played on screen by anyone, covered by rule tests only:** the dragonkin rework
  (computer-run dragonkin transform and strike in one turn), chapter 12's horn turning unfreed
  dragonkin aggressive, green units ignoring sleepers, keys surviving a full pack, the banner
  when Corvin falls, and the last commit's follow-ups (chapter 11's alarm on turn 4, Corvin's
  line holding, the tougher Ulmar, place names over the march sprites, the Imperial look in the
  sprite browser). Play chapters 11, 12 and 13 once before building on them.
- **Waiting on the owner:** what the villain ending is (the devastating decision and what
  follows); the Dark Dragon's rules, which block chapter 15; promotion and class conversion; the
  half-dragon redesign. The owner has said the last three are conversations for later.
- Work of 2026-12-14, oldest first: chapter 9 Galewatch; chapter 10 Nightfall (Aurelie captured);
  romance S bonds given implied endings and Mira's Cleric to Healer change; fixes from a first
  play-test of chapters 5 to 8; chapter 11 The Emberhold Job; the hidden camp scenes and the
  children from the future; fixes from a second play-test of chapters 9 to 11; chapter 12 The
  Pens at Ashmark; chapter 11's locked cell; the alarm and waking banners and the sleep marker;
  chapter 13 The Eagle and the Ash; fixes from play-tests of chapters 11 to 13; the dragonkin
  transform rework; Kael's third romance and the villain-route check. `git log` has one commit per item with a full message.

## How the owner works

- **Commits:** authored as "Achyuth KP" (repo-local git config; do not change it). The owner said
  on 2026-12-14: commit verified work without asking, but **push only when asked**. Work has gone straight to `main` so far. To bring a side
  branch in, **rebase it onto `main` and fast-forward**, not a merge commit (owner's preference).
  `Oathbound.html` is a build output: on a conflict, rebuild it with `npm run release`.
- **Feedback is visual and blunt.** "The hills look like bushes", "the wings look like a moth".
  Look at the sprite in the browser before saying it is done, and say plainly what was not looked at.
- **Design rules arrive one message at a time** and often overturn a default I chose. State each
  judgement call in the reply so it can be corrected. Recent examples are under "Decisions" below.
- **Sprites first, story later.** The owner has said the story will be worked on later; new units
  can be drawn and given rules without scenes or map placement.
- **Mid-task messages.** The owner often sends the next ruling while work is in flight ("add a lot
  of innuendo", "children can bond with anyone not related"). Fold it in and carry on; do not stop to ask
  unless the answer cannot be defaulted. Then list the defaults you chose.
- **Report honestly.** Say what was seen on screen, what is covered only by `npm test`, and what was
  not checked at all. The owner relies on that split.
- **Romance content** is implied only: innuendo and fade to black, never explicit. Every romance
  character is an adult (ages are in `src/game/data/profiles.ts`).
- **Never push, publish or delete outside the repo without being asked.**
- Lazy-developer ("ponytail") mode was on: smallest change that works, reuse what exists, short
  explanations, one runnable check per piece of non-trivial logic.

## Decisions that are easy to get wrong

These came from the owner directly. Do not "fix" them.

| Rule | Detail |
|---|---|
| Movement | Armoured units move least, fliers most, everyone else in between |
| Terrain | Mountains and water: fliers only. Hills: very slow, best cover. Forest: lesser. Desert: very slow, no cover. Plains: nothing |
| Water | Leave room for a future seafaring (pirate) move type; see the note in `src/game/data/terrain.ts` |
| Villages | Only where the story has people living. Not on every map |
| Raiding | Only brigands burn houses (`raids` on the class) |
| Keys | Live in a unit's own pack, not an army pool. Whoever defeats the carrier takes it, even with a full pack (changed 2026-12-14: a lost key could strand chapter 11's locked cell). A key still dies with a fallen player unit. Unused keys carry over |
| Locks | Chests, doors and gates each take one key (anyone) or one lockpick use (thieves). A thief holding both is offered both |
| Packs | 5 items. Weapons and lockpicks count one each because they have durability; vulneraries, keys and dragonstones stack |
| Durability | Stronger weapons have fewer uses (40 / 30 / 20 / 15). Personal weapons wear too (30). Only dragon breath never wears |
| Trading | Adjacent allies in battle; also at the camp armory |
| Effective weapons | Bows vs fliers, Rapier and Hammer vs armour, Ridersbane vs cavalry and fliers. Effective is **double** might |
| Crits | Triple damage. Killing / Killer weapons carry +30 crit |
| Stealing | Works on anyone, bosses included (+4 Spd still needed for the weapon in hand). Enemy thieves steal too; defeating a thief returns everything it stole to the victor |
| After a trade | Commits the move (no walking again, Cancel does nothing) but the unit can still attack, heal or wait |
| Doors and gates | Opening one ends the unit's turn |
| Challenge mode | Player-built maps outside the story, saved in the browser and shared as exported `.json` files (file only, no share codes). Author places story characters or generic class units; each map chooses "leader falls" or "whole army falls" as the lose rule. Every builder option has a default so a new map is playable at once |
| Campaign length | About 15 chapters planned. Pip's and Sable's join scenes come once there are more chapters (the light dragon is Aurelie) |
| Hidden bond | Kael can hold three S-bonds (raised from two on 2026-12-14 for the villain ending); any two of his partners standing side by side are jealous. **Never explain this** in game text, the manual or any player-facing doc |
| Vesper | Mage from the side chapter. Starts with no stones, finds one at the opening of chapter 7 and becomes a Dragon Sage. Holds at most 3 stones. Can take fire, water, earth or wind form, **never light** (light is Aurelie's alone) |
| Tomes | Fire, thunder and blizzard are separate tiers of proficiency, like the other weapon types |
| Green allies | Chapter 6 has three Saltmere guards who fight back. Players keep them alive by healing them or trading them vulneraries. Saving all three gives gold and unlocks the side chapter; losing any one loses Vesper for good |
| Deployment | Over 10 able units, a Preparations screen picks who marches. A chapter's own recruits are **mandatory** for that battle (Kael always is). Every story battle then has a Formation step on the start tiles |
| Sleeping enemies | AI mode `asleep`: does nothing at all until a fight within 4 tiles (then aggressive) or the turn a reinforcement wave falls due (then guard), even if that wave has to wait for room. Used in chapters 11 and 12 |
| Emberhold | Chapter 11 is a night heist: seize Aurelie's cell with Kael past a sleeping garrison. `frees` returns her on victory, levelled to the army. Scene lines can depend on an S bond (`when: 'bond:a|b'`, `!` to negate). A chapter can carry a `night` scene after `post` (chapter 11: Kael and Aurelie's rescue night, S bond only). Boss Brakk was a stat wall in play-test and was cut to Def 15. The bot cannot play seize maps, so there are no balance numbers. **Since `beae05d` the cell has a locked door at (11,2)**: Brakk holds no key, the four guardroom sleepers and all five reinforcements do (nine keys for seven other locks; `npm test` checks the guarantee). The guardrooms open onto the hall only. Pip's lockpick or a key carried in from an earlier chapter skips the detour. The redesigned battle has not been played |
| King's Mile | Chapter 13: boss Marshal Ulmar in the gate mouth; five green Imperials under General Corvin (knight, `hold`, never moves). `allyReward.only: 'corvin'` pays 4000 gold and sets `corvin_lives` if he alone survives; losing him is not a defeat. First dark dragonkin on a map (two "Hollow Dragonkin"; the scene says Aurelie cannot wake them). The freed dragonkin of chapter 12 are kept off the map by a scene line. All of this except "green, not recruitable" was a session's choice; the list is in docs/story.md |
| Hidden camp spot | **Secret, like the hidden bond: never in game text or the manual.** An unmarked spot behind the merchant's wagon in the walkable camp (`SECRET` in `CampWorld.tsx`). The prompt appears only when Kael's sole company ("Walk with me") is an S-bond partner, or Ilse and Rei together. It plays that couple's innuendo scene (`NIGHT_SCENES` in `supports.ts`). Once per couple per night; several couples may go the same night. Any chapter's camp |
| Children | **Secret.** Each couple has a hidden number, 3 to 10, rolled on the first visit. On that visit a portal brings their grown child (Elowen, Rowan, Edda, Wren: `CHILDREN` in `characters.ts`, `visitNight` in `campaign.ts`), at the army's level, with one parent's class and the other's hair colour. One child per couple; Kael gets one per S bond. A child can bond to S with anyone **not related** (not parents, not half-siblings). Their bond conversations are templates (`CHILD_TALK`) |
| Villain ending | Owner, 2026-12-14: a hidden **villain ending**, reachable only if Kael has a child with all three of his romances (Lyra, Mira, Aurelie): `villainRoute(campaign)` in `campaign.ts`. **Nothing in the story may hint at it until it is too late; it turns on Kael making a devastating decision.** Never explain it in game text, the manual or any player-facing doc. Only the check is built; the decision and the ending are not written and are the owner's to define. Note: a child from another couple (Wren) can also S-bond Kael and would take one of his three slots |
| Half dragon | Aurelie's child is a half dragon. **The owner will redesign this later: do not invent mechanics or art for it.** Today it only means Elowen keeps horns in both looks |
| Ashmark | Chapter 12: six sleeping dragonkin in four pens. `wakes: 'aurelie'` turns any within 3 tiles of her into aggressive green allies as the player's turn begins; steel within 4 tiles, or the turn-6 horn, wakes them hostile. The owner confirmed on 2026-12-14 that they turn during the battle |
| Imperial general | Chapter 13: he **cannot be recruited**; he fights as a green unit (owner, 2026-12-14). So the "three-way battle" is the player plus green Imperials against the Legion; no third hostile side |
| Chapter 11 | The owner chose the fix for it being too easy: the cell door needs a key kept in a side room |
| Nightfall | Chapter 10 is another hold-out (seven turns, Aurelie protected). Winning still loses her: `captures` moves her to `Campaign.captive` until a later chapter recruits her again; she then returns levelled up to the army's average (owner's rule). Anyone in `protect` is forced to deploy. *The shape of the capture was my suggestion; the owner said "do chapter 10" without ruling on it* |
| Romance | An S bond means the couple are sleeping together (owner's rule, every romance pair). It is implied only: each S conversation ends on an invitation and fades out. The owner wants plenty of innuendo after the full bond; it lives in the hidden camp scenes. Never explicit |
| Mira | At the S bond with Kael she leaves her order: Cleric becomes Healer (staves and tomes). Owner's rule. The owner also plans general promotion and perhaps class conversion later; nothing of that is built |
| Solenne | Chapter 8 is a hold-out: survive eight turns. Aurelie joins before the battle and it is lost if she falls (`protect: ['aurelie']`), because chapter 10 needs her alive to be captured. *This rule was my choice; the owner has not confirmed it* |
| Dragon colour | Comes from the element, unless the character has their own colours (Sable stays violet) |

Choices I made that the owner has not confirmed or rejected:

- Wear happens on hits only; a weapon on its last use still finishes the combat round.
- The armory can repair weapons, for up to half price in proportion to wear.
- Stealing the weapon in an enemy's hand needs 4 more Spd.
- A door or gate may only guard optional rooms, never the objective, so a map cannot become
  unwinnable by spending keys. Chapter 11 is the one exception (owner's ruling), and it is made
  safe by having more keys than locks.
- Ten units deploy; the Army panel has a Marching / In reserve toggle, and Preparations
  writes its picks back to it.
- Formation is skipped for challenge maps and for battles resumed from a save.
- The guards' reward is 3000 gold. They are level 9 soldiers with +8 HP and +3 Def, hold
  their ground, and drink a vulnerary at 40% HP or below. Allies can be traded potions only.
- Saltmere guards who die are not counted as the player's fallen units.
- When a thief is defeated and the victor's pack is full, a stolen weapon or vulnerary is sold
  (half price, as at houses); a key is lost, as before.
- An enemy thief (aggressive or looting, after its chests) robs the most valuable item it can
  reach before it fights, and does not flee afterwards.
- If Kael holds two S bonds, chapter 11's rescue night still plays only for Aurelie.
- A child of Kael never gets the Valen Rapier or `isLord`. If Elowen takes Aurelie's class she
  transforms like any light dragonkin (see "Half dragon").
- Children are kept out of the codex lists, the sprite browser and the art export, to stay hidden.
- The names Ashmark, Brakk, Veska, Elowen, Rowan, Edda and Wren are mine.
- Enemy dragonkin transform only when they could walk into breath range (walls count). This made
  chapters 9 and 10 harder for the bot: 25 to 19 and 24 to 19 wins out of 30.
- A line-up gap (someone captured or fallen) is refilled from the reserve automatically.

## Unfinished work

1. **The Dark Dragon is a sprite only.** `src/components/greatdragon.tsx` draws a 3×3-tile
   dragon with idle, hit, death and five attacks (Umbral Flame, Rending Claw, Tail Sweep, Wing
   Gale, Dread Roar). It is not a unit. Making it one needs multi-tile occupancy in pathfinding,
   targeting, the AI and the battle view, plus the story the owner said comes later. The attack
   names and notes in `GREAT_DRAGON_ATTACKS` are placeholders.
2. **Dark dragonkin** are on chapter 13 only (there are no light enemies: Aurelie is the last
   light dragon). Fire is in the early chapters, water in chapter 6, earth in chapter 7 and wind
   in chapter 9. A unit's element is read from its breath weapon id
   (`water_breath` gives water); `npm test` checks every breath has one.
3. **Story.** The 15-chapter plan is in [docs/story.md](docs/story.md); the owner's premise
   overrides older text. Built: chapters 1-13 and the side chapter "The Drowned Archive" (it
   shows only if all three guards lived; `nextChapter()` in `campaign.ts` skips it otherwise).
   `STORY_FINISHED = false` (in `chapters.ts`) shows "to be continued" after chapter 13 and
   leaves the save at the rest area. **Next: chapter 14**, Caer Valen retaken; Malrec beaten as a man. Chapter 13 ends at the shut
   King's Gate with Malrec inviting Aurelie in.
   Then chapter 14 (Caer Valen retaken, Malrec beaten as a man) and 15 (the Dark Dragon, item 1).
   **Adding a chapter:** append to `CHAPTERS`; add its place to `PLACES` and one `ROUTES`
   entry in `src/components/WorldMap.tsx` (`npm test` checks there is one per chapter); a named
   boss needs `CHARACTERS`, `PROFILES` and `NPC_IDS` entries; update the chapter count on the
   title screen and the "to be continued" text in `Screens.tsx`, the chapter table in
   `docs/manual.md`, `docs/story.md`, and `art-overrides/README.md`. At most 10 enemies may
   start on the field. Places after Highmoor stay hidden on the world map until reached.
4. **Pirates / a sea move type** were mentioned as a future unit; nothing is built.
5. **Art overrides:** the Dark Dragon and the weapon icons cannot be replaced by image files yet.
6. **Not checked in play:** a few frames from the art fixes in `f3e1fad` were not looked at
   in the sprite browser (it is not recorded which ones); worth a pass through `#sprites`. Also opening a door or gate in the browser (the rule is covered by
   `npm test`), the `R` hotkey, save Export (it downloads a file) and import from a file, and an
   enemy thief stealing on screen. Checked in play on 2026-11-26: trade then Cancel stays put,
   `Z` and `T`, loading a slot, armory Repair (cost and 30/30) and Give, durability shown as
   `uses/max`.

7. **Play-test of chapters 11 and 13 at `0f92d1e`** (automated, both won, no console errors; banners, "zz" marks, noise-wake log, key transfer, door, both chapter 13 endings and the dark dragon art all seen). Open balance findings, none acted on:
   - *(Reworked after this play-test, not played since: a computer-run dragonkin now transforms and acts in the same turn, and only when the dragon has something to attack now or, unless posted as `guard`/`hold`, a foe can reach it where it stands. `planEnemy` in `ai.ts` plans the turn as the dragon; the three places that carry out a plan transform before moving. The player's own dragonkin still spend their action.)*
   - *Dragonkin decide both maps.* In dragon form an enemy dragonkin hits level-14 to 16 units for 18 to 24 and doubles slow ones; in human form it cannot fight at all. Each has one stone lasting four turns and transforms as soon as any foe (a green one too) is in reach, so a player who waits about six turns kills them for free.
   - *Chapter 11:* with a flier the key detour costs nothing (seized on turn 5; the alarm and both waves never mattered). On foot it is about 21 steps each way. The alarm wakes sleepers as guards, who stand still. The hint "use axes, a hammer or the rapier" sends a melee unit into Brakk's 20-damage counter; a bow from two tiles is safer.
   - *(Done since: a banner now shows when Corvin falls; chapter 11's hint now says to wear Brakk down from range first.)*
   - *Chapter 13:* Corvin's four regulars are dead by turn 5 whatever the player does (the green cavaliers charge the gate). Corvin himself is safe unless the turn-7 earth dragonkin reaches him. Ulmar stands on plain road and dies in one phase. Corvin's death shows only a log line, so the lost bonus is silent.
   - *(Done 2026-12-15, rule tests and bot only, not played on screen:* chapter 11's alarm and waves moved to turns 4 and 7 so a fast key-runner still meets the first; Corvin's two cavaliers now hold with the rest, all four regulars carry a potion and have their own names; Ulmar has more HP, Def and Spd (a fort under him was tried and dropped: it stalemated the bot); the Imperial look is in the sprite browser under Enemy types (Hollow Dragonkin are the dark dragonkin already under Dragons); place names are drawn again over the march sprites; Ulmar's codex text matches his sprite. Bot, chapter 13, wins of 30 at LV13/15/17: 11/20/18, with the regulars now often alive at the end.)*
   - *Small:* the Imperial Regular look and "Hollow Dragonkin" are missing from the sprite browser; at the end of the march to the King's Mile the party sprites cover the "Caer Valen" and "King's Mile" labels; all four regulars share one name in the log; Ulmar's codex text mentions a black charger and ember cape his sprite lacks.
   **Older notes follow.** Chapters 5 to 11 were played by an automated tester in a browser, not by a
   person; chapter 12 was played four times by an automated tester at `bf66174` (waking, hostile waking, the horn, allies, victory, defeat and text fit all seen; no console errors). Fixed from it: green units no longer attack or transform for sleepers, and a noise wake is logged. **Left open from it:** (a) rushing Veska wins by turn 7 with the pens ignored, and the closing scene says everyone was freed even when nobody was; (b) *(changed after the play-test: in a `wakes` chapter the horn now makes every sleeper left `aggressive`, not `guard`, so unfreed dragonkin come for the army on turn 6 and leaving the pens alone is no longer free; chapter 11's alarm still makes guards. Not played since)*; (c) hostile dragonkin transform as soon as any player unit is walkable-to, often wasting the stone; (d) a dragon-form hostile hits a level-15 unit for 15 to 19; (e) on the world map the party sprite covers the Ashmark drawing at the end of the march; (f) Aurelie on the north pens, staff-healing a freed ally and the turn-9 cavaliers were not seen. Separately chapter 13 was opened as far as one Ally phase, and its dark dragon form, waves, victory banner and closing scenes have not been seen. The chapter 11 fixes
   (sleeping garrison, weaker Brakk) and all of chapter 12 are covered by `npm test` rule checks
   only. A third automated pass confirmed the chapter 11 fixes on screen at `d604e6e` (sleepers
   stay asleep, wake within four tiles, the alarm, Brakk's numbers, the retreat and forecast fixes,
   the seize and Aurelie's return). The four small fixes made after that pass (any blow at an enemy
   wakes sleepers within four tiles, so attacking Brakk now wakes part of the hall; dragonkin use
   their own breath range to decide when to transform; the banner ribbon is centred and its
   subtitle wraps; the Victory banner no longer repeats the objective) are **not** seen on screen.
   **Chapter 11 is too easy on the direct line.** The tester walked the whole army through the
   courtyard gap into the hall by turn 2 with no fight, killed Brakk in one phase (a rapier crit)
   and seized on turn 5; the alarm and both waves never mattered. Ideas, none built: make the
   cell door need a key kept in a side room; wake sleepers when a unit ends its turn beside them;
   more of the hall inside four tiles of Brakk. The owner has not been asked which.
   **Transformed dragonkin swing battles** (older note; see the rework in item 7, and the unit
   card now says a human-form dragonkin cannot attack or strike back).
8. **Known issues left from the play-tests** (not fixed; the alarm banner, the sleep marker and the lost key that used to head this list were fixed on 2026-12-14): reinforcements waiting for room give no
   on-screen hint, and a wave can be delayed forever by leaving ten enemies alive; Esc does not
   close the pause menu; a miss is logged as "dealing 0"; flier and dragon sprites overlap the
   neighbouring tiles; chapter 11's indoor floor is drawn as grass and chapter 10 (night) in
   daylight; no end-turn confirmation; `T` is ignored while a phase banner shows. One report
   that opened chests look closed could not be confirmed (the code does draw an opened chest).
9. **Promotion and class conversion.** The owner plans a system for promoting units and perhaps
   converting classes. Nothing is built and no rules have been given; ask before designing it.
   Mira's Cleric to Healer change (`SUPPORT_CLASS`) is the only class change today.
10. **The title-screen codex** shows Mira hooded as a Cleric always, since it has no save to read.
11. **The children are thin.** All four have been seen arriving in camp and two were deployed as
    far as Formation, but none has fought and the portal scene's text has not been read on screen; their sprites use default class builds; they have no camp chatter
    and no ending text.

## Roadmap: every future plan in one place

Details for most of these are in "Unfinished work" above (item numbers in brackets) or in
[docs/story.md](docs/story.md). **Owner** means the owner asked for it or said it is planned;
**suggested** means it came from a session and the owner has not agreed to it.

Story, in order:

1. *(Built 2026-12-14: chapter 13.)*
2. **Chapter 14** (owner's outline): Caer Valen retaken; Malrec beaten as a man. A good place for
   more dark dragonkin (chapter 13 has the first two). [2]
3. **Chapter 15** (owner's outline): Malrec merges with the Dark Dragon, the 3x3 boss; Kael is
   crowned. Needs the multi-tile unit first, and rulings on how it moves and attacks. The hidden
   villain ending branches here: see "Villain ending" in the decisions table. [1]
4. **After chapter 15:** set `STORY_FINISHED = true` in `chapters.ts` so the real ending screen
   shows, and check the endings (`CHARACTER_ENDINGS`, each pair's `ending`). The children and
   the three newest recruits may have no ending text.
5. **Pip's and Sable's join scenes** (owner): to be written now that there are more chapters.

Systems the owner has said are coming. On 2026-12-14 the owner said promotion and conversion,
the half-dragon redesign and the Dark Dragon's rules are all **conversations for later**: do not
start them, and do not ask again until the owner raises them or chapter 15 needs the dragon.

6. **Promotion, and perhaps class conversion.** No rules given yet. [9]
7. **Half dragon redesign** for Aurelie's child. Parked by the owner; do not design it unasked.
8. **Pirates and a sea movement type** around Saltmere. [4]
9. **Challenge mode:** a gallery of ready-made maps, and sharing by something other than a file.

Decisions waiting on the owner:

10. *(Settled 2026-12-14: chapter 11 gets a locked cell door and a key in a side room.)*
11. *(Settled 2026-12-14: chapter 12's freeing rule stands.)*
12. **Everything under "Choices I made that the owner has not confirmed"** above.

Suggested by sessions, not agreed:

13. A human play-test of chapters 5 to 12. So far only automated testers have played them, and
    chapter 12's battle has not been played at all. [7]
14. *(Done 2026-12-14: alarm and waking banners, "zz" marker. The banners have not been seen on screen.)*
15. *(Done 2026-12-14: unit card note. Not seen on screen.)*
16. Re-check balance for chapters 9 and 10, which got harder for the bot. Seize chapters (7, 11)
    have no numbers at all.
17. Give the children their own sprites, camp chatter, hand-written bond conversations and
    endings; see three of them arrive on screen; use one in a battle. [11]
18. More hidden camp scenes or per-chapter `night` scenes for later chapters. The owner wants
    innuendo after a full bond on every romance; today each couple has one scene, plus Aurelie's
    rescue night in chapter 11.
19. Lyra's S bond could change her class the way Mira's does. Best decided with promotion (6).
20. The title-screen codex could read the latest save so Mira shows as a Healer. [10]
21. Art overrides for the Dark Dragon and the weapon icons. [5]
22. The small issues listed under item 8 of "Unfinished work".

## Where things are

| Need | Look in |
|---|---|
| One-tile sprites, poses, weapon looks, dragon detail | `src/components/figure.tsx` |
| The rasteriser (`Canvas`: rect, line, ellipse, poly, tube, stamp, layer) | `src/components/pixel.tsx` |
| The multi-tile dragon | `src/components/greatdragon.tsx` |
| Terrain tiles, including doors, gates and chests | `src/components/tiles.tsx` |
| Battle rules: houses, locks, stealing, trading, transforming | `src/game/battle.ts` |
| Packs, durability, repair cost, `giveItem` | `src/game/units.ts` |
| Classes, weapons, maps, looks and elements | `src/game/data/` |
| Enemy behaviour | `src/game/ai.ts` |
| Battle UI and menus | `src/components/battle/BattleScreen.tsx` |
| Challenge maps: format, defaults, validation, storage | `src/game/challenge.ts` |
| Map builder / challenge list | `src/components/MapBuilder.tsx`, `src/components/ChallengeScreen.tsx` |
| Camp, armory, Give and Repair | `src/components/camp/CampScreen.tsx` |
| Story flags, side-chapter routing, recruits, captives, `linesFor` scene conditions | `src/game/campaign.ts` |
| Hidden camp spot, followers, camp chatter | `src/components/camp/CampWorld.tsx`, `src/game/data/camp.ts` |
| Hidden scenes, children's bonds, portal scene | `src/game/data/supports.ts` (bottom of the file) |
| Children: looks, `createChild` | `src/game/data/characters.ts` |
| Dev helpers: test saves and the balance bot | `scripts/dev/` |
| Preparations screen | `PrepScreen` in `src/components/Screens.tsx` |
| Formation, ally phase, transform menu | `src/components/battle/BattleScreen.tsx` |
| Image overrides (lookup and naming) | `src/overrides.ts`, `art-overrides/README.md` |

Open the game with `#sprites` for the sprite browser (every sprite, with filters; the *Dragons*
group has the new kinds and the boss) and `#gallery` for the model sheet.

## Challenge mode notes

- A battle on a custom map carries its `Chapter` in `BattleState.custom`; always read the chapter
  through `chapterOf(s)` in `battle.ts`, never `CHAPTERS[s.chapterIndex]`. Custom chapters have
  `number: 0`, which the battle screen uses to show "Challenge:" and hide Save.
- Enemies placed with "arrives on turn" above 1 become `reinforcements` in `toChapter`.
- Choices I made that the owner has not confirmed: map size 6-40 by 6-30; challenge battles are not
  saved mid-battle; level-ups during a challenge are thrown away; the first units placed are the
  unused story characters, later ones copy the last unit edited.
- Not built yet: a gallery of ready-made challenges, and sharing by anything other than a file.

## Working notes

- **Windows machine.** No Python. Shell is PowerShell, with Git Bash available.
- **Multi-line edits:** bash heredocs containing JS with quotes and backticks failed repeatedly.
  What worked was writing a small Node `.cjs` script that does exact-string replacement and
  throws if an anchor is missing, then running it.
- **Backticks** cannot go inside a `String.raw` template in those scripts; join plain strings
  instead. JSON files with `\'` are invalid.
- **esbuild and `import.meta.glob`:** the sim and export-art bundles pass
  `--log-override:empty-import-meta=silent`; outside Vite the override list is just empty.
- **A trap that bit once:** appending a `//` comment inside a one-line object literal swallowed
  the fields after it, and the type-checker did not complain because they were optional.
- **Dev server:** `npm run dev` (Vite on port 5173).
- **Driving the game from an automated browser:** if the tab is hidden or in the background,
  `requestAnimationFrame` stops, so the camp walk and enemy phases freeze. For inspection only,
  replace it in the page with a `setTimeout` shim before the screen mounts. Synthetic clicks work
  on the camp ground (`.cw-world`, world size 1280 by 720) and on buttons.
- **Balance bot:** `scripts/dev/bot.ts`. Bundle and run:
  `npx esbuild scripts/dev/bot.ts --bundle --platform=node --jsx=automatic --log-level=error --outfile=node_modules/.cache/bot.cjs`
  then `CH=12 LV=14 node node_modules/.cache/bot.cjs` (`CH` is the 0-based chapter index with
  the side chapter at 6, so chapter 9 is 9 and chapter 12 is 12; `LV` is levels added to the
  roster). It plays 30 battles and prints the outcomes. **Re-bundle after every data change**, or it
  runs stale chapters. It cannot seize, so seize chapters (7, 11) never end. Last numbers, wins of
  30, after the dragonkin rework of 2026-12-14 (number before it in brackets): chapter 9 at LV 10: 26 (19); chapter 10 at LV 13: 19 (19); chapter 12 at LV 12 / 14 / 16: 9 / 16 / 21 (1 / 10 / 17)
  (the bot ignores Aurelie's waking, so a player should do better); chapter 13 at LV 13 / 15 / 17:
  15 / 19 / 25 (13 / 22 / 27), most non-wins being 20-turn time-outs. The bot also prints `rewarded`, the wins
  where an ally reward would be paid.
- **Seeing one-shot animations:** they finish before a screenshot. In the sprite browser, set
  every `.fr` group to `animation: none` and make only the wanted frame visible.
- **Old saves** from before lockpicks had durability load safely (`picksOf` tolerates the old
  number) but the thief has no lockpicks until one is bought.
- **Rules test:** `test/sim.ts` now holds rule checks for effective damage, stealing from a boss,
  enemy theft and retrieval, opening a door, and breath elements; add new rule checks there. It
  also covers allies, the side chapter route, Vesper's stones and forms, and deployment. Bot
  auto-play is a rough balance probe, not a gate: chapter 6 won 30/30 (all guards saved 12/30),
  the side chapter 8/30, chapter 5 10/30. The bot never seizes, so chapter 7 never ends.
- **Test saves:** `scripts/dev/mksave.ts` prints a camp save before any chapter. Bundle it like
  the bot, run `node <bundle> 12 > public/_saves.json` (argument: chapter index), then in the
  page: `localStorage.clear()`, fetch `/_saves.json`, store its one value under
  `localStorage['oathbound-slot-slot3']`, reload, Continue. Edit the script to add bonds
  (`ranks: { 'kael|lyra': 4 }`), a captive Aurelie, or visit counts. **Delete `public/` afterwards**;
  it must not be committed.
- After a build, copy `dist/index.html` to `Oathbound.html` (or use `npm run release`), and run
  `npm run export-art` if sprites changed.
