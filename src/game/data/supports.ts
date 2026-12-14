import type { DialogueLine, Mood, RankLetter, SupportPair } from '../types';
import { CHILDREN, PLAYER_TEMPLATES } from './characters';

export const RANKS: RankLetter[] = ['C', 'B', 'A', 'S'];
export const RANK_THRESHOLD: Record<RankLetter, number> = { C: 8, B: 20, A: 36, S: 55 };
/** Bond points gained when two partners act next to each other in battle. */
export const BATTLE_BOND = 2;
/** Bond points gained from a shared meal at camp. */
export const MEAL_BOND = 15;

export const rankLetter = (r: number): string => (r <= 0 ? '–' : RANKS[r - 1]);
export const pairKey = (a: string, b: string): string => [a, b].sort().join('|');

const L = (speaker: string, text: string, mood?: Mood): DialogueLine => ({ speaker, text, mood });

export const SUPPORTS: SupportPair[] = [
  {
    a: 'kael', b: 'lyra', romance: true, start: 8,
    ending: 'Kael and Lyra were wed beneath the restored towers of Caer Valen. Queen Lyra kept a sword beside the bed for the rest of her life, "just in case."',
    convos: [
      { rank: 'C', lines: [
        L('lyra', 'My lord, you took a blow meant for me today. Don\'t do that again.', 'angry'),
        L('kael', 'You would have done the same for me.'),
        L('lyra', 'That\'s my duty. I swore to your father I\'d keep you alive.'),
        L('kael', 'And I never swore to let you die for me. So we\'re even.'),
        L('lyra', '...That is not how oaths work, Kael.', 'happy'),
      ] },
      { rank: 'B', lines: [
        L('kael', 'Still sharpening that sword? It\'s past midnight.'),
        L('lyra', 'I can\'t sleep. Every time I close my eyes I see the capital burning.', 'sad'),
        L('kael', '...Me too. Sit with me a while?'),
        L('lyra', 'Only for a moment. Someone has to keep watch.'),
        L('kael', 'Then we\'ll keep it together.', 'happy'),
      ] },
      { rank: 'A', lines: [
        L('lyra', 'Do you remember the tourney when we were children? You lost to me four times.'),
        L('kael', 'Five. I still say the fifth was rigged.', 'happy'),
        L('lyra', 'It wasn\'t. ...I used to think I\'d spend my whole life guarding you from a distance.'),
        L('kael', 'And now?'),
        L('lyra', 'Now I\'d rather stand beside you. If you\'ll have me there.'),
        L('kael', 'There\'s nowhere I would rather you be.', 'happy'),
      ] },
      { rank: 'S', lines: [
        L('kael', 'Lyra. When this is over, Aldmere will need a ruler. And I will need someone I trust above everyone.'),
        L('lyra', 'You\'ll have your whole court, my lord.'),
        L('kael', 'I don\'t want a court. I want you. Not as my knight. As my partner.'),
        L('lyra', '...You\'re serious.', 'surprised'),
        L('kael', 'I have never been more serious about anything.'),
        L('lyra', 'Then yes. A thousand times yes. But I\'m still guarding your back in battle.', 'happy'),
        L('kael', 'I would expect nothing less.'),
        L('lyra', 'Good. Then I start tonight. A knight ought to stand watch over her lord. From rather closer than the tent door.', 'happy'),
        L('kael', 'Lyra...', 'surprised'),
        L('lyra', 'That was not a request, my lord. And you will have to help with the buckles. There are fourteen. I have counted them for you.'),
        L('kael', 'You\'ve thought about this.', 'happy'),
        L('lyra', 'Every night watch for two years. Bring the lamp, and don\'t expect to be let up before the morning bell.', 'happy'),
      ] },
    ],
  },
  {
    a: 'kael', b: 'mira', romance: true, start: 4,
    ending: 'Kael and Mira were wed in the rebuilt chapel of Saint Edda. The new queen founded a hospice in every province, and the king never once escaped a lecture over a scraped knee.',
    convos: [
      { rank: 'C', lines: [
        L('mira', 'Hold still, my lord. That cut needs cleaning.'),
        L('kael', 'It\'s nothing.'),
        L('mira', 'Everything is "nothing" to you until it festers. Hold. Still.', 'angry'),
        L('kael', '...Yes, Sister Mira.'),
        L('mira', 'Good. You can be taught.', 'happy'),
      ] },
      { rank: 'B', lines: [
        L('kael', 'Why did you leave the cloister to follow us?'),
        L('mira', 'The abbess told me healing is a quiet vocation. That I should wait for the wounded to come to me.'),
        L('mira', 'But the wounded were everywhere, and no one was bringing them anywhere.'),
        L('kael', 'So you came to them.'),
        L('mira', 'So I came to you. ...To all of you, I mean.'),
      ] },
      { rank: 'A', lines: [
        L('mira', 'I pray every night, you know. For all of us.'),
        L('kael', 'Does it help?'),
        L('mira', 'Lately I find myself praying mostly for one person. That probably isn\'t very saintly of me.'),
        L('kael', 'Who?'),
        L('mira', '...Ask me again when the war is over.', 'happy'),
      ] },
      { rank: 'S', lines: [
        L('kael', 'The war is nearly over. So I\'m asking again.'),
        L('mira', 'You remembered.'),
        L('kael', 'I remember everything you say.'),
        L('mira', 'Then remember this: it was you. It has always been you, Kael.', 'happy'),
        L('kael', 'Stay with me, Mira. After all of this. Always.'),
        L('mira', 'Always. But there is a vow in the way. Saint Edda\'s sisters belong to the cloister, and to nobody else.', 'sad'),
        L('kael', 'Mira, I would never ask you to break...', 'surprised'),
        L('mira', 'You didn\'t ask. I chose, some time ago. I\'ll write to the abbess in the morning. There: the hood comes off.'),
        L('mira', 'Tonight I am not Sister anything. Only Mira.', 'happy'),
        L('kael', 'Only Mira is all I ever wanted.', 'happy'),
        L('mira', 'Good. I am still going to scold you for every scratch, so I had better look for them. Put the lamp out first. Half the camp can see into this tent.', 'happy'),
      ] },
    ],
  },
  {
    a: 'brann', b: 'seren', romance: false, start: 0,
    convos: [
      { rank: 'C', lines: [
        L('seren', 'You count your coins after every battle.'),
        L('brann', 'And you count your arrows. Everybody counts something.'),
        L('seren', 'My arrows keep me alive. What do coins do?'),
        L('brann', 'Feed people. Some of them, anyway.'),
      ] },
      { rank: 'B', lines: [
        L('seren', '"Feed people." What did you mean by that?'),
        L('brann', 'Got a sister in Dunmarch. Three little ones, no husband. Every coin I earn goes south.'),
        L('seren', '...So the greedy sellsword act is just an act.'),
        L('brann', 'Tell anyone and I\'ll deny it.', 'angry'),
      ] },
      { rank: 'A', lines: [
        L('seren', 'I sent a pouch to Dunmarch. Half my share.'),
        L('brann', 'You what? Why?', 'surprised'),
        L('seren', 'Because you\'d do it for my village. You already did.'),
        L('brann', '...Hunter, you\'re going to make an old mercenary weep.'),
        L('seren', 'Do it quietly. You\'ll scare the deer.', 'happy'),
      ] },
    ],
  },
  {
    a: 'mira', b: 'brann', romance: false, start: 0,
    convos: [
      { rank: 'C', lines: [
        L('mira', 'Brann, you\'re bleeding through your bandages again.'),
        L('brann', 'Bandages are for people who don\'t swing axes.'),
        L('mira', 'Bandages are for people who would like to keep their arm.'),
        L('brann', '...Fair point.'),
      ] },
      { rank: 'B', lines: [
        L('brann', 'Why do you patch up folk like me? I\'ve killed men for coin.'),
        L('mira', 'So has everyone in this camp, now. I don\'t heal people for being good, Brann.'),
        L('mira', 'I heal them because they\'re hurt.'),
        L('brann', 'That\'s a dangerous way to live.'),
        L('mira', 'It\'s the only way I know.'),
      ] },
      { rank: 'A', lines: [
        L('brann', 'Made you something.'),
        L('mira', 'A staff? You carved this?'),
        L('brann', 'Yours is cracked. Can\'t have our healer\'s stick snapping mid-fight.'),
        L('mira', 'Brann, it\'s beautiful.', 'happy'),
        L('brann', 'It\'s oak. Don\'t make a fuss.', 'happy'),
        L('narrator', 'Mira received the Oaken Staff.'),
      ] },
    ],
  },
  {
    a: 'lyra', b: 'tomas', romance: false, start: 0,
    convos: [
      { rank: 'C', lines: [
        L('tomas', 'Your stance is good, Lady Lyra. Who trained you?'),
        L('lyra', 'Your old captain. He spoke of you, Sir Tomas. Said you were the finest lance in Aldmere.'),
        L('tomas', 'He was too kind. And I wore the Empire\'s colours for a year.'),
        L('lyra', 'You took them off. That\'s what matters.'),
      ] },
      { rank: 'B', lines: [
        L('tomas', 'I keep thinking of the men I left on that bridge. Some were my friends.'),
        L('lyra', 'You couldn\'t save them.'),
        L('tomas', 'I didn\'t try.', 'sad'),
        L('lyra', 'You can\'t carry every soul, Tomas. Carry the ones still standing beside you.'),
      ] },
      { rank: 'A', lines: [
        L('lyra', 'Spar with me? I want to learn that feint of yours.'),
        L('tomas', 'That "feint" is twenty years of practice.'),
        L('lyra', 'Then I had better start now.'),
        L('tomas', 'Ha! Very well. Shields up, Lady Lyra.', 'happy'),
      ] },
    ],
  },
  {
    a: 'rei', b: 'ilse', romance: true, start: 0,
    ending: 'Rei and Ilse rebuilt the Highmoor Sky Guard together. Recruits learned the sword on the ground and the lance in the clouds, and never, ever teased their commanders about holding hands.',
    convos: [
      { rank: 'C', lines: [
        L('ilse', 'You fight like the wind. I\'ve never seen a blade move that fast.'),
        L('rei', 'And you fight from the sky. We both avoid the ground, it seems.'),
        L('ilse', 'Was that a joke? I didn\'t think you made jokes.', 'surprised'),
        L('rei', 'Rarely. Don\'t get used to it.'),
      ] },
      { rank: 'B', lines: [
        L('ilse', 'You never talk about your master.'),
        L('rei', 'There isn\'t much to say. He took me in when I was nobody. Taught me the blade. Then the Empire came.'),
        L('ilse', 'I lost my whole wing at Highmoor. I know that kind of empty.', 'sad'),
        L('rei', '...Then perhaps we can be empty together. For a while.'),
      ] },
      { rank: 'A', lines: [
        L('rei', 'Ilse. Take me flying.'),
        L('ilse', 'You? You hate heights.', 'surprised'),
        L('rei', 'I hate many things. I would like to understand what you love.'),
        L('ilse', '...Hold on tight, then. And don\'t look down.'),
        L('rei', 'I\'ll be looking at you instead.', 'happy'),
      ] },
      { rank: 'S', lines: [
        L('ilse', 'When the war is done, where will you go? Back to wandering?'),
        L('rei', 'I had planned to. A sword needs no home.'),
        L('ilse', 'And a rider needs only the sky. Unless...'),
        L('rei', 'Unless she finds something better on the ground?'),
        L('ilse', 'Stay with me, Rei. Highmoor will need a sword master. And I will need you.'),
        L('rei', 'I don\'t make promises I can\'t keep. So I\'ll make this one: I\'ll stay.', 'happy'),
        L('ilse', 'Good. You can start by staying tonight. I warn you now, I talk in my sleep.', 'happy'),
        L('rei', 'I have slept through worse. Though I do not expect to sleep much.'),
        L('ilse', 'Rei! And they call me the reckless one. ...Boots off, sword by the door. Everything else is negotiable.', 'happy'),
        L('rei', 'Then I intend to negotiate at length.', 'happy'),
      ] },
    ],
  },
  {
    a: 'kael', b: 'aurelie', romance: true, start: 0,
    ending: 'Kael married Aurelie in Solenne\'s temple, which she insisted on sweeping herself first. Aldmere called her its dawn queen, and she never once let anyone kneel to her twice.',
    convos: [
      { rank: 'C', lines: [
        L('aurelie', 'Kael. In Solenne nobody spoke to me without kneeling first. You just asked me to pass the bread.'),
        L('kael', 'Did you want me to kneel?'),
        L('aurelie', 'No! No. I liked it. Ask me to pass something else.', 'happy'),
        L('kael', '...The salt?'),
        L('aurelie', 'Gladly.', 'happy'),
      ] },
      { rank: 'B', lines: [
        L('kael', 'You\'ve been staring at the river for an hour.'),
        L('aurelie', 'They told me my light was a blessing from the sky. It came from my own blood. Everything they built around me was a beautiful mistake.', 'sad'),
        L('kael', 'They loved you. That part wasn\'t a mistake.'),
        L('aurelie', 'They loved a goddess. I don\'t know yet who they\'d have loved if they had met me.'),
        L('kael', 'Then let people meet you. Starting with me.'),
      ] },
      { rank: 'A', lines: [
        L('aurelie', 'Rei tried to teach me a sword stance today. I fell over four times.'),
        L('kael', 'Only four? Lyra beat me five times when we were children.'),
        L('aurelie', 'Rei says I\'m hopeless. I\'ve never been hopeless at anything before. It\'s wonderful.', 'happy'),
        L('kael', 'You\'re a strange woman, Aurelie.'),
        L('aurelie', 'I\'m a dragon, Kael. But thank you for noticing the woman part.'),
      ] },
      { rank: 'S', lines: [
        L('kael', 'When this is over, Solenne will want its goddess back.'),
        L('aurelie', 'And Aldmere will want its king. We\'ll both be expected to stand very still on very high platforms.', 'sad'),
        L('kael', 'Then let\'s stand on the same one. Stay with me. Not as a goddess, not as a weapon. As you.'),
        L('aurelie', 'Do you know, nobody has ever asked me what I want?', 'surprised'),
        L('aurelie', 'I want this. I want you.'),
        L('kael', 'Then it\'s settled.'),
        L('aurelie', 'You said that like a king. Say it again like Kael.', 'happy'),
        L('kael', 'I love you.'),
        L('aurelie', 'Better. Now. The temple taught me a great many things, and none of the interesting ones. Your tent, I think. I have questions.', 'happy'),
        L('kael', 'Aurelie... what kind of questions?', 'surprised'),
        L('aurelie', 'The kind the priests skipped. Thirty years of being looked at, and never once touched. I mean to be very thorough about it.', 'happy'),
        L('aurelie', 'You may blush in the dark, where I can\'t see it. Come along.'),
      ] },
    ],
  },
  {
    a: 'aurelie', b: 'mira', romance: false, start: 0,
    convos: [
      { rank: 'C', lines: [
        L('mira', 'You pray, don\'t you? I\'ve heard you at night.'),
        L('aurelie', 'I don\'t know who to pray to. For thirty years people prayed to me.'),
        L('mira', 'Then pray with me. Saint Edda never minded company.'),
        L('aurelie', 'Is that allowed?'),
        L('mira', 'I\'ve decided it is.', 'happy'),
      ] },
      { rank: 'B', lines: [
        L('aurelie', 'A wounded soldier called me "holy one" today. I told him my name, and he cried.'),
        L('mira', 'Sometimes people need a name more than a miracle.'),
        L('aurelie', 'Then I\'ll give them mine. It\'s the one thing I have that is really mine.'),
      ] },
      { rank: 'A', lines: [
        L('aurelie', 'Teach me to bind a wound. Properly, I mean. Not as a blessing.'),
        L('mira', 'Roll up your sleeves, hold still, and stop glowing at me.'),
        L('aurelie', '...Yes, Mira. No glowing.', 'happy'),
      ] },
    ],
  },
  {
    a: 'sable', b: 'garrow', romance: false, start: 0,
    convos: [
      { rank: 'C', lines: [
        L('garrow', 'Sable. You slept.'),
        L('sable', 'And you dug. We all did what we could.'),
        L('garrow', 'I dug for him for a year before I put the pick down.', 'sad'),
        L('sable', 'You put it down. That\'s the part that counts.'),
      ] },
      { rank: 'B', lines: [
        L('sable', 'You never speak first, Garrow.'),
        L('garrow', 'Stone doesn\'t.'),
        L('sable', 'You\'re not stone. You\'re just very, very patient.'),
        L('garrow', '...Same thing, at my age.', 'happy'),
      ] },
      { rank: 'A', lines: [
        L('garrow', 'When it\'s done, I\'ll fill in the tunnels under Deepforge.'),
        L('sable', 'All of them? That\'s years of work.'),
        L('garrow', 'I have years. And I\'d like company.'),
        L('sable', 'Then I\'ll carry the lantern.', 'happy'),
      ] },
    ],
  },
  {
    a: 'ilse', b: 'kestrel', romance: false, start: 0,
    convos: [
      { rank: 'C', lines: [
        L('kestrel', 'Your pegasus is slow.'),
        L('ilse', 'Gale is not slow. Gale is dignified.', 'angry'),
        L('kestrel', 'Race you to the ridge, then. Dignified.'),
        L('ilse', '...You\'re on.'),
      ] },
      { rank: 'B', lines: [
        L('ilse', 'The Sky Guard flew out of Galewatch, once. You must have watched us.'),
        L('kestrel', 'Every morning. I used to fly behind your formation and copy it.'),
        L('ilse', 'That was you? We thought it was a very rude hawk.', 'surprised'),
        L('kestrel', 'It was a very rude dragon.', 'happy'),
      ] },
      { rank: 'A', lines: [
        L('kestrel', 'Malrec\'s voice is quieter up here. The wind drowns it out.'),
        L('ilse', 'Then stay up here with us. The Sky Guard has room for one more.'),
        L('kestrel', 'A dragon in the Sky Guard?'),
        L('ilse', 'You already know the formations.', 'happy'),
      ] },
    ],
  },
];

