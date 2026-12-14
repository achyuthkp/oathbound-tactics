/**
 * Character design profiles. Every named character is in their 30s: veterans of the
 * border war ten years ago, which is the shared history behind most of the cast.
 */
import { CHILDREN } from './characters';
export interface Profile {
  id: string;
  name: string;
  title: string;
  age: string;
  classId: string;
  height: string;
  origin: string;
  personality: string;
  appearance: string;
  combat: string;
  likes: string;
  dislikes: string;
  quote: string;
  design: string;
  side: 'ally' | 'enemy' | 'archetype';
}

export const PROFILES: Record<string, Profile> = {
  kael: {
    id: 'kael', name: 'Kael Valen', title: 'Heir of House Valen', age: '31', classId: 'lord', height: '180 cm', side: 'ally',
    origin: 'Second son of King Aldric. He became heir when his brother died in the border war, then spent his twenties as a garrison captain on the northern frontier. Recalled for the harvest feast, he watched the chancellor\'s men murder his father, mother and sister, and escaped only because Lyra cut a way out.',
    personality: 'Dry-humoured, stubborn and quietly guilty that he lived when they did not. Listens more than he talks, then decides fast. Treats his companions as equals, which unsettles the knights.',
    appearance: 'Untamed dark-brown hair, a week of stubble and a healed scar through the left eyebrow. Valen-blue coat with gold trim and a navy field cape that has seen better years.',
    combat: 'Footwork duelist with the Valen Rapier. Light, accurate and fast enough to strike twice. He is the one unit that must not fall.',
    likes: 'Early mornings, old maps, plain bread.',
    dislikes: 'Ceremony, and being protected.',
    quote: 'A crown is just a promise with a weight to it.',
    design: 'The cape gives him a strong triangular silhouette that reads at map scale. Blue and gold anchor the player palette. Idle: weight on the back foot, blade held forward and low.',
  },
  lyra: {
    id: 'lyra', name: 'Lyra Ashford', title: 'Sworn Knight', age: '32', classId: 'cavalier', height: '175 cm', side: 'ally',
    origin: 'Daughter of the royal stablemaster. She grew up beside Kael, beat him in five childhood tourneys, and took her knight\'s oath to his father at sixteen.',
    personality: 'Blunt, loud when she laughs, fiercely protective and secretly sentimental. Has no patience for courtiers or for waiting.',
    appearance: 'Long copper-red hair, freckles, a crimson tabard over light mail. Rides Ember, a chestnut warhorse with a black mane.',
    combat: 'Mounted lancer who can swap between sword and lance to win the weapon triangle. Covers huge distances, but forests slow her and mountains stop her.',
    likes: 'Horses, dawn sparring, sour apples.',
    dislikes: 'Idle waiting, flattery.',
    quote: 'Point me at the problem, my lord.',
    design: 'The horse makes her the widest silhouette in the party. Red against Kael\'s blue keeps the two leads distinct side by side. The horse\'s legs gallop during every charge.',
  },
  brann: {
    id: 'brann', name: 'Brann Holt', title: 'Sellsword', age: '38', classId: 'fighter', height: '191 cm', side: 'ally',
    origin: 'Dunmarch-born. Twenty years of contracts across three kingdoms. Every coin he earns goes south to his widowed sister and her three children.',
    personality: 'Gruff, frugal and allergic to speeches. Plays the greedy mercenary so nobody notices how soft he is with children and wounded people.',
    appearance: 'The broadest frame in the company. Thick brown beard, weathered skin, a sleeveless leather jerkin and forearms crossed with old scars.',
    combat: 'Overhead axe chops that hit harder than anyone else. Slow and easy to hit, so he leans on a large health pool. Shreds lance users.',
    likes: 'Honest pay, thick stew, his sister\'s letters.',
    dislikes: 'Nobles who don\'t pay, boats.',
    quote: 'Everyone counts something.',
    design: 'A heavyweight silhouette with bare arms. His attack is the longest wind-up in the game, sold with a full-body lean into the chop.',
  },
  seren: {
    id: 'seren', name: 'Seren Vale', title: 'Hunter of the Vale', age: '33', classId: 'archer', height: '168 cm', side: 'ally',
    origin: 'The unofficial guardian of a hill village since her father\'s death. She has tracked deer, wolves and bandits through the same woods for twenty years.',
    personality: 'Sharp-tongued, patient and practical. Says little, notices everything, and keeps a running count of every arrow she has ever wasted.',
    appearance: 'Dark green hair tied back in a tail, olive hunting leathers, a short hood, and a quiver of grey-fletched arrows on her back.',
    combat: 'Shoots from one or two tiles away, so melee units can\'t answer her at range. Arrows deal double might to flying units.',
    likes: 'Quiet, honey cakes, fresh tracks.',
    dislikes: 'Wasted arrows, loud men (Brann excepted).',
    quote: 'Breathe out. Then loose.',
    design: 'Lean and vertical, the quiver breaking her outline from behind. Her attack is a full draw and release, followed by a visible arrow crossing the stage.',
  },
  mira: {
    id: 'mira', name: 'Mira Edda', title: 'Cleric of Saint Edda', age: '30', classId: 'cleric', height: '163 cm', side: 'ally',
    origin: 'Twelve years in the cloister of Saint Edda, two of them as a field healer in the border war. She left the cloister when the wounded stopped being brought to her.',
    personality: 'Warm until someone is hurt, then entirely in command. Scolds her patients, sings hymns off-key and laughs at Kael\'s jokes only when he isn\'t looking.',
    appearance: 'Pale blonde hair, kept under a white hood for as long as she wears her order\'s vows; ivory robes with a blue hem, a simple oak staff with a pale crystal.',
    combat: 'Cannot attack. Heals an adjacent ally each turn and must be kept behind the line.',
    likes: 'Herb gardens, hymns, quiet mornings.',
    dislikes: 'Stubborn patients, cruelty.',
    quote: 'Hold still. This will only hurt the first time.',
    design: 'A long robe gives her a soft bell silhouette, the only one without visible legs. Her action raises the staff overhead while the crystal glows.',
  },
  tomas: {
    id: 'tomas', name: 'Tomas of Brenmoor', title: 'Knight of Brenmoor', age: '39', classId: 'knight', height: '186 cm', side: 'ally',
    origin: 'Served Kael\'s father for fifteen years, was pressed into Imperial service when Brenmoor surrendered, and broke ranks at Ironvale Bridge.',
    personality: 'Steady, formal and quietly ashamed of the year he wore the Empire\'s colours. Tells terrible jokes with a perfectly straight face.',
    appearance: 'Grey-streaked hair under an open helm with a blue plume, a square stubbled jaw, full plate with a Valen-blue tabard.',
    combat: 'The party\'s wall. Very high defense and low speed, four tiles of movement. Holds chokepoints and soaks hits for everyone else.',
    likes: 'Polished armour, routine, a good pipe.',
    dislikes: 'Bridges, these days.',
    quote: 'A shield is a promise, too.',
    design: 'Pauldrons widen the shoulders into a blocky silhouette. His lance thrust is short and heavy rather than fast.',
  },
  rei: {
    id: 'rei', name: 'Rei Kasane', title: 'Wandering Blade', age: '34', classId: 'myrmidon', height: '170 cm', side: 'ally',
    origin: 'Senior student of an eastern hill sword school. When the Empire burned her master\'s school she started hunting the unit responsible, one soldier at a time.',
    personality: 'Laconic, precise and impatient with wasted motion, including wasted words. Her warmth comes out in actions, rarely in speech.',
    appearance: 'Black hair in a high ponytail, a violet fighting gi with a silver sash, and a Killing Edge worn at the hip.',
    combat: 'The fastest unit in the party. Almost always strikes twice and has a high critical rate. Fragile if she gets caught.',
    likes: 'Whetstones, plum tea, silence.',
    dislikes: 'Heights, bragging.',
    quote: 'One clean cut is worth ten wild ones.',
    design: 'The ponytail trails her movement and the diagonal sash reads clearly at small sizes. Her slash is the snappiest swing in the game.',
  },
  ilse: {
    id: 'ilse', name: 'Ilse Marrow', title: 'Highmoor Sky Guard', age: '35', classId: 'skyknight', height: '172 cm', side: 'ally',
    origin: 'Last rider of the Highmoor Sky Guard. When the castle fell, her wing scattered and she spent months raiding Imperial patrols alone from the clouds.',
    personality: 'Cheerful, reckless and loud, with a lot of grief tucked behind the jokes. Trusts her pegasus Gale more than most people.',
    appearance: 'Pale blue hair pinned in a bun, white-and-blue light armour, riding Gale, a white pegasus with a frost-blue mane.',
    combat: 'Flies over water, mountains and forests. Strikes isolated targets, but bows deal double damage to her and she gains no terrain bonus.',
    likes: 'Storm clouds, apples for Gale, racing.',
    dislikes: 'Archers, being grounded.',
    quote: 'The sky doesn\'t care whose banner is flying. I do.',
    design: 'Wings flap continuously and the whole model hovers, so she always reads as airborne. The pale palette stands out against the darker cast.',
  },
  vesper: {
    id: 'vesper', name: 'Vesper', title: 'Keeper of the Drowned Archive', age: '26', classId: 'mage', height: '168 cm', side: 'ally',
    origin: 'The last keeper of the archive in the sea caves under Saltmere, where the old kingdom kept everything it knew about dragons. The Ashen Legion came to burn it. At Deepforge she learns that a dragonstone answers her, and that she can make it into almost any dragon she likes. Light is beyond her.',
    personality: 'Precise, bookish and quietly reckless. Asks questions nobody wants to answer, and writes the answers down.',
    appearance: 'Plum hair tied back with a quill through it, ink-stained violet robes, freckles, sea-green eyes, a satchel of tomes.',
    combat: 'Casts Fire, Thunder and Blizzard at one or two tiles, outside the weapon triangle. From chapter 7 a Dragon Sage: each dragonstone becomes whichever dragon the fight needs. Carries at most three stones.',
    likes: 'Footnotes, rainstorms, being right about dragons.',
    dislikes: 'Fire near books, people who skim.',
    quote: 'Every dragon in the archive is a chapter. I intend to read them all.',
    design: 'Violet against the cast\'s blues and reds, so the only magic user reads at a glance. In dragon form she takes the chosen element\'s colours.',
  },
  gorran: {
    id: 'gorran', name: 'Gorran', title: 'Brigand Chief', age: '37', classId: 'brigand', height: '188 cm', side: 'enemy',
    origin: 'A deserter from the border war who turned raider. He sells villages, roads and rumours to whoever pays, lately Malrec.',
    personality: 'Cheerful in the way of a man who has never been punished for anything. Cowardly when cornered.',
    appearance: 'Shaggy black hair and beard, a red sash over patched leathers, a notched steel axe.',
    combat: 'Holds the fort in Chapter 1. Hits hard but is clumsy, and swords have the advantage against him.',
    likes: 'Easy marks.', dislikes: 'Fair fights.',
    quote: 'Coin\'s coin, princeling.',
    design: 'A darker, rougher echo of Brann, deliberately: what a sellsword becomes without anyone to send the money to.',
  },
  varn: {
    id: 'varn', name: 'Captain Varn', title: 'Imperial Captain', age: '36', classId: 'soldier', height: '183 cm', side: 'enemy',
    origin: 'Aldmere-born career officer who chose the winning side the night Malrec took the crown. Holds Ironvale for him with Imperial support. Commanded Tomas for a year.',
    personality: 'Pragmatic and contemptuous of sentiment. Believes loyalty is something you rent.',
    appearance: 'Closed helm with a red plume, crimson Imperial tabard over plate, a steel lance.',
    combat: 'Holds the east-bank fort at Ironvale. Lances punish sword users; bring axes.',
    likes: 'Order, promotion.', dislikes: 'Deserters.',
    quote: 'We are King Malrec\'s knights now. Or we are corpses.',
    design: 'Palette-swapped mirror of Tomas\'s armour in Imperial red, to make the defection read visually.',
  },
  morwen: {
    id: 'morwen', name: 'Lady Morwen', title: 'Warden of Highmoor', age: '34', classId: 'myrmidon', height: '174 cm', side: 'enemy',
    origin: 'An Imperial duelist lent to Malrec and rewarded with Highmoor after it fell. She has never lost a formal duel and considers sieges beneath her. Her men dig beneath the keep on Malrec\'s orders.',
    personality: 'Cold, theatrical and very patient. Enjoys making her enemies come to her.',
    appearance: 'Long black hair, a plum duelling coat with a crimson cape, and a Killing Edge.',
    combat: 'Never leaves the throne. Fast and crit-heavy; lances and high defense blunt her.',
    likes: 'Ceremony, ultimatums.', dislikes: 'Being hurried.',
    quote: 'Highmoor will make a fine tomb.',
    design: 'Same swordmaster frame as Rei, dressed in court colours: the two are meant to feel like a mirror match.',
  },
  malrec: {
    id: 'malrec', name: 'Malrec', title: 'The Usurper King', age: '39', classId: 'ashlord', height: '185 cm', side: 'enemy',
    origin: 'Royal chancellor of Aldmere for eight years. He murdered King Aldric\'s family at the harvest feast and took the crown, with the Ashen Empire\'s spears to hold it. He has stolen part of the power of the Dark Dragon sealed beneath Caer Valen, and with it he binds the minds of dragonkin.',
    personality: 'Calm, articulate and certain he is the only adult in the room. Thinks of Aldmere\'s old kings as dreamers.',
    appearance: 'Prematurely silver hair swept back, a thin scar over one brow, an iron crown, a black coat over armour with an ember-red cape.',
    combat: 'The story\'s final enemy. Very high stats and the Ashen Blade. In the throne room at Caer Valen he does not fight: he looses the bound dragonkin and leaves.',
    likes: 'Order, silence, being right.', dislikes: 'Songs.',
    quote: 'I ended a dynasty of dreamers.',
    design: 'Black and ember against Kael\'s blue and gold. The crown is the only gold on any enemy, so he reads as a usurper at a glance.',
  },
  hesk: {
    id: 'hesk', name: 'Commodore Hesk', title: 'Commodore of the Ashen Legion', age: '44', classId: 'wyvern', height: '180 cm', side: 'enemy',
    origin: 'A smuggler Malrec made an admiral. He holds Saltmere\'s harbour for the Legion and ships Deepforge\'s iron down the coast.',
    personality: 'Loud, superstitious and quick to blame the sea for his own mistakes.',
    appearance: 'Weathered face, salt-stiff leathers in Legion black and ember, a steel axe and a scarred red wyvern.',
    combat: 'Holds the harbour fort in Chapter 6. A flier: bows and wind breath bring him down.',
    likes: 'Fair winds, other people\'s cargo.', dislikes: 'Things under the water.',
    quote: 'If the sea-witch surfaces again, I want her on a chain.',
    design: 'The Legion\'s black and ember rather than Imperial red, so Malrec\'s own men read apart from the Empire\'s.',
  },
  sarne: {
    id: 'sarne', name: 'Inquisitor Sarne', title: 'Inquisitor of the Ashen Legion', age: '38', classId: 'mage', height: '172 cm', side: 'enemy',
    origin: 'A court scholar who read the sealed histories for Malrec and found him the Dark Dragon. Now hunts the last light dragon for him.',
    personality: 'Courteous, patient and entirely without pity. Treats a burning city as a line in a ledger.',
    appearance: 'Ash-white hair worn long, a Legion robe in black and ember, violet eyes that have read too much.',
    combat: 'Arrives on turn 3 of Chapter 8 with thunder and blizzard tomes. Strikes from two tiles; close in on her quickly.',
    likes: 'Old books, exact words.', dislikes: 'Faith. Loose ends.',
    quote: 'The king is patient, and light is not easy to hide.',
    design: 'The only Legion officer in a robe: Malrec\'s mind where Hesk and Druss are his hands.',
  },
  kyre: {
    id: 'kyre', name: 'Wing-Marshal Kyre', title: 'Wing-Marshal of the Ashen Legion', age: '41', classId: 'wyvern', height: '176 cm', side: 'enemy',
    origin: 'Led the wyvern wing that broke the Sky Guard over Highmoor, and was given their watchtower at Galewatch as her prize.',
    personality: 'Cold, exact and proud of her riders. Respects the Sky Guard as a hunter respects game.',
    appearance: 'Cropped black hair, a scar across the brow, Legion flying leathers in black and ember, on a slate-grey wyvern.',
    combat: 'Holds the watchtower in Chapter 9 with a silver axe. A flier: bows and Gale Breath deal double damage to her.',
    likes: 'Clear skies, clean formations.', dislikes: 'Pegasi. Unfinished work.',
    quote: 'Keep the wyverns high until the wind has done its work.',
    design: 'Hesk\'s silhouette in the air, but leaner and darker: the Legion\'s answer to Ilse.',
  },
  veska: {
    id: 'veska', name: 'Binder Veska', title: 'Binder of Ashmark', age: '47', classId: 'mage', height: '169 cm', side: 'enemy',
    origin: 'A court scholar who studied the seal under Caer Valen for twenty years, and was the first to understand what Malrec had stolen from it.',
    personality: 'Tidy, incurious about suffering, proud of her record. Calls the bound dragonkin "the stock".',
    appearance: 'White hair slicked back, black Legion robes with a violet stole, and the binding horn on a chain at her hip.',
    combat: 'Holds the north rampart in Chapter 12 with thunder magic that reaches two tiles. On turn 6 her horn wakes every dragonkin still bound.',
    likes: 'Order, ledgers of names, silence in the pens.', dislikes: 'Anything that wakes on its own.',
    quote: 'Wake the lot and point them at it.',
    design: 'A thin dark figure high on the map: the keeper of the horn, not a fighter.',
  },
  brakk: {
    id: 'brakk', name: 'Castellan Brakk', title: 'Castellan of Emberhold', age: '56', classId: 'knight', height: '183 cm', side: 'enemy',
    origin: 'Thirty years a quartermaster, given Emberhold and the Legion\'s pay chests because he has never once lost a coin of either.',
    personality: 'Careful, tired and incurious. Guards a goddess exactly as he guards a ledger.',
    appearance: 'Grey cropped hair and stubble, Legion plate in black and ember that has been let out twice.',
    combat: 'Stands in front of the cell in Chapter 11 with a silver lance and does not move. Hammers and magic get through his armour.',
    likes: 'A balanced ledger, a quiet night.', dislikes: 'Payday. Surprises.',
    quote: 'Somebody count that pay chest again.',
    design: 'The broadest Legion silhouette, planted like a door. He is the lock on the last room.',
  },
  corvin: {
    id: 'corvin', name: 'General Corvin', title: 'General of the Ashen Empire', age: '58', classId: 'knight', height: '181 cm', side: 'ally',
    origin: 'Forty years a soldier of the Eagle. Sent to Aldmere to hold the usurper\'s crown on, and wrote home in the first month that the chancellor would turn on them. Nobody answered.',
    personality: 'Blunt, exact and without illusions. Despises Malrec, respects competence wherever he finds it, and thanks nobody.',
    appearance: 'White hair combed straight back, a sabre scar, and Imperial plate under a bone-white surcoat with the gold eagle.',
    combat: 'Fights in green in Chapter 13: holds the toll-house with a silver lance and does not leave it. Never joins the army. Stone Breath and hammers break his armour.',
    likes: 'Good order, short reports, a kept bargain.', dislikes: 'Chancellors. Being proved right too late.',
    quote: 'If a man in black offers you terms, kill him while he is still talking.',
    design: 'Bone white and gold where every other Imperial is crimson, so the green side reads at a glance. Brakk\'s frame with a straighter back.',
  },
  ulmar: {
    id: 'ulmar', name: 'Marshal Ulmar', title: 'Marshal of the Ashen Legion', age: '45', classId: 'cavalier', height: '184 cm', side: 'enemy',
    origin: 'Malrec\'s field commander since the feast. Rode beside the Imperial general for the whole war, and gave the order to cut his army down the hour the king said so.',
    personality: 'Cheerful, obedient and entirely without loyalty to anyone but the man who pays him. Calls the hollow dragonkin "the hounds".',
    appearance: 'Dark red hair tied back, a scar, ember eyes, black Legion harness and an ember cape, on a black charger.',
    combat: 'Holds the mouth of the King\'s Gate in Chapter 13 with a silver sword and a silver lance. A rider: Ridersbane deals double damage to him.',
    likes: 'A clean ambush, other people\'s banners.', dislikes: 'Allies. Paperwork.',
    quote: 'Eagles first, then the boy.',
    design: 'Malrec\'s colours on a horseman: the cape and ember eyes echo the king he answers to.',
  },
  druss: {
    id: 'druss', name: 'Overseer Druss', title: 'Overseer of Deepforge', age: '51', classId: 'knight', height: '178 cm', side: 'enemy',
    origin: 'A mine foreman who sold his own town to Malrec for a title. He drives Deepforge\'s miners to dig east toward the Dark Dragon\'s seal.',
    personality: 'Petty, greedy and careful never to be anywhere dangerous.',
    appearance: 'A closed helm, soot-black plate with ember trim, a silver lance he has never had to use.',
    combat: 'Sits in the lift-hall chair in Chapter 7. Armoured: hammers and stone breath break him.',
    likes: 'Quotas, bonuses.', dislikes: 'Daylight, complaints.',
    quote: 'The king wants his tunnel, and I want my bonus.',
    design: 'A Legion knight in soot black, the same armour template as Varn so the Legion reads as one force.',
  },
};

