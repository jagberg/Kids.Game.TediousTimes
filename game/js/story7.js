// story7.js — every word of Chapter Seven, "Little Shade". Original text for this game.
// Speakers: N narrator, M Malina, L Louis, P Presley, al Alia, po Miss Posy, tu Mr. Tully the postie, fr Miss Frostie, gr Mrs. Gribble,
// pl Mr. Platt, st Mr. Stoole, in the House Inspector, wa Granny Wattle, ho Mr. Hopps, cr Miss Crumb, no Mr. Nod, vx the voice in the dark,
// dt Dot the driver, V Baron Vexmoor. Louis teaches a word whenever one of his lines has it in <b>bold</b>.
//
// THE MYSTERY HAS TO BE FAIR. The last one wasn't, because nobody ever mentioned him. So: five suspects, and everybody in town talks about
// all five (SAID7 below is what lands on the suspects page). Who it is lives in SECRET.md and in the finale: keep goals, hints, clues, thoughts
// and the notebook even-handed. Never point at one of them, and never leave one of them out either. tools/play7.mjs checks both.
import { WORDS, WORD_ORDER, CLUES, JUNK, JUNK_ICON, GADGETS, NAMES, T } from './story.js';

export const WORDS7 = {
  arid: 'So hot and dry that hardly anything can grow.',
  mirage: 'Something you think you can see far away, but it’s only hot air bending the light.',
  eccentric: 'Unusual, in a way that is mostly harmless and often interesting.',
  testimony: 'What somebody says they saw or heard.',
  subterranean: 'Under the ground.',
  inventory: 'A full list of everything somebody has got.',
  replica: 'An exact copy of something.',
  motive: 'The reason somebody has for doing something.',
};
Object.assign(WORDS, WORDS7); WORD_ORDER.push(...Object.keys(WORDS7));
Object.assign(NAMES, { al: 'Alia', po: 'Miss Posy', tu: 'Mr. Tully', fr: 'Miss Frostie', gr: 'Mrs. Gribble', pl: 'Mr. Platt', st: 'Mr. Stoole', in: 'The House Inspector', wa: 'Granny Wattle', ho: 'Mr. Hopps', cr: 'Miss Crumb', no: 'Mr. Nod', vx: 'A voice in the dark' });

Object.assign(CLUES, {
  shade: ['Little Shade', 'A tiny, boiling hot town in the middle of nowhere. One by one, things are disappearing: a teaspoon, one boot, a hat. Nobody knows who is taking them, or why anybody would want them.'],
  onewheel: ['One wheel', 'There is a single wheel mark in the dust by the creek, the sort a wheelbarrow makes. It goes north, past the windmill, and it doesn’t come back.'],
  shed: ['The voice in the shed', 'The House Inspector works for <b>Baron Vexmoor</b>, and the Baron is here. He was interviewing a goat, in the dark, with an ice cream. Nobody could see his face. He is in disguise, and he is somebody we have already met.'],
  gate7: ['The gate', 'The bicycle tracks go all the way to the old opal mine, and under the gate. Something is humming on the other side.'],
  below: ['Under the town', 'Tapping, hammering, and somebody humming. It’s coming from underneath Main Street.'],
  rollers: ['Rollers', 'Under the sand where Mr. Hopps’s house used to be there are logs. Somebody jacked the whole house up, rolled it away, and swept up afterwards. The marks go to the mine.'],
  copytown: ['The town under the town', 'At the bottom of the mine is Little Shade. All of it, made of everything that was stolen, with wooden people in the windows. He wanted a place where everybody would be nice to us, so that we would sign, and stay.'],
  mystery7: ['THE MYSTERY, CONTINUED', 'Half a photograph, on the wall of the little house. Mum and Dad, laughing, outside their workshop. Somebody in a black sleeve has an arm round both of them. The rest has been torn off. On the back, in very old ink: <b>Never again.</b>'],
});

Object.assign(JUNK, { pepperpot: 'Pepper pot', dancedust: 'Dance-floor dust', opals: 'Opal chips', specs: 'Lost spectacles', wire: 'Fence wire', cans: 'Two empty tins', twine7: 'Good string', toymill: 'Toy windmill', bellows: 'Oven bellows' });
Object.assign(JUNK_ICON, { pepperpot: '🧂', dancedust: '🏜️', opals: '💎', specs: '👓', wire: '〰️', cans: '🥫', twine7: '🧵', toymill: '🎡', bellows: '💨' });
Object.assign(GADGETS, {
  cape7: { ch: 7, name: 'Vanishing Cape', parts: [], does: 'Still hides all of you, as long as Presley feels brave.', built: '' },
  shaker: { ch: 7, name: 'Willy-Willy Shaker', parts: ['pepperpot', 'dancedust'], does: 'Shake it and you’re inside your own private whirlwind. Nobody can see in. Then it needs a rest.',
    built: [['N', 'Malina filled Granny Wattle’s pepper pot with Mr. Hopps’s very finest dust and gave it one shake. A small red whirlwind stood up, bowed, and hid all of them completely.'], ['L', 'A willy-willy! A pocket one!'], ['M', 'The Willy-Willy Shaker. If anybody’s looking, there’s nothing to see but weather.']] },
  goggles: { ch: 7, name: 'Opal Goggles', parts: ['opals', 'specs', 'wire'], does: 'Tracks and drag marks glow, however carefully somebody swept them up.',
    built: [['N', 'Malina wired a chip of opal into each lens and put them on. The dust lit up. There were tracks everywhere: green ones, pink ones, a goat.'], ['L', 'It’s like the ground’s got a diary.'], ['M', 'The Opal Goggles. Somebody’s been sweeping up after himself. Not any more.']] },
  ears: { ch: 7, name: 'Tin-Can Listener', parts: ['cans', 'twine7'], does: 'Put one tin on the ground and one on your ear, and you can hear what’s going on underneath.',
    built: [['N', 'Two tins and some string. It is the oldest invention in the world, and Malina made it better by pointing it <i>down</i>.'], ['P', 'Hello, worms?'], ['M', 'The Tin-Can Listener. Shh. Everybody.']] },
  blower: { ch: 7, name: 'Windmill Blower', parts: ['toymill', 'bellows'], does: 'Blows away sand, dust and other people’s secrets.',
    built: [['N', 'Malina screwed the toy windmill to the end of the bellows and squeezed. Louis’s hat went. Louis went after it.'], ['M', 'The Windmill Blower. If somebody’s buried it, we can unbury it.'], ['al', 'Again! <i>Hic.</i>']] },
});
Object.assign(T.junk, {
  pepperpot: [['N', 'Granny Wattle’s second-best pepper pot, with a good loose lid.']],
  dancedust: [['N', 'A bag of red dust, sieved nine times, for sliding on. Mr. Hopps said you could dance on it, but you mustn’t sneeze.']],
  opals: [['N', 'A handful of opal chips. They were blue, until you looked at them properly, and then they were every colour there is.']],
  specs: [['N', 'A pair of spectacles from Lost Property. The label said: “Lost by somebody who hasn’t been able to find us since.”']],
  wire: [['N', 'A curl of fence wire. The fence wasn’t doing much with it.']],
  cans: [['N', 'Two empty tins. The labels said PEACHES, and somebody had written “gone” underneath.']],
  twine7: [['N', 'A ball of string, the good sort, that doesn’t argue.']],
  toymill: [['N', 'A toy windmill on a stick, from Miss Posy’s garden. It went round when nobody was looking and stopped when they were.']],
  bellows: [['N', 'Miss Crumb’s old oven bellows. They wheezed like somebody’s uncle.']],
});

// ---------- the suspects page ----------
export const SUSPECTS7 = ['fr', 'gr', 'pl', 'st', 'tu'];
export const WHO7 = { fr: 'sells the ice cream', gr: 'keeps the General Store', pl: 'runs the railway station', st: 'runs the Pub With No Chairs', tu: 'brings the post' };
// what people said about each of them: id -> [who said it, about whom, what]. A line lands here when the player hears it.
export const SAID7 = {
  po_fr: ['po', 'fr', 'Always sighing. You’d think she’d been left out in the rain, if we had any.'], po_gr: ['po', 'gr', 'She’ll count your fingers after she’s shaken your hand.'], po_pl: ['po', 'pl', 'Eleven years he’s been waiting for a train.'], po_st: ['po', 'st', 'Poor love. Hasn’t sat down since Monday.'], po_tu: ['po', 'tu', 'Never stands still long enough to finish a sentence. Or let you.'],
  wa_tu: ['wa', 'tu', 'You’ve just missed him. He was only just here. Lovely lad. Measured my door, for parcels.'], wa_pl: ['wa', 'pl', 'I saw his lamp going along the railway line in the middle of the night.'], wa_gr: ['wa', 'gr', 'Her light was on till all hours, and she told me she’d been asleep.'],
  ho_tu: ['ho', 'tu', 'He was only just here, with his tape measure. He’s got a dancer’s legs, that lad, if he’d ever straighten them.'], ho_st: ['ho', 'st', 'His hands are cut to ribbons. I said, what have you been doing? He said, nothing.'], ho_fr: ['ho', 'fr', 'Sold out by nine in the morning. Who eats that much ice cream by nine in the morning?'],
  cr_tu: ['cr', 'tu', 'He was only just here, poor thing, all hot and bothered, and I hadn’t even a bun to give him.'], cr_pl: ['cr', 'pl', 'He was on my step at dawn, with that lamp. Looking for something. He wouldn’t say what.'], cr_gr: ['cr', 'gr', 'She bought forty yards of ribbon. I said, what for? She said, mind your own buns.'],
  pl_st: ['pl', 'st', 'Ten past two in the morning: crossed the yard with a saw.'], pl_gr: ['pl', 'gr', 'Five past three in the morning: light on at the General Store.'], pl_tu: ['pl', 'tu', 'Twenty to five in the morning: went past, on foot, in sandals.'], pl_fr: ['pl', 'fr', 'Her cart squeaks past my station every midnight. I have it written down.'],
  no_tu: ['no', 'tu', 'He measured my front door. The very next day, there wasn’t one.'], no_st: ['no', 'st', 'Sawing. All night. I should know. I was awake for it.'], no_fr: ['no', 'fr', 'She walks about at night as well. We wave.'],
  fr_st: ['fr', 'st', 'He keeps buying sandpaper. Nobody’s that fond of sandpaper.'], fr_tu: ['fr', 'tu', 'He always stops for a chat. He likes to know what flavours there’ll be tomorrow.'], fr_pl: ['fr', 'pl', 'He asked me if I’d ever been in love with a timetable.'],
  gr_tu: ['gr', 'tu', 'Always underfoot, measuring my door frame. If a parcel won’t fit through that door, I don’t want it.'], gr_st: ['gr', 'st', 'Bought every scrap of sandpaper I had. Wouldn’t look me in the eye.'], gr_fr: ['gr', 'fr', 'She owes me for eleven crates of cones. She says she never sees who eats them.'],
  st_gr: ['st', 'gr', 'What’s she got behind that yellow door? That’s what I’d like to know.'], st_tu: ['st', 'tu', 'He says his bell was the first thing to go. It wasn’t. It was my chairs. I haven’t the heart to tell him.'], st_pl: ['st', 'pl', 'He came in for a lemonade and asked what time it stopped.'],
  tu_fr: ['tu', 'fr', 'I don’t like to say it. But she’s always out at midnight, with that cart.'], tu_pl: ['tu', 'pl', 'I don’t like to say it. But what’s he want with a lamp, when there’s no trains?'],
};
// strange things: neutral, exactly as they were found. `ans` replaces the question once we know.
export const ODD7 = {
  tapping: { t: 'Tap, tap, tap. Somebody goes about at night, tapping on walls.', ans: 'It’s the House Inspector. He works for the Baron.' },
  lamp: { t: 'A lamp goes up and down the railway line, all night long.', ans: 'It’s Mr. Platt. He lights it every night, in case a train comes. He thinks it ought to find somebody waiting.' },
  hands: { t: 'Mr. Stoole’s hands are covered in scratches, and he won’t say why.', ans: 'He’s been carving new chairs for the whole town. It’s a surprise.' },
  lock: { t: 'Mrs. Gribble has a yellow door, a locked room, and forty yards of ribbon.', ans: 'It’s birthday presents. One for every single person in Little Shade.' },
  slurp: { t: 'The Baron sat in the dark and ate ice cream. A lot of it.' },
  soldout: { t: 'All Miss Frostie’s ice cream is gone by nine every morning. She never sees who buys it. The orders come in the post.', ans: 'Six tubs a day, ordered by letter, and paid for in <b>stamps</b>. Hundreds of stamps.' },
  measured: { t: 'Mr. Nod’s front door was measured, the day before it was stolen.' },
  tracks7: { t: 'The stolen bicycle left tracks to the mine. They are very deep. Whoever rode it was carrying something heavy.' },
  socks: { t: 'Everybody in Little Shade has red dust up to the ankles. Presley says one person’s socks are too clean.' },
  stamp: { t: 'There was something sticky on the stamp of Mrs Claire’s letter. Presley says it’s strawberry.' },
  sealed: { t: 'We were told the good news about Mrs Claire’s ankle while the envelope was still sealed.' },
  photo7: { t: 'The photograph. Somebody was standing right behind us, smiling, and there was nobody there.', ans: 'It’s a wooden lady. He made her to look after us.' },
};