export const SUPPORT_KEYS = new Set(SUPPORTS.map(p => pairKey(p.a, p.b)));

/** Gifts unlocked by viewing a conversation: pairKey|rank -> weapon id given to unit. */
/**
 * A bond rank that changes someone's class. Mira's order demands a vow, so the S bond with Kael ends
 * her time as a Cleric: she becomes a lay Healer, keeps her staves and may now use tomes (owner's rule).
 */
export const SUPPORT_CLASS: Record<string, { unitId: string; classId: string; str: number; note: string }> = {
  [`${pairKey('kael', 'mira')}|S`]: { unitId: 'mira', classId: 'healer', str: 3, note: 'Mira has left her order. She is a Healer now, and can use tomes.' },
};

export const SUPPORT_GIFTS: Record<string, { unitId: string; weaponId: string }> = {
  [`${pairKey('kael', 'mira')}|S`]: { unitId: 'mira', weaponId: 'fire_tome' },
  [`${pairKey('mira', 'brann')}|A`]: { unitId: 'mira', weaponId: 'oak_staff' },
};

export function initialBonds(): Record<string, number> {
  return Object.fromEntries(SUPPORTS.map(p => [pairKey(p.a, p.b), p.start]));
}

/**
 * Hidden camp scenes, one per romance, keyed by pairKey. Played from the unmarked spot behind the merchant's wagon (CampWorld)
 * when the pair is at the S bond and the partner is walking with Kael. Implied only, each stops before anything happens.
 * Never mentioned in game text or the manual.
 */
