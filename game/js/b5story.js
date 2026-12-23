// b5story.js — every word of the bonus chapter "The Day That Wouldn't End". Original text for this game.
// ['N', ...] is the narrator; <b>word</b> in one of Louis's lines teaches that word. TASKS is the whole puzzle: who needs what, where, and in which part of the day.
import { WORDS, WORD_ORDER, WORD_CH, CLUES, JUNK, JUNK_ICON, GADGETS, NAMES, T } from './story.js';

export const WORDS5B = {
  consecutive: 'one after another, with no gaps. Three consecutive biscuits is three biscuits without stopping.',
  premonition: 'a feeling that you know what is about to happen. Usually it is only a feeling. Today it is a list.',
  inevitable: 'certain to happen, whatever you do. Unless you have a cushion.',
  catastrophe: 'a disaster with extra disaster on top.',
  poignant: 'sad in a way that catches you just under the ribs, because it matters.',
  collaborate: 'to make something together, so that nobody can say which half was theirs.',
  perpetual: 'going on and on for ever, without stopping, like a waterfall, or a teacher on the subject of shoes.',
  apprentice: 'somebody who learns a job by standing next to a person who is good at it.',
};
Object.assign(WORDS, WORDS5B); for (const w of Object.keys(WORDS5B)) { WORD_ORDER.push(w); WORD_CH[w] = 15; }

Object.assign(CLUES, {
  b5again: ['The same day, twice', 'The same pigeon. The same ice cream. The same sneeze. It was yesterday&rsquo;s fair all over again, and only we remember it.'],
  b5sign: ['The sign over the tower door', '<i>The Big Bell rings Tomorrow in. It will not ring until six people have had a good day.</i> There are six brass stars underneath.'],
  b5hood: ['Somebody in a grey hood', 'Everybody does the same things every day. The person in the grey hood stands somewhere <i>different</i> every morning. So that person remembers too.'],
  b5stars: ['Six gold stars', 'All six people have had a good day. The clock tower door is open.'],
  b5drawer: ['A drawer with a star on it', 'Forty drawers, all labelled <i>The Day of the Marrow Fair.</i> In the last one is a note: <i>Not yet. Just one more.</i>'],
  b5tansy: ['Tansy', 'She wound the day back forty times because she did not want it to be the last one. All she had to do was say so. That was the hard part.'],
});
Object.assign(JUNK, { b5cushion: 'The biggest cushion', b5red: 'Red bunting string', b5green: 'Green wool', b5brown: 'Brown parcel string' });
Object.assign(JUNK_ICON, { b5cushion: '\u{1F6CB}\uFE0F', b5red: '\u{1F6A9}', b5green: '\u{1F9F6}', b5brown: '\u{1F4E6}' });
Object.assign(GADGETS, {
  b5cape: { ch: 15, name: 'The Vanishing Cape', parts: [], does: 'Hides all three of you, as long as Presley is not frightened.', built: [['M', 'Good cape.']] },
  b5plait: { ch: 15, name: 'The Never-Snap String', parts: ['b5red', 'b5brown', 'b5green'], does: 'Three strings plaited into one. It holds a kite, a goat, or a grudge.', built: [['M', 'One string snaps. Two strings argue. Three strings, plaited, hold on to each other.'], ['P', 'Like us!'], ['L', 'Yes. Except that we tangle.']] },
});
Object.assign(NAMES, {
  b5bat: 'Mr. Batterby', b5das: 'Miss Dash', b5ber: 'Bertram Sprout', b5bas: 'Basil Sprout', b5twi: 'Mr. Twill', b5min: 'Minnow', b5bel: 'Miss Bellow',
  b5dil: 'Mrs. Dilly Plum', b5toc: 'Mr. Ambrose Tock', b5tan: 'Tansy', b5hoo: 'Somebody in a grey hood', b5owl: 'The Minute Owl',
});
Object.assign(T.junk, {
  b5cushion: [['N', 'It was the biggest cushion in the world, or at any rate in the caravan. Presley could not see over it.'], ['P', 'I live here now.']],
  b5red: [['N', 'A good length of red string, left over from the bunting.'], ['M', 'That&rsquo;s one.']],
  b5brown: [['N', 'Brown parcel string from the basket by the post box. Miss Dash had written <i>PLEASE TAKE SOME</i> on it, and nobody ever had.'], ['L', 'So we are being kind to a basket.']],
  b5green: [['N', 'A ball of green wool, from Mrs. Plum&rsquo;s knitting basket.'], ['b5dil', 'Take it, my duck. I only knit to keep my fingers from getting ideas.']],
});

export const PARTS = ['Morning', 'Noon', 'Afternoon', 'Sunset'];
export const WHO = ['bat', 'das', 'bro', 'twi', 'min', 'bel'];                        // the six cards of the Good Day List, in the order they are suggested
export const CARD = {                                                                   // name on the card, picture, what goes wrong, when, and what each of the three steps found out
  bat: { name: 'Mr. Batterby', job: 'the baker', face: 'b5bat', part: 1, wrong: 'His seven-storey cake falls over.', done: ['The cake falls over at Noon.', 'One table leg is short, so the cake always falls towards the duck pond.', 'You were standing there with a cushion.'] },
  das: { name: 'Miss Dash', job: 'the postwoman', face: 'b5das', part: 3, wrong: 'She has an old letter, and is too afraid to deliver it.', done: ['She hides an old letter at Sunset, and cries.', '&ldquo;B. and B.&rdquo; are Bertram and Basil Sprout.', 'The letter was delivered, eleven years late.'] },
  bro: { name: 'Bertram and Basil', job: 'the marrow brothers', face: 'b5ber', part: 2, wrong: 'They quarrel over who grew the giant marrow.', done: ['They quarrel in the Marrow Tent in the Afternoon.', 'They each had half of their mother&rsquo;s letter.', 'You put the letter back together.'] },
  twi: { name: 'Mr. Twill', job: 'the kite-maker', face: 'b5twi', part: 1, wrong: 'His best kite breaks its string and flies away.', done: ['The kite string snaps at Noon.', 'One string is not enough. It needs three, plaited.', 'You gave him the Never-Snap String.'] },
  min: { name: 'Minnow', job: 'the singer', face: 'b5min', part: 2, wrong: 'She is too shy to sing at the bandstand.', done: ['In the Afternoon she runs off the bandstand.', 'She only needs somebody else to start the tune: red, yellow, blue, blue, green.', 'You rang the first notes, and she sang.'] },
  bel: { name: 'Miss Bellow', job: 'the goose-keeper', face: 'b5bel', part: 0, wrong: 'Her geese get out, and will not come back.', done: ['The geese get out in the Morning.', 'They only come home for one soft honk.', 'Minnow copied the honk, and home they came.'] },
};
export const STEPS = ['See what goes wrong', 'Find out how to stop it', 'Put it right'];