/** Generic enemy types, shown for nameless units. */
PROFILES.pip = {
  id: 'pip', name: 'Pip Marlowe', title: 'Lockpick of Dunmarch', age: '30', classId: 'thief', height: '163 cm', side: 'ally',
  origin: 'Grew up in the Dunmarch rookeries opening doors for people who did not own them. Was in Varn\'s stockade for exactly that when the bridge fell, and decided the winning side had better locks to practise on.',
  personality: 'Quick, cheerful and entirely unembarrassed. Returns most of what gets borrowed.',
  appearance: 'Small and wiry under a moss-green hooded cloak, a cloth mask pulled up over the nose, and a belt hung with picks and pouches.',
  combat: 'Fast and frail. Steals weapons and vulneraries from any adjacent enemy that is not quicker, and opens chests, doors and gates with lockpicks, no key needed.',
  likes: 'Complicated locks, other people\'s lunches.', dislikes: 'Dogs. Honest work before noon.',
  quote: 'I didn\'t take it. I relocated it. To me.',
  design: 'A utility unit: weak in a straight fight, but disarming a dangerous enemy before the knights arrive changes the whole engagement.',
};
PROFILES.sable = {
  id: 'sable', name: 'Sable', title: 'Last of the Dragonkin', age: 'Looks 30', classId: 'manakete', height: '170 cm', side: 'ally',
  origin: 'One of the dragonkin who slept under Highmoor long before there was a kingdom on top of it. Morwen\'s diggers woke her on Malrec\'s orders so that he could bind her. She heard his call and refused it, and joins Kael after Highmoor falls. She has not decided what she thinks of the present century.',
  personality: 'Courteous, remote and very old. Treats the war as weather. Fiercely protective of the few people she has bothered to learn the names of.',
  appearance: 'Violet-black hair, two small curved horns, pale skin, and a dark robe. She carries her dragonstone in her hand like a lantern.',
  combat: 'Cannot fight in human form. Spending a dragonstone makes her a violet dragon for three turns, with far higher strength and defence and fire breath that reaches two tiles.',
  likes: 'High places, silence, warm stone.', dislikes: 'Being woken. Being ridden.',
  quote: 'I was old when your first king was a rumour. Do try to keep up.',
  design: 'A limited resource: three dragonstones a battle is nine turns of the strongest unit in the army, and a liability the rest of the time.',
};
PROFILES.osric = {
  id: 'osric', name: 'Osric Hale', title: 'Woodward of the Whispering Wood', age: '39', classId: 'soldier', height: '184 cm', side: 'ally',
  origin: 'A sergeant of the old royal levy who took a woodward\'s post after the border war and has kept the Whispering Wood for twelve years. He only joins if someone knocks on his door.',
  personality: 'Dry, unhurried, and allergic to speeches. Counts everything: paces, arrows, the days since he last had to kill anyone.',
  appearance: 'Greying cropped hair, a scar through one brow, and his old levy breastplate worn over forester\'s green.',
  combat: 'A steady lance on foot. No mount, no tricks; he holds a line and is hard to move off it.',
  likes: 'Split oak, quiet mornings, a well-kept edge.', dislikes: 'Banners, and the men who wave them.',
  quote: 'Twelve years I kept this wood. Suppose I can keep you lot alive for a few weeks.',
  design: 'The only companion who is not met in the story: he waits in a house on the edge of the Chapter 3 map and is missed entirely if no one visits.',
};