export const NIGHT_SCENES: Record<string, DialogueLine[]> = {
  'ilse|rei': [
    { speaker: 'narrator', text: 'At the edge of camp, two bedrolls have been laid out a careful arm\'s length apart. Nobody is fooled, least of all the pegasus.' },
    { speaker: 'ilse', text: 'Rei. You\'ve sharpened that sword three times. It\'s sharp. Come to bed.', mood: 'happy' },
    { speaker: 'rei', text: 'A blade is never finished.' },
    { speaker: 'ilse', text: 'Neither am I, as a rule, but you manage it. Eventually. With that look of terrible concentration.', mood: 'happy' },
    { speaker: 'rei', text: '...I was told my form was precise.' },
    { speaker: 'ilse', text: 'Your form is lovely. I\'m only saying you could waste a little motion now and then. I\'d not complain. I\'m a rider, Rei. I\'ve got all night and very strong legs.' },
    { speaker: 'rei', text: 'You talk too much.' },
    { speaker: 'ilse', text: 'Then stop me. You know how.', mood: 'happy' },
    { speaker: 'rei', text: 'Gale is watching.' },
    { speaker: 'ilse', text: 'Gale has seen worse. Gale was there last time.' },
    { speaker: 'narrator', text: 'The sword is put away unfinished, for the first time in Rei\'s adult life. Ilse is, for some while, very quiet, and then not quiet at all. Gale moves to the far end of the picket line, with dignity.' },
  ],
  'kael|lyra': [
    { speaker: 'narrator', text: 'The prince\'s tent has a guard on it, as it always does. Tonight the guard is on the inside.' },
    { speaker: 'lyra', text: 'Armour off, my lord. That is not a request. You\'ve been in it since dawn.' },
    { speaker: 'kael', text: 'You\'re still wearing yours.' },
    { speaker: 'lyra', text: 'Then you\'d best get started. There are eleven buckles. You know where they all are by now.', mood: 'happy' },
    { speaker: 'kael', text: 'Twelve.' },
    { speaker: 'lyra', text: 'Hah! Twelve. He\'s been counting.', mood: 'happy' },
    { speaker: 'lyra', text: 'I\'ve ridden since I was six, my lord. Hard ground, long days, bad-tempered mounts. I don\'t tire and I don\'t fall off. You should know what you\'re getting into.' },
    { speaker: 'kael', text: 'I believe I already know.' },
    { speaker: 'lyra', text: 'You know the gentle version. I was being careful with you. You\'re a prince.' },
    { speaker: 'kael', text: 'And tonight?', mood: 'surprised' },
    { speaker: 'lyra', text: 'Tonight you\'re a man who kept me waiting all day. Lance down, my lord. No, the other... never mind. I\'ll see to it myself.', mood: 'happy' },
    { speaker: 'narrator', text: 'The lamp goes out. The watch hears Lyra laugh, loudly, twice, and then a long quiet in which a camp bed gives up. In the morning the prince rides out rather stiffly, and his knight whistles until noon.' },
  ],
  'kael|mira': [
    { speaker: 'narrator', text: 'The healer\'s tent keeps a lamp lit late, as it always does. Tonight there is only one patient.' },
    { speaker: 'mira', text: 'Sit. Shirt off. You have been on your feet since dawn, and I am going to look at every inch of you, and you will hold still for it.' },
    { speaker: 'kael', text: 'I\'m not hurt.' },
    { speaker: 'mira', text: 'I\'ll be the judge of that. I am very thorough. Ask anyone. No, don\'t ask anyone.', mood: 'happy' },
    { speaker: 'kael', text: 'Is this an examination, or...' },
    { speaker: 'mira', text: 'It began as one. I have rather lost my place. I shall have to start again from the top.' },
    { speaker: 'mira', text: 'All those years kneeling on cold stone every morning, and I thought that was the most a person could feel on her knees. Nobody tells you anything in a convent.', mood: 'happy' },
    { speaker: 'kael', text: 'Mira!', mood: 'surprised' },
    { speaker: 'mira', text: 'Oh, don\'t. I gave up my vows, not my sense of humour. And I gave them up for this, so I mean to have my full value.' },
    { speaker: 'kael', text: 'You\'ll sing. You always sing when you\'re happy.' },
    { speaker: 'mira', text: 'Off-key, and loudly. You had better keep my mouth busy.', mood: 'happy' },
    { speaker: 'narrator', text: 'The lamp burns down by itself. Nobody sings a hymn, though toward midnight the camp hears something a good deal like one, on one long note. The healer is late to her rounds for the first time anyone can remember, and in an excellent temper.' },
  ],
  'aurelie|kael': [
    { speaker: 'narrator', text: 'Behind the merchant\'s wagon, where the firelight stops, it is not as dark as it ought to be.' },
    { speaker: 'aurelie', text: 'You walked me all the way out here to look at the stars, I suppose.', mood: 'happy' },
    { speaker: 'kael', text: 'I thought you would like them.' },
    { speaker: 'aurelie', text: 'I have seen them. They are cold and a very long way apart, and not one of them has your hands.' },
    { speaker: 'kael', text: 'Someone will see the light.' },
    { speaker: 'aurelie', text: 'Then I shall keep it down. I can, you know. It only gets away from me when you do that thing I asked you not to stop doing.', mood: 'happy' },
    { speaker: 'kael', text: 'Which thing?', mood: 'surprised' },
    { speaker: 'aurelie', text: 'Come here and I will remind you. Slowly. I was worshipped for thirty years, and I have only just found out what all the fuss was about.' },
    { speaker: 'narrator', text: 'For some time the far side of the wagon glows like a forge with its door shut. The merchant, who sleeps in it, says nothing in the morning, and gives the prince a discount he did not ask for.' },
  ],
};