export const T7 = {
  complete: { title: 'Chapter Seven: Complete', sub: 'Everybody has their teaspoons back. A train has stopped at the station.', sign: 'Your narrator has sand in his shoes, his hat and his sandwiches, and would like to go home.' },
  places: { street: 'Main Street', posy: 'Miss Posy’s home', wattle: 'Granny Wattle’s house', hopps: 'Mr. Hopps’s house', bakery: 'the bakery', nod: 'Mr. Nod’s house', store: 'the General Store', pub: 'the pub', creek: 'the dry creek', station: 'the station', lake: 'the Salt Lake', mine: 'the mine', copy: 'the bottom of the mine', little: 'the little house', dark: 'somewhere dark' },
  icons: { street: '🏘️', posy: '🟢', wattle: '🥄', hopps: '👢', bakery: '🥖', nod: '🛏️', store: '🥫', pub: '🍋', creek: '🌵', station: '🚉', lake: '⚪', mine: '⛏️', copy: '🎪', little: '🏠' },
  card: { d1: 'The First Day', n1: 'The First Night', d2: 'The Second Day', n2: 'The Second Night', d3: 'The Third Day', n3: 'The Last Night' },
  cardSub: { d1: 'Small things are missing.', n1: 'Tap, tap, tap.', d2: 'Bigger things are missing.', n2: 'A door, a long way from any house.', d3: 'A house is missing.', n3: 'Down.' },

  // ---------- The First Day ----------
  intro: [
    ['N', 'There are places where it rains too much, and your narrator has complained about every one of them. This is not one of those places.'],
    ['N', 'This is the outback, which is what you get if you order an enormous amount of sky and forget to order anything else.'],
    ['N', 'The bus stopped for exactly as long as it takes to put down three children and a suitcase. Then it left, in a hurry.'],
  ],
  intro2: [
    ['P', 'Hot.'], ['L', 'It’s very <b>arid</b>. That means so hot and dry that hardly anything can grow. Look, though! There’s a lake!'], ['M', 'Where?'],
    ['L', 'There. Oh. It’s moved. It’s a <b>mirage</b>. You think you can see something, but it’s only hot air bending the light.'],
    ['M', 'Mrs Claire’s letter says to look for her oldest friend. Miss Posy Burrows. “You can’t miss her, my loves. She lives in a hill.”'],
  ],
  alia: [
    ['N', 'There was a noise like a cork coming out of a very small bottle, and a puff of red dust, and where there had been nobody at all, there was somebody. Not very <i>much</i> of somebody.'],
    ['al', '<i>Hic.</i>'], ['P', 'Hic?'], ['al', 'Alia! Me!'], ['M', 'Did she just… appear?'], ['al', 'Lost? Alia finds. Finds <i>everything</i>.'],
    ['N', 'The two smallest people in the outback looked at each other for a long time. Then Presley held out half a biscuit, already bitten, and that was that. They were best friends.'],
    ['al', 'Posy! Green door! In hill! Come!'],
  ],
  tipTown: 'This is <b>Main Street</b>. Walk anywhere you like. Miss Posy’s <b>round green door</b> is in the red hill, straight ahead, at the far end.',
  tullyMeet: [
    ['N', 'A man came wobbling up Main Street on a red bicycle, with a bag on his shoulder the size of a sheep. He was ringing his bell. At least, he was <i>saying</i> “ting ting”, because there wasn’t a bell.'],
    ['tu', 'Ting ting! Mind your toes! New faces, lovely, lovely! Tully’s the name, post’s the game!'], ['M', 'What happened to your bell?'],
    ['tu', 'Gone! Tuesday! I was the very first to lose anything, you know. The <i>very</i> first. It’s been spoons and boots and all sorts since. Can’t stop! Nineteen parcels! Ting ting!'],
  ],
  posy1: [
    ['N', 'Behind the round green door it was cool, and dim, and pink, and it smelled of lemons. It was like walking into the middle of a very large peach.'],
    ['po', 'Come in, come in, out of the frying pan! You’ll be Claire’s three. She said you’d be hot and she said you’d be hungry and she said the little one bites.'], ['P', 'Bites!'],
    ['po', 'Mind Keith. And that’s Maureen. The one on the cushion is Keith’s mother. Don’t sit on her.'], ['L', 'Those are lizards. They’re wearing <i>jumpers</i>.'], ['po', 'Well, it gets cold at night, my duck, and there’s not a scrap of fat on them.'],
    ['L', '<i>Whispering.</i> I think Miss Posy is <b>eccentric</b>. That means unusual, but in a nice way.'], ['po', 'I heard that. I’m having it stitched on something.'],
  ],
  posy2: [
    ['M', 'Miss Posy, we have to tell you something. There’s a man. He follows us everywhere. He wears disguises. Last time, he was on a train…'],
    ['po', 'Oh, that’s <i>marvellous</i>. Claire said you told stories! What does he look like?'], ['L', 'Different. Every time.'], ['po', 'Ooh, that’s clever. Keep that in.'], ['M', 'It’s true!'], ['po', 'Of course it is, my duck. All the best ones are.'],
    ['N', 'It is a strange thing, not being believed by somebody who is being kind about it. It’s like being hit with a cushion.'],
    ['po', 'If it’s a mystery you’re after, there’s one outside. The whole town’s losing things. Spoons! Hats! Every night, something else. I put it down to the heat.'],
    ['L', 'Who’s about at night?'],
    ['po', 'Well, now. There’s Frostie, with her ices, always sighing. There’s Mrs. Gribble at the store, who’ll count your fingers after she’s shaken your hand. Mr. Platt at the station, waiting for a train. Mr. Stoole at the pub, poor love, who hasn’t sat down since Monday. And Tully, with the post, who never stands still long enough to finish a sentence.'],
    ['po', 'Try Granny Wattle first. Pink house, yellow door, down by the far end. She’s lost something, and she’s taken it hard.'],
  ],
  tipHop: 'Tap <b>Alia</b> and everybody holds hands. She can <i>pop</i> all of you to anywhere you’ve already been, <b>3 times a day</b>. A good sleep fills her up again.',
  wattle1: [
    ['wa', 'Mind the spoons! No, not <i>those</i> spoons, dear. Those are off duty.'], ['L', 'There must be hundreds.'], ['wa', 'One hundred and eighty-nine. There were a hundred and ninety.'],
    ['N', 'She pointed at the wall. In the very middle of the very middle row was a gap, exactly as wide as a teaspoon, and as big as a house.'],
    ['wa', 'That was my Arthur’s. Fifty-one years he stirred his tea with that spoon. Three times round, and a tap. I still make him a cup. But I can’t stir it now. So it just sits there, looking at me.'], ['P', 'Oh.'],
    ['L', 'Did you see anything odd last night? Anything at all? What you say you saw is called your <b>testimony</b>.'],
    ['wa', 'Ooh, I’ve never had one of those. Well! There was a tapping. <i>Tap, tap, tap.</i> And I saw Mr. Platt’s lamp going along the railway line, in the middle of the night. And Mrs. Gribble’s light was on till all hours, and she told me she’d been <i>asleep</i>.'],
    ['wa', 'I’d have told the postie, but you’ve just missed him. He was only just here. Lovely lad. Measured my door, for parcels. I never <i>get</i> parcels.'],
    ['N', 'Alia put her nose up to the gap and sniffed it, slowly, like somebody choosing a cake.'], ['al', 'Spoon went… creek! Bird’s got it!'],
  ],
  page: [
    ['L', 'We need to do this properly. Five people who go about at odd hours, and everybody’s got something to say about all of them. I’m making a <b>suspects page</b>.'],
    ['L', 'Frostie. Gribble. Platt. Stoole. Tully. I’ll write down what we hear, and all the strange things. You can put a mark by the one you think it is, Malina. You can change your mind as much as you like.'],
  ],
  tipPage: 'The <b>suspects page</b> is in your <b>Notebook</b>. Tap a face to see what everybody says about them.',
  hopps1: [
    ['ho', 'Come in, come in! Don’t mind me! <i>Hop.</i> I’m not <i>dancing</i>. <i>Hop.</i> I’m <i>balancing</i>.'], ['M', 'Where’s your other boot?'],
    ['ho', 'That’s what I’d like to know! The left one! Only the left! It’s the Dust Dance on Saturday, and I haven’t missed a Dust Dance in forty years. You can’t do it in one boot. You just go round in a circle.'],
    ['N', 'He showed them. He went round in a circle.'],
    ['ho', 'Tully was only just here, with his tape measure. I said to him, you’ve got a dancer’s legs, lad, if you’d ever <i>straighten</i> them.'],
    ['ho', 'If you ask me, there’s some funny business at the pub. Stoole’s hands are cut to ribbons. I said, what have you been doing? He said, “nothing”. And Miss Frostie! Sold out by nine in the morning! Who eats that much ice cream by nine in the morning?'],
    ['N', 'Alia sniffed the place where the boot wasn’t.'], ['al', 'Boot goes round and round. And round! Creek!'],
  ],
  crumb1: [
    ['cr', 'Flat! Look at it! Flat as a road!'], ['L', 'What’s wrong with it?'], ['cr', 'It’s lost all respect for me, that’s what. It was my mother’s hat, and <i>her</i> mother’s hat, and that bread has never once risen for anybody without it. Would <i>you</i> stand up for a woman in a hairnet?'],
    ['N', 'The loaves lay in rows on the shelves and declined to comment.'],
    ['cr', 'Off its hook, in the night. And Mr. Platt was on my step at dawn, with that lamp of his. Looking for something, he said. He wouldn’t say <i>what</i>. And that Mrs. Gribble’s had forty yards of ribbon off me. I said, what for? She said, mind your own buns.'],
    ['cr', 'The postie was only just here, poor thing, all hot and bothered. And I hadn’t even a bun to give him.'],
    ['al', 'Hat! Hat’s got a… ticket on. Station!'],
  ],
  // the bowerbird
  bower1: [
    ['N', 'Under a gum tree somebody had built a tiny avenue out of twigs. In front of it was a garden. It was a very blue garden: blue bottle tops, blue buttons, half a blue plate.'],
    ['L', 'It’s a bowerbird! They build a garden to show off, and they’ll only have blue things in it. Look, there’s the spoon. It’s shiny, so it’s got the sky in it.'], ['M', 'Then the bird thinks it’s blue.'], ['al', 'Swap! Bird likes swap!'],
  ],
  bowerAsk: 'The bowerbird put one foot on the teaspoon and looked at Malina, as if to say: “Well? What have you got?”',
  bowerOpts: ['Malina’s yellow screwdriver', 'Presley’s biscuit', 'Louis’s blue bookmark', 'Nothing. Just take it'],
  bowerOut: [
    [['N', 'The bird picked up the screwdriver, looked at it from both ends, and threw it at Louis.'], ['L', 'Ow.']],
    [['N', 'The bird ate the biscuit, wiped its beak, and went on standing on the spoon.'], ['P', 'Rude.']],
    [['N', 'The bird took the bookmark very gently. It walked round its garden with it, twice. It put it down, moved it a tiny bit to the left, and stood back. Then it pushed the teaspoon across to Malina with one toe.'], ['L', 'It’s all right. It was my second-best one. I only miss it a bit.']],
    [['N', 'Malina reached for the spoon. A moment later she was sucking her thumb, and the bird was looking the other way.'], ['M', 'Fair enough.']],
  ],
  spoonGot: [['L', 'But a bird can’t open a front door. Look here. There’s a wheel mark in the dust. Only one. Like a wheelbarrow.'], ['M', 'So the spoon fell off, and the bird tidied it up. Where does the wheel go?'], ['al', 'That way. Alia doesn’t like that way.']],
  // the windmill
  mill1: [['N', 'Round and round went the windmill. And round and round, on the tip of one of its blades, went a boot.'], ['L', 'How did it get up <i>there</i>?'], ['N', 'As if to answer, a small red whirlwind came down the creek, picked up a hat-sized piece of nothing, spun it round, and wandered off.'], ['L', 'A willy-willy! They’re whirlwinds made of dust. They pick up anything that isn’t looking.'], ['M', 'There’s a brake on the chain. If I pull it when the boot’s at the bottom, it’ll drop straight in the tank.']],
  millAsk: 'Pull the brake when the boot is at the <b>bottom</b>!', millBtn: 'PULL!',
  millMiss: ['Too soon! The boot swung there for a moment, high up, looking smug.', 'Not quite. The windmill groaned, and set off again.', 'The boot waved at them from the top. Boots can be very rude.'],
  bootGot: [['N', '<i>CLUNK. Splosh.</i>'], ['M', 'Got it! It’s full of water.'], ['P', 'Boot soup.']],
  // Mr. Platt and Form 12
  platt1: [
    ['pl', 'Stand behind the white line, please! Tickets!'], ['L', 'There aren’t any trains.'], ['pl', 'There aren’t any trains <i>yet</i>.'], ['M', 'We’re looking for a hat. A baker’s hat.'],
    ['pl', 'One hat, baker’s. Found on the line at fourteen minutes past five this morning. It’s in Lost Property. You may have it when we have completed <b>Form 12</b>.'],
  ],
  form: [['Form 12, question one. What colour is the hat?', ['Blue', 'White', 'Hat-coloured'], 1], ['Question two. Whose hat is it?', ['Mr. Hopps’s', 'It’s its own hat', 'Miss Crumb’s'], 2], ['Question three. This is the important one. What does the hat <i>smell</i> of?', ['Bread', 'Trains', 'Hope'], 0]],
  formWrong: [[['pl', 'Incorrect. Never mind. I have four hundred more of these.']], [['N', 'Mr. Platt crossed it out with a ruler.'], ['pl', 'Take your time. I have eleven years’ experience of waiting.']]],
  platt2: [
    ['N', 'Mr. Platt stamped the form, stamped the hat, and very nearly stamped Presley.'],
    ['L', 'Did <i>you</i> see anything, last night?'], ['pl', 'I see everything. I have it all written down. Ten past two: Mr. Stoole crosses the yard with a saw. Five past three: light on at the General Store. Twenty to five: the postie goes past, on foot, in <i>sandals</i>. Midnight, every midnight: Miss Frostie’s cart. It squeaks.'],
    ['M', 'You were awake all night? What were you doing with the lamp?'], ['pl', 'That is railway business, miss. Mind the white line.'],
  ],
  // giving things back
  wattle2: [
    ['wa', 'Is that… Oh. Oh, my dears.'], ['N', 'Granny Wattle put the kettle on. She poured two cups. She stirred the second one three times round, and gave it a tap.'], ['wa', 'There you are, Arthur.'],
    ['N', 'It was very quiet. One hundred and ninety teaspoons shone on the wall, and none of them jingled.'], ['P', 'Nice tea, Arthur.'],
    ['wa', 'He’d have liked you. He liked anybody who was short. Here, take this. It’s my second-best pepper pot. You look like people who might need to make somebody sneeze.'],
  ],
  hopps2: [
    ['ho', 'My boot! My beautiful boot! It’s wet!'], ['M', 'It’s been in a tank.'], ['ho', 'It’s never felt better! Music! Somebody wind the gramophone!'],
    ['N', 'And Mr. Hopps danced. He danced up the room and down the room. He danced with Malina, and with Louis, who didn’t want to, and then did. He danced with Presley standing on one boot and Alia standing on the other.'],
    ['al', '<i>Hic!</i> Again!'], ['ho', 'Take some of my dust! Sieved nine times! You can slide from one end of Saturday to the other on that!'],
  ],
  crumb2: [
    ['N', 'Miss Crumb put on the hat. She turned round, slowly, with her hands on her hips, and looked at the bread.'], ['cr', 'Well?'],
    ['N', 'There was a sort of sigh. Then, all along the shelves, eighteen loaves sat up.'], ['P', 'Good morning, bread!'], ['cr', 'That’s more like it. Buns! Buns for everybody! You’ll have two each and you’ll have them <i>hot</i>.'],
    ['N', 'It was the best bun any of them had ever eaten. Louis put half of his in his pocket, for thinking with.'],
  ],
  allback1: [['L', 'That’s the spoon, the boot and the hat. All back.'], ['M', 'And something else’ll go tonight. I want to know who’s doing it.']],
  bed1: [['po', 'Three things found, and all in one day! I’d give you a medal, but I expect somebody’s had them.'], ['N', 'There were three round beds, cut into the wall like cupboards. They got in. The hill was very quiet, all round them, the way only a hill can be.']],

  // ---------- The First Night ----------
  wake1: [['N', '<i>Tap. Tap. Tap.</i>'], ['L', 'Did you hear that?'], ['al', 'Tap man.'], ['M', 'Granny Wattle heard it too. Come on. Quietly.']],
  inspNight: [
    ['N', 'The polite man with the clipboard was out. He had a lantern now. He walked quickly, for somebody that tall, and at every house he stopped, and tapped the wall, and listened to it with his whole ear.'],
    ['in', 'Hollow. Hollow. <i>Lovely.</i> Hollow.'], ['N', 'He picked up a garden gnome, turned it over, and wrote something down.'], ['in', 'One gnome. Medium. Approved.'],
    ['L', '<i>Whispering.</i> He’s putting it in a <i>wheelbarrow</i>.'], ['M', '<i>Whispering.</i> One wheel.'],
  ],
  tipInsp: 'You’ll always hear him first: <b>tap, tap, tap</b>. He only sees what’s in <b>front</b> of him. If a “!” grows over his head, get out of sight: a <b>blue hiding spot</b>, the <b>Shaker</b>, the <b>Cape</b>, or <b>Alia</b>.',
  shed1: [
    ['N', 'There was a light in the tin shed at the station. The sign on the door said EMPTY. GO AWAY. There was a knothole at just the right height, if you were standing on your brother.'],
    ['N', 'Through the knothole they could see one lamp, one desk, and one goat.'], ['L', 'That’s <i>Duchess</i>. That’s Mr. Nod’s goat.'],
    ['vx', '<i>Slurp.</i> So. You want to be a <i>henchperson</i>.'], ['N', '“Meh,” said Duchess.'], ['vx', 'Confident. I like that. How good are you at cackling? <i>Slurp.</i>'], ['N', '“Meh-eh-eh-eh-eh.”'], ['vx', 'That’s better than <i>mine</i>. Write that down, Inspector.'], ['in', 'Written, sir.'],
    ['vx', 'Do you own a cape?'], ['N', 'Duchess ate the question.'], ['vx', 'She’s eaten the question. Oh, she’s <i>good</i>. Inspector! The Disguise Box!'],
  ],
  shed2: [
    ['M', '<i>Whispering.</i> I know that voice.'], ['P', 'Baron.'], ['vx', 'But no more goats after this. <i>Slurp.</i> Next time you see something creeping about in the dark, Inspector, bring me the <i>children</i>.'],
    ['N', 'The lamp shone straight at the knothole. All they could see behind it was one gloved hand, and an ice cream.'],
    ['L', 'I can’t see his face. He’s in disguise. He’ll be somebody in the town. He’s somebody we’ve <i>met</i>.'], ['M', 'Then we’re going to find out which. Before he finds us.'],
  ],
  tipCaught: 'If the House Inspector sees you, he’ll take you to <b>the Baron</b>, just like Duchess. You’ll always get away. But you may not enjoy the interview.',
  notHome: [['L', 'We can’t go back yet. I want to know where that light is.']], notHome2: [['L', 'Not yet. Alia can smell something, out there.']],
  bedN1: [['M', 'Miss Posy! Miss Posy, wake up! He’s here! He’s in the shed at the station! He was interviewing a goat!'], ['po', '<i>Half asleep.</i> Was he, my duck? Did she get the job?'], ['L', 'She doesn’t believe us.'], ['M', 'Nobody ever does. So we’ll need proof.']],

  // ---------- The Second Day ----------
  wake2: [['N', 'Every morning, at seven o’clock, the town bell rang. This morning it didn’t. Nobody noticed, because nobody was awake to notice.'], ['po', 'That’s funny. I’ve slept till <i>nine</i>.'], ['L', 'Listen. There’s shouting.']],
  meeting: [
    ['N', 'Everybody in Little Shade was standing round the bell tower, looking up at the place where the bell wasn’t.'],
    ['pl', 'At seven o’clock precisely, the bell did not ring. I have written that down. <i>Twice.</i>'], ['st', 'Who takes a <i>bell</i>? It weighs more than I do!'], ['gr', 'Never mind the bell. Somebody ask Stoole why his hands are cut to ribbons!'], ['st', 'Somebody ask Gribble what’s behind her yellow door!'], ['gr', '<i>Stock.</i>'],
    ['tu', 'My bicycle! My lovely bicycle! It was right there! First <i>my</i> bell, then <i>the</i> bell, and now my bicycle!'], ['cr', 'Oh, poor Tully! And with all those letters!'],
    ['pl', 'I observe that Miss Frostie’s cart goes past my station every night at midnight.'], ['fr', 'I can’t sleep. <i>Sigh.</i> It’s too hot to sleep, and too sad to stay in.'], ['tu', 'And what’s Mr. Platt want with a lamp, eh? When there’s no trains? I don’t like to say it. I’m only saying it.'],
    ['no', 'Mine’s gone as well. My front door. I’d only just had it <i>measured</i>.'],
  ],
  meeting2: [
    ['M', 'It’s none of you! I mean, it <i>is</i> one of you! There’s a man called Baron Vexmoor, and he’s in disguise, and he’s got a shed…'], ['L', 'He interviewed the goat. We saw him.'],
    ['N', 'Everybody looked at them. Then somebody laughed. It was quite a kind laugh, which is the worst sort.'], ['st', 'A baron. In a shed. Interviewing a goat.'], ['in', 'Children! Such imaginations. It will be the heat.'], ['N', 'He made a small neat tick on his clipboard.'], ['po', 'I <i>told</i> you they were good!'],
    ['L', 'Nobody believes us.'], ['M', 'Then we’ll have to find something they can’t laugh at.'],
  ],
  nod1: [
    ['no', 'Is it tomorrow?'], ['M', 'It’s today.'], ['no', 'I was afraid of that. I can’t sleep without a door. Things walk in. A goat walked in. It had a <i>moustache</i>. I thought it was my uncle.'],
    ['N', 'Duchess was standing on the rug, chewing. She did have a moustache. It suited her.'], ['L', 'The Disguise Box.'], ['P', 'Pretty goat.'],
    ['no', 'He only measured it on Monday, the postie. For parcels. I said, I never get parcels. He said, you never know.'], ['no', 'And there’s Stoole, sawing. All night, sawing. And Miss Frostie going up and down. We wave to each other. It’s a sort of club.'],
    ['al', 'Door’s far. All white. All flat. Can’t smell it in the hot. In the <i>dark</i>.'],
  ],
  frostie1: [
    ['fr', 'We’re out of vanilla. We’re out of strawberry. We’re out of cones. <i>Sigh.</i> We’re out of everything, except feelings.'], ['M', 'But it’s only ten o’clock.'], ['fr', 'It’s all gone by nine. Every day. I never even see who. The orders come in the post.'],
    ['L', '<i>Whispering.</i> She’s got all the ice cream in Little Shade.'], ['M', '<i>Whispering.</i> Or she used to have.'],
    ['fr', 'And now they’ve taken my scoop. My silver scoop. I’ve been using a shoehorn.'], ['P', 'Shoe ice cream?'], ['fr', 'Nobody’s complained. Nobody’s <i>noticed</i>. That’s what hurts.'], ['al', 'Scoop! Station! Under sand! All swept up.'], ['M', 'If it’s been swept up, we’ll need a way to see where it went.'],
  ],
  needGoggles: [['M', 'Something’s been dragged along here, and then somebody’s swept it. I need a way to <i>see</i> it.']],
  scoop: [['N', 'Through the Opal Goggles, the dust lit up. Somebody had dragged a sack across the station yard, and swept behind them, all the way to a heap of sand. They had missed a bit.'], ['P', 'Scoop!'], ['L', 'It fell out of the sack. He’s careful, but he’s in a hurry.']],
  frostie2: [
    ['fr', 'My scoop.'], ['N', 'Miss Frostie looked at it for a long time. Then something happened to her face. It began at one corner and went slowly to the other. It was a bit rusty, but it was definitely a smile.'], ['fr', 'I kept a tub back. For a special occasion. There’s never <i>been</i> one.'],
    ['N', 'Malina had mint. Louis had vanilla. Presley had one in each hand and one somewhere else. Alia had strawberry, and then she had hiccups, and then she was on the roof of the pub.'], ['al', '<i>Hic!</i> Down!'],
    ['fr', 'It’s a lovely thing, isn’t it? Somebody bringing something <i>back</i>. The postie’s the only one who ever stops. He likes to know what flavours there’ll be tomorrow. And Mr. Stoole keeps asking me about sandpaper. I haven’t <i>got</i> any sandpaper. And Mr. Platt asked me if I’d ever been in love with a timetable.'],
  ],
  tully1: [
    ['tu', 'Eleven miles, I’ve walked this morning! Eleven! On these!'], ['N', 'He stuck out his feet. They were very long feet, in sandals, in socks as white as milk.'], ['P', 'Clean.'], ['L', 'Presley, don’t be rude.'], ['P', 'Clean <i>toes</i>.'],
    ['tu', 'Ha! Bless her! My old mum darned those. She was a very <i>pointy</i> sort of darner.'], ['tu', 'I don’t like to say it, but somebody ought to have a word with Miss Frostie. Out at midnight, with that cart! And old Platt, with that lamp! I don’t like to say it at all.'], ['M', 'Where did you leave your bicycle?'], ['tu', 'Right there, by the post office! You find that bike and I’ll give you a stamp. A <i>big</i> one. Can’t stop! Ting ting!'],
  ],
  tracks1: [['N', 'By the wall of the post office the dust lit up in one long, bright line.'], ['L', 'That’s a bicycle. It goes that way, towards the creek.'], ['M', 'Look how <i>deep</i> it is. Whoever was riding it was carrying something really heavy.'], ['L', 'Like a bell.'], ['M', 'Follow it.']],
  gate: [
    ['N', 'The tracks went over the creek, and past the pale heaps of dirt, and up to a gate in the side of a hill. And then they went <i>under</i> it.'], ['L', '“KEEP OUT. WE MEAN IT. DON’T ASK.”'], ['M', 'It’s the old opal mine.'],
    ['N', 'They stood and listened. On the other side of the gate, a long way down, something was humming.'], ['al', 'Don’t like it. Don’t like it. <i>Hic.</i>'], ['L', 'The lock’s been oiled.'],
  ],
  gribble1: [
    ['gr', 'Don’t touch anything. Don’t breathe on anything. If you break it, you’ve bought it, and if you’ve bought it, you can’t have it back.'], ['N', 'There were a great many shelves in the General Store. There were not a great many things on them.'],
    ['gr', 'They’ve had my stepladder. They’ve had my peaches. Now they’ve had my <i>weights</i>. How am I supposed to weigh the sugar? With my <i>feelings</i>?'], ['M', 'We could do it with tins. If you know what the tins weigh.'], ['gr', 'Hmph. Go on, then. Show me.'],
  ],
  scaleT: 'Mrs. Gribble’s scales', scaleAsk: 'The sugar weighs <b>{n}</b>. Tap the tins to put them on the other side until the scales <b>balance</b>.', scaleOver: 'Too heavy! The sugar went up in the air. Tap a tin to take it off.', scaleDone: 'Level! “Hmph,” said Mrs. Gribble, which was the nicest thing she’d said all year.',
  gribble2: [
    ['gr', 'You’ve got a good eye. Don’t let it go to your head. Here. Two tins, empty. I was only going to look at them.'], ['L', 'What’s behind the yellow door?'], ['gr', 'Nothing. Stock. Nothing! And I’ve lost the key, so I couldn’t show you if I wanted to. Which I <i>don’t</i>.'],
    ['gr', 'If you want somebody to stare at, stare at Stoole. He’s bought every scrap of sandpaper I had, and he wouldn’t look me in the eye. Or that Frostie. Owes me for eleven crates of cones. Or the postie, always underfoot, measuring my door frame! If a parcel won’t fit through <i>that</i>, I said, I don’t want it.'],
  ],
  stoole1: [
    ['st', 'Afternoon! Welcome to the Pub With No Chairs! Sit d… No. Don’t sit down. You can’t.'], ['N', 'All over the floor were little round marks, four and four and four, where the chairs used to be.'],
    ['st', 'Monday, they went. Every last one. That was before anything else, mind. Tully says his bell was first, and I haven’t the heart to tell him. He’s ever so proud of it.'], ['L', 'What happened to your hands?'], ['st', 'Hands? What hands? Oh, <i>these</i> hands. Cat.'], ['L', 'You haven’t got a cat.'], ['st', 'It was somebody else’s cat.'],
    ['st', 'Tell you what. I’ve three thirsty customers and I can’t leave the bar. Slide those lemonades down to them, would you? Not too soft. Not too hard. And <i>not</i> into the goat.'],
  ],
  slideT: 'Slide the lemonade', slideAsk: 'Tap <b>Slide!</b> when the marker is in the <b>green</b>.', slideBtn: 'Slide!', slideHit: ['Straight into his hand!', 'Perfect! Not a drop.', 'Lovely. She didn’t even look up.'], slideSoft: ['It stopped halfway and thought about its life.', 'Too soft! It got shy.'], slideHard: ['Off the end! Duchess caught it. Duchess drank it.', 'Too hard! It’s in the piano now.'],
  stoole2: [['st', 'You’re a natural! I’d offer you a job, but there’s nothing to sit on in it. Here. Good string. You can’t have too much string.'], ['st', 'You’ll have been to see Gribble? What’s she got behind that yellow door? That’s what I’d like to know. And Platt! He came in for a lemonade last week, and asked me what time it <i>stopped</i>.']],
  listen: [
    ['N', 'Malina put one tin on the iron lid by the bell tower, and the other tin on her ear.'], ['N', 'First there was nothing. Then, a very long way down: <i>tap. Tap. Tap.</i>'], ['M', 'He’s <i>underneath</i>.'], ['N', 'Then there was a hammer. And then there was somebody humming, quite cheerfully, the way people hum when they’re putting up shelves.'],
    ['L', 'It’s <b>subterranean</b>. Under the ground. There’s something under the whole town.'], ['M', 'The mine. It goes right under Main Street.'],
  ],
  bed2: [
    ['M', 'Miss Posy? What’s in the opal mine?'], ['N', 'Miss Posy put down her knitting. She had never done that before in the middle of a row.'], ['po', 'We don’t talk about the mine, my duck.'], ['L', 'Why not?'],
    ['po', 'Thirty years, I dug that hole. I knew every inch. And then one night, when I was down there all by myself, I heard somebody <i>laughing</i>. So I locked the gate and I came up here and I took up lizards.'], ['po', 'It’ll have been the wind. Bed.'],
  ],

  // ---------- The Second Night ----------
  wake2n: [['al', 'Door! Door! Smells it! White place!'], ['L', 'The Salt Lake. It’s off Main Street, on the left, halfway down.'], ['M', 'He’ll be out there tapping. Stay close.']],
  lake1: [
    ['N', 'By day, the Salt Lake was a white, flat, empty place with nothing in it. By night, there was a skin of water on it no deeper than a coin, and it had everything in it. It had every star there was.'], ['L', 'I can’t tell which way up we are.'], ['P', '<i>Whispering.</i> Walking on the sky.'],
    ['N', 'And a long way out, in the very middle, where there was no house and no path and no reason, stood a front door.'],
  ],
  door1: [['L', 'It says KNOCK QUIETLY.'], ['M', 'There’s nothing round it. It’s just a door.'], ['N', 'She knocked, quietly. Nobody answered. She turned the handle. It opened without a sound, and front doors only do that when somebody has oiled them on purpose.']],
  door2: [['N', 'There ought to have been stars on the other side. There weren’t. There was only dark. Not night-time dark. The <i>other</i> sort.'], ['al', '<i>Hic.</i>'], ['vx', '<i>Slurp.</i> There you all are. Closer together, please. Closer. <i>Lovely.</i>'], ['M', 'Everybody run…'], ['vx', 'Say “<i>henchpeople</i>”!']],
  door3: [['N', '<i>FLASH.</i>']],
  door4: [['vx', 'One for the <i>album</i>. <i>Slurp.</i>'], ['al', 'Hic. Hic. <b>HIC!</b>']],
  door5: [
    ['N', 'And they were in Main Street. All of them, in a heap, in a cloud of red dust. And so was the door, because nobody had let go of the handle.'], ['L', 'He took our <i>picture</i>. Why would he take our picture?'], ['M', 'It came out of the dark, just before we… I’ve got it. It’s still wet.'],
    ['N', 'They watched it come up, slowly, the way old photographs do. There was Malina. There was Louis, with his eyes shut. There were Presley and Alia, holding hands.'], ['L', 'Malina. Who’s <i>that</i>?'],
    ['N', 'Behind them, close enough to touch, somebody was standing. Somebody was smiling.'], ['P', 'Too many teeth.'], ['M', 'There wasn’t anybody there.'], ['L', 'There was when he took it.'],
  ],
  photoT: 'The Family Photo', photoP: 'Look at it very carefully. It’s on your <b>suspects page</b> now.',
  doorback: [['N', 'They stood the door up in Mr. Nod’s doorway. It fitted, which doors generally do, if you give them the right house.'], ['no', 'Is that… Is that a <i>door</i>?'], ['N', 'He shut it. He opened it. He shut it again. A slow, enormous yawn came up from somewhere near his slippers.'], ['no', 'Oh, thank you. Thank you. I’ll just…'], ['N', 'He was asleep before the end of the sentence, standing up, with his hand still on the handle.'], ['P', '<i>Whispering.</i> Night night, Nod.']],
  bedN2: [['M', 'We’ve got a photograph now. That’s proof.'], ['L', 'It’s proof of <i>us</i>. And somebody smiling. They’ll say it was a friend.']],

  // ---------- The Third Day ----------
  wake3: [['N', 'There was a scream. Then there was a pause, and then somebody said “Good <i>morning</i>!”, quite cheerfully.'], ['po', 'That’ll be Mr. Hopps.'], ['M', 'Quick!']],
  gone1: [
    ['N', 'Where Mr. Hopps’s house had been, there was a neat brown square. In the middle of the square was a bed. In the middle of the bed was Mr. Hopps.'], ['ho', 'I say! Who’s left the sun on?'], ['L', 'Mr. Hopps. Your <i>house</i>.'], ['ho', 'What about it?'], ['N', 'He looked left. He looked right. He looked, for some reason, under the pillow.'], ['ho', 'Ah.'],
    ['ho', 'I dreamt I was being carried. Very gently. And then somebody said, “Not <i>him</i>, he’s heavy.” I thought it was a bit personal, for a dream.'],
    ['gr', 'A whole <i>house</i>! That’ll be on the insurance!'], ['st', 'It was a good house, that. It had a good floor.'], ['pl', 'Nothing went past my station. I should have written it down.'], ['fr', 'I went by at midnight. It was there at midnight. It had a light on. <i>Sigh.</i>'],
    ['M', 'It’s the Baron! He took it!'], ['cr', 'Not now, dear. This is serious.'],
  ],
  letter1: [['tu', 'Ting ting! Letter for the Weissmans, all the way from Wit’s End! Good news about her ankle, eh? Can’t stop! Eleven miles! Shocking about the house!']],
  letter2: [
    ['L', 'It’s from Mrs Claire! It’s still sealed. Ugh. The stamp’s all sticky.'], ['P', 'Mmm. Strawberry.'], ['M', 'Presley, don’t <i>lick</i> the post.'],
    ['L', '“My dear loves. Good news! My ankle is better, and I danced with a chair. Are you eating? Is Posy still knitting for reptiles? If something is wrong, and nobody believes you, remember: <i>I</i> do. All my love, Claire. P.S. Look after each other. P.P.S. Look <i>down</i>, too. Posy always said the best things were underneath.”'],
    ['L', 'That’s funny.'], ['M', 'What is?'], ['L', 'I don’t know yet. I’ll write it down.'],
  ],
  bellows1: [['cr', 'You want my old bellows? Take them, love. I’ve the new ones. What are they for?'], ['M', 'Blowing sand off a secret.'], ['cr', 'Bless you. Have a bun.']],
  needBlow: [['M', 'It’s been swept. Really, really carefully. There’s something under here. If I could just blow the sand off…']],
  blow: [
    ['N', 'Malina pointed the Windmill Blower at the neat brown square, and squeezed. Three weeks of careful sweeping went up in the air and came down on Louis.'], ['L', '<i>Cough.</i> Logs! There’s a whole row of logs!'], ['M', 'Rollers. They jacked it up and rolled it. A whole house, on rollers. All the way… there.'], ['al', 'Mine. Down. Down, down, down.'],
    ['L', 'So that’s where everything goes. But <i>why</i>? Nobody needs a teaspoon and a boot and a house.'],
  ],
  keybird1: [['N', 'The bowerbird was very pleased with itself. In the middle of its garden, on a little blue cushion that used to be somebody’s slipper, was a brass key, with a blue ribbon on it.'], ['L', 'That’s Mrs. Gribble’s ribbon!'], ['M', 'Then that’s Mrs. Gribble’s <i>key</i>.']],
  keyAsk: 'The bowerbird put one foot on the key. It had been thinking about this.', keyOpts: ['Mrs Claire’s blue envelope', 'A bun', 'Louis’s sock'],
  keyOut: [
    [['N', 'The bird read the envelope. It read the front, and it read the back. Then it folded it up, tucked it into the wall of its house, and slid the key across.'], ['L', 'We’ve still got the letter. That’s the part that matters.']],
    [['N', 'The bird ate the bun and looked at Malina for a long while, in case there was another one.'], ['P', 'No more bun.']],
    [['N', 'The bird picked up the sock in the very tip of its beak, walked to the edge of the creek, and dropped it over.'], ['L', 'That was <i>clean</i>. Clean-ish.']],
  ],
  gribble3: [
    ['gr', 'Where did you get that?'], ['L', 'A bird had it. Mrs. Gribble… what <i>is</i> behind the door?'], ['N', 'Mrs. Gribble looked at the key. She looked at the four of them. Then she did something nobody in Little Shade had ever seen her do. She went pink.'], ['gr', 'You’re not to tell <i>anybody</i>.'],
  ],
  gribble4: [
    ['N', 'It was full to the ceiling. Red ones, blue ones, yellow ones, great big square ones, and one very small round one. And every one of them had a ribbon on it, and a name.'], ['P', 'PRESENTS!'],
    ['gr', 'It’s the town’s hundredth birthday on Saturday. Everybody’s forgotten. I thought, well. Somebody ought to… I’ve been wrapping since June. I did it at night so nobody’d see.'], ['L', 'There’s one for Mr. Stoole. You <i>shout</i> at Mr. Stoole.'], ['gr', 'It’s a cushion. He’ll need it when he gets his chairs back.'],
    ['gr', 'I’ve got something in my eye. It’s never had anything in it before. <i>Shoo.</i>'],
  ],
  stoole3: [
    ['L', 'Mr. Stoole. It isn’t a cat, is it?'], ['st', 'Ah. No. There’s no cat.'], ['N', 'He looked over one shoulder, and then over the other, and then he opened the door to the yard. Sawdust came out, up to their ankles.'],
    ['N', 'It was full of chairs. New ones, pale and smooth and smelling of trees. Every one was different. There was a very long one for Mr. Hopps, and a round one for Miss Crumb. There was one with two tiny seats, side by side.'], ['P', 'Mine! And Alia’s!'],
    ['st', 'I’m not very good at it. I keep sanding my own thumbs. But it’s the town’s hundredth on Saturday, and nobody’s remembered, and I thought… you can’t have a hundredth birthday <i>standing up</i>.'],
  ],
  platt3: [
    ['M', 'Mr. Platt? What’s the lamp for?'], ['N', 'Mr. Platt opened his mouth to say “railway business”. Then he shut it again.'], ['pl', 'The last train went through eleven years ago. It didn’t stop. There was nobody on the platform, you see. I’d gone in to put the kettle on.'], ['pl', 'So now I light the lamp. Every night. All night. Just in case. A train ought to find somebody waiting.'],
    ['N', 'Nobody said anything. Presley went and stood next to him, behind the white line, and looked down the empty rails.'], ['P', 'It’ll come.'], ['pl', 'Thank you, miss. I have written that down.'],
  ],
  frostie3: [
    ['M', 'Miss Frostie, who <i>buys</i> all the ice cream?'], ['fr', 'I told you, I never see. The order comes in the post. Six tubs. Every single day. I leave them on the step, and in the morning they’re gone.'], ['L', 'And how do they pay?'], ['fr', 'In stamps.'], ['L', '<i>Stamps?</i>'], ['fr', 'Hundreds of them. I’ve papered my caravan. <i>Sigh.</i> It’s very sticky, when it’s hot.'],
  ],
  minekey: [
    ['M', 'Miss Posy, we need the key to the mine.'], ['po', 'Oh, my ducks. For the story?'], ['L', 'Yes. It’s <i>all</i> for the story.'],
    ['N', 'Miss Posy looked at them. Then she went to the lamp that was shaped like an emu, and reached up behind its tail feathers.'], ['po', 'Every good story needs a key. You can have it. That lock rusted solid ten years ago, so it won’t open anything. But it’s nice to hold.'], ['N', 'Malina thought about the lock, and how it had been oiled. She didn’t say anything.'],
  ],
  bed3: [['L', 'That’s everybody. We know what Mrs. Gribble’s hiding, and Mr. Stoole, and Mr. Platt. But it’s still <i>somebody</i>.'], ['M', 'Tonight we’ll go and see. Get some sleep.'], ['P', 'Not sleepy.'], ['N', 'She was asleep in four seconds. She and Alia snored in turns.']],

  // ---------- The Last Night ----------
  wake3n: [['L', 'Nobody’s coming with us, are they?'], ['M', 'No. So we’ll have to bring back something nobody can laugh at.'], ['al', 'Alia comes.'], ['P', 'Presley comes. Presley <i>bites</i>.']],
  unlock: [['N', 'The key went in. It turned as easily as a spoon in tea.'], ['L', 'Rusted solid, she said.'], ['N', 'The gate swung open. Cool air came out of the hill, and it smelled of dust, and paint, and strawberries.']],
  mine1: [['N', 'It went down, and round, and down. All along the walls there were opals, thousands of them, and they winked as the lantern went by, like eyes that had just been told a secret.'], ['P', 'Pretty.'], ['al', 'Don’t like pretty.']],
  row1: [['L', '“TEASPOONS (61).” They’re all in a row. They’ve all got labels.'], ['M', 'It’s an…'], ['L', 'An <b>inventory</b>. A list of everything somebody’s got.']],
  row2: [['L', '“LEFT BOOTS.” Only left ones. “CHAIRS (GOOD).” He’s so <i>tidy</i>.'], ['M', 'It’s not a hoard. It’s more like… a shopping list.']],
  hub1: [['M', 'Two ways. We can’t get this wrong. Give me the Tin-Can Listener.']],
  earL: [['N', 'Malina listened at the left-hand tunnel. There wasn’t anything. It wasn’t <i>quiet</i>. It was the sort of nothing that is holding its breath.'], ['P', 'Not that one.']],
  earR: [['N', 'Malina listened at the right-hand tunnel. There was music. It was slow, and cheerful, and a very long way off, like a party for somebody who hasn’t come.'], ['L', 'That’s where everything’s gone.'], ['M', 'That way, then.']],
  shop1: [['N', 'It was a workshop. There were four heads on the bench. They were all smiling.'], ['L', 'They’re wood. They’re only wood. They’re only…'], ['M', 'This one’s still wet.'], ['N', 'Nobody had touched it. But when they looked round from the door, it seemed to Louis that the heads had all been facing the other way.']],
  copy1: [['N', 'The tunnel stopped. There was a light ahead, warm and yellow. There were <i>stars</i>. And then they came round the corner, and nobody said anything at all.']],
  copy2: [['N', 'It was Main Street.']],
  copy3: [
    ['L', 'There’s the pub. There’s the bell. There’s <i>Mr. Hopps’s house</i>.'], ['M', 'But it’s <i>wrong</i>. The bakery’s made of doors. The sky’s <i>paint</i>.'], ['L', 'It’s a <b>replica</b>. An exact copy. He’s built the whole town again, underneath the real one.'],
    ['P', 'People.'], ['N', 'There were people in the windows. There were people on the steps. Granny Wattle was on her porch, and Miss Crumb was at her door, and every one of them was smiling, and not one of them moved.'], ['L', 'They’re made of planks.'], ['al', 'Looking. All looking.'], ['M', 'Hold hands. Everybody. There’s one more house, right at the end. It’s got a light on.'],
  ],
  little1: [
    ['N', 'It was a very small house, and somebody had taken a lot of trouble over it. There were flowers by the door. There was a sign that said HOME.'], ['N', 'Inside there was a table, with three bowls on it, and porridge in the bowls. It was painted porridge. And there were three small beds.'],
    ['L', '“Malina.” “Louis.” “Presley.” Those are our <i>names</i>.'], ['P', 'Bed’s too neat.'], ['N', 'By the window stood a tall wooden lady in an apron. She had yellow hair, and far too many teeth.'], ['M', 'Louis. Get out the photograph.'], ['N', 'They looked at the photograph. They looked at the lady. She had been looking at them the whole time.'],
  ],
  little2: [['L', 'There’s a label on her. “KIND LADY.”'], ['M', 'He made us a… He made somebody to be <i>nice</i> to us.'], ['L', 'And there’s a contract on every pillow. “I promise to be a loyal henchperson, and to live in Little Shade, and never, ever to leave.”'], ['L', 'That’s his <b>motive</b>. It means the reason he did it. Nobody up there believes us. So he built a town where everybody would. So that we’d want to <i>stay</i>.'], ['P', 'Nice isn’t <i>wood</i>.'], ['N', 'It was the truest thing anybody said all week, and she was too short to see out of the window.']],
  bolt: [['N', 'It was a good strong bolt, newly painted. It was on the <i>outside</i>.'], ['M', 'Leave the door open, Louis.']],
  half: [
    ['N', 'On a small shelf over the beds, in a cheap frame, was a photograph. It was very old, and it had been torn in half.'], ['M', 'That’s Mum. That’s <i>Dad</i>.'], ['N', 'They were outside the workshop, squinting into the sun, and laughing, as if somebody had just said something wonderful. And round both their shoulders was an arm, in a long black sleeve. The rest of him had been torn off.'],
    ['L', 'There’s writing on the back.'], ['M', '“Never again.”'], ['N', 'Nobody moved for quite a long time. Then Malina took it out of the frame, very carefully, and put it in the notebook, next to her heart.'],
  ],
  accuse1: [['L', 'So he’s been up there, with everybody else, the whole time. Smiling and waving. He’s one of the five.'], ['M', 'We’ve got everything we need. Get out the page. Who <i>is</i> he?']],
  accuseAsk: 'Look at everything on the page. One of these five people is <b>Baron Vexmoor</b>. Who is it?', accuseT: 'Who is it?', accuseWhy: 'Whoever you choose, Louis will check it against the clues.',
  accuseWrong: {
    fr: [['L', 'The ice cream! But… wait. She hasn’t <i>got</i> any ice cream. That’s the whole point. Somebody else has eaten it.'], ['P', 'Sad lady isn’t bad lady.']],
    gr: [['L', 'She’s got a locked room and a loud voice. And she’s got you a birthday present, Malina. I saw the label.'], ['M', 'Not her, then. Definitely not her.']],
    pl: [['L', 'He was out every night with a lamp. For a <i>train</i>. I don’t think the Baron’s ever waited politely for anything in his life.'], ['P', 'Not Platt. Platt’s mine.']],
    st: [['L', 'The Baron, making chairs? For other people? He’d have made one chair, and it’d have been a throne.'], ['M', 'You’re right. Look again.']],
  },
  right: [
    ['M', 'It’s the postie.'], ['L', 'He measures a door, and the next day it’s gone. He’s walked eleven miles in the dust, and his socks are <i>white</i>. The ice cream’s ordered by post, and it’s paid for in stamps, and our stamp had strawberry on it.'],
    ['L', 'And he said, “good news about her ankle”. Before we’d <i>opened</i> it.'], ['M', 'He stole his own bicycle.'], ['P', '<i>Ting ting.</i>'], ['N', 'And then, outside, in the painted street, somebody began to hum.'],
  ],
  plan: [
    ['N', 'He was in front of the bell tower, on a soap box, with an ice cream in each hand and cotton wool in both ears. He was making a speech to the wooden people.'],
    ['tu', 'Ahem! <i>Welcome</i>, dear children, to Little Shade! <i>Slurp.</i> Where everybody is SO pleased to see you! And nobody will <i>ever</i> say, “that’s only a story”! <i>Slurp.</i> No. Too needy. Again, with more twinkle.'],
    ['L', '<i>Whispering.</i> We could run up and fetch everybody.'], ['M', '<i>Whispering.</i> And say what? “There’s a baron under your bed”? They’ll laugh. They always laugh.'], ['L', 'I wish they could just <i>hear</i> it.'],
    ['N', 'Malina looked at the tunnels. They went off in every direction, under every floor in Little Shade. Then she looked up. Right above the postie’s head hung the town bell.'], ['M', 'Oh, they can.'],
  ],
  bellAsk: 'Creep to the bell rope behind him, and <b>ring that bell</b>!', bellPull: 'Pull the rope! Everybody!', bellShout: ['DONG!', 'Again!', 'Louder!', 'Heave!', 'DONG!', 'Come on!'], bellBtn: 'RING!',
  ring: [['N', '<b>DONG.</b>'], ['N', 'It went down every tunnel and up through every floor. It came out of Granny Wattle’s teapot, and all hundred and ninety spoons rang back.'], ['N', 'It came up through the oven, and the bread stood to attention. It came up through the bar of the pub, and forty bottles of lemonade sang the note.'], ['N', 'It came up through the floor of a round pink room in a hill. And a very small old lady put down her knitting, picked up her shovel, and said:'], ['po', 'That’s <i>my</i> mine.']],
  arrive1: [['tu', 'Not <i>now</i>, Inspector! I’m rehearsing! …And you’ll have a bed each, and a bowl each, and a Kind Lady each, no, <i>one</i> Kind Lady, between three, and all you have to do is sign here, here and here…']],
  arrive2: [
    ['N', 'They came down the tunnel with lanterns. Miss Posy was first. She came round the corner, and she stopped, and she looked.'], ['po', 'It’s true.'], ['N', 'She looked at the painted sky, and the wooden people, and the three children standing by the bell.'], ['po', 'Oh, my ducks. It was all <i>true</i>. You told me, and you told me, and I gave you <i>lemonade</i>.'], ['M', 'It was very good lemonade.'],
    ['st', 'Those are my CHAIRS.'], ['ho', 'That’s my house. That’s my actual <i>house</i>!'], ['pl', 'I shall need a great many Form 12s.'], ['wa', 'Is that supposed to be <i>me</i>? I’ve never had a chin like that in my life.'],
  ],
  arrive3: [['tu', '…and nobody up there will EVER find out! <i>Slurp.</i> Thank you! Thank you! You’re too kind!'], ['N', 'He bowed to the left. He bowed to the right. He turned round. Everybody in Little Shade was standing behind him, very quietly. One of them was holding a shovel.'], ['tu', 'Ah.'], ['tu', '…Parcel?']],
  unmask1: [['cr', 'Tully?'], ['M', 'He isn’t Tully. There isn’t a Tully.'], ['P', 'Clean socks!'], ['cr', 'I gave you a <i>bun</i>.'], ['tu', 'Now, now, let’s not be hasty! Everybody <i>loves</i> Tully! Ting ting?'], ['N', 'Nobody smiled. The postie sighed. And then, with a long, slow creaking noise, he straightened his knees.']],
  unmask2: [
    ['V', 'BARON VEXMOOR! Three weeks! Three WEEKS I have been NICE! Do you know what that does to a person’s FACE?'], ['V', 'I had to WAVE! At DOGS! I know the names of everybody’s NIECES!'], ['L', 'You had us, for a bit.'], ['V', 'I had you ALL! Every single one of you said “the postie was only just here”! You TOLD each other! And NOBODY LISTENED!'],
  ],
  offer: [
    ['N', 'Then he looked at the little house, with its light on. And when he spoke again, he wasn’t shouting.'], ['V', 'I built it for you. Every plank. Up there they pat you on the head and call you <i>storytellers</i>. Down here, everybody would have believed every word you said. For ever.'], ['V', 'Isn’t that what you wanted?'],
    ['N', 'It was a horrible question, because it was nearly a kind one.'], ['M', 'They’re <i>wood</i>.'], ['V', 'They’re very GOOD wood.'], ['P', 'No.'], ['al', 'No. <i>Hic.</i>'], ['L', 'It doesn’t count if they can’t <i>not</i> believe you.'],
    ['po', 'We believe them. All of it. And I’m sorry it took a bell.'], ['V', 'Bah! Then I shall simply wait. I’m good at waiting! I have been waiting for you three since long before you were…'], ['N', 'He stopped. He looked, just for a moment, as if he had nearly dropped something.'], ['V', '…<i>late</i>. INSPECTOR! MY BICYCLE!'],
  ],
  inspEnd: [['in', 'I only did the <i>walls</i>.'], ['gr', 'Did you, now. You can start by carrying <i>these</i>.']],
  chase: [
    ['N', 'He went up the tunnel, and out of the gate, and across the creek, with his knees round his ears, pedalling like a man who has been standing up very straight for the first time in three weeks.'], ['V', 'YOU’LL NEVER CATCH ME! I’M VERY GOOD AT CYCLING! I’VE BEEN A POSTMAN!'], ['N', 'And coming the other way, minding its own business, was a willy-willy.'], ['L', 'They pick up anything that isn’t looking.'],
  ],
  chase2: [['V', 'NOT LIKE THIS!'], ['N', 'It took the bicycle first, and then his hat, and then him. Up he went, round and round, still pedalling.'], ['V', 'I’VE GONE OFF THE OUTBACK!']],
  crows: [
    ['N', 'Six crows came down out of the morning in six small straw sun hats. They hung in the air all round him, and folded their feet, and did nothing at all.'], ['V', 'WELL? CATCH ME!'], ['N', 'The crows looked at him. The crows looked at the ice cream. He had, somehow, kept hold of both of them.'], ['V', 'No.'], ['N', 'The crows went on looking.'], ['V', 'It’s <i>pistachio</i>.'], ['N', 'It was the longest minute of his life. Then, one at a time, with a small sad noise, he held them out.'],
    ['N', 'The crows had the ice creams first. Then they picked him up by the braces, and flew off, slowly, dripping.'],
  ],
  carry1: [['N', 'It took all night. They carried it up by lantern light: every spoon, every boot, every gnome. Mr. Nod slept through the whole thing, in a wheelbarrow, with his arms round his own front door.'], ['ho', 'What about my house?'], ['st', 'We’ll have to lift it.'], ['pl', 'It can’t be lifted. It would take the entire town.'], ['N', 'Everybody looked round. The entire town was there.']],
  liftAsk: 'It takes the <b>whole town</b> to lift a house. Tap <b>LIFT!</b>', liftBtn: 'LIFT!', liftShout: ['Heave!', 'And again!', 'Mind the chimney!', 'My turn!', 'Hic!', 'Left a bit!', 'All together!'],
  carry2: [['N', 'And up it went. Granny Wattle had one corner, and Mrs. Gribble had another. Miss Frostie was smiling. Presley and Alia lifted a doorstep, which is an important part of a house.'], ['ho', 'Mind the floor! It’s a <i>dance</i> floor!']],
  dawn1: [
    ['N', 'At seven o’clock, the town bell rang.'], ['gr', 'Well? What are you all looking at? It’s your <i>birthday</i>.'], ['N', 'There was a present for everybody, and a chair for everybody, and Mr. Stoole sat down. He sat down very slowly, all the way, and shut his eyes, and nobody spoke to him for ten whole minutes.'],
    ['cr', 'Buns!'], ['fr', 'And ices. For <i>everybody</i>. I’ve got a hundred years’ worth of stamps to spend.'], ['po', 'I’ve made you something. All three of you. And one for Alia.'], ['N', 'They were jumpers. They were the same as Keith’s.'], ['L', 'I love it. I love it, and it’s <i>boiling</i>.'],
    ['po', 'Next time you tell me something, my ducks, I’ll put down my knitting <i>first</i>.'],
  ],
  train1: [['N', 'And then Presley, who was standing behind the white line next to Mr. Platt, put her head on one side.'], ['P', 'Listen.'], ['N', 'It was a long way off. It was coming along the rails, through the heat, wobbling. Clack-a-clack. Clack-a-clack.'], ['pl', 'It’s a… That’s a…']],
  train2: [['N', 'It was red, and gold, and extremely rickety. And it was slowing down.'], ['dt', 'Morning! I saw your lamp, from forty miles back. I said to myself, Dot, there’s somebody <i>waiting</i>.'], ['N', 'Mr. Platt opened his mouth. He opened his notebook. He didn’t write anything down. He just stood there, on the platform, behind the white line, being found.'], ['pl', '<i>Very quietly.</i> All… aboard.']],
  bye: [
    ['al', 'Presley go?'], ['P', 'Presley come <i>back</i>.'], ['N', 'They gave each other half a biscuit, already bitten.'], ['al', '<i>Hic.</i> Alia finds you. Alia <i>always</i> finds.'],
    ['N', 'Later, when Little Shade was only a wobble on the horizon, Malina took out the torn photograph.'], ['L', 'They were laughing, Malina. And then somebody tore it in half.'], ['M', '“Never again.” Who wrote that, do you think? Him? Or them?'], ['L', 'I don’t know.'], ['M', 'Then it’s time we stopped running away from him. And asked.'],
    ['N', 'There is one more chapter. Your narrator would like it to be noted that he did not sleep at all well after writing it.'],
  ],

  // ---------- caught! The worst job interview in the world. Funniest first; they get stranger as they go. ----------
  // Each: open lines, a question, its answers, what each answer gets you, the end; `who` gets out (bite, door or hic)
  caughtBy: [['in', 'Unauthorised children. Three. No: <i>four</i>. This way, please.'], ['in', 'Good evening. You’re on my list.'], ['in', 'I thought that wall was breathing.']],
  catch: [
    { k: 'disguise', open: [['N', 'It was very dark. There was a lamp, pointing straight at them, and behind the lamp somebody was eating an ice cream.'], ['vx', 'Ah! <i>Slurp.</i> Visitors! A henchperson must never be recognised. Inspector! The <b>Disguise Box</b>!'], ['N', 'The box was full of moustaches. There was nothing else in it. There were a hundred and four of them.']], ask: 'Which moustache will Malina wear?', opts: ['The curly one', 'The droopy one', 'The one that’s moving'],
      out: [[['N', 'It curled so hard that it tickled her ears.']], [['N', 'It drooped down past her chin. She looked like a walrus who has had some news.']], [['N', '“That’s not a moustache,” said Louis. It walked off. Malina had the curly one instead.']]], end: [['N', 'Louis got one as well. Presley looked at hers. Then she opened her mouth, and ate it.'], ['vx', 'She ATE it. That’s the second one this week. <i>Slurp.</i>'], ['vx', 'You hum when you’re frightened, Malina. Three little notes, going down. You’ve never told anybody that.'], ['N', 'She never had.']], esc: 'hic' },
    { k: 'interview', open: [['vx', '<i>Slurp.</i> Do sit down. I have your application here. You didn’t send one, so I did it for you. Question one!']], ask: '“How good are you at cackling?”', opts: ['Very good', 'Terrible', 'Only on Sundays'], out: [[['vx', 'Splendid! MODEST, too!']], [['vx', 'HONEST! I love it!']], [['vx', 'A <i>specialist</i>! I’ll take two!']]], end: [['vx', 'Do you own a cape?'], ['N', 'They looked at one another. They did, as it happened, own a cape.'], ['vx', 'And where do you see yourselves in five years?'], ['L', 'Not here.'], ['vx', 'AMBITIOUS! <i>Slurp.</i> …You always read the last page first, don’t you, Louis? In case it’s sad.'], ['N', 'Louis went cold all over. He did do that.']], esc: 'bite' },
    { k: 'laugh', open: [['vx', 'Tonight: <b>Evil Laugh Practice</b>! <i>Slurp.</i> From the tummy! I shall give marks out of ten!']], ask: 'Malina did her best evil laugh. It went…', opts: ['“Mwah ha ha!”', '“Ho ho ho.”', '“Excuse me.”'], out: [[['vx', 'Four. I’ve heard scarier <i>soup</i>.']], [['vx', 'Three. That’s a different person entirely.']], [['vx', 'That was a <i>cough</i>. Two, for manners.']]], end: [['N', 'Louis got one and a half. Then it was Presley’s turn.'], ['P', '<i>Heh.</i>'], ['N', 'There was a long silence. Somewhere in the dark, a pencil fell on the floor.'], ['vx', 'Ten. TEN. I’ve gone all <i>goosepimply</i>.'], ['vx', 'You’re counting the doors, Malina. You always do. You’ve counted one. <i>I</i> count two.']], esc: 'door' },
    { k: 'uniform', open: [['vx', 'Stand still! <i>Slurp.</i> The Inspector is going to measure you for your <b>uniforms</b>. We shan’t be needing the light.'], ['in', 'Left leg: one metre nine. Right leg: a goat.']], ask: 'What size would Malina like?', opts: ['Small', 'Medium', 'Something with pockets'], out: [[['in', 'One extra large.']], [['in', 'One extra, extra large.']], [['in', 'It is <i>all</i> pocket.']]], end: [['N', 'Malina’s sleeves reached the floor. Presley’s trousers came up to her hat. Louis had been given a hat that covered his whole head, and most of his shoulders.'], ['L', '<i>Muffled.</i> I can’t see.'], ['vx', 'PERFECT fit!'], ['vx', 'One sock on, one sock off. That’s how you sleep, Louis, isn’t it? The left one on. Even now.']], esc: 'bite' },
    { k: 'sneak', open: [['vx', 'Your creeping about is a DISGRACE. I could hear you from here! Tonight, I shall teach you to <b>sneak</b>. <i>Slurp.</i> Watch. You won’t even know I’m there.']], ask: 'What should a sneaking person do first?', opts: ['Take off their shoes', 'Hold their breath', 'Look where they’re going'], out: [[['vx', 'Beginner! Shoes stay ON.']], [['vx', 'Breathing is ALLOWED. Look, I’m doing it.']], [['vx', 'Look where they’re GOING? What a peculiar…']]], end: [['N', '<i>CLANG.</i>'], ['N', 'It was a bucket. Then it was a second bucket. Then it was something that rolled for a very long time.'], ['vx', 'That was <i>deliberate</i>. That was the ADVANCED version.'], ['vx', 'You bit the doctor, Presley. The very first day. Before you’d even got a name. <i>Good</i> girl.'], ['P', '…How’d he know?']], esc: 'hic' },
    { k: 'story', open: [['vx', 'It’s late. <i>Slurp.</i> Sit down, sit down. I’ll read you a <b>story</b>.'], ['vx', '“Once upon a time there were three children who were asked a perfectly reasonable question. And they said <i>no</i>.”']], ask: 'He turned the page. It was a very old book.', opts: ['“What happened next?”', '“Is this about us?”', 'Say nothing'], out: [[['vx', '“They were offered a house, and they said no. They were offered a home, and they said no.”']], [['vx', 'It’s about three <i>other</i> children. With the same names.']], [['N', 'He went on reading. The pages were soft, as if they’d been turned a great many times.']]], end: [['vx', '“And so, in the end, the three children…”'], ['N', 'He stopped. He turned the book over. He shook it.'], ['vx', 'The last page is gone. It’s been torn out.'], ['vx', '<i>I</i> didn’t do that.']], esc: 'door' },
    { k: 'contract', open: [['N', 'This time there wasn’t any slurping, not at first. A piece of paper slid into the light, all by itself, and stopped in front of them.'], ['vx', 'It only needs your names. <i>Slurp.</i> Oh, look. It’s <i>got</i> your names.']], ask: 'There were three signatures at the bottom.', opts: ['Look closer', 'Look away', 'Tear it up'], out: [[['L', 'That’s my writing. That’s how I do my L.']], [['N', 'It didn’t help. They’d already seen.']], [['N', 'Malina tore it in half. There was another one underneath. There were a great many underneath.']]], end: [['M', 'We never signed that. We <i>never</i> wrote that!'], ['vx', '<i>Very softly.</i> Not <i>yet</i>.']], esc: 'bite' },
    { k: 'quiet', open: [['N', 'There was the lamp. There was the dark. Nobody said anything.'], ['N', 'There wasn’t any ice cream. There was only somebody breathing, quite slowly, not very far away.']], ask: 'Nobody said anything.', opts: ['“Hello?”', '“We know it’s you.”', 'Hold Presley’s hand'], out: [[['N', 'The breathing stopped. Then it started again, a little closer.']], [['N', 'Nobody answered. The lamp hummed.']], [['N', 'It was a very small hand, and it was holding on very tight.']]], end: [['N', 'And then, so softly that it might have been the lamp, somebody said:'], ['vx', '“Malina.”'], ['N', 'It wasn’t angry. That was the frightening part. It sounded as though it missed her.']], esc: 'hic' },
  ],
  escape: { hic: [['al', 'Hic. Hic. <b>HIC!</b>'], ['N', 'And there wasn’t any dark, and there wasn’t any lamp. There was only a cloud of red dust, and Miss Posy’s front door.']], bite: [['N', 'There was a small, wet, ripping noise. It was Presley, and it was the rope.'], ['P', 'Yuck. <i>Run.</i>']], door: [['L', '<i>Whispering.</i> There’s a draught. There’s a door behind the coats!'], ['N', 'They were through it before the pencil hit the floor.']] },
  caughtTip: 'You got away! Nothing’s lost. Miss Posy’s is always <b>safe</b>.',
  tacheSay: { wa: [['wa', 'That’s a very strong look, dear. Both of you.']], ho: [['ho', 'I say! Very dashing! Is it a theme?']], cr: [['cr', 'I’m not going to mention it. I want you to know that I’m not mentioning it.']], fr: [['fr', 'I had an aunt with one just like that. <i>Sigh.</i> She was very happy.']], gr: [['gr', 'Hmph. No comment.']], pl: [['pl', 'Two moustaches. Unaccompanied. I shall write that down.']], st: [['st', 'You two want a shave? No? No. It’s very… It’s very you.']], tu: [['tu', 'Ting ting! Ooh! Very smart! Is it Saturday?']], no: [['no', 'I’m dreaming again, aren’t I?']], po: [['po', 'Good morning, my… ducks. How nice. You’ve grown.']], in: [['in', 'I see nothing unusual. Good day.']] },
  tacheOff: [['N', 'It was so hot that both moustaches slid off, one after the other, and crawled under the pub.']],

  // ---------- small talk ----------
  alChat: [[['al', 'Three pops. Then sleep. Then three pops!']], [['al', 'Alia can smell Tuesday.']], [['al', '<i>Hic.</i> Didn’t pop. Did nearly pop.']], [['al', 'Presley’s hat’s got <i>ears</i>.'], ['P', 'Alia’s hat’s got <i>shade</i>.']], [['al', 'Everything’s somewhere.']]],
  poChat: [[['po', 'I’m doing Maureen a polo neck. She gets it in the throat.']], [['po', 'Have a lemonade. Have two. It’s the only thing round here that isn’t missing.']], [['po', 'You’ve seen the bird? That bird had my blue slipper. I’ve only the one foot I can go out on.']], [['po', 'Tell me another bit about your Baron. I do like him. Does he sing?']]],
  posyLizards: [['N', 'Keith looked at Malina with one eye, and at lunch with the other.']],
  waChat: [[['wa', 'That one’s from the seaside. That one’s from a lord. I never said he <i>gave</i> it to me.']], [['wa', 'The postie was only just here. You’d think I’d get more letters.']], [['wa', 'Miss Frostie wants feeding up. You can’t live on sighs.']]],
  hoChat: [[['ho', 'Slow, slow, quick-quick, <i>hop</i>!']], [['ho', 'It’s a hundred years, you know, since the first Dust Dance. Or is it ninety-nine? Nobody’s keeping count.']]],
  crChat: [[['cr', 'Don’t slam the door. The buns are nervous.']], [['cr', 'You’ve just missed the postie again. He was only just here. I do like a man who’s pleased to see a bun.']], [['cr', 'Mr. Stoole’s bought eleven loaves and eaten them all standing up. It can’t be good for him.']]],
  noChat: [[['no', 'I counted sheep. They came in. One of them was a goat.']], [['no', 'Zz… <i>What?</i> Yes. I’m awake. I’m always awake.']]],
  noSleep: [['N', 'Mr. Nod was asleep. It was the first time in a fortnight, and he was putting his whole heart into it.']],
  frChat: [[['fr', 'Sold out. <i>Sigh.</i> You could lick the menu.']], [['fr', 'It used to be nice, being the only cool person in town. It’s lonely, though.']], [['fr', 'Everybody screams for it, and then nobody stays to talk.']]],
  grChat: [[['gr', 'Are you buying, or are you breathing?']], [['gr', 'That’s four of you, and I’ve counted eight hands. I’ll count them again when you leave.']], [['gr', 'The postie’s left footprints on my clean floor. White ones. Who leaves <i>white</i> ones?']]],
  plChat: [[['pl', 'The next train is due. That is all I am able to say.']], [['pl', 'Mind the gap. There isn’t one. It’s the principle.']], [['pl', 'I note that Mr. Stoole’s light is on. I note that Mrs. Gribble’s light is on. I note that nobody in this town goes to bed.']]],
  stChat: [[['st', 'Forty kinds of lemonade. Thirty-nine of them are lemon.'], ['L', 'What’s the other one?'], ['st', 'Nobody’s ever been brave enough.']], [['st', 'I nearly sat down this morning. Then I remembered. It’s the <i>remembering</i> that hurts.']], [['st', 'Tully’s good for business. Always nips in. Always asks who’s going to be out.']]],
  tuChat: [[['tu', 'Ting ting! Can’t stop!']], [['tu', 'Nothing for you today! Nothing for anybody! It’s mostly me writing to myself!']], [['tu', 'Lovely door, that. Have you ever noticed what lovely doors there are in this town? Can’t stop!']]],
  inChat: [[['in', 'House Inspector. Merely checking the walls. <i>Tap, tap.</i> A very nice wall.']], [['in', 'Structurally, you are all quite sound. Good day.']], [['in', 'Have you ever listened to a house? They say such interesting things. Mostly “creak”.']]],
  inMeet: [['N', 'A very tall man in a long grey coat was tapping on the wall of the General Store with a small brass hammer. After each tap he put his ear trumpet to the boards and closed his eyes.'], ['M', 'What are you doing?'], ['in', 'House Inspector. Good afternoon. Merely checking that the houses are… <i>still there</i>.'], ['L', 'Why wouldn’t they be?'], ['in', 'Why indeed. <i>Tap, tap.</i> Lovely. Hollow. Lovely.']],
  goatChat: [[['N', '“Meh,” said Duchess, and gave Malina the sort of look you give a sandwich.']], [['N', 'Duchess chewed. It might have been grass. It might have been a map.']]],
  shut: [['L', 'It’s the middle of the night. We can’t go knocking on people’s doors.']], posyFirst: [['al', 'No, no! Posy first! Green door!']], hoppsGone: [['N', 'It was a very neat square.']], mailShut: [['L', '“POST OFFICE. Open 9 until 9.05.” We’ve missed it.']],
  wrongWay: [['L', 'Not that way. Not tonight.']], bellBack: [['M', '<i>Whispering.</i> Not in front of him. Round the back.']], notYet: [['M', 'We can’t go to bed yet. There’s too much to do.']], stay: [['M', 'We’re nearly there. We can’t go back now.']],
  speech: ['“Welcome, dear children! <i>Slurp.</i> No. Welcome, DEAREST children!”', '“And THIS is the pub. It has CHAIRS.” <i>Slurp.</i>', '“Nobody will ever laugh at you again. <i>I’ve</i> checked. They can’t.”', '“Sign here. And here. And… no, that’s jam.”'],
  gateShut: [['L', '“KEEP OUT. WE MEAN IT. DON’T ASK.” It’s locked.'], ['al', 'Don’t like it.']], gateDay: [['M', 'Not in the daylight. Somebody would see us go in, and somebody would tell him.']],
  dry: [['N', 'The horse trough was empty. So was the horse’s expression, on the sign.']],

  // ---------- tips, scares ----------
  vanishOn: 'The Weissmans vanished. All that was left was a shimmer, which out here nobody looks at twice.', vanishNoHeart: 'Presley isn’t feeling brave enough to hold up the Cape yet. Fill the <b>heart</b> first.', scared: ['He came too close. Presley squeaked, and the Cape slipped!', 'Something howled, a long way off. Presley jumped, and the Cape slipped!'], tipCalm: 'Presley is scared. Tap the <b>heart</b> for a hug from Malina, or tap <b>Louis</b> for a whispered story.',
  hugBravo: 'Malina hugged Presley until she stopped shivering. Brave again.', storied: ['Louis whispered the story of the cactus who only wanted a hug. Presley giggled, and was brave again.', 'Louis whispered the story of the star who fell in a lake and liked it better there. Presley was brave again by the end.'],
  shakeOn: 'A willy-willy stood up all round you. He can’t see in. <b>Go!</b>', shakeRest: 'The Shaker needs a moment to settle.', hidden: 'Shh. Hidden.',
  hopNone: 'Alia’s all popped out. A good sleep will fill her up again.', hopNot: 'Alia shook her head. <i>Not from here.</i>', hopT: 'Where shall Alia take us?', hopP: 'Everybody hold hands! <b>{n}</b> left today.', hopHere: 'You’re here', hopShut: 'Not at night', hopTo: ['<i>Hic!</i> Pop!', 'Pop! Everybody checked that they still had both feet.', 'Pop! It smelled of hot dust and hiccups.'],
  pageT: 'The Suspects', pageTip: 'Tap a face to read what people say. Tap <b>“I think it’s them”</b> to put your mark on somebody. You can change your mind.', pageNone: 'Nobody has said anything about them yet. Keep visiting people.', pageMark: 'I think it’s them', pageMarked: '★ My guess', pageOdd: 'Strange things', pagePhoto: 'Look at the photograph', pageOut: 'Not the Baron', pageOpen: 'We don’t know yet.',
  clueDoor: (place, via) => `${place}. Go to ${via} first.`,

  goals: {
    invent: 'Malina has everything she needs. Tap Invent.', intro: 'Wait for the dust to settle on Main Street.', posy1: 'Follow Alia to the round green door in the red hill, at the far end of Main Street.',
    wattle1: 'Visit Granny Wattle: the pink house with the yellow door, on Main Street, at the station end.', hopps1: 'Visit Mr. Hopps: the blue house on Main Street, across from the pub.', crumb1: 'Visit Miss Crumb at the bakery on Main Street, past the bell tower on the left.',
    spoon: 'Find the teaspoon in the bowerbird’s blue garden: under the gum trees across the dry creek, on the left.', boot: 'Get the boot off the windmill at the dry creek: on the right, before the little bridge.', hat: 'Ask Mr. Platt for the baker’s hat: at the ticket window of the station.',
    wattle2: 'Take the teaspoon back to Granny Wattle: the pink house on Main Street.', hopps2: 'Take the boot back to Mr. Hopps: the blue house on Main Street.', crumb2: 'Take the hat back to Miss Crumb, at the bakery on Main Street.', bed1: 'Go back to Miss Posy’s round green door, and climb into the beds.',
    n_shed: 'Something is lit up at the station! Creep down Main Street to the station, and look in the tin shed at the far right-hand end.', n_home: 'Creep back up Main Street to Miss Posy’s round green door.',
    meeting: 'Find out what the shouting is about: at the bell tower, in the middle of Main Street.', nod1: 'Visit Mr. Nod: the grey house with no front door, on Main Street, nearest the red hill.', frostie1: 'Talk to Miss Frostie, at the striped umbrella on Main Street.',
    get_opals: 'Find some opal chips in Miss Posy’s underground home: by the shelf of glass jars.', get_specs: 'Find the lost spectacles at the station: on the bench under the lamp, right of the ticket window.', get_wire: 'Find some fence wire at the dry creek: by the fence in front of the mine gate.',
    scoop: 'Follow the glowing drag marks at the station, to the heap of sand on the far left.', frostie2: 'Take the silver scoop back to Miss Frostie, at the striped umbrella on Main Street.', tully1: 'Talk to Mr. Tully, on the green bench outside the post office on Main Street.', tracks: 'Look for bicycle tracks beside the post office on Main Street, with the Opal Goggles on.', gate: 'Follow the bicycle tracks across the dry creek, to the gate in the far hill.',
    gribble1: 'Visit Mrs. Gribble, behind the counter in the General Store on Main Street.', stoole1: 'Visit Mr. Stoole, behind the bar in the Pub With No Chairs on Main Street.', listen: 'Use the Tin-Can Listener on the round iron lid beside the bell tower, on Main Street.', bed2: 'Go back to Miss Posy’s round green door, and get some sleep.',
    n_lake: 'Creep down Main Street, and take the track to the Salt Lake: on the right as you come from the red hill, just past the bakery.', lakedoor: 'Walk out to the door that is standing all by itself, in the middle of the Salt Lake.', doorback: 'Put the front door back on Mr. Nod’s house: the grey house on Main Street, nearest the red hill.', n_home2: 'Creep back to Miss Posy’s round green door, at the end of Main Street.',
    gone: 'Run to Mr. Hopps’s house on Main Street, across from the pub!', letter: 'Read the letter, in the middle of Main Street.', get_toymill: 'Find the toy windmill in Miss Posy’s cactus garden, outside her round green door on Main Street.', get_bellows: 'Ask Miss Crumb for her old bellows, at the bakery on Main Street.', blow: 'Use the Windmill Blower on the neat square where Mr. Hopps’s house used to be, on Main Street.',
    key: 'See what the bowerbird has found: in its blue garden across the dry creek, on the left.', gribble2: 'Take the key back to Mrs. Gribble in the General Store, on Main Street.', stoole2: 'Ask Mr. Stoole about his hands: behind the bar in the pub on Main Street.', platt2: 'Ask Mr. Platt about his lamp: at the ticket window of the station.', frostie3: 'Ask Miss Frostie who buys the ice cream: at the striped umbrella on Main Street.', minekey: 'Ask Miss Posy for the key to the mine, in her underground home.', bed3: 'Climb into the beds at Miss Posy’s, and wait for the dark.',
    n_mine: 'Creep to the dry creek, and unlock the mine gate in the far hill.', hub: 'Go down the mine to the place where the tunnel splits in two, and listen.', copy: 'Follow the music: take the right-hand tunnel, to the very bottom of the mine.', little: 'Go to the last little house, at the far end of the street at the bottom of the mine.', half: 'Look at the torn photograph on the wall between the beds, in the little house.', accuse: 'Open the suspects page in the little house, and name the Baron.', bell: 'Creep to the rope of the town bell, in the middle of the street at the bottom of the mine.',
  },
  hints: {
    invent: 'You’ve got all the parts, Malina. Tap Invent!', intro: 'I’ve got dust in my ears.', posy1: 'It’s that round green door, right at the end. In the hill.', wattle1: 'Granny Wattle’s in the pink house. Yellow door.', hopps1: 'Mr. Hopps lives in the blue house. You can hear him hopping.', crumb1: 'I can smell the bakery from here. Past the bell tower, on the left.',
    spoon: 'Alia said a bird’s got it, at the creek.', boot: 'Round and round. It’s got to be the windmill, at the creek.', hat: 'The hat’s got a ticket on. That’s Lost Property, at the station.', wattle2: 'Granny Wattle’s waiting for that spoon. So’s Arthur.', hopps2: 'Mr. Hopps can’t dance till he’s got that boot.', crumb2: 'The bread needs that hat.', bed1: 'We should go back to Miss Posy’s. I’m tired, and it’s nearly dark.',
    n_shed: 'There’s a light at the station. In the tin shed.', n_home: 'Back to Miss Posy’s. Listen for the tapping.', meeting: 'The shouting’s coming from the bell tower.', nod1: 'Mr. Nod’s house is the grey one, by the hill. You can’t miss it. There’s no door.', frostie1: 'Let’s ask Miss Frostie. She’s under the striped umbrella.',
    get_opals: 'Miss Posy’s got jars and jars of opals.', get_specs: 'Somebody’s left their glasses on the bench at the station.', get_wire: 'There’s loose wire on the fence by the mine gate, over the creek.', scoop: 'Alia said it’s under the sand, at the station.', frostie2: 'Miss Frostie’s still using a shoehorn.', tully1: 'We haven’t talked to Mr. Tully properly. He’s by the post office.', tracks: 'A bicycle always leaves tracks. Try the goggles, by the post office.', gate: 'The tracks go over the creek.',
    gribble1: 'We need something hollow. The General Store might have old tins.', stoole1: 'We need string. Mr. Stoole looks like a man with string.', listen: 'There’s a round iron lid, by the bell tower. I bet it goes down a long way.', bed2: 'It’ll be dark soon. Let’s go back to Miss Posy’s.', n_lake: 'The Salt Lake. There’s a track to it off Main Street.', lakedoor: 'It’s right there. In the middle of nothing.', doorback: 'Mr. Nod’s going to be so pleased.', n_home2: 'Miss Posy’s. Quietly.',
    gone: 'That came from Mr. Hopps’s!', letter: 'Let’s see what Mrs Claire says.', get_toymill: 'Miss Posy’s got a toy windmill, in with the cactuses.', get_bellows: 'We need something that puffs. Miss Crumb’s got bellows for the oven.', blow: 'Somebody’s swept that square much too carefully.', key: 'The bird was looking very pleased with itself, wasn’t it?', gribble2: 'Mrs. Gribble’s going to have to tell us now.', stoole2: 'It wasn’t a cat. Let’s ask Mr. Stoole again.', platt2: 'We still don’t know what Mr. Platt’s lamp is for.', frostie3: 'Somebody eats all that ice cream. Miss Frostie must know <i>something</i>.', minekey: 'Miss Posy dug that mine. She’ll have a key.', bed3: 'We’ll go tonight, when nobody can see us.',
    n_mine: 'Over the creek, and up to the gate. We’ve got the key.', hub: 'Keep going down. Stay together.', copy: 'The right-hand tunnel. Where the music is.', little: 'That little house at the end. The one with the light on.', half: 'There’s a photograph on the wall.', accuse: 'It’s time. Get out the suspects page.', bell: 'The bell rope’s right behind him. Quiet as mice.',
  },
  looks: [
    ['street', 0, -21.6, 'Look at the statue', 'statue'],
    ['street', 9.0, -42.6, 'Look at the post office', [['L', '“POST OFFICE. Open 9 until 9.05.” There’s a tape measure hanging on a hook, and nineteen parcels, all the same size. They’re all addressed to “The Occupant”.']]],
    ['street', 13.0, -72.4, 'Look at the old truck', [['N', 'A tree had grown through the floor of the truck and out of the roof. It had a parking ticket on it.']]],
    ['creek', 14.8, -13.6, 'Look in the tank', [['N', 'There was some water, some sky, and a frog who had bought the place for the quiet.']]],
    ['creek', 1.6, -26.8, 'Look at the creek bed', [['L', '“DANGER: DEEP WATER.” It’s last been true on a Thursday.']]],
    ['creek', -5.4, -59.6, 'Look at the old tower', [['L', 'It’s for hauling buckets up out of the mine. The rope’s new. Everything else is a hundred years old, and the rope’s <i>new</i>.']]],
    ['station', 7.4, -10.4, 'Read the big sign', [['L', '“LITTLE SHADE. All trains stop here. (Pending.)”']]],
    ['station', -14, -11.8, 'Look at the luggage', [['N', 'Three suitcases and a hatbox, all packed and ready, for a train eleven years late. Somebody dusts them every morning.']]],
    ['lake', -10.4, -21.6, 'Look at the boat', [['L', '“NO FISHING.” I don’t think it’s going to be a problem.']]],
    ['posy', -2.1, -3.4, 'Look at the emu lamp', [['po', 'That’s Gerald. He was a wedding present. I never got married, but I got Gerald.']]],
    ['posy', 2.3, -5.9, 'Look at the opals', [['N', 'If you looked at them from the left they were green, and if you looked at them from the right they were pink. If you looked at them for long enough, they looked at you.']]],
    ['wattle', .5, -4.4, 'Look at the hat on the chair', [['wa', 'That’s Arthur’s. It likes to be near the table.']]],
    ['hopps', -2.4, -4.8, 'Look at the gramophone', [['L', '“The Dust Dance. Side one: fast. Side two: faster.”']]],
    ['bakery', -2.9, -5, 'Look at the bread', 'bread'],
    ['nod', -.3, -4.0, 'Look at the bed', [['N', 'It had twelve pillows. Each of them had a name, and none of them was working.']]],
    ['store', -1.4, -3.2, 'Look at the shelves', [['L', '“PEACHES: gone. BUTTONS: gone. SOAP: some.” She’s written it on every gap.']]],
    ['pub', -4.0, -4.6, 'Play the piano', [['N', 'Malina played a note. Forty bottles of lemonade hummed it back, slightly flat.']]],
    ['pub', 0, -3.4, 'Look at the marks on the floor', [['N', 'Four little marks, and four little marks, and four little marks. It looked as though the chairs had tiptoed out.']]],
    ['mine', -7.4, -49, 'Look at the bench', 'shop'],
    ['copy', -4.6, -17.4, 'Look at the bakery', [['N', 'It was made of eleven front doors. One of them still had a letter box, and in the letter box was a letter, and on the letter was painted the word LETTER.']]],
    ['copy', 7.0, -27.6, 'Look at Mr. Hopps’s house', [['N', 'It was Mr. Hopps’s house, all right. His slippers were still by the bed. A wooden Mr. Hopps stood at the window, and he had been given <i>both</i> boots.']]],
    ['little', .9, -1.4, 'Look at the bolt', 'bolt'],
  ],
  statue: { d1: [['L', '“Ezekiel Shade, who found this place by accident.” Somebody’s stolen his hat.']], d2: [['L', 'There’s only his boots left. “Ezekiel Shade, who found this place by accident.” And now somebody’s found <i>him</i>.']], d3: [['N', 'There was a stone block, and a brass plate, and no Ezekiel whatsoever. A galah had moved in.']] },
  bread: { flat: [['N', 'Eighteen loaves, as flat as slippers. They didn’t look sorry, either.']], up: [['N', 'Eighteen loaves, standing up straight. When Miss Crumb walked past, they stood up straighter.']] },
  opens: {
    postbox: ['Open the letter box', [['N', 'It was full of letters. They were all addressed to “Everybody”, and they all said: “OUT ON WEDNESDAY? DO SAY.”']]], crate7: ['Open the crate behind the pub', [['N', 'Sandpaper. It had all been used, on both sides, and some of the edges.']]], feedbin: ['Open the feed bin', [['N', 'Oats. Duchess had eaten all the oats, and then she had eaten the word OATS.']]], chest7: ['Open the chest', [['N', 'Eleven left-handed gloves. Whoever was collecting left-handed things had missed these.']]],
    billy: ['Open the picnic box', [['N', 'A tin mug, a teabag, and a note: “BACK IN FIVE MINUTES.” The teabag had a cobweb on it.']]], tackle: ['Open the fishing box', [['N', 'Hooks, floats, and a stuffed fish with a look of great surprise.'], ['P', 'Fishy!']]], suitcase7: ['Open the suitcase', [['N', 'Seventeen railway timetables, ironed.']]], mailbag: ['Open the mail sack', [['N', 'Tubs. Empty ones, licked clean, dozens of them. Somebody had written RUBBISH on the sack, and underlined it.'], ['P', 'Strawberry.']]],
    boatbox: ['Open the box by the boat', [['N', 'A life jacket and a bucket. Both of them were extremely dry.']]], dresser: ['Open the dresser', [['N', 'Forks. They were in the dark, at the back, and they knew what they’d done.']]], bootbox7: ['Open the boot box', [['N', 'Forty years of worn-out dancing boots, each with a date and a girl’s name. They were all the same name.']]], breadbin: ['Open the bread bin', [['N', 'One bun, on a cushion. The label said: “THE FIRST ONE.”']]],
    blanketbox: ['Open the blanket box', [['N', 'A hot-water bottle, some warm milk, a book called <i>Interesting Gravel</i>, and a hammer.']]], tilldrawer: ['Open the drawer', [['N', 'Ribbon. Yards and yards of ribbon, all the colours there are, and a very small pair of scissors.'], ['gr', 'OUT of that!']]], icebox: ['Open the ice box', [['N', 'Lemons. In the middle of them, on its own, was the one that wasn’t.']]], knitbag: ['Open the knitting bag', [['N', 'A pattern for a jumper: “To fit: one skink, medium.”']]],
    dynamite: ['Open the old box', [['N', 'It said DYNAMITE on the lid. Inside was a packed lunch. On the packed lunch it said DYNAMITE (CHEESE).']]], toolbox: ['Open the toolbox', [['N', 'Nails, glue, and a paintbrush still wet with blue. There was a list pinned inside the lid. “MONDAY: sky. TUESDAY: more sky. WEDNESDAY: ladder.”']]], wardrobe7: ['Open the wardrobe', [['N', 'Three small uniforms, hanging in a row, in exactly their sizes. The pockets had been sewn on by hand, not very well. Somebody had pricked their finger.']]],
  },
  thoughts: {
    L: 'Five people. Nine secrets. One of them isn’t a secret. One of them’s a lie.', M: 'Tin, string, wheel, sail. You can build anything out here, except shade.', al: 'Somebody smells of two people.', po: 'Knit one, purl one, poor loves, purl one. They do so want somebody to believe them.',
    tu: 'Left at the pump. Right at the pub. Letters, letters. Hot, hot, hot.', fr: 'Vanilla. Strawberry. Loneliness. We’re out of vanilla.', gr: 'Red paper for Stoole. Blue for Nod. <i>Don’t</i> smile. They’ll know.', pl: 'Seven minutes late. Seven minutes and eleven years.', st: 'Four legs. Four legs each. Why did I say I’d do <i>legs</i>?', in: 'Hollow. Hollow. Not hollow. Oh, that one’s a person.',
    wa: 'One hundred and ninety, my love. All home.', ho: 'And one, and two, and <i>turn</i>.', cr: 'Rise. Rise. RISE.', no: 'Zz. Not asleep. Zz.', wood: 'There were no thoughts there at all. That was the worst thing about it.',
  },
};
