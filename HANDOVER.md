# Handover

Written 2026-11-26, updated 2026-12-14, for whoever picks this project up in a new session. It covers what the
docs do not: where the work stands, what was decided and why, what is unfinished, and how the
owner likes to work. For how the game plays see [docs/manual.md](docs/manual.md); for code
layout, scripts and conventions see [docs/contributing.md](docs/contributing.md).

## State

- Repo: `https://github.com/achyuthkp/oathbound-tactics.git`, branch `main`. Everything up to
  `eec49aa` is pushed; this file was committed after it.
- `npx tsc --noEmit`, `npm test` (the headless sim; it must print `data OK`) and
  `npm run release` all pass.
- Commits since the first handover, oldest first: `680d300` challenge mode and map builder;
  `17e2f53` chapters 1-5 rewritten to the usurper story; `1dd6a25` Nerys, Garrow, Kestrel,
  Aurelie and the hidden bond rule; `aa8a0f3` chapters 6-7, green allies, the side chapter,
  Vesper, Preparations and Formation; `eec49aa` image files can replace any drawn art.
- The game is a single-page React 18 + TypeScript + Vite app that builds to one HTML file
  (`dist/index.html`, copied to the committed `Oathbound.html`). Every sprite, portrait and
  tile is pixel art rasterised to SVG paths at runtime, unless an image in `art-overrides/`
  replaces it (see [art-overrides/README.md](art-overrides/README.md)).

## How the owner works

