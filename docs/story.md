# Story notes (developer-facing)

The approved plan for Oathbound's story, agreed with the owner on 2026-11-26. The owner's premise
is the base: anything in the game that disagrees with it gets rewritten. This file is for people
working on the game, not players. Do not copy the **hidden** items below into the manual, the
in-game help or any tooltip.

## Premise

Malrec, the royal chancellor, murders King Aldric's family at the harvest feast and takes the
crown with the Ashen Empire's backing. Prince Kael sees it happen and escapes with Lyra, his
sworn knight and guardian. They win back the kingdom by helping towns and villages along the
way, gathering supporters who choose to follow them.

Beneath Caer Valen sleeps the sealed **Dark Dragon**. Malrec has stolen part of its power and
uses it to bind dragonkin minds; most dragonkin kneel, a few resist and join Kael. To finish
the binding Malrec needs light: **Aurelie**, a light dragonkin raised by the temple city of
Solenne as its living goddess, who does not know what she is. Once strong enough, Malrec turns
on his Imperial backers.

## Outline (about 15 chapters)

| # | Chapter | Story | Joins |
|---|---|---|---|
| 1 | The Burning Road | Opens on the murder and the escape. A village burned by Gorran's raiders | Kael, Lyra, Brann, Seren, Mira |
| 2 | Ironvale Bridge | The bridge town's sons are pressed into the garrison; freeing it | Tomas, Pip |
| 3 | Whispering Wood | The charcoal-burners' wood is hunted by Malrec's men | Rei, Osric (optional) |
| 4 | Siege of Highmoor | Freeing the castle town. Afterwards Sable is found in the vault: she resisted Malrec's call | Ilse |
| 5 | The Ashen Throne | **A defeat.** Malrec reveals the dragon power; survive, then escape the capital | Sable |
| 6 | Saltmere | Port town; bound water dragonkin sink ships. Three green Saltmere guards: save all three for 3,000 gold and the side chapter | Nerys (water) |
| 6s | The Drowned Archive (side chapter) | Only if all three guards lived. Sea caves under Saltmere; the Legion burns the dragon archive | Vesper (mage) |
| 7 | Deepforge | Mining town enslaved to dig toward the Dark Dragon's seal. Vesper (if she joined) finds a raw dragonstone and becomes a Dragon Sage | Garrow (earth) |
| 8 | Solenne | Temple city; defending its goddess from Malrec | Aurelie (light) |
| 9 | Galewatch | Mountain pass; the Sky Guard returns | Kestrel (wind) |
| 10 | Nightfall | **Aurelie is captured**: the Legion rings the camp at Harrow Ford by night. After the battle Malrec comes himself and she gives herself up to free the other dragonkin | |
| 11 | The Emberhold Job | A night heist on the Legion's pay-fortress: walk past the sleeping garrison, rob the pay chests, reach Aurelie's cell. Malrec has flown on to the seal with a little of her light | Aurelie returns |
| 12 | The Pens at Ashmark | Freeing the bound dragonkin penned under the capital's walls: Aurelie's light wakes them to your side, steel or Binder Veska's horn wakes them hostile. Ends with Imperial troops fleeing the capital: Malrec has turned on the Empire | |
| 13 | The Eagle and the Ash | Malrec betrays the Empire. On the King's Mile before the capital's gate the Legion falls on its Imperial allies; General Corvin and his survivors fight in green beside Kael against Marshal Ulmar. Corvin cannot be recruited (owner's ruling). Ends with the Legion called back inside and the King's Gate shut | |
| 14 | (tbd) | Caer Valen retaken; Malrec beaten as a man | |
| 15 | (tbd) | The Dark Dragon: Malrec merges with it (the 3x3 boss). Kael is crowned. A hidden villain ending is planned for a Kael who has a child with each of his three romances: no hint of it anywhere until Kael makes a devastating decision, too late to undo (owner, 2026-12-14; content not written) | |

## New characters

| Name | Kind | One line |
|---|---|---|
| Nerys | Water dragonkin | Quietly guarded Saltmere's fishermen for a century. Dry humour, hates being thanked |
| Garrow | Earth dragonkin | Slow-spoken, immovable. Was made to dig his own kin's prison and refused |
| Kestrel | Wind dragonkin | Restless and quick-mouthed; never lands for long. Befriends Ilse's riders |
| Vesper | Mage, later Dragon Sage | Keeper of the Drowned Archive. Bookish and quietly reckless. Missable: lost for good if any Saltmere guard dies. Starts with no stones; from chapter 7 picks fire, water, earth or wind each time she transforms (light is exclusive to Aurelie, dark to the Dark Dragon), max 3 stones |
| Aurelie | Light dragonkin | Solenne's living goddess: serene in public, sheltered and curious in private. Romance option for Kael |

Malrec's own forces are **the Ashen Legion**, fighting beside Imperial troops.

## Romance (hidden easter egg)

Kael's romance options are Lyra, Mira and Aurelie. **Hidden:** he can reach a romance with up to
two of them. If both of those partners stand next to each other in battle, both lose their bond
bonuses and take -10 hit and -10 avoid (jealousy). This is an easter egg: never explain it to
the player anywhere in the game or the manual.

**Owner's rule (2026-12-14):** reaching the S bond means the couple are sleeping together. This applies to every romance pair (Kael with Lyra, Mira or Aurelie; Rei and Ilse) and is implied, never shown: each S conversation ends with an invitation to a tent and stops there. Keep it at that level: innuendo and a fade to black, nothing explicit. All romance characters are adults (Aurelie is 30, by the owner's ruling; she has been Solenne's goddess for thirty years).

**Owner's rule (2026-12-14): Mira stops being clergy when she bonds with Kael.** Saint Edda's order demands a vow, so at the S bond she leaves it: her class changes from Cleric to Healer (`SUPPORT_CLASS` in `supports.ts`, applied in the camp's `finishConvo`). She keeps her staves, gains tomes, +3 Str and a Fire tome. As a Healer she is drawn without her hood and titled "Healer, formerly of Saint Edda" (`byClass` on her entry in `characters.ts`, read by `lookFor`, `lookById` and `titleFor`). The title-screen codex has no campaign, so it still shows the Cleric; her profile's appearance text still mentions the hood.

**Planned by the owner, not built:** options to promote units to stronger classes, and perhaps to convert them to different ones. The Healer change above is a one-off until that system exists; fold it in then.

## Built so far

- The hidden romance rule: `ROMANCE_LIMIT` in `src/game/campaign.ts` (Kael: 3) and `jealous()` in `src/game/combat.ts`. When a further romance is blocked, the camp shows the ordinary "already holds an S bond" message, and the forecast never shows the penalty. The epilogue has a special entry when Kael holds two romances.
- Nerys, Garrow, Kestrel and Aurelie: looks, builds, templates, profiles, endings, and bonds (Kael and Aurelie romance; Aurelie and Mira; Sable and Garrow; Ilse and Kestrel). They are in `LATER_IDS`: shown in the sprite browser and model sheet and placeable in challenge mode, but kept out of the title-screen codex until their chapters exist. None of them is recruited by any chapter yet.

- Chapters 6 (Saltmere) and 7 (Deepforge), with bosses Commodore Hesk and Overseer Druss and bound water and earth dragonkin. Nerys and Garrow join and are in the codex.
- Green allies (`allies` on a chapter, team `ally`, an Ally phase between player and enemy), the Saltmere reward and flag, side chapters (`requires`), the side chapter The Drowned Archive, tomes (Fire, Thunder, Blizzard), the Mage and Dragon Sage classes, and Vesper (in `LATER_IDS`, so kept out of the codex as a secret).
- Chapter 8 (Solenne): hold the temple for eight turns against Inquisitor Sarne's Legion. Aurelie joins at the start, must be deployed, and the battle is lost if she falls (`protect` on the chapter). She is in the codex now.
- Chapter 9 (Galewatch): defeat Wing-Marshal Kyre at the watchtower. Kestrel joins at the start and is in the codex; bound wind dragonkin are the enemy. Two green Sky Guard riders hold the east ledge (no reward attached). Only Vesper is still in `LATER_IDS`.
- Chapter 10 (Nightfall): hold the camp for seven turns; Sarne leads the attack. Aurelie must be deployed and must not fall. Winning still loses her: `captures: ['aurelie']` on the chapter moves her from the roster to `Campaign.captive`, and `addRecruits` brings the same unit back when a later chapter lists her in `recruits` (chapter 11 should). Owner's rule: she returns levelled up to the army's average level if she fell behind it (`caughtUp` in `campaign.ts`, ordinary level-up rolls).
- Chapter 11 (The Emberhold Job): seize the cell with Kael. Nine of the ten enemies are `asleep` and wake only when fought near; the alarm is the turn 5 and 8 waves. The cell is behind a locked door at the end of Brakk's corridor (owner's fix, 2026-12-14, after a play-test seized on turn 5 with no fight). Brakk holds no key. The four sleepers in the two guardrooms do (the guardrooms open onto the hall only), and so do all five reinforcements: nine keys for the seven other locks (five chests, two treasury doors), so spending keys can never strand the cell; `npm test` checks the count, that every wave brings a key, and that no key starts within 12 tiles of the door. A thief's lockpick or a key carried over from an earlier chapter skips the detour. Shortest line with keys only: riders reach a guardroom on turn 3, the key comes back on turn 4 or 5, so the seize usually lands on turns 5 to 7, after the alarm. `frees: ['aurelie']` brings her back from `Campaign.captive` on victory, levelled to the army. The closing scene has two versions of the reunion, chosen by `when: 'bond:aurelie|kael'` (S bond) and its `!` form, and one line each for Lyra and Mira if they hold an S bond with Kael. A camp scene that night (`night` on the chapter, shown after `post` only if a line survives its `when`) plays for the Kael and Aurelie S bond: the rescue night, ending when the lamp goes out.
- Hidden camp scenes (`NIGHT_SCENES` in `supports.ts`, one per romance, heavy on innuendo, implied only): in any chapter's camp, ask the S-bond partner to walk with Kael, and nobody else (Ilse and Rei together for theirs), and go to the unmarked spot behind the merchant's wagon (top right, `SECRET` in `CampWorld.tsx`). The prompt appears only then. Free and repeatable. Like the two-romance easter egg, never mention it in game text or the manual.
- Hidden children (`CHILDREN` in `characters.ts`, `visitNight` in `campaign.ts`): one visit per couple per camp night counts. On a number rolled once per couple, 3 to 10, a portal opens after the scene and their grown child joins at the army's level: Elowen (Kael and Aurelie), Rowan (Kael and Lyra), Edda (Kael and Mira), Wren (Ilse and Rei). The child takes one parent's current class, kit and growths (chosen at random; never the Valen Rapier, never `isLord`) and the other parent's hair colour. One child per couple, ever; Kael gets one per S bond he holds. A child can bond up to S with anyone not related to them (not their parents, not a half-sibling: so Wren can with Kael's three, who cannot with each other), using shared template conversations (`CHILD_TALK`, `CHILD_REPLY` in `supports.ts`). Children are in no codex list, the sprite browser or the art export. A couple can go once a night (the prompt then stays away until the next camp); different couples can each go the same night. Elowen is a half dragon: horns whichever class she takes (owner's ruling; whether that should change her dragon form is not decided).
- Chapter 12 (The Pens at Ashmark): defeat Binder Veska (a holding mage on the north fort); Aurelie protected. Six `asleep` dragonkin in four pens. `wakes: 'aurelie'` turns any within `WAKE_LIGHT` (3) of her into aggressive green allies when the player's turn begins; a fight within four tiles wakes them hostile; the turn-6 wave is the horn (the general alarm rule wakes every sleeper as a guard). *How the dragonkin are freed was my choice: the owner had not ruled on it.* Unmeasured by the bot and unplayed.
- Chapter 13 (The Eagle and the Ash): defeat Marshal Ulmar (a mounted boss holding the mouth of the King's Gate, a knight in front of him and an archer beside him); Aurelie protected. Owner's rulings: the Imperial general is not recruitable and fights as a green ally; there is no third hostile side. Everything else here was a session's choice. Five green Imperials (`allies`): General Corvin, a level 18 knight who holds the toll-house fort with one vulnerary, a soldier and an archer holding beside him, and two cavaliers on `guard`. `allyReward: { gold: 4000, flag: 'corvin_lives', only: 'corvin' }`: the new `only` field makes `alliesSaved` ask only whether the ally with that `lookId` is alive, so his soldiers may die. Losing him does not lose the battle; the flag only picks the closing scene (he keeps the road behind the army and pays the war chest, or his captains carry him home). Two **dark dragonkin** ("Hollow Dragonkin", `dark_breath`) guard the gate: the first on any map. The story's reason Aurelie cannot wake them: they are not bound but emptied, filled with the Dark Dragon's shadow. The freed dragonkin from Ashmark are kept behind the wagons (Malrec's voice could take them again), so they are not on the map. Waves: two wyverns on turn 4, a cavalier and a bound earth dragonkin (Stone Breath breaks Corvin's armour) on turn 7. Malrec speaks from the wall in both scenes and does not fight. New names: Corvin, Ulmar, the King's Mile, the King's Gate, Imperial Regular, Hollow Dragonkin. Bot (`CH=13`), wins of 30 at LV 13 / 15 / 17: 13 / 22 / 27, with Corvin alive in 10 / 19 / 23 of those wins; most of the rest ran out the bot's 20 turns rather than lost. Seen in a browser: the march, the opening scene, Formation and the first Ally phase. The battle has not been played through and the closing scene has not been seen on screen.

## Still to build

- Chapters 14 and 15 (chapter 13 ends at the shut King's Gate with Malrec inside) (there are no light enemy dragonkin: Aurelie is the last light dragon).
- The Dark Dragon as a 3x3 unit before chapter 15.
- Optional: pirates and a sea movement type around Saltmere.