// Every job in the chapter, in the order it is suggested. who: whose card; step: 0, 1, 2; part: when it can be done (null: any time); at: a spot in b5areas.js; needs: what must be done first.
// go: the goal; when: said first if it is the wrong part of the day; hint: what Louis says; short: the place, for the Courageous Clue; label: the button.
// Nothing ever un-happens: a job done stays done, every part of the day can be rung for from every other, and "needs" has no circles in it. So it cannot get stuck (tools/playb5.mjs proves it).
export const TASKS = {
  hello: { part: 0, at: 'bat', icon: '\u{1F382}', go: 'Say hello to Mr. Batterby the baker. He is at the cake stall, beside the duck pond.', when: 'Mr. Batterby is waiting to say hello.', hint: 'There&rsquo;s a very tall cake beside the duck pond. We should say hello to the baker while it&rsquo;s still tall.', short: 'Mr. Batterby, at the cake stall beside the duck pond', label: 'Say hello to Mr. Batterby' },
  bat1: { who: 'bat', step: 0, part: 1, at: 'cake', icon: '\u{1F382}', needs: ['hello'], go: 'It is Noon. Go to the cake stall beside the duck pond, and watch Mr. Batterby cut his cake.', when: 'Mr. Batterby cuts his cake at Noon.', hint: 'It&rsquo;s Noon. Let&rsquo;s watch the cake, at the stall beside the duck pond.', short: 'The cake stall, beside the duck pond', label: 'Watch the cake' },
  dusk: { part: 3, at: 'tock', icon: '\u{1F307}', needs: ['bat1'], go: 'It is Sunset. Go to the clock tower, and say goodnight to Mr. Tock.', when: 'Mr. Tock closes the fair at Sunset.', hint: 'It&rsquo;s Sunset. Mr. Tock is closing the fair, in front of the clock tower.', short: 'Mr. Tock, in front of the clock tower', label: 'Say goodnight to Mr. Tock' },
  sign: { part: null, at: 'sign', icon: '\u{1F4DC}', needs: ['dusk'], go: 'Read the sign over the door of the clock tower, at the far end of the green.', hint: 'There&rsquo;s writing over the clock tower door, at the far end of the green. I like writing. It stays still.', short: 'The sign over the clock tower door', label: 'Read the sign' },

  bat2: { who: 'bat', step: 1, part: 0, at: 'leg', icon: '\u{1F50D}', needs: ['sign'], go: 'Find out why the cake falls. It is Morning, so look under Mr. Batterby&rsquo;s cake table, beside the duck pond.', when: 'Mr. Batterby sets up his cake table in the Morning.', hint: 'Cakes don&rsquo;t fall for no reason. Let&rsquo;s look under the cake table, beside the duck pond.', short: 'Under the cake table, beside the duck pond', label: 'Look under the cake table' },
  bat3: { who: 'bat', step: 2, part: null, at: 'plum', icon: '\u{1F6CB}\uFE0F', needs: ['bat2'], go: 'You need something soft for the cake to land on. Ask Mrs. Dilly Plum for a cushion, in the green tea caravan near the gate.', hint: 'We can&rsquo;t stop it falling. But we can choose what it falls <i>on</i>. Mrs. Plum&rsquo;s tea caravan, near the gate, is mostly cushions.', short: 'Mrs. Dilly Plum, in the green tea caravan', label: 'Ask Mrs. Plum for a cushion' },
  bat4: { who: 'bat', step: 2, part: 1, at: 'catch', icon: '\u{1F6CB}\uFE0F', needs: ['bat3'], go: 'It is Noon. Stand on the duck pond side of the cake table, with the cushion.', when: 'The cake falls at Noon, and now you have a cushion to catch it.', hint: 'The short leg is on the duck pond side of the cake table, so that&rsquo;s the way it falls. That&rsquo;s where we stand with the cushion.', short: 'The duck pond side of the cake table', label: 'Stand here with the cushion' },

  das1: { who: 'das', step: 0, part: 3, at: 'das', icon: '\u2709\uFE0F', needs: ['bat4'], go: 'It is Sunset. Miss Dash the postwoman is by the post box, near the gate. See what is wrong.', when: 'Something makes Miss Dash the postwoman sad at Sunset.', hint: 'Miss Dash is by the post box, near the gate, and she&rsquo;s holding something behind her back.', short: 'Miss Dash, by the post box near the gate', label: 'See what is wrong' },
  das2: { who: 'das', step: 1, part: null, at: 'card', icon: '\u{1F3F7}\uFE0F', needs: ['das1'], go: 'Find out who &ldquo;B. and B.&rdquo; are. Read the name card on the giant marrow, in the Marrow Tent.', hint: 'The letter says &ldquo;B. and B.&rdquo; There&rsquo;s a giant marrow in the Marrow Tent with a name card on it. People who grow big marrows like you to know it.', short: 'The name card on the giant marrow, in the Marrow Tent', label: 'Read the name card' },
  das3: { who: 'das', step: 2, part: 0, at: 'das', icon: '\u2709\uFE0F', needs: ['das2'], go: 'It is Morning. Tell Miss Dash that &ldquo;B. and B.&rdquo; are Bertram and Basil. She is by the post box, near the gate.', when: 'Miss Dash takes the letters round in the Morning. That is the time to tell her who &ldquo;B. and B.&rdquo; are.', hint: 'B. and B. are Bertram and Basil Sprout. Let&rsquo;s tell Miss Dash, by the post box near the gate.', short: 'Miss Dash, by the post box near the gate', label: 'Tell Miss Dash who B. and B. are' },

  bro1: { who: 'bro', step: 0, part: 2, at: 'quarrel', icon: '\u{1F952}', needs: ['bat4'], go: 'It is Afternoon. Go into the Marrow Tent, and see what the two old brothers are shouting about.', when: 'The marrow prize is given in the Marrow Tent, in the Afternoon.', hint: 'It&rsquo;s Afternoon, and there&rsquo;s shouting coming from the Marrow Tent. We should be nosy.', short: 'The two brothers, in the Marrow Tent', label: 'Listen to the brothers' },
  bro2: { who: 'bro', step: 1, part: 0, at: 'ber', icon: '\u{1F4C4}', needs: ['bro1', 'das3'], go: 'It is Morning. The brothers tore their mother&rsquo;s letter in two. Ask Bertram for his half. He is by the water pump, near the bandstand.', when: 'The brothers tore their mother&rsquo;s letter in two. You can ask them for the halves in the Morning.', hint: 'We need both halves of the letter. Bertram has one. He&rsquo;s by the water pump, near the bandstand.', short: 'Bertram, by the water pump near the bandstand', label: 'Ask Bertram for his half' },
  bro3: { who: 'bro', step: 1, part: 0, at: 'bas', icon: '\u{1F4C4}', needs: ['bro2'], go: 'It is still Morning. Now ask Basil for the other half of the letter. He is by his wheelbarrow, near the clock tower.', when: 'Basil has the other half of the letter. You can ask him for it in the Morning.', hint: 'One half of a letter is only half a letter. Basil has the rest. He&rsquo;s by his wheelbarrow, near the clock tower.', short: 'Basil, by his wheelbarrow near the clock tower', label: 'Ask Basil for his half' },
  bro4: { who: 'bro', step: 2, part: 2, at: 'quarrel', icon: '\u{1F4DC}', needs: ['bro3'], go: 'It is Afternoon. Go to the two brothers in the Marrow Tent, and put the two halves of the letter together.', when: 'You have both halves of the letter. The brothers quarrel in the Marrow Tent in the Afternoon.', hint: 'We have both halves. Let&rsquo;s put them together in front of the brothers, in the Marrow Tent.', short: 'The two brothers, in the Marrow Tent', label: 'Put the letter together' },

  twi1: { who: 'twi', step: 0, part: 1, at: 'twi', icon: '\u{1FA81}', needs: ['bat4'], go: 'It is Noon. Go to Mr. Twill at the kite stall, and watch him fly his best kite. The kite stall is by the oak tree.', when: 'Mr. Twill flies his best kite at Noon.', hint: 'It&rsquo;s Noon. Mr. Twill is flying his best kite, at the kite stall by the oak tree.', short: 'Mr. Twill, at the kite stall by the oak tree', label: 'Watch the kite' },
  twi2: { who: 'twi', step: 1, part: 3, at: 'oak', icon: '\u{1F333}', needs: ['twi1'], go: 'It is Sunset, and the kite has come down in the oak tree. Look at its broken string.', when: 'The kite comes down in the oak tree at Sunset.', hint: 'The kite is in the oak tree now. Let&rsquo;s see what happened to that string.', short: 'The broken string, under the oak tree', label: 'Look at the broken string' },
  red: { who: 'twi', step: 2, part: null, at: 'red', icon: '\u{1F6A9}', needs: ['twi2'], go: 'Mr. Twill&rsquo;s kite needs three strings plaited together. First get the red string, on the pole beside the Marrow Tent.', hint: 'Three strings. The first is red. It&rsquo;s on the bunting pole, beside the Marrow Tent.', short: 'The red string, on the pole beside the Marrow Tent', label: 'Take the red string' },
  brown: { who: 'twi', step: 2, part: null, at: 'brown', icon: '\u{1F4E6}', needs: ['red'], go: 'Now get the brown string. It is in the basket beside the post box, near the gate.', hint: 'The second string is brown. It&rsquo;s in the basket beside the post box, near the gate.', short: 'The brown string, in the basket beside the post box', label: 'Take the brown string' },
  green: { who: 'twi', step: 2, part: null, at: 'wool', icon: '\u{1F9F6}', needs: ['brown'], go: 'Last, get the green wool. It is in the knitting basket in Mrs. Plum&rsquo;s tea caravan.', hint: 'The last one is green wool. Mrs. Plum has a basket of it, in the tea caravan.', short: 'The green wool, in the knitting basket in the tea caravan', label: 'Ask for the green wool' },
  plait: { who: 'twi', step: 2, part: null, at: null, icon: '\u{1F527}', needs: ['green'], go: 'You have all three strings! Press the Invent button, and build the Never-Snap String.', hint: 'Three strings and one Malina. Press the Invent button.', short: 'Press the Invent button. You have all three strings', label: '' },
  twi3: { who: 'twi', step: 2, part: 1, at: 'twi', icon: '\u{1FA81}', needs: ['plait'], go: 'It is Noon. Give the Never-Snap String to Mr. Twill, at the kite stall by the oak tree.', when: 'You have the Never-Snap String. Mr. Twill needs it when he flies his kite at Noon.', hint: 'Mr. Twill is about to fly that kite on one string. Let&rsquo;s give him three, at the kite stall by the oak tree.', short: 'Mr. Twill, at the kite stall by the oak tree', label: 'Give him the Never-Snap String' },

  min1: { who: 'min', step: 0, part: 2, at: 'stage', icon: '\u{1F3B5}', needs: ['four'], go: 'It is Afternoon. Go to the bandstand, and listen to Minnow sing.', when: 'Minnow is going to sing at the bandstand in the Afternoon.', hint: 'It&rsquo;s Afternoon. There&rsquo;s a girl on the bandstand who looks as if she&rsquo;d rather be a hat stand.', short: 'Minnow, at the bandstand', label: 'Listen to Minnow' },
  min2: { who: 'min', step: 1, part: 3, at: 'minS', icon: '\u{1F442}', needs: ['min1'], go: 'It is Sunset. Somebody is singing behind the green tea caravan. Go and see who it is.', when: 'Minnow only sings when nobody is looking. She goes behind the tea caravan at Sunset.', hint: 'Listen. Somebody&rsquo;s singing, behind the tea caravan. Go softly.', short: 'Minnow, behind the green tea caravan', label: 'Listen to Minnow' },
  min3: { who: 'min', step: 2, part: 2, at: 'stage', icon: '\u{1F514}', needs: ['min2'], go: 'It is Afternoon. Go to the bandstand, and start Minnow&rsquo;s tune for her on the coloured bells.', when: 'Now you know Minnow&rsquo;s tune. She tries to sing at the bandstand in the Afternoon.', hint: 'She only needs somebody to make the first noise. The coloured bells are at the front of the bandstand.', short: 'The coloured bells, at the bandstand', label: 'Ring the first notes for Minnow' },

  bel1: { who: 'bel', step: 0, part: 0, at: 'pen', icon: '\u{1FABF}', needs: ['four'], go: 'It is Morning. Go to the goose pen, behind the duck pond, and see why Miss Bellow is shouting.', when: 'Miss Bellow&rsquo;s geese get out in the Morning.', hint: 'It&rsquo;s Morning. All that shouting is coming from the goose pen, behind the duck pond.', short: 'Miss Bellow, at the goose pen behind the duck pond', label: 'See what is wrong' },
  bel2: { who: 'bel', step: 1, part: 3, at: 'pen', icon: '\u{1F442}', needs: ['bel1'], go: 'It is Sunset. Go back to the goose pen, behind the duck pond, and see how the geese come home.', when: 'The geese all come home by themselves at Sunset, and you need to know why.', hint: 'It&rsquo;s Sunset, and the geese are walking home. Nobody&rsquo;s shouting. Let&rsquo;s see why, at the goose pen.', short: 'The goose pen, behind the duck pond', label: 'Watch the geese' },
  bel3: { who: 'bel', step: 2, part: 0, at: 'minM', icon: '\u{1F3B5}', needs: ['bel2', 'min3'], go: 'It is Morning, and the geese are out. Minnow can copy any sound. Ask her to honk like a goose. She is by the bandstand.', when: 'The geese get out in the Morning. Minnow can copy the soft honk that brings them home.', hint: 'Minnow can copy anything she&rsquo;s ever heard. We need a goose. She&rsquo;s by the bandstand.', short: 'Minnow, by the bandstand', label: 'Ask Minnow to honk like a goose' },

  tower: { part: 3, at: 'sign', icon: '\u{1F31F}', needs: ['all'], go: 'All six people have had a good day! It is Sunset. Go in at the open door of the clock tower.', when: 'All six people have had a good day! The clock tower is open, but it has to be Sunset.', hint: 'Six stars, and the clock tower door is open. I would like to say I&rsquo;m not nervous. I would <i>like</i> to.', short: 'The open door of the clock tower', label: 'Go into the clock tower' },
  cogs: { part: null, at: 'cogUp', icon: '\u{1FA9C}', needs: ['tower'], go: 'Creep past the clockwork owl. The stairs are at the far end of the Room of Cogs.', hint: 'The stairs are at the far end of the Room of Cogs. The owl can&rsquo;t see you behind things, or in the blue light.', short: 'The stairs, at the far end of the Room of Cogs', label: 'Go up the stairs' },
  drawer: { part: null, at: 'drawer', icon: '\u2B50', needs: ['cogs'], go: 'Find the drawer with the gold star on it. It is half way along the Room of Yesterdays, on the left.', hint: 'Every drawer has a yesterday in it. One of them has a gold star on. It&rsquo;s half way along the Room of Yesterdays, on the left.', short: 'The drawer with a gold star, half way along on the left', label: 'Open the drawer with the star' },
  ladder: { part: null, at: 'drawUp', icon: '\u{1FA9C}', needs: ['drawer'], go: 'Somebody is upstairs. Go up the stairs at the far end of the Room of Yesterdays.', hint: 'There&rsquo;s a light at the top of the stairs, at the far end of the Room of Yesterdays.', short: 'The stairs, at the far end of the Room of Yesterdays', label: 'Go up to the bell' },
  tansy: { part: null, at: 'key', icon: '\u{1F511}', needs: ['ladder'], go: 'Talk to the person in the grey hood, beside the great key in the Bell Room.', hint: 'It&rsquo;s the person in the grey hood, beside the great key in the Bell Room.', short: 'The person in the grey hood, beside the great key', label: 'Talk to the person in the hood' },
  tell: { part: 3, at: 'tell', icon: '\u{1F465}', needs: ['tansy'], go: 'It is Sunset, and everybody is in front of the clock tower. Stand beside Tansy, and help her tell them.', when: 'Everybody is waiting in front of the clock tower at Sunset.', hint: 'She can&rsquo;t say it on her own. Let&rsquo;s stand next to her, in front of the clock tower.', short: 'Tansy, in front of the clock tower', label: 'Stand beside Tansy' },
  bell: { part: null, at: 'rope', icon: '\u{1F514}', needs: ['tell'], go: 'Pull the rope of the Big Bell, in the middle of the Bell Room, and ring Tomorrow in!', hint: 'This is it. Pull the rope of the Big Bell, in the middle of the Bell Room.', short: 'The rope of the Big Bell, in the middle of the Bell Room', label: 'Ring the Big Bell' },
  morrow: { part: null, at: 'tansyT', icon: '\u2744\uFE0F', needs: ['bell'], go: 'It is Tomorrow! Look round the green as long as you like. Then say good morning to Tansy, by the clock tower.', hint: 'It&rsquo;s Tomorrow. Nobody knows what happens next, not even us. When you&rsquo;ve looked round, Tansy is by the clock tower.', short: 'Tansy, by the clock tower', label: 'Say good morning to Tansy' },
};
export const AIM = ['Give all six people a good day. Then ring the Big Bell.', 'All six stars are gold. Now ring the Big Bell!', 'It is Tomorrow.'];