PROFILES.nerys = {
  id: 'nerys', name: 'Nerys', title: 'Warden of Saltmere', age: 'Looks 28', classId: 'manakete', height: '172 cm', side: 'ally',
  origin: 'A water dragonkin who has guarded Saltmere\'s fishing fleet for a century without the town ever learning her name. When Malrec\'s call came she held on by staying in the cold deep water, where his voice is faint.',
  personality: 'Dry, private and allergic to gratitude. Shows affection by fixing things nobody asked her to fix.',
  appearance: 'Sea-blue hair worn loose, small pale horns, and a deep-blue robe that is always a little damp at the hem.',
  combat: 'Cannot fight in human form. As a water dragon her Tide Breath reaches two tiles and almost never misses, though it hits less hard than fire.',
  likes: 'Cold water, quiet harbours, salted fish.', dislikes: 'Being thanked. Shallow water.',
  quote: 'Don\'t thank me. Just stop sinking.',
  design: 'Cool blues beside Sable\'s violet. The accurate dragon: lower might, very high hit.',
};
PROFILES.garrow = {
  id: 'garrow', name: 'Garrow', title: 'Stone-Keeper of Deepforge', age: 'Looks 45', classId: 'manakete', height: '196 cm', side: 'ally',
  origin: 'An earth dragonkin who lived under the Deepforge hills before there were miners in them. Bound by Malrec and made to dig toward the Dark Dragon\'s seal, he worked for a year before he found the will to put the pick down.',
  personality: 'Slow to speak, slower to anger, impossible to move once decided. Carries the guilt of every tunnel he dug.',
  appearance: 'The broadest of the dragonkin: weathered brown skin, earth-brown hair and beard, short horns like chipped stone, and a miner\'s leather apron.',
  combat: 'Cannot fight in human form. As an earth dragon his Stone Breath hits harder than any other breath and breaks armour, but reaches only one tile.',
  likes: 'Warm stone, honest work, long silences.', dislikes: 'Tunnels. Being hurried.',
  quote: 'I dug for him for a year. I\'ll spend the rest of my life filling it in.',
  design: 'A heavy, grounded silhouette among the dragonkin. Short range and huge damage: he has to be walked into position.',
};
PROFILES.kestrel = {
  id: 'kestrel', name: 'Kestrel', title: 'Sky-Born of Galewatch', age: 'Looks 25', classId: 'manakete', height: '168 cm', side: 'ally',
  origin: 'A wind dragonkin from the peaks above Galewatch who spent decades flying behind the Sky Guard\'s formations for fun. Malrec\'s voice cannot reach far above the clouds, so Kestrel simply refused to come down.',
  personality: 'Restless, talkative and allergic to standing still. Jokes through fear. Fiercely loyal to anyone who can keep up.',
  appearance: 'Pale mint hair blown permanently sideways, swept-back horns, and light green flying leathers.',
  combat: 'Cannot fight in human form. As a wind dragon the Gale Breath reaches three tiles and is deadly to fliers, but hits lighter than the others.',
  likes: 'Storms, races, Ilse\'s formations.', dislikes: 'Ceilings. Waiting.',
  quote: 'Keep up or get out of my sky.',
  design: 'Light and quick-looking; the hair and horns lean back as if always in a headwind.',
};
PROFILES.aurelie = {
  id: 'aurelie', name: 'Aurelie', title: 'Goddess of Solenne', age: '30', classId: 'manakete', height: '165 cm', side: 'ally',
  origin: 'A light dragonkin found as an infant on the temple steps of Solenne and raised as its living goddess. Nobody in Solenne knew what she was, Aurelie least of all. Malrec wants her light to complete his hold over the dragonkin.',
  personality: 'Serene in public, endlessly curious in private. Has never been allowed to be bad at anything, and finds it thrilling.',
  appearance: 'Pale gold hair to the waist, small ivory horns, and a white and gold temple robe she keeps trying to swap for something practical.',
  combat: 'Cannot fight in human form. As a light dragon her Radiant Breath reaches two tiles and hits hard and true.',
  likes: 'Bread, questions, being called by her name.', dislikes: 'Kneeling. Being kept safe.',
  quote: 'Please stop kneeling. I\'d much rather you passed the bread.',
  design: 'White and gold, the brightest figure in the cast. In dragon form she is the light dragon.',
};