// ---- HIDDEN (docs/story.md): children from the future. Never mentioned in game text outside these scenes, or in the manual.
/** What each child says: on arrival, and in the bond conversations every child shares (two lines a rank). */
const CHILD_TALK: Record<string, { hello: string } & Record<RankLetter, string[]>> = {
  elowen: { hello: 'Oh, good, I have the right night. Hello, Mother. Hello, Father. You both look so young. Please put some clothes on.', C: ['I am not allowed to say who wins. I am allowed to say the soup improves.', 'You are in the stories. I liked your part best when I was small. I shall not tell you why.'], B: ['They are so young. In my years he has grey in his hair and she has learned to cook. Badly.', 'It was. Everyone I know here is a stranger who has not met me yet. Except, I find, you.'], A: ['I glow when I am happy. It is hereditary and very inconvenient. You may have noticed it getting worse.', 'I meant to go back. Then I kept finding reasons to stand next to you.'], S: ['The stories never said what you were like up close. Whoever wrote them was being discreet, or was blind.', 'No. I came to save my parents. This is what I stayed for.'] },
  rowan: { hello: 'Right year. Right wagon. Mother, Father. You can stop reaching for your swords. I get that from both of you.', C: ['We win. Probably. Mother says never tell a soldier the ending, he stops ducking.', 'You taught me a thing or two when I was a boy. I won\'t say what. You\'d be insufferable.'], B: ['She\'s exactly the same. He\'s less tired. It\'s strange, seeing him before the crown got heavy.', 'A bit. A camp full of people I\'ve known all my life, and not one of them knows my name.'], A: ['I lost a spar today because you walked past. I want that noted. It has never happened before.', 'I\'m no good at leaving. Family failing. Ask my mother about the oath she swore.'], S: ['I\'ll say it plain, I\'ve no talent for the other way. I\'m yours, if you\'ll have a man who isn\'t born yet.', 'I came to keep them alive. I\'m staying for you. Both are true.'] },
  edda: { hello: 'There you are. Mother, Father. Don\'t get up. Actually, do get up, and do find your shirts.', C: ['I\'m not to tell you anything. Mother made me swear, and she was a cleric. She knows how to make it stick.', 'You live. I checked before I came. I check on everyone. It\'s a habit.'], B: ['Father still can\'t sit still to be bandaged, and Mother still sings flat. I find that very comforting.', 'Don\'t fuss. Fussing is my job. ...Yes. A little.'], A: ['You\'ve stopped coming to me with injuries. Either you\'re being careful or you\'re avoiding me, and I want to know which.', 'I had a patient I wasn\'t finished with. I\'m thorough. It runs in the family.'], S: ['I\'ve examined my own symptoms. Poor sleep, no appetite, a heart like a drum whenever you\'re near. The diagnosis isn\'t difficult.', 'I came for them. But you are what I would be leaving, and I find I can\'t.'] },
  wren: { hello: 'Ha! It worked! Hello, Ilse. Hello, Rei. No, don\'t draw, Rei. You taught me that draw and I know how to stop it.', C: ['Can\'t say. Rei taught me that silence is a blade. Ilse taught me to grin while I hold it.', 'You\'re in the good stories. The ones Ilse tells loudly and Rei corrects.'], B: ['Where I\'m from they finish each other\'s sentences. Well. Ilse finishes Rei\'s. Rei doesn\'t start many.', 'A little. I\'ve two mothers here and neither has met me. You\'re the only one who asks.'], A: ['I flew badly today. I never fly badly. I was looking down to see whether you were watching.', 'Rei says never waste a motion. Going home would have been a wasted motion. You\'re here.'], S: ['Few words, then, the way Rei would. I love you. There. Ilse would have taken an hour.', 'I came for them. I\'m staying for you. Don\'t make me say it twice, I\'ve used up my nerve.'] },
};
/** The other half of those conversations, the same whoever it is. ponytail: one voice for everyone; write per-pair lines if these get read often. */
const CHILD_REPLY: Record<RankLetter, string[]> = { C: ['You are the one who walked out of the light. Half the camp is afraid of you and the other half wants to know who wins.', 'And me? What happens to me, in your years?'], B: ['You keep watching your parents when they aren\'t looking.', 'That sounds lonely.'], A: ['You could have gone back by now. The door stood open a long while.', '...Then stay. I should like it if you stayed.'], S: ['You came all this way through time to say that to me?', 'Then I had better make this year worth the journey. Come here.'] };