export const TB = {
  tasks: TASKS, words: WORDS5B,
  bells: { pond: 'by the duck pond', tent: 'by the Marrow Tent', tower: 'by the clock tower' },
  ring: (w, bell, p, inside) => `${w} ${inside ? 'Go outside, ring' : 'Ring'} the hand bell ${bell}, and choose ${p}.`,
  ringClue: (bell, p) => `The hand bell ${bell}. Ring it, and choose <b style="color:#8a1a14">${p}</b>`,
  places: { b5green: 'go out to the green', b5tea: 'go into the green tea caravan', b5tent: 'go into the Marrow Tent', b5cogs: 'go into the clock tower', b5draw: 'go up the stairs', b5loft: 'go up to the Bell Room' },
  doors: { b5green: 'Go out to the green', b5tea: 'Go into the tea caravan', b5tent: 'Go into the Marrow Tent', b5cogs: 'Go into the clock tower', b5draw: 'Go up the stairs', b5loft: 'Go up to the bell' }, down: 'Go down the stairs',

  // ---------- the first day ----------
  intro: [
    ['N', 'Every year, on the green at Marrow-on-the-Hill, there is a Marrow Fair. A marrow is a vegetable that has given up. The village is extremely proud of them.'],
    ['M', 'There&rsquo;s a kite stall! And cake! And&hellip; is that marrow bigger than Presley?'],
    ['P', 'It&rsquo;s looking at me.'],
  ],
  speech: [
    ['b5toc', 'Good people of Marrow-on-the-Hill! Welcome to our hundredth Marrow Fair! May your marrows be mighty, and your pigeons&mdash;'],
    ['N', 'A pigeon landed on his hat.'],
    ['b5toc', '&mdash;be few.'],
    ['b5das', 'Oh, bother. Strawberry.'],
    ['N', 'That was Miss Dash, the postwoman, dropping her ice cream.'],
    ['b5twi', 'A&hellip; a&hellip; <i>ATISHOO!</i> Pardon my kite.'],
    ['b5toc', 'It is also my last fair. I have kept that clock for fifty years. Tomorrow I retire, and it will be stopped. Ah, well. Has anybody seen my granddaughter? Tansy? No? She&rsquo;s been so quiet.'],
  ],
  intro2: [['L', 'A whole day with nothing sinister in it. I give it until lunch.']],
  hello: [
    ['b5bat', 'Good morning! Seven storeys! Butter, sugar, eleven dozen eggs, and a cherry. I cut it at Noon. <i>Stand back at Noon,</i> I tell everybody, because of the joy.'],
    ['M', 'It&rsquo;s leaning.'],
    ['b5bat', 'It&rsquo;s <i>proud.</i> Now, you&rsquo;re new, so I&rsquo;ll tell you how our fair works. See the brass hand bells, on the striped posts? Nothing happens here until somebody rings one. Ring it, choose Noon, and it&rsquo;s Noon.'],
    ['L', 'You can <i>choose</i>?'],
    ['b5bat', 'How do they do it where you come from? Just let it <i>happen</i>?'],
  ],
  cake1: [['b5bat', 'Ladies! Gentlemen! Geese! The first slice of the seven-storey&mdash;'], ['N', 'The cake leaned a little more. Then it leaned a lot.']],
  cake2: [['N', 'It fell sideways, very slowly, all seven storeys, with the cherry waving from the top.'], ['b5bat', 'My cake. My beautiful cake.'], ['L', 'What a <b>catastrophe</b>.'], ['P', 'Can we eat the catastrophe?'], ['N', 'Poor Mr. Batterby stood there, up to his ankles in icing. There was nothing anybody could do about it now. That is generally how it is with days.']],
  dusk0: [['N', 'At Sunset they lit the lanterns, and everybody went home slowly, looking at their shoes.']],
  dusk1: [
    ['b5toc', 'Well. That was not the best fair we&rsquo;ve had.'],
    ['b5bat', 'My cake.'], ['b5bel', 'MY GEESE.'], ['b5twi', 'My kite.'],
    ['M', 'Everybody&rsquo;s so sad.'],
    ['b5toc', 'It can&rsquo;t be helped, my dear. A day only comes once. Goodnight, all. I&rsquo;ll just hear her strike, one last time.'],
    ['N', 'High up in the crooked tower, something began to turn. The children could feel it in their teeth. It seemed to be turning the wrong way.'],
  ],
  // ---------- and again ----------
  again0: [['N', 'And then it was morning.']],
  again1: [['b5toc', 'Good people of Marrow-on-the-Hill! Welcome to our hundredth Marrow Fair!'], ['L', 'He said that yesterday.'], ['M', 'He said <i>exactly</i> that yesterday.'], ['b5toc', 'May your marrows be mighty, and your pigeons&mdash;']],
  guess: [
    { q: 'What happens next?', o: ['A pigeon lands on his hat', 'His trousers fall down', 'It rains custard'], right: 0, no: [['L', 'I wish. But no. Think about yesterday.']], yes: [['N', 'A pigeon landed on his hat.'], ['b5toc', '&mdash;be few.'], ['M', 'It&rsquo;s the same pigeon!']] },
    { q: 'And what will Miss Dash say?', o: ['&ldquo;Hooray! Chocolate!&rdquo;', '&ldquo;Oh, bother. Strawberry.&rdquo;', '&ldquo;Moo.&rdquo;'], right: 1, no: [['P', 'No! Drops it!']], yes: [['M', 'Oh, bother. Strawberry.'], ['b5das', 'Oh, bother. Straw&mdash; How did you <i>do</i> that?']] },
    { q: 'And Mr. Twill?', o: ['He bows', 'He dances', 'He sneezes'], right: 2, no: [['L', 'That would be a different and better day.']], yes: [['P', 'Bless you!'], ['b5twi', 'What for? I haven&rsquo;t&hellip; a&hellip; <i>ATISHOO!</i> Good heavens. Thank you. In <i>advance.</i>']] },
  ],
  again2: [
    ['L', 'It&rsquo;s the same day. It&rsquo;s yesterday, again, and we&rsquo;re the only ones who remember it.'],
    ['P', 'So the cake isn&rsquo;t fallen!'],
    ['L', 'Not yet. I have a strong <b>premonition</b> about that cake.'],
  ],
  hood1: [['N', 'Everybody on the green was doing what they had done yesterday. Everybody but one.'], ['P', 'Who&rsquo;s <i>that</i>?'], ['N', 'Somebody in a grey hood was standing very still, looking straight at them.'], ['L', 'That person wasn&rsquo;t there yesterday.'], ['N', 'They looked again, and there was nobody.']],
  sign: [
    ['L', '&ldquo;<i>The Big Bell rings Tomorrow in. It will not ring until six people have had a good day.</i>&rdquo;'],
    ['N', 'Underneath were six brass stars. All six were dull.'],
    ['M', 'So <i>that&rsquo;s</i> how we get out! Six people had a horrible day. If we give all six a <i>good</i> day, we can ring the Big Bell, and it&rsquo;ll be tomorrow!'],
    ['L', 'We know everything that&rsquo;s going to go wrong. And we know <i>when.</i> I&rsquo;ll make a list.'],
    ['N', 'Louis made a list. He called it the Good Day List, and drew a star beside every name. He had been waiting all his life for a day that could be organised.'],
    ['L', 'We&rsquo;ll start with Mr. Batterby and his cake.'],
  ],
  tipList: 'The <b>Good Day List</b> is always on the left. Tap it to see who needs you, and what to do next.',
  tipBell: 'You choose when the day moves on. It <b>never</b> moves by itself, so take as long as you like.',
  tipKeep: 'Everything you find out, and everything in your pockets, is still there the next morning.',

  // ---------- Mr. Batterby ----------
  bat2: [['N', 'Under the tablecloth were four table legs. Three of them reached the ground. The fourth was standing on half a bun.'], ['L', 'The short leg is on the duck pond side. So the cake always falls towards the pond. It&rsquo;s <b>inevitable</b>.'], ['M', 'Mr. Batterby, your table wobbles.'], ['b5bat', 'My table? Never. I made it myself. Without <i>measuring!</i>'], ['L', 'He won&rsquo;t believe us. So we had better catch it.'], ['M', 'We need something soft. Something <i>enormous</i> and soft.']],
  plum1: [
    ['b5dil', 'Well, look at you three. You look as if you&rsquo;ve had a very long day.'],
    ['L', 'We&rsquo;ve had the same one twice.'],
    ['b5dil', 'Have you, my duck? Then you&rsquo;ll want two sugars. Sit down. Everything&rsquo;s better sitting down.'],
    ['N', 'Mrs. Dilly Plum did not ask any questions. She put a cup in every hand. It was very quiet and very warm, and it smelled of toast.'],
    ['M', 'Please may we borrow a cushion? The biggest one?'],
    ['b5dil', 'Take it, and don&rsquo;t tell me why. I like a surprise. That poor quiet girl never takes anything but a bun.'],
    ['L', 'What quiet girl?'],
    ['b5dil', 'In a grey hood. She says she comes every morning, but I&rsquo;m sure I&rsquo;ve only seen her the once. She always says goodbye as if she means it.'],
  ],
  wrongside: [['L', 'Not here. The short leg is on the duck pond side.']],
  catch1: [['b5bat', 'Ladies! Gentlemen! Geese! The first slice of the seven-storey&mdash;'], ['M', '&mdash;cake! <i>NOW!</i>']],
  catch2: [['N', 'The cake fell sideways, very slowly, all seven storeys. It landed on the cushion, and sat there, looking surprised.'], ['b5bat', 'You were already <i>standing</i> there. With a <i>cushion.</i> How did you know?'], ['M', 'Lucky guess.'], ['L', 'He bakes. We catch. That is how you <b>collaborate</b>.'], ['b5bat', 'Cake! Cake for everybody! Oh, this is a GOOD day!'], ['N', 'High on the clock tower, a brass star turned to gold.']],
  heart: [['N', 'And here is the strange part. From that day on, whenever the day began again, Mr. Batterby put a book under the short leg. He couldn&rsquo;t have told you why. He had learned it by heart, without knowing.'], ['L', 'So when we put a day right, it <i>stays</i> right.'], ['M', 'One star! Five to go! Now we can help Miss Dash, or the brothers, or Mr. Twill.']],

  // ---------- Miss Dash ----------
  das1: [['b5das', 'Oh! I wasn&rsquo;t hiding anything. Certainly not a letter.'], ['N', 'It was a letter. It was old, and soft at the corners from being hidden.'], ['b5das', 'I dropped it in a puddle on my very first day. Eleven years ago. The ink ran. All you can read is <i>B. and B.</i> I was too ashamed to ask. And every night I think: tomorrow. I&rsquo;ll be brave <i>tomorrow.</i>'], ['L', 'That&rsquo;s <b>poignant</b>. It means it makes you sad because it matters.'], ['M', 'We&rsquo;ll find out who B. and B. are. Then you&rsquo;ll only need to be brave for a <i>minute.</i>']],
  das2: [['L', '&ldquo;<i>THE GIANT. Do not touch. Do not lean. Grown by B. and B. Sprout.</i>&rdquo;'], ['M', 'B. and B.! That&rsquo;s Bertram and Basil! The two old brothers!'], ['P', '<i>Face!</i>'], ['L', 'It has not got a&hellip; oh. It has.']],
  das3: [
    ['M', 'Miss Dash! Your letter is for Bertram and Basil Sprout!'],
    ['b5das', 'What letter? I haven&rsquo;t told anybody about&hellip; Oh, my. Bertram and <i>Basil.</i> They&rsquo;re just over there.'],
    ['P', 'Hold hands?'],
    ['N', 'It took a minute. It was a long one. Then Miss Dash walked straight up to the two old brothers, and held out the letter.'],
    ['b5das', 'This is yours. It&rsquo;s eleven years late. I&rsquo;m so very sorry.'],
    ['b5ber', 'That&rsquo;s Mother&rsquo;s writing.'], ['b5bas', 'We thought she&rsquo;d never written. Oh, you dear girl. You <i>kept</i> it.'],
    ['N', 'They both hugged her at once. Miss Dash cried a little, in the good way.'],
    ['b5das', 'I <i>delivered</i> it. I feel as light as a postcard!'],
    ['b5ber', 'I&rsquo;ll read it first.'], ['b5bas', '<i>I&rsquo;ll</i> read it first.'],
    ['N', 'There was a small, papery noise. Now they had half each.'],
    ['L', 'We&rsquo;ll be back for those.'],
  ],
  // ---------- Bertram and Basil ----------
  bro1: [['b5ber', 'It&rsquo;s MY marrow! I dug the hole!'], ['b5bas', 'It&rsquo;s MY marrow! I carried the water!'], ['b5ber', 'A hole is the main part of a marrow!'], ['b5bas', 'A hole is NOTHING! That&rsquo;s what a hole IS!'], ['N', 'They had been having this quarrel for eleven years.'], ['L', 'Eleven <b>consecutive</b> years. Without one day off.'], ['N', 'Nobody won the prize. Both brothers went home by different gates, to the same house.']],
  broNeed: [['M', 'Somebody has to stop them.'], ['L', 'They won&rsquo;t listen to us. They&rsquo;d listen to somebody they both love.']],
  bro2: [['b5ber', 'My half says &ldquo;<i>Bertram grew it.</i>&rdquo; There you are. In Mother&rsquo;s own hand. Take it! Show everybody!'], ['L', 'It does say that. It also stops in the middle of the line.']],
  bro3: [['b5bas', 'My half says &ldquo;<i>Basil grew it.</i>&rdquo; Signed &ldquo;<i>Mother.</i>&rdquo; You can&rsquo;t argue with that. I&rsquo;ve tried.'], ['M', 'May we borrow it?'], ['b5bas', 'Read it out! Read it out LOUD!']],
  bro4: [['b5ber', 'It&rsquo;s MY marrow!'], ['b5bas', 'It&rsquo;s MY&mdash;'], ['M', 'Wait! We&rsquo;ve got something to read to you. But we&rsquo;ve got to mend it first.']],
  letterL: ['Bertram grew it, and', 'One seed. One hole.', 'Share the prize, and', 'With love from'], letterR: ['Basil grew it.', 'One bucket. Two boys.', 'stop shouting.', 'Mother'],
  letterT: 'Drag the two halves together', letterOk: 'There! That is how she wrote it.',
  bro5: [['L', '&ldquo;<i>Bertram grew it, and Basil grew it. One seed. One hole. One bucket. Two boys. Share the prize, and stop shouting. With love from Mother.</i>&rdquo;'], ['N', 'Nobody shouted. It was so quiet that you could hear the marrow.'], ['b5ber', 'It was a very good bucket, Basil.'], ['b5bas', 'It was a <i>lovely</i> hole, Bertram.'], ['N', 'They went up to fetch the prize together, holding one handle each.']],
  // ---------- Mr. Twill ----------
  twi1: [['b5twi', 'Behold! Doris! Eleven weeks of sewing! Up, my beauty! UP!'], ['N', 'The kite was called Doris. She went up, and up, and up. Then there was a small sound, like <i>pting.</i>'], ['b5twi', 'Oh. Oh, no. Doris! <i>Come back!</i>'], ['N', 'Doris did not come back. She got smaller, over the roofs, until she was only a dot with a tail.'], ['b5twi', 'She&rsquo;s the best I ever made. And I never said goodbye.']],
  twi2: [['N', 'Doris had come back after all. She was upside down in the oak tree, and the end of her string was hanging down.'], ['M', 'It snapped <i>here.</i> Look. It&rsquo;s only one thin string. One isn&rsquo;t enough for a kite that size. It wants three, plaited together.'], ['L', 'There&rsquo;s red string on the bunting pole, brown string by the post box, and Mrs. Plum has green wool.'], ['P', 'We&rsquo;ll save you, Doris!'], ['N', 'Doris said nothing, but she said it hopefully.']],
  twi3: [['b5twi', 'Behold! Doris! Eleven weeks of&mdash;'], ['M', '&mdash;sewing! Use this string.'], ['b5twi', 'Three strings, plaited! Why, that would hold a <i>cow!</i> How did you&hellip; Never mind. Up, my beauty! UP!']],
  twi4: [['N', 'Doris went up, and up, and up. She pulled. The string pulled back. And there she stayed, gold and green against the sky, looking down at everybody&rsquo;s hats.'], ['b5twi', 'She&rsquo;s <i>staying!</i> Oh, look at her! LOOK at her!'], ['P', 'Hello, Doris!'], ['b5twi', 'Forty years I&rsquo;ve made kites. Nobody ever brought me string before.']],
  // ---------- Minnow ----------
  open3: [['N', 'Four gold stars. Two dull ones.'], ['L', 'Minnow, who doesn&rsquo;t sing. And Miss Bellow, who doesn&rsquo;t stop.']],
  min1: [['b5toc', 'And now, a song from young Minnow!'], ['N', 'Everybody looked at Minnow. Minnow looked at everybody. She opened her mouth.'], ['N', 'Nothing came out. It went on coming out for quite a long time.'], ['b5min', 'I&hellip; I&rsquo;ve got to feed my&hellip; shoes.'], ['N', 'And she ran.']],
  min2: [
    ['N', 'Somebody was singing, very softly. Then the somebody was a creaking gate. Then a kettle. Then Baron Vexmoor, coughing.'],
    ['M', 'That was <i>you</i>? All of it?'],
    ['b5min', 'Oh! You weren&rsquo;t supposed to&hellip; Yes. I can copy anything I&rsquo;ve ever heard. Listen: &ldquo;<i>Oh, bother. Strawberry.</i>&rdquo;'],
    ['P', 'AGAIN! Do a frog!'],
    ['N', 'She did a frog. It was such a good frog that a real one answered.'],
    ['L', 'Then why can&rsquo;t you sing at the bandstand?'],
    ['b5min', 'Because they all go quiet and <i>look</i>. It&rsquo;s the quiet. I can&rsquo;t be the one to break it. If somebody else just made the first noise&hellip;'],
    ['M', 'We&rsquo;re brilliant at making noise. What&rsquo;s your tune?'],
    ['N', 'She hummed it. Five notes, on the coloured bells: <i>red, yellow, blue, blue, green.</i> Louis wrote it on the Good Day List.'],
    ['b5min', 'Tansy knows it too. She used to ring it with me. She doesn&rsquo;t come any more.'],
  ],
  min3: [['b5toc', 'And now, a song from young Minnow!'], ['N', 'Everybody looked at Minnow. It went very, very quiet.']],
  tuneT: 'Minnow&rsquo;s tune', tuneSay: 'Ring: red, yellow, blue, blue, green.', tuneNo: 'Nearly! Start again: red, yellow, blue, blue, green.',
  min4: [['N', 'Five notes rang out over the green. The quiet broke, and nobody minded. And Minnow opened her mouth and sang.'], ['N', 'She sang the wind in the bunting, and the geese, and the kettle, and somebody&rsquo;s mother calling them in for tea. Mr. Batterby cried into his apron.'], ['b5min', 'I did it. I <i>did</i> it! Were they looking?'], ['M', 'All of them.'], ['b5min', 'I forgot to notice.'], ['b5min', 'I won&rsquo;t remember this tomorrow, will I? Never mind. Will you come and be my friend again?'], ['M', 'Every single day.']],
  // ---------- Miss Bellow ----------
  bel1: [['b5bel', 'COME BACK! COME BACK, YOU FEATHERY VILLAINS!'], ['N', 'Six geese were going in seven directions. Miss Bellow was the thinnest person in the village, and the loudest in the county.'], ['b5bel', 'GRAVY! THUNDER! BIG TREVOR! SMALL TREVOR! I&rsquo;LL BE AT IT ALL DAY! AGAIN!'], ['L', 'The louder she shouts, the further they go.'], ['b5bel', 'WHAT?'], ['L', 'NOTHING.']],
  bel2: [['b5bel', '<i>I&rsquo;ve lost my voice. I always have, by Sunset. Hush, now. Here comes the good part.</i>'], ['N', 'The oldest goose stood at the gate. Her name was Duchess. She made one small, low sound, like a door being kind.'], ['N', '<i>Hoonk.</i>'], ['N', 'And every goose on the green turned round and walked home.'], ['b5bel', '<i>She&rsquo;ll only do it at bedtime. If I could make that sound in the mornings, I&rsquo;d never shout again. But I&rsquo;ve only the one volume.</i>'], ['M', 'We know somebody who can copy <i>any</i> sound.'], ['P', 'Minnow!']],
  bel2b: [['L', 'But she&rsquo;ll have to stop being shy first.']],
  bel3a: [['M', 'Minnow! Can you do a goose? A soft one? Like this: hoonk?'], ['b5min', 'That&rsquo;s Duchess! Everybody knows Duchess. Wait. How do you know I can do geese?'], ['P', 'Friend. Frog friend.'], ['b5min', 'I <i>like</i> you three. Come on. I&rsquo;ll race you!']],
  bel3b: [['b5bel', 'COME BACK, YOU FEATHERY&mdash;'], ['M', '&mdash;villains! Miss Bellow! Shh! Just for a minute!'], ['N', 'Minnow cupped her hands. It was very quiet. She didn&rsquo;t mind it a bit.'], ['b5min', '<i>Hoonk.</i>']],
  bel3c: [['N', 'Six geese stopped. Six geese turned round. They came home in a line, like a sentence that had been put right.'], ['b5bel', 'Well, I never. &hellip;Oh! Listen to me! I&rsquo;m <i>talking!</i>'], ['L', 'She has a perfectly ordinary voice.'], ['b5bel', 'I haven&rsquo;t heard it for years. It&rsquo;s rather nice.']],
  // ---------- six stars ----------
  allgold: [['N', 'High on the clock tower, the sixth star turned to gold.'], ['N', 'Then there was a <i>clunk.</i> It was the sort of clunk that a very old lock makes when it changes its mind.'], ['M', 'SIX! All six! We&rsquo;ve done it!'], ['L', 'The tower door is open. The Big Bell is at the very top.'], ['P', 'And the grey hood?'], ['N', 'Nobody answered. They had all just seen a light go past the highest window.']],
  bigT: 'All six stars are gold!', bigP: 'You gave all six people a good day. The clock tower is open. <b>Go in at Sunset, and ring the Big Bell.</b>', bigB: 'Hooray!',
  shut: [['N', 'The clock tower door is shut. Over it are six brass stars.'], ['L', 'It opens when all six are gold.']],
  // ---------- the tower ----------
  cogs1: [['N', 'Inside, the clock tower was mostly inside-out clock. Cogs as big as cartwheels went round and round, and none of them hurried.'], ['N', '<i>Tick,</i> said something, and it wasn&rsquo;t the clock.'], ['L', 'That&rsquo;s an owl. A <i>clockwork</i> owl.'], ['N', 'It was the Minute Owl. It has guarded the tower for a hundred years, and has never once blinked, having nothing to blink with.'], ['M', 'Stay behind things, and wait until it&rsquo;s looking the other way.']],
  tipOwl: 'You will hear the owl <b>ticking</b> before you see it. If a yellow <b>!</b> grows over its head, step out of sight. The blue light is always a safe place to hide.',
  owl: [
    [['b5owl', 'NOT. UP. HERE. SMALL. ONES.'], ['N', 'The owl picked them up, all three, in a basket. It tucked a blanket round them. Then it lowered them gently out of the window, on a rope.'], ['P', 'Again!'], ['L', 'No.'], ['N', 'It had left the door open. It was not a very <i>good</i> guard. It was just a very polite one.']],
    [['N', 'The owl put them in the basket again. This time there was a biscuit in it.']],
    [['N', 'Down they went. The owl waved. It had to wave with its whole head.']],
    [['N', 'Down they went again. The owl had put a cushion in the basket. It looked pleased, in brass.']],
  ],
  scared: ['The owl ticked right in Presley&rsquo;s ear, and the Cape came undone.', 'The owl leaned very close, and Presley squeaked.'], tipCalm: 'Give Presley a hug with the heart button, and the Cape will work again.',
  vanishOn: 'Nobody can see you. Keep a little way off, or the ticking will frighten Presley.', noHeart: 'Presley isn&rsquo;t quite brave enough yet.',
  hug: 'Presley feels much better.', story: 'Louis told Presley a very short story about a brave spoon.',
  draw1: [['N', 'The next room was a corridor of drawers, from the floor to the ceiling. Every single drawer was ticking.'], ['L', 'They&rsquo;ve got labels. &ldquo;<i>The Day the Pond Froze.</i>&rdquo; &ldquo;<i>Tuesday, Quite Nice.</i>&rdquo; They&rsquo;re <i>days.</i> Somebody has kept every single yesterday.'], ['P', 'Shh. Owl.']],
  drawer: [['L', 'These are all the same. &ldquo;<i>The Day of the Marrow Fair.</i>&rdquo; &ldquo;<i>The Day of the Marrow Fair.</i>&rdquo; There are forty of them.'], ['M', '<i>Forty?</i>'], ['L', 'It&rsquo;s been happening for forty days. We only got here at the end.'], ['N', 'The last one had a gold star on it. Inside was a little ticking light, and a note, in very small handwriting.'], ['L', '&ldquo;<i>Not yet. Not ready. Just one more.</i>&rdquo;'], ['P', 'Not bad. <i>Sad.</i>'], ['N', 'Above their heads, something creaked. There was a light on the stairs.']],
  // ---------- the bell room ----------
  loft1: [['N', 'At the very top of the tower hung the Big Bell. Beside it was a key as tall as Louis. And somebody in a grey hood was turning it, backwards, with both arms.'], ['M', 'Stop! Please!'], ['N', 'The person in the grey hood stopped. Then they climbed down off two tins of paint, and were suddenly not very big at all.']],
  tan1: [
    ['b5tan', 'You <i>remembered.</i> Nobody ever remembers. You came in from outside, so the day didn&rsquo;t have you in it to wind back.'],
    ['M', 'You&rsquo;re Tansy! You&rsquo;re Mr. Tock&rsquo;s granddaughter! Everybody&rsquo;s been asking where you were!'],
    ['b5tan', 'Tomorrow they stop the clock. Grandpa has looked after it for fifty years. Tomorrow he gives back the key, and comes down the stairs, and it&rsquo;s <i>over.</i>'],
    ['b5tan', 'So I wound the day back. It was only going to be once.'],
    ['L', 'And then it was <b>perpetual</b>.'],
    ['b5tan', 'Every night I thought: tomorrow I&rsquo;ll be ready. But I never was. So I never let there <i>be</i> one.'],
    ['N', 'Nobody told her off. Presley went and leaned on her, which is what Presley does.'],
    ['M', 'Did you tell anybody? That you were sad?'],
    ['b5tan', 'I tried. Forty times. But the cake had fallen, or the geese were out, or somebody was shouting. Everybody was always having such a bad day. Nobody had time to listen.'],
    ['L', 'They&rsquo;ve got time today.'],
    ['M', 'Today they&rsquo;re all having a <i>good</i> day. We made sure of it. Come on. We&rsquo;ll stand next to you.'],
  ],
  // ---------- telling everybody ----------
  tell1: [
    ['b5toc', 'Tansy! There you are! I&rsquo;ve been looking for you all day.'],
    ['b5tan', 'Grandpa, I&hellip; I&hellip;'],
    ['N', 'Her voice stopped. It was very quiet. Then Minnow took hold of her hand, because Minnow knew all about the quiet.'],
    ['b5tan', 'I don&rsquo;t want the clock to stop. I don&rsquo;t want it to be the <i>last</i> one. I wound the day back. Forty times. I&rsquo;m sorry.'],
    ['b5toc', 'Oh, my dear girl. I don&rsquo;t want it to stop either. I thought nobody would want the job. I didn&rsquo;t like to ask.'],
    ['P', 'SHE wants it!'],
    ['N', 'And then something happened that had not happened in forty days. Everybody listened.'],
  ],
  tell2: [
    ['b5bat', 'I&rsquo;ll bring her breakfast. That&rsquo;s a lot of stairs.'],
    ['b5bel', 'My geese will keep her company. They&rsquo;ve nothing on in the mornings now.'],
    ['b5twi', 'I&rsquo;ve plenty of string, if anything snaps.'],
    ['b5das', 'I&rsquo;ll deliver the oil. On <i>time.</i>'],
    ['b5ber', 'I&rsquo;ll mend the stairs.'], ['b5bas', '<i>We&rsquo;ll</i> mend the stairs.'],
    ['b5min', 'And I&rsquo;ll come up every day. I never needed a reason.'],
    ['b5toc', 'Then the clock isn&rsquo;t stopping. It has a new keeper. I shall sit in a chair at the bottom, and be asked things.'],
    ['L', 'She&rsquo;d be your <b>apprentice</b>.'],
    ['b5toc', 'She&rsquo;s been winding it by herself for forty nights. I rather think I&rsquo;m <i>hers.</i>'],
    ['N', 'He gave Tansy the key. She held it with both arms.'],
    ['b5tan', 'It&rsquo;s time, isn&rsquo;t it? Somebody has to ring Tomorrow in. I think it should be <i>you.</i>'],
  ],
  bell1: [['b5tan', 'Pull it right down. She&rsquo;s heavy. She hasn&rsquo;t rung for forty days.']],
  bellT: 'Pull the rope down!', bellN: ['Once for the marrows&hellip;', 'Twice for the village&hellip;', 'And once for Tomorrow!'],
  bell2: [['N', 'The Big Bell rang. It rang over the tents, and the pond, and the geese, and the hill. It rang all the way to the edge of the day, and out over the other side.']],
  // ---------- tomorrow ----------
  snow1: [
    ['N', 'And in the morning, it was morning. That is all. But it was a different one.'],
    ['P', 'It&rsquo;s SNOWING!'],
    ['N', 'It was snowing on the bunting. It was snowing on the marrows. It had never done that before.'],
    ['b5toc', 'Good people of Marrow-on-the-Hill! Welcome to&hellip; to&hellip;'],
    ['N', 'Everybody waited. Even the pigeon.'],
    ['b5toc', 'Do you know, I have <i>absolutely no idea</i> what to say.'],
    ['L', 'I don&rsquo;t know what happens next.'], ['M', 'No. Isn&rsquo;t it brilliant?'],
  ],
  end1: [
    ['b5tan', 'I was so frightened of it. And it&rsquo;s only a day. It&rsquo;s got snow in it.'],
    ['M', 'Are you still sad?'],
    ['b5tan', 'A bit. But Grandpa&rsquo;s bringing the toast up, and I&rsquo;m to do the winding. <i>Forwards.</i>'],
    ['b5tan', 'Will you come back tomorrow?'],
    ['L', 'Which one?'],
    ['b5tan', 'Any of them. There&rsquo;s going to be lots.'],
    ['N', 'And so there were. The narrator is pleased to say that none of them had to be introduced twice.'],
  ],
  morrow: {
    b5bat: ['Eight storeys. I&rsquo;ve been awake all night, thinking. EIGHT. And a longer leg.', 'Snow! It&rsquo;s icing. It&rsquo;s just icing that <i>nobody made!</i>'],
    b5das: ['I had chocolate today. I held on to it with <i>both hands.</i>', 'I&rsquo;ve eleven letters to deliver before lunch, and I&rsquo;m not scared of a single one.'],
    b5ber: ['We&rsquo;re planting next year&rsquo;s. Basil is digging.', 'Half that cup is mine. The bottom half. It&rsquo;s got the handle.'],
    b5bas: ['We&rsquo;re planting next year&rsquo;s. Bertram is carrying the water. He&rsquo;s spilled it.', 'He digs a lovely hole. Don&rsquo;t tell him I said it twice.'],
    b5twi: ['I haven&rsquo;t sneezed. Not once. I&rsquo;ve been standing here <i>waiting.</i>', 'Doris has never seen snow. She keeps looking at it.'],
    b5min: ['I sang to the milkman. The <i>milkman!</i> And I didn&rsquo;t even know him!', 'Listen. This is what snow sounds like. &hellip;That was it. That was me doing it.'],
    b5bel: ['Good morning! I&rsquo;m only talking. This is just my <i>talking!</i>', 'The geese don&rsquo;t know what to make of it. Small Trevor tried to eat it.'],
    b5toc: ['I came down the stairs, and nothing ended. Fancy that.', 'I&rsquo;ve been asked eleven things already. It&rsquo;s a wonderful feeling.'],
    b5tan: ['I keep looking at the sky. It&rsquo;s never been that colour before. It&rsquo;s <i>new.</i>', 'I wound the clock this morning. Forwards. It&rsquo;s much easier.'],
    V: ['HA! Tomorrow at last! The tomorrow in which I <i>win!</i>', 'I have WON! Behold! A <i>teaspoon!</i> Tremble before my teaspoon!'],
  },

  // ---------- the Good Day List and the hand bells ----------
  listT: 'The Good Day List', of6: n => `${n} of 6`, showMe: 'Show me the way', gold: 'A good day, every day!', next: 'Next', laterN: ['Give Mr. Batterby his good day first. Then this card opens.', 'When four people have a gold star, this card opens.'],
  needFirst: { bro: 'Miss Dash has something that the brothers need, so help her first.', bel: 'Only Minnow can copy that honk, and she is still too shy, so help her first.' },
  bellT0: 'The hand bell', bellNow: p => `It is <b>${p}</b>. When shall it be?`, bellGo: ['', 'Go on to Noon', 'Go on to Afternoon', 'Go on to Sunset'], bellAgain: ['Start the Morning again', 'Start again, then Noon', 'Start again, then Afternoon', 'Start again, then Sunset'], bellHere: 'It is now', bellNobody: 'Nothing to do then', bellFoot: 'Starting again is always safe. You keep everything, and gold stars stay gold.', bellPick: 'Choose this one',
  bellFirst: p => `Not yet. Choose ${p} this time.`,
  arrive: ['It is Morning.', 'It is Noon. The sun is right over the green.', 'It is Afternoon. The shadows are getting long.', 'It is Sunset. The lanterns are lit.'],
  // the narrator, having to introduce the same morning again and again
  dawns: [
    'It was the morning of the Marrow Fair. The narrator has said this before.',
    'Marrow-on-the-Hill. Fair. Marrows. You know.',
    'It was morning. There was a pigeon. The narrator is not going to describe the pigeon.',
    'Once upon a time there was the same day.',
    'Every year, on the green at&hellip; no. No. You say it.',
    'The sun came up, as it had been told to.',
    'Morning. Again. The narrator has asked for a chair.',
    'If you listen carefully, you can hear the narrator lying down on the floor.',
    'Fair. Pigeon. Ice cream. Sneeze. Good. That&rsquo;s that done.',
    'The narrator would like to point out that nobody is paid by the morning.',
    'It was a beautiful day. It had better be. It has had enough practice.',
    'Mr. Tock made his speech. The pigeon knew all the words.',
  ],
  hoods: ['The person in the grey hood was gone. There were only two round marks in the grass.', 'Nobody there. Just a bun, with one bite out of it.', 'By the time they got there, there was only a smell of clock oil.', 'Gone. But somebody had written in the dew: <i>one more.</i>', 'Gone. The grass was still warm.'],
  hoodSee: ['Somebody in a grey hood is watching. Yesterday they stood somewhere else.', 'There&rsquo;s the grey hood again, in a new place. Nobody else ever looks.'],

  // ---------- talking to people: first time, then finishing their sentences, then chatting. After their gold star, something else. ----------
  people: {
    b5bat: { finish: [['M', 'Seven storeys! Butter, sugar, eleven dozen eggs&mdash;'], ['b5bat', '&mdash;and a cherry! How did you <i>know?</i> That&rsquo;s a secret recipe!']], chat: ['Stand back at Noon, that&rsquo;s all I&rsquo;ll say.', 'If you see Tansy, tell her there&rsquo;s a bun put by. She used to come every day.'], gold: ['I put a book under the short leg this morning. I don&rsquo;t know why. My <i>hands</i> knew.', 'It&rsquo;s a cake sort of day. I can feel it in my hat.', 'Have you seen Tansy? She walked right past a free cake. Nobody walks past a free cake.'] },
    b5das: { hello: ['Good morning! Miss Dash. Post, parcels, and running. Oh, there&rsquo;s always one more letter than I can&hellip; never mind.'], finish: [['L', 'Miss Dash. Post, parcels, and&mdash;'], ['b5das', '&mdash;running! Are you reading my <i>badge?</i> It doesn&rsquo;t even say that!']], chat: ['I had an ice cream. I had it for nearly a second.', 'Mr. Tock says the clock stops tomorrow. I shan&rsquo;t know when I&rsquo;m late.'], gold: ['I&rsquo;m not carrying anything heavy today. I keep checking.', 'I waved to Tansy. She only stood there, in that big grey hood.', 'Letters are only people talking slowly. What&rsquo;s frightening about that?'] },
    b5ber: { hello: ['Bertram Sprout. I grew the giant marrow. By <i>myself.</i>'], finish: [['P', 'You grew it by YOURSELF.'], ['b5ber', 'At last! Somebody who&rsquo;s been listening!']], chat: ['A hole, dug properly, is a work of art.', 'That&rsquo;s my brother over there. I&rsquo;m not looking at him.'], gold: ['My brother and I grew it. He&rsquo;s the bucket man. Finest bucket in the village.', 'We had one breakfast this morning, instead of two. It took half as long.', 'We used to mend the tower stairs for old Tock. Nobody&rsquo;s asked us lately.'] },
    b5bas: { hello: ['Basil Sprout. I grew the giant marrow. Alone. Completely <i>alone.</i>'], finish: [['P', 'Completely ALONE.'], ['b5bas', 'What a clever child. Tell my brother that.']], chat: ['Water, every morning. Eleven years. Did Bertram mention that? He did not.', 'That&rsquo;s my brother over there. He&rsquo;s standing wrong.'], gold: ['It was Bertram&rsquo;s hole, you know. You can&rsquo;t hurry a hole like that.', 'Mother always said we shouted because we were standing too far apart.', 'Poor old Tock. All those stairs, and then nobody to give them to.'] },
    b5twi: { hello: ['Twill. Kites, mostly. That&rsquo;s Doris. Don&rsquo;t stare, she&rsquo;s shy.'], finish: [['M', 'Twill. Kites, mostly. That&rsquo;s&mdash;'], ['b5twi', '&mdash;Doris! You know <i>Doris?</i> She never said!']], chat: ['She flies at Noon. I&rsquo;ve only the one string. It&rsquo;ll be fine.', 'It always sounds sadder near the end of the day, that clock. Or is that me?'], gold: ['Three strings! I dreamed it. I woke up plaiting.', 'You can see everything from up there. Doris says there&rsquo;s a light in the tower at night.', 'A&hellip; a&hellip; no. It&rsquo;s gone. Thank you for waiting.'] },
    b5min: { hello: ['&hellip;Hello. I&rsquo;m Minnow. That&rsquo;s all I&rsquo;d planned to say.'], finish: [['M', 'Hello, Minnow! That&rsquo;s all <i>I&rsquo;d</i> planned to say!'], ['b5min', 'That&rsquo;s&hellip; that&rsquo;s funny. <i>I</i> was going to say that.']], chat: ['I&rsquo;m supposed to sing later. I&rsquo;m hoping for a small flood.', 'Tansy and I used to do the bells together. I don&rsquo;t know what I did wrong.'], gold: ['Guess who this is. &ldquo;<i>NEXT time I shall win!</i>&rdquo; It&rsquo;s the Baron! I do him every morning.', 'I woke up humming. I <i>never</i> wake up humming.', 'I miss Tansy. She&rsquo;d have liked you.'] },
    b5bel: { hello: ['MISS BELLOW! GEESE! PLEASED TO MEET YOU!'], finish: [['M', 'PLEASED TO MEET YOU, MISS BELLOW! GEESE!'], ['b5bel', 'FINALLY! SOMEBODY WHO SPEAKS UP!']], chat: ['BIG TREVOR IS THE SMALL ONE! IT&rsquo;S A LONG STORY!', 'THAT TANSY WAS OUT AT DAWN! NEVER SAID A WORD! NOBODY DOES!'], gold: ['Listen. I&rsquo;m <i>talking.</i> I could do this all day.', 'I asked them nicely, and they came. I don&rsquo;t know who taught me that.', 'Duchess says good morning. She says it about twice a year.'] },
    b5toc: { hello: ['Ambrose Tock. I keep the clock. Until tomorrow, that is.'], finish: [['L', 'You keep the clock. Until tomorrow.'], ['b5toc', 'Did I say that already? I do go round and round, these days.']], chat: ['She&rsquo;s crooked, but she&rsquo;s never been late. I shall miss the stairs. Isn&rsquo;t that silly?', 'My Tansy could wind that clock when she was five. She used to sing to it.', 'Have you seen a girl in my old grey coat? It has a hood. It&rsquo;s far too big for her.', 'I don&rsquo;t suppose anybody would <i>want</i> the job. I&rsquo;d never ask.'] },
    V: { hello: ['Baron Vexmoor. Yes. <i>The.</i> I am about to win at hoopla. It is my first attempt.'], finish: [['L', 'You&rsquo;re about to win. It&rsquo;s your first attempt.'], ['V', 'You can <i>tell?</i> It must be the way I hold the ring.']], chat: ['The ring is crooked. The pegs are crooked. The <i>wind</i> is against me. One more go.', 'I feel I am getting better. I can&rsquo;t think why. I only started today.', 'I have a mysterious blister on my throwing hand. Somebody has <i>sabotaged my thumb.</i>', 'Nobody has ever wanted a teaspoon as much as I want that teaspoon.', 'Something about today feels familiar. It must be the marrows. They have a <i>look.</i>', 'I shall remember this stall for ever! What stall? This one! I have only just seen it!'] },
  },
  baronN: ['It was not his first attempt. It was his four hundred and eleventh.', 'He threw. He missed the stall.', 'He threw. A ring landed neatly on a passing duck.'],
  // Mrs. Dilly Plum is a little different every single time, though she never knows it
  plum: [
    [['b5dil', 'Hello, my ducks. We haven&rsquo;t met. I&rsquo;ve just made too much toast, so that&rsquo;s lucky.'], ['P', 'New one!'], ['L', 'She&rsquo;s the only one who does. I think it&rsquo;s because she&rsquo;s listening.']],
    [['b5dil', 'You look like somebody who has been kind all day. That&rsquo;s tiring, that is. Put your feet on the dog.'], ['P', 'There isn&rsquo;t a dog.'], ['b5dil', 'Then put them on that cushion, and be nice to it.']],
    [['b5dil', 'Hot chocolate today. I don&rsquo;t know why. It just looked like that sort of a face.'], ['N', 'It was exactly that sort of a face.']],
    [['b5dil', 'I had a little girl in here this morning, in a coat much too big for her. I said, whatever it is, say it to somebody. She said, they&rsquo;re all so busy.'], ['L', 'That was Tansy.']],
    [['b5dil', 'I shan&rsquo;t ask how you are. I&rsquo;ll just sit here, and you can be it.'], ['N', 'They sat. The kettle did the talking.']],
    [['b5dil', 'I always think a day is like a cup of tea. You can&rsquo;t keep it. But you can have another one.'], ['L', 'I&rsquo;m going to write that down.']],
  ],
  plumEnd: [['b5dil', 'Snow! Well, well. Hello, my ducks.'], ['b5dil', 'I <i>know</i> you, don&rsquo;t I? I&rsquo;m sure I do. You take two sugars.'], ['N', 'It was the nicest thing anybody had said to them in days and days.']],

  // ---------- things to do on purpose, because the day will have forgotten by tomorrow ----------
  silly: [
    ['pondjump', 'Jump in the duck pond', [['P', 'Me too?'], ['L', 'Technically, yes.'], ['N', 'There was a splash. There were three splashes. The ducks held up a small card that said 6.']]],
    ['shout', 'Shout “MARROW!”', [['M', 'MARROW!'], ['N', 'Everybody turned round. &ldquo;Hear, hear,&rdquo; said somebody. In this village it is a perfectly normal thing to shout.']]],
    ['bun', 'Eat a bun as big as your head', [['P', 'Splash?'], ['N', 'It took eleven minutes. Afterwards Presley had to be rolled for a while.'], ['L', 'By tomorrow you won&rsquo;t even be full.'], ['P', 'This is the BEST day.']]],
    ['nice', 'Tell the Baron he looks nice', [['M', 'You look very nice today, Baron Vexmoor.'], ['V', 'I&hellip; what? I&hellip; Nobody has&hellip; <i>What do you want?</i>'], ['N', 'He was quiet for nearly a minute. He&rsquo;d forgotten it by morning. It is possible that his moustache remembered.']]],
  ],

  looks: {
    b5green: [
      ['notice', 'Read the notice board', [['L', '&ldquo;<i>MARROW FAIR. Largest marrow. Longest marrow. Marrow most like a relation.</i>&rdquo;'], ['P', 'Relation?']]],
      ['ducks', 'Look at the ducks', [['N', 'Three ducks. Two of them were ducks. The third was wood, and in charge.']]],
      ['acorn', 'Look at the oak tree', [['N', 'A very old oak. Somebody had carved in it: <i>A.T. and the clock.</i> And lower down, in small new letters: <i>and me.</i>']]],
      ['crow', 'Look at the scarecrow', [['N', 'This is the Guess-My-Weight Scarecrow. The answer is always &ldquo;straw&rdquo;.']]],
      ['pile', 'Look at the marrow pile', [['L', 'Second prize. Third prize. Ninety-first prize.'], ['N', 'It is a very fair fair.']]],
    ],
    b5tent: [
      ['aunt', 'Look at the marrow in a hat', [['N', '&ldquo;Marrow Most Like a Relation.&rdquo; This one was somebody&rsquo;s Aunt Enid. Aunt Enid came second.']]],
      ['tiny', 'Look at the tiny marrow', [['P', 'Thumb marrow!'], ['L', '&ldquo;<i>Grown by S. Trevor.</i>&rdquo; That&rsquo;s a goose.']]],
      ['cup', 'Look at the prize cup', [['N', 'The Marrow Cup. It was engraved with every winner since the fair began. For eleven years it said only: <i>Nobody. They were arguing.</i>']]],
    ],
    b5tea: [
      ['cups', 'Look at the tea cups', [['N', 'Forty-one cups, washed and drying. Mrs. Plum thought that was odd. She lived alone.']]],
      ['bed', 'Look at the patchwork bed', [['P', 'My house?'], ['N', 'Every patch had come from somebody&rsquo;s worn-out coat. It was the whole village, asleep.']]],
    ],
    b5cogs: [
      ['bench', 'Look at the old workbench', [['L', 'Fifty years of oil cans. He&rsquo;s labelled them all. &ldquo;<i>For squeaks.</i>&rdquo; &ldquo;<i>For groans.</i>&rdquo; &ldquo;<i>For Tuesdays.</i>&rdquo;']]],
      ['marks', 'Look at the height marks', [['N', 'Marks on the wall, with dates. <i>Tansy, 3. Tansy, 4. Tansy, 5: can reach the winder.</i>'], ['P', 'That&rsquo;s so little.']]],
    ],
    b5draw: [
      ['d1', 'Look in a drawer', [['L', '&ldquo;<i>The Day Nothing Happened.</i>&rdquo;'], ['N', 'It ticked peacefully. It smelled of warm grass. Sometimes those are the best ones.']]],
      ['d2', 'Look in another drawer', [['L', '&ldquo;<i>The Day Tansy Learned to Whistle.</i>&rdquo;'], ['N', 'Something in the drawer whistled, badly, and then laughed.']]],
      ['d3', 'Look in the clean drawer', [['L', 'This one&rsquo;s empty. The label just says &ldquo;<i>Tomorrow</i>&rdquo;.'], ['N', 'It had never been opened. It wasn&rsquo;t even dusty. Somebody had been keeping it clean.']]],
    ],
    b5loft: [['view', 'Look at the view', [['N', 'You could see the whole fair from up here, as small as a cake with candles on. You could see why somebody might want to keep it.']]]],
  },
  opens: {
    tea_cup: ['Open the cupboard', [['N', 'Biscuits, sorted by kindness.']]],
    tea_chest: ['Open the blanket chest', [['N', 'Blankets. And under the blankets, more blankets, in case the blankets got cold.']]],
    tent_crate: ['Open the crate', [['N', 'Rosettes. First, Second, Third, and &ldquo;Never Mind&rdquo;.'], ['P', 'I want a Never Mind.']]],
    cog_chest: ['Open the tool chest', [['N', 'Spanners, in order of size. A sandwich, in order of age.'], ['M', 'Don&rsquo;t touch the sandwich.']]],
  },
  thoughts: {
    L: 'I have run out of clean socks for Thursdays.', M: 'The cake falls. The kite snaps. The geese run. I can do this.',
    b5bat: 'Please let somebody eat a slice before I sit in it.', b5das: 'Be brave. Be brave. Be brave tomorrow.', b5ber: 'I miss talking to Basil. I shan’t say so.', b5bas: 'I miss talking to Bertram. He can say it first.', b5twi: 'Hold on, Doris. Hold on.', b5min: 'Please don’t look. Please don’t look. Please look a bit.', b5bel: 'I AM THINKING VERY QUIETLY.', b5dil: 'Two sugars. They look like two sugars.', b5toc: 'I don’t want to stop. But nobody has asked.', b5owl: 'TICK. TOCK. BLANKET. BISCUIT.', V: 'I shall own that teaspoon. And then… the WORLD.', b5tan: 'It was only going to be once.', b5hoo: 'Do they… remember?',
  },
  thoughtsGold: 'What a good day. I wonder why.',
  complete: { title: 'Tomorrow!', sub: 'Six good days, one very big bell, and snow.', sign: 'The Marrow Fair will be back next year. Only once.' }, completeClue: 'b5tansy', stroll: 'Stroll round the green', strollT: 'It is Tomorrow, and there is no hurry at all. Walk about, and talk to everybody.', goalEnd: 'It is Tomorrow. Stroll round the green, and talk to anybody you like.',
};
export const SPOKEN = [...TB.dawns, ...TB.hoods, ...TB.hoodSee, ...TB.baronN, ...TB.arrive, TB.tipList, TB.tipBell, TB.tipKeep, TB.tipOwl, TB.vanishOn, TB.noHeart, TB.hug, TB.story, TB.strollT, ...TB.bellN];      // what the narrator says outside a conversation, for the voice tool