export const ARCHETYPES: Record<string, Profile> = Object.fromEntries(([
  ['brigand', 'Ashen Brigand', 'Raiders paid in Malrec\'s coin to hunt the prince. Mostly deserters and desperate farmers.', 'Axes. Strong and inaccurate; swords beat them. They carry torches, and they are the only enemies who burn houses.'],
  ['fighter', 'Imperial Axeman', 'Shock infantry recruited from the Empire\'s mining provinces.', 'Heavy axes. They break lance lines.'],
  ['soldier', 'Imperial Soldier', 'The backbone of the Ashen Legion: conscripts in red tabards, many of them Aldmere-born.', 'Lances. Dangerous to sword users.'],
  ['knight', 'Imperial Knight', 'Armoured veterans who hold gates and bridges.', 'Very high defense, slow. Use axes or forged weapons.'],
  ['myrmidon', 'Ashen Blade', 'Duelists from the Empire\'s fencing schools, lent to Malrec.', 'Fast swords with high critical rates.'],
  ['archer', 'Imperial Archer', 'Tower garrison bowmen.', 'Range 1–2. Keep fliers away from them.'],
  ['cavalier', 'Imperial Cavalier', 'Mounted raiders who run down stragglers.', 'Swords and lances, high movement.'],
  ['thief', 'Ashen Cutpurse', 'Camp followers who slip into a castle ahead of the army for whatever is not nailed down.', 'They head straight for the treasure chests and empty them. Defeat one that has looted and it drops everything it took.'],
  ['manakete', 'Bound Dragonkin', 'One of the old dragon-blooded, its mind bound to Malrec\'s will by the stolen power of the Dark Dragon.', 'Harmless until it changes shape, which it does the moment you come close. As a dragon it breathes fire two tiles and shrugs off most blows; wait it out or bring it down fast.'],
  ['wyvern', 'Imperial Wyvern Rider', 'The Ashen Empire\'s heavy cavalry of the air, mounted on red wyverns bred in the northern mountains.', 'Axes from above. Tough and hard-hitting but slow; bows bring them down and swords out-duel them.'],
  ['mage', 'Legion Mage', 'Malrec\'s own battle-scholars, taught from books stolen out of Aldmere\'s libraries.', 'Spells from one or two tiles, outside the weapon triangle. Fragile: close in fast.'],
  ['skyknight', 'Imperial Sky Knight', 'Pegasus riders taken from conquered kingdoms\' stables.', 'Fly over terrain. Weak to bows.'],
] as const).map(([id, name, origin, combat]) => [id, {
  id, name, title: 'Enemy unit', age: 'Late 20s to 30s', classId: id, height: 'Varies', side: 'archetype' as const,
  origin, personality: 'Professional, tired, far from home.', appearance: 'Imperial red and iron grey.', combat,
  likes: '—', dislikes: '—', quote: '', design: 'Shares body templates with the player classes, recoloured in Imperial red.',
}]));