- **Commits:** authored as "Achyuth KP" (repo-local git config).
  Commit and push only when asked. Work has gone straight to `main` so far. To bring a side
  branch in, **rebase it onto `main` and fast-forward**, not a merge commit (owner's preference).
  `Oathbound.html` is a build output: on a conflict, rebuild it with `npm run release`.
- **Feedback is visual and blunt.** "The hills look like bushes", "the wings look like a moth".
  Look at the sprite in the browser before saying it is done, and say plainly what was not looked at.
- **Design rules arrive one message at a time** and often overturn a default I chose. State each
  judgement call in the reply so it can be corrected. Recent examples are under "Decisions" below.
- **Sprites first, story later.** The owner has said the story will be worked on later; new units
  can be drawn and given rules without scenes or map placement.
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
| Keys | Live in a unit's own pack, not an army pool. Whoever defeats the carrier takes it; a full pack loses it. Unused keys carry over |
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
| Hidden bond | Kael can hold two S-bonds; the two partners standing side by side are jealous. **Never explain this** in game text, the manual or any player-facing doc |
| Vesper | Mage from the side chapter. Starts with no stones, finds one at the opening of chapter 7 and becomes a Dragon Sage. Holds at most 3 stones. Can take fire, water, earth or wind form, **never light** (light is Aurelie's alone) |
| Tomes | Fire, thunder and blizzard are separate tiers of proficiency, like the other weapon types |
| Green allies | Chapter 6 has three Saltmere guards who fight back. Players keep them alive by healing them or trading them vulneraries. Saving all three gives gold and unlocks the side chapter; losing any one loses Vesper for good |
| Deployment | Over 10 able units, a Preparations screen picks who marches. A chapter's own recruits are **mandatory** for that battle (Kael always is). Every story battle then has a Formation step on the start tiles |
| Emberhold | Chapter 11 is a night heist: seize Aurelie's cell with Kael past a mostly sleeping garrison. `frees` returns her on victory. Scene lines can now depend on an S bond (`when: 'bond:a|b'`, `!` to negate). Seize chapters cannot be balanced by the bot (it does not seize), so this one is unmeasured |
| Nightfall | Chapter 10 is another hold-out (seven turns, Aurelie protected). Winning still loses her: `captures` moves her to `Campaign.captive` until a later chapter recruits her again; she then returns levelled up to the army's average (owner's rule). Anyone in `protect` is forced to deploy. *The shape of the capture was my suggestion; the owner said "do chapter 10" without ruling on it* |
| Romance | An S bond means the couple are sleeping together (owner's rule, every romance pair). It is implied only: each S conversation ends on an invitation and fades out. Never explicit |
| Mira | At the S bond with Kael she leaves her order: Cleric becomes Healer (staves and tomes). Owner's rule. The owner also plans general promotion and perhaps class conversion later; nothing of that is built |
| Solenne | Chapter 8 is a hold-out: survive eight turns. Aurelie joins before the battle and it is lost if she falls (`protect: ['aurelie']`), because chapter 10 needs her alive to be captured. *This rule was my choice; the owner has not confirmed it* |
| Dragon colour | Comes from the element, unless the character has their own colours (Sable stays violet) |

Choices I made that the owner has not confirmed or rejected:

- Wear happens on hits only; a weapon on its last use still finishes the combat round.
- The armory can repair weapons, for up to half price in proportion to wear.
- Stealing the weapon in an enemy's hand needs 4 more Spd.
- A door or gate may only guard optional rooms, never the objective, so a map cannot become
  unwinnable by spending keys.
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

## Unfinished work

1. **The Dark Dragon is a sprite only.** `src/components/greatdragon.tsx` draws a 3×3-tile
   dragon with idle, hit, death and five attacks (Umbral Flame, Rending Claw, Tail Sweep, Wing
   Gale, Dread Roar). It is not a unit. Making it one needs multi-tile occupancy in pathfinding,
   targeting, the AI and the battle view, plus the story the owner said comes later. The attack
   names and notes in `GREAT_DRAGON_ATTACKS` are placeholders.
2. **Dark dragonkin are not on any map** (and there are no light enemies: Aurelie is the last
   light dragon). Fire is in the early chapters, water in chapter 6, earth in chapter 7 and wind
   in chapter 9. A unit's element is read from its breath weapon id
   (`water_breath` gives water); `npm test` checks every breath has one.
3. **Story.** The approved 15-chapter plan is in [docs/story.md](docs/story.md); the owner's
   premise overrides older text. Built: chapters 1-11 and the side chapter "The Drowned Archive"
   (it shows only if all three guards lived; `nextChapter()` in `campaign.ts` skips it
   otherwise). `STORY_FINISHED = false` shows "to be continued" after chapter 11. Next is
   chapter 11 (the rescue at Emberhold; put Aurelie in its `recruits` to bring her back); see the lists in docs/story.md.
   Chapters 5-11 and the side chapter were balanced by bot runs only and need a human play-test.
   **World map:** `ROUTES` in `src/components/WorldMap.tsx` needs one entry per chapter, in
   order (`npm test` checks this). Places after Highmoor stay hidden until the march reaches
   them, and the archive never shows if the side chapter was missed.
4. **Pirates / a sea move type** were mentioned as a future unit; nothing is built.
5. **Art overrides:** the Dark Dragon and the weapon icons cannot be replaced by image files yet.
6. **Not checked in play:** a few frames from the art fixes in `f3e1fad` were not looked at
   in the sprite browser (it is not recorded which ones); worth a pass through `#sprites`. Also opening a door or gate in the browser (the rule is covered by
   `npm test`), the `R` hotkey, save Export (it downloads a file) and import from a file, and an
   enemy thief stealing on screen. Checked in play on 2026-11-26: trade then Cancel stays put,
   `Z` and `T`, loading a slot, armory Repair (cost and 30/30) and Give, durability shown as
   `uses/max`.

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
| Story flags, side-chapter routing, recruits and `awaken` | `src/game/campaign.ts` |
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
- **Dev server:** `.claude/launch.json` has a `dev` entry (Vite on port 5173). It does not
  survive overnight; start it again rather than assuming it is stuck.
- **Seeing one-shot animations:** they finish before a screenshot. In the sprite browser, set
  every `.fr` group to `animation: none` and make only the wanted frame visible.
- **Old saves** from before lockpicks had durability load safely (`picksOf` tolerates the old
  number) but the thief has no lockpicks until one is bought.
- **Rules test:** `test/sim.ts` now holds rule checks for effective damage, stealing from a boss,
  enemy theft and retrieval, opening a door, and breath elements; add new rule checks there. It
  also covers allies, the side chapter route, Vesper's stones and forms, and deployment. Bot
  auto-play is a rough balance probe, not a gate: chapter 6 won 30/30 (all guards saved 12/30),
  the side chapter 8/30, chapter 5 10/30. The bot never seizes, so chapter 7 never ends.
- **Test saves:** a camp save at any chapter can be built with `newCampaign` / `addRecruits` /
  `enterCamp` (bundle with esbuild, print the `SaveData` JSON) and put into
  `localStorage['oathbound-slot-slot3']`, then loaded from the title screen.
- After a build, copy `dist/index.html` to `Oathbound.html` (or use `npm run release`), and run
  `npm run export-art` if sprites changed.