/** The scene in which a couple's child arrives (`key` is the parents' pairKey). */
export function portalScene(key: string): DialogueLine[] {
  const ch = CHILDREN[key], asks = key.includes('kael') ? 'kael' : 'rei';
  return [
    L('narrator', 'Behind the wagon the air splits like a seam, and a door of white light stands open where no door was. Someone steps through it, brushes off their sleeves, and looks at the two of you as if checking a list.'),
    L(ch.id, CHILD_TALK[ch.id].hello, 'happy'),
    L(asks, '...Who are you?', 'surprised'),
    L(ch.id, 'Yours. Both of yours, from a good many years on. I am not to say how many.'),
    L(ch.id, 'Things go badly, later, and I was sent back to see that they don\'t. May I have a tent? Not near yours.'),
    L('narrator', `The door closes. ${ch.name} stays: grown, armed, entirely unbothered, and wearing one parent's face under the other's hair.`),
  ];
}

// A child can bond, as far as S, with anyone they are not related to: not their parents, not a child who shares one.
const kin = Object.entries(CHILDREN);
kin.forEach(([key, ch], i) => {
  const t = CHILD_TALK[ch.id], parents = key.split('|');
  const others = [...Object.keys(PLAYER_TEMPLATES).filter(id => !parents.includes(id)), ...kin.slice(i + 1).filter(([k]) => !k.split('|').some(p => parents.includes(p))).map(([, c]) => c.id)];
  for (const o of others) {
    SUPPORTS.push({ a: ch.id, b: o, romance: true, start: 0, convos: RANKS.map(rank => ({ rank, lines: rank === 'A' || rank === 'S'
      ? [L(ch.id, t[rank][0]), L(o, CHILD_REPLY[rank][0], 'surprised'), L(ch.id, t[rank][1]), L(o, CHILD_REPLY[rank][1], 'happy')]
      : [L(o, CHILD_REPLY[rank][0]), L(ch.id, t[rank][0]), L(o, CHILD_REPLY[rank][1]), L(ch.id, t[rank][1])] })) });
  }
});