export function profileFor(u: { id: string; classId: string; lookId?: string }): Profile | undefined {
  return PROFILES[u.lookId ?? u.id] ?? ARCHETYPES[u.classId];
}

// Hidden children (CHILDREN in characters.ts): a profile each, but in no codex list
for (const [key, ch] of Object.entries(CHILDREN)) {
  const [a, b] = key.split('|');
  PROFILES[ch.id] = {
    id: ch.id, name: ch.name, title: ch.title, age: ch.age, classId: PROFILES[a].classId, height: '172 cm', side: 'ally',
    origin: `Stepped out of a door of light behind the merchant's wagon, claiming to be the child of ${PROFILES[a].name} and ${PROFILES[b].name}, from a year that has not happened yet.`,
    personality: ch.nature,
    appearance: `One parent's face and the other's hair. Neither parent can agree which is which.`,
    combat: 'Fights exactly like one parent, having had a lifetime of lessons that have not been given yet.',
    likes: 'Seeing them both young.', dislikes: 'Being asked how it all ends.',
    quote: ch.quote,
    design: 'A blend of two cast designs: one parent\'s class silhouette, the other\'s hair colour.',
  };
}

export const ALLY_IDS = ['kael', 'lyra', 'brann', 'seren', 'mira', 'tomas', 'rei', 'ilse', 'osric', 'pip', 'sable', 'nerys', 'garrow', 'aurelie', 'kestrel'];
export const NPC_IDS = ['gorran', 'varn', 'morwen', 'malrec', 'hesk', 'druss', 'sarne', 'kyre', 'brakk', 'veska', 'ulmar', 'corvin'];
/** Companions drawn and playable (sprite browser, challenge mode) but not yet met in the story; kept out of the title-screen codex to avoid spoilers. */
export const LATER_IDS = ['vesper'];
