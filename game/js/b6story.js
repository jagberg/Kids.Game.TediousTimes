// b6story.js — every word anybody says in the bonus chapter "The Hotel for Ghosts". Original text for this game.
// ['N', ...] is the narrator; <b>word</b> in one of Louis's lines teaches that word. A % in a guest's line becomes the name of something that is really in the room.
import { WORDS, WORD_ORDER, WORD_CH, CLUES, JUNK, JUNK_ICON, GADGETS, NAMES, T } from './story.js';

Object.assign(WORDS, {
  vacancy: 'an empty room that nobody is staying in. A hotel with a vacancy is hoping. A head with a vacancy is not listening.',
  hospitality: 'being kind to whoever turns up at your door: a chair, a bed, something hot, and no questions until morning.',
  insubstantial: 'hardly there at all. You could put your hand through it, though it would be rude.',
  melancholy: 'a quiet sort of sadness that sits beside you and does not make a fuss.',
  etiquette: 'the rules for being polite, such as which fork to use and what to say to a ghost.',
  chivalrous: 'brave and polite both at once, the way a knight is meant to be.',
  benevolent: 'kind, and wanting good things to happen to other people, even when nobody is looking.',
  immaculate: 'so clean and tidy that a speck of dust would apologise.',
});
for (const w of ['vacancy', 'hospitality', 'insubstantial', 'melancholy', 'etiquette', 'chivalrous', 'benevolent', 'immaculate']) { WORD_ORDER.push(w); WORD_CH[w] = 16; }

Object.assign(CLUES, {
  b6nine: ['Never checked out', 'In the register of the Crooked Crumpet, one guest has never checked out. <i>Miss C. C., Room 9.</i> The ink is older than the book.'],
  b6feet: ['Footprints, and nobody', 'Somebody walked across the dusty hall and sat on the settee. There was a dent in the cushion. There was nobody on it.'],
  b6candle: ['A lit candle', 'At the far end of the corridor somebody lights a candle before you get there. Nobody has seen who.'],
  b6mend: ['A mended curtain', 'The torn curtain upstairs was mended in the night, with very small, very neat gold stitches.'],
  b6tray: ['A tray for three', 'Cocoa was left outside for you, still hot. Three cups. One of them was small enough for Presley.'],
  b6sheet: ['A missing sheet', 'There is a gap on the washing line exactly the size of one large bed sheet.'],
  b6gran: ['Somebody small behind him', 'Something keeps straightening the Inspector&rsquo;s collar. He says it is the draught. Draughts do not usually tut.'],
  b6co: ['Miss Cordelia Crumpet', 'She built the hotel, and gave her own furniture away to it, one piece at a time. She was not haunting the place. She was looking after it.'],
});
Object.assign(JUNK, { b6blue: 'A blue bottle', b6wick: 'A stub of candle', b6wire: 'An egg whisk' });
Object.assign(JUNK_ICON, { b6blue: '\u{1F9EA}', b6wick: '\u{1F56F}\uFE0F', b6wire: '\u{1F963}' });
Object.assign(GADGETS, {
  b6lamp: { ch: 16, name: 'The Blue Lamp', parts: ['b6blue', 'b6wick', 'b6wire'], does: 'Shows you what is nearly there, inside its circle. Turn it off and nobody else can see it either.', built: [['M', 'Candle in the whisk. Bottle over the candle. Now the light comes out <i>blue</i>.'], ['L', 'What does blue do?'], ['M', 'Ordinary light goes straight through things that are hardly there. I think this one might stop and look.'], ['P', 'Is it cross?'], ['M', 'It&rsquo;s curious.']] },
});
Object.assign(NAMES, { b6pu: 'Mr. Pumble', b6st: 'Mrs. Stout', b6qu: 'Mr. Quibble', b6bs: 'A Ghost, Definitely', b6ba: 'Baron Vexmoor', b6xx: 'Nobody', b6wi: 'Mr. Wick', b6ro: 'Miss Merriweather', b6pe: 'Dr. Pell', b6ag: 'Miss Pepperell', b6kn: 'Sir Percival', b6gr: 'Mrs. Hortensia Quibble', b6co: 'Miss Crumpet', b6v1: 'A Lady with a Rucksack', b6v2: 'A Sea Captain', b6v3: 'A Very Round Gentleman' });
Object.assign(T.junk, {
  b6blue: [['N', 'A blue glass bottle. <i>Pumble&rsquo;s Cough Cordial. One spoonful. Lie down at once.</i> It was quite empty, and so was Mr. Pumble&rsquo;s cough.'], ['M', 'I love that blue.']],
  b6wick: [['N', 'The last inch of a candle. It had been a much longer candle, in its youth.'], ['P', 'It&rsquo;s my size!']],
  b6wire: [['b6st', 'My second-best whisk? Take it, my duck. It has never forgiven me for the meringues.'], ['M', 'It&rsquo;s a cage. It&rsquo;s a <i>perfect</i> little cage.']],
});

// what each guest is hoping for. Nobody is ever told a score: a room that suits simply gets a longer answer.
export const LIKES = { b6wi: ['sea', 'bright'], b6ro: ['dance', 'grand'], b6pe: ['small', 'wild'], b6ag: ['books', 'quiet'], b6kn: ['bright', 'cosy'], b6v1: ['wild', 'garden'], b6v2: ['sea', 'grand'], b6v3: ['cosy', 'bright'] };

export const TB = {
  deco: {
    tip: 'Tap something to put it in the room. Drag it with a finger. Tap it again to turn it.',
    put: ['%. The room sits up a little.', '%. Oh, very good.', '%. The spiders are impressed.', '%. How did we live without it?', '%. That corner was asking for it.', '%. Yes. Obviously.'],
    lucky: ['The hotel has had an idea.', 'Nobody will ever know it was luck.', 'The furniture held a short meeting.', 'Look at that. It did it all by itself.'],
    full: 'There is no room left for that. Put something away first.', away: 'Back in the cupboard. It will wait.', undo: 'That never happened.', snap: 'Lovely. It has gone into the Guest Book.',
  },
  places: { b6garden: 'the front door', b6hall: 'the hall', b6kitchen: 'the kitchen', b6linen: 'the linen room', b6up: 'upstairs', b6turret: 'Room 1, the Turret Room', b6long: 'Room 2, the Long Room', b6bay: 'Room 3, the Bay Room', b6attic: 'Room 4, the Slopy Room', b6cellar: 'Room 5, the Snug, below the kitchen', b6nine: 'Room 9' },
  rooms: { b6turret: ['The Turret Room', 'Perfectly round. Four windows, and nothing outside them but sea.'], b6long: ['The Long Room', 'Long and thin, like a sausage that went to a good school.'], b6bay: ['The Bay Room', 'A great big window that sticks out to see who is coming.'], b6attic: ['The Slopy Room', 'The ceiling comes down to meet you. Mind your ghost.'], b6cellar: ['The Snug', 'Down by the kitchen, warm as a bun, with one small high window.'], b6nine: ['Room 9', 'Hers.'] },

  // ----- goals and hints. The keys are the steps of next(G) in bonus6.js; a % is the guest and a # is the room -----
  goals: {
    door: 'Walk along the cliff road to the hotel&rsquo;s red front door.', pumble: 'Talk to Mr. Pumble at the desk in the hall.', turret: 'Go upstairs to Room 1 and press Decorate. Give it a bed, and anything you like.', supper: 'Mrs. Stout has made supper. She is in the kitchen, on the left of the hall.', bell1: 'The desk bell is ringing in the hall. Go and see who it is.',
    get_b6blue: 'For the invention: the blue bottle by Mr. Pumble&rsquo;s bed, in the linen room.', get_b6wick: 'For the invention: the candle stub under the lamp post, out on the cliff road.', get_b6wire: 'For the invention: the egg whisk on Mrs. Stout&rsquo;s table, in the kitchen.', invent: 'You have all three parts. Press Invent.', reveal: 'Go back to the settee in the hall and press Blue Lamp.',
    in: 'Check % in at the desk in the hall.', make: 'Take % to #. Press Decorate and make it ready. It must have a bed.', try: 'Ask % about the room you made: #.',
    bell2: 'The desk bell again! Go down to the hall.', stout1: 'Two room bells are ringing in the kitchen. Ask Mrs. Stout what they want.', flag: 'Find something red for a flag. Try the washing basket in the linen room.', er_pe: 'Take the red handkerchief to Dr. Pell, in #.', er_ro: 'Take the silver shoe back to Miss Merriweather, in #.',
    insp: 'Somebody is hammering on the front door. Go to the hall.', bell3: 'The desk bell, very quietly. Go to the desk in the hall.', baron: 'The desk bell again. It sounds pleased with itself. Go to the hall.',
    stout2: 'A room bell is ringing and ringing in the kitchen. Ask Mrs. Stout.', moon: 'Pick a moonflower, from the glowing flower bed outside the hotel.', er_kn: 'Take the moonflower and the goose fat to Sir Percival, in #.',
    nine_bell: 'Everyone is settled. Go and tell Mrs. Stout, in the kitchen.', key9: 'Take the key to Room 9 from the key board, behind the desk in the hall.', nine: 'Go upstairs and right along the corridor to Room 9, at the very end.', nine_in: 'Room 9. Press Blue Lamp.',
    g: 'Ask % about something of Miss Crumpet&rsquo;s: #.', g_b6st: 'Ask Mrs. Stout in the kitchen about the blue teacup.', make_co: 'Go to Room 9 and press Decorate. Give Miss Crumpet her own things back.', try_co: 'Miss Crumpet is waiting by the door of Room 9. Ask her to look.', gran: 'Breakfast! Everyone is going down to the hall.', dawn: 'It is nearly morning. Go out of the front door and look at the sign.', free: 'The hotel is yours. Visit anybody, and change any room you like.',
  },
  hints: {
    door: 'The hotel is at the end of the road, to the right. The front door is red.', pumble: 'Mr. Pumble is behind the desk. Follow the sneezing.', turret: 'Up the stairs at the back of the hall, then the blue door with a 1 on it. Decorate is a button. Any bed will do to begin with.', supper: 'The kitchen is through the yellow door, on the left of the hall.', bell1: 'The bell is on the desk in the hall.',
    get_b6blue: 'The linen room is through the pale green door on the right of the hall. The bottle is on the little round table.', get_b6wick: 'Out of the front door and along the road to the left. It is by the foot of the lamp post.', get_b6wire: 'The whisk is on the big table in the kitchen.', invent: 'The Invent button is glowing. Bottle, candle, whisk.', reveal: 'Stand near the dented cushion in the hall. Then press the Blue Lamp button.',
    in: 'Go to the desk in the hall and press the button. You choose the key.', make: 'Open #, press Decorate and put a bed in it. Everything else is up to you.', try: 'Go back to #, and turn on the Blue Lamp.',
    bell2: 'Back to the hall. There are two suitcases by the desk, and nobody holding them.', stout1: 'Mrs. Stout is by the range in the kitchen.', flag: 'The basket is on the floor of the linen room, near the front.', er_pe: 'Dr. Pell is in #. He is about as tall as an umbrella.', er_ro: 'Miss Merriweather is in #. She will be the one standing on one foot.',
    insp: 'The front door is in the hall. Whoever it is has a very important knock.', bell3: 'The desk in the hall. Keep your voice down.', baron: 'Someone tall is waiting at the desk in the hall.',
    stout2: 'Mrs. Stout is by the range in the kitchen. She has something for you too.', moon: 'Out of the front door and to the right. They glow. You cannot miss them.', er_kn: 'Sir Percival is in #. If you hear squeaking, you are close.',
    nine_bell: 'Mrs. Stout is by the range in the kitchen.', key9: 'The key board is on the wall behind the desk. Room 9 is the last hook.', nine: 'Keep walking. The corridor is longer on some nights. This is one of them.', nine_in: 'It is only an empty room. Try the Blue Lamp.',
    g: 'Go to #, and turn on the Blue Lamp when you get there.', g_b6st: 'Mrs. Stout is by the range in the kitchen.', make_co: 'Room 9 is at the far end of the corridor upstairs. Look in the trays for the pieces marked <i>Hers</i>. She needs her bed.', try_co: 'She is in Room 9, by the door, not looking.', gran: 'Downstairs, to the hall. You can smell the toast.', dawn: 'The front door is at the front of the hall. Go out and look up.', free: 'Late pieces have turned up in the trays, and a new guest may be about. Try the hall, or any room.',
  },
  invent: 'You have the bottle, the candle and the whisk. Press Invent.',
  lampOn: 'The Blue Lamp shows what is nearly there, inside the ring on the floor.', lampOff: 'Lamp off. Now nobody can see them. Not even you.', noLamp: 'Malina has nothing to press yet.',
  nineShut: [['N', 'It was locked, but politely. The door knob was very slightly warm.'], ['L', 'Rule three. Never mind Room 9.'], ['M', 'I&rsquo;m only minding it a <i>bit</i>.']], notYet: [['L', 'Mr. Pumble first. It&rsquo;s rude to use somebody&rsquo;s stairs before you&rsquo;ve said hello.']], keyFirst: [['L', 'They have to sign in first. It&rsquo;s the whole point of a register.']], seeNobody: [['N', 'There was somebody there. You could tell by the dent. Try the <b>Blue Lamp</b>.']],
  noBed: [['L', 'It&rsquo;s lovely. There is one small thing.'], ['L', 'Where do they <i>sleep?</i>']], bare: [['N', 'The room was bare and dusty, and hoping.']],
  tipDeco: 'Press <b>Decorate</b> to change anything in this room, as often as you like.', tipGuest: 'Any room will please them. If you want to make one extra happy, listen to what they say.', tipSneak: 'Mr. Quibble cannot see ghosts when the lamp is <b>off</b>. He <i>can</i> see suitcases. Wait in a pool of blue moonlight until he turns round.', tipFree: 'A Guest Book page appears for every room you photograph. It is in the notebook.',
  keyTaken: 'That key is out.', regT: 'The Register', keyT: 'Which key?', bookT: 'Guest Book', bookNone: 'No photographs yet. In any guest room, press Decorate and then the camera.', signT: 'What shall the hotel be called?', signOwn: 'Or write your own', signDone: 'Light the sign',
  signs: ['The Crooked Crumpet', 'The Hotel for Ghosts', 'The Leaning Teapot', 'Crumpet&rsquo;s Rest', 'The Last Lamp On'],

  // ----- the evening -----
  arrive: [
    ['N', 'The road to the Crooked Crumpet went up a cliff, and along a cliff, and then it stopped, as if it had thought better of it.'],
    ['N', 'At the very end stood a hotel. It was a small one, and it was leaning. There was nothing for it to lean on.'],
    ['L', 'The advertisement said, &ldquo;Wanted, for one night. Somebody to mind a hotel. Must be good with doors.&rdquo;'], ['M', 'We&rsquo;re <i>brilliant</i> with doors.'],
    ['L', 'The card in the window says <b>vacancy</b>. That means there is an empty room.'], ['L', 'By the look of the dust, I think it means all of them.'], ['P', 'Poor rooms!'],
  ],
  pumble: [
    ['b6pu', 'Welcome to the Crooked Crumpet! Do you have a booking? No? Splendid. Nobody ever does.'], ['M', 'We&rsquo;re here about the job.'],
    ['b6pu', 'Ah! I am Ignatius Pumble. I am the keeper, the porter, the gardener and the person who apologises about the stairs. And tonight I have a cold in the&mdash; in the&mdash;'], ['N', 'Mr. Pumble sneezed. A picture on the wall straightened itself, and then thought it had better not.'],
    ['b6pu', 'In the everything. I must go to bed. Now, there are only three rules.'], ['b6pu', 'One. If the bell rings, whoever it is, you say <i>good evening</i> and you find them a room.'],
    ['L', 'That&rsquo;s <b>hospitality</b>. It means being kind to whoever turns up.'], ['b6pu', 'It is the whole of the job, young man. The rest is pillows.'],
    ['b6pu', 'Two. Breakfast is at dawn. Three. Room 9 has not checked out, so we never mind Room 9.'], ['M', 'Who&rsquo;s <i>in</i> Room 9?'],
    ['b6pu', 'Do you know, it was before my time. I just dust the key.'], ['N', 'He was a very old man. It was hard to think of anything that was before his time.'],
    ['b6pu', 'The rooms are a bit bare, I&rsquo;m afraid. There&rsquo;s everything you could want in the cupboards, if somebody had an eye for it. Would you start with the Turret Room? Just in case.'],
    ['M', 'In case of what?'], ['b6pu', 'Oh, in case of <i>anybody</i>. But don&rsquo;t you worry. Nobody ever comes.'],
  ],
  pumbleAgain: [[['b6pu', 'Up the stairs, first door. It&rsquo;s round. You can&rsquo;t miss it, though I have.']], [['b6pu', 'I&rsquo;ll just finish this sneeze and be off to bed.']]],
  register: [['N', 'The register was open on the desk. Every page was empty except for one line at the top.'], ['L', '&ldquo;Miss C. C. Room 9.&rdquo; There&rsquo;s a place to write when you check out. It&rsquo;s blank.'], ['L', 'And this ink is older than the <i>book</i>.'], ['M', 'You can&rsquo;t write in a book before it&rsquo;s a book.'], ['L', 'I know. I don&rsquo;t like it either.']],
  turretIn: [['N', 'Room 1 was round. It had been round for a hundred years, and in all that time no furniture had ever forgiven it.'], ['P', 'It has no corners! Where do the spiders go?'], ['M', 'It just needs somebody to be nice to it. Press <b>Decorate</b>.']],
  turretDone: [['N', 'They stood in the doorway and looked at it. Nobody had made up a room in the Crooked Crumpet for a very long time.'], ['N', 'Somewhere far along the corridor, a floorboard gave a small, contented creak.'], ['P', 'I want to be the guest!'], ['L', 'Supper first. I can smell crumpets.']],
  supper: [
    ['b6st', 'There you are, my ducks! Sit. Eat. I&rsquo;m Marigold Stout, night cook. Those are crumpets, that&rsquo;s butter, and there&rsquo;s no such thing as too much.'], ['N', 'She was a wide, warm person, and the kitchen seemed to have been built round her, like a tea cosy.'],
    ['M', 'Do you cook every night?'], ['b6st', 'Every night. Soup for nine.'], ['L', 'But nobody ever comes.'], ['b6st', 'No, my duck. And in the morning, the soup&rsquo;s gone.'], ['N', 'Nobody asked the next question. It sat down at the table with them and had a crumpet.'],
    ['L', 'What are all the little bells for?'], ['b6st', 'One for every room. If a guest wants something, they pull a string upstairs, and it rings down here. They haven&rsquo;t rung since I had a waist.'],
    ['N', 'In the hall the tall clock struck midnight. It did it thirteen times, because it liked to be thorough.'], ['N', 'And then, quite clearly, somebody rang the bell on the desk.'], ['P', '<i>Ding!</i>'], ['b6st', 'Well, don&rsquo;t look at me. I&rsquo;ve got flour on.'],
  ],
  bell1: [
    ['N', 'There was nobody at the desk.'], ['M', 'Hello? Good evening?'], ['N', 'The front door was open. It had been shut. And something was happening to the dust.'],
    ['L', 'Malina. The floor.'], ['N', 'One footprint. Then another. Large, slow, and slightly bow-legged, they crossed the hall all by themselves.'], ['N', 'They were followed by a suitcase, which was not touching the ground.'],
    ['N', 'The settee creaked. A round dent appeared in the cushion, and made itself comfortable.'], ['P', 'I heard him think! He thinks: <i>Nobody has said good evening to me since the lamp went out.</i>'],
    ['L', 'I think it&rsquo;s a ghost. A real one. The word for it is <b>insubstantial</b>. It means hardly there at all.'], ['M', 'He&rsquo;s there. We just can&rsquo;t <i>see</i> him. That&rsquo;s our fault, not his.'],
    ['M', 'So I need a light that sees things that are only just there. Something blue. Something with a flame. And a cage to hold it.'],
  ],
  reveal: [
    ['N', 'The light came out blue, and slow, like water finding its way across a floor. And where it touched him, he was there.'],
    ['b6wi', 'Ah. There you are. I was beginning to think <i>you</i> were the ghosts.'], ['P', 'He&rsquo;s made of moon!'], ['b6wi', 'Wick&rsquo;s the name. Solomon Wick. I kept the light on Gannet Rock for forty years.'],
    ['L', 'Only forty?'], ['b6wi', 'Then I stopped being alive. After that I kept it for sixty more.'], ['b6wi', 'But they&rsquo;ve put in a machine now. It doesn&rsquo;t need anybody. So I thought, well. I&rsquo;ll go and see if there&rsquo;s a bed.'],
    ['M', 'Good evening, Mr. Wick. We&rsquo;ve got a bed.'], ['N', 'It is a surprising thing to see a ghost try not to cry. They have nothing to wipe it with.'],
  ],

  // ----- the guests. arrive: at the desk. wish: what feels like home, said a little more plainly each time. like: said about something in the room. suits: the longer story. -----
  guests: {
    b6wi: {
      check: [['b6wi', 'Solomon Wick, one night. Or a hundred. I&rsquo;m not a noisy sleeper. I&rsquo;m not any kind of sleeper, that&rsquo;s the trouble.'], ['b6wi', 'I can&rsquo;t drop off without the sea going <i>hush</i>. And something shining, to keep an eye on.']],
      enter: [['b6wi', 'Well, now. Four walls and none of them wet. I&rsquo;ll just get the feel of it.']],
      wish: [['b6wi', 'It&rsquo;s a grand room, thank you. Only it&rsquo;s so very dry. I keep listening for waves.'], ['b6wi', 'Very comfortable. I don&rsquo;t suppose there&rsquo;s anything in those cupboards with a bit of <i>sea</i> about it? A boat, say. Or a whale on the wall.'], ['b6wi', 'I do like a thing that shines. A lighthouse. A lamp. Something for the ships, in case there are any ships.']],
      like: { sea: '<i>%!</i> I can very nearly smell the salt.', bright: '<i>%</i>. Now, a ship could steer by that.', any: '<i>%</i>. We never had one of those on the Rock.' },
      suits: [['b6wi', 'Oh. Oh, that&rsquo;s the sea, that is. You&rsquo;ve gone and brought it <i>in</i>.'], ['b6wi', 'I&rsquo;ll tell you something. There was a boat, once. The <i>Little Margaret</i>. A bad night. I had the light lit, and I rang the bell, and I never knew if they saw it.'], ['b6wi', 'Sixty years I kept that lamp afterwards. Just in case they were still looking.'], ['L', 'Mr. Wick? The <i>Little Margaret</i> is in the harbour book. I read it once. It got home. It says, &ldquo;by the light on Gannet Rock.&rdquo;'], ['N', 'Mr. Wick looked at the bed. He looked at it for a good while. Nobody minded.'], ['b6wi', 'Well. Then I should think I could sleep now.'], ['b6wi', 'You have this. It&rsquo;s my storm glass. It tells you when bad weather is coming. I don&rsquo;t believe I&rsquo;ll need it.']],
      keep: ['Mr. Wick&rsquo;s storm glass', 'It tells you when bad weather is coming. It has said <i>fair</i> ever since.'],
      talk: [[['b6wi', 'I counted the stairs. Eleven up. Twelve down. I don&rsquo;t hold with it, but I admire it.']], [['b6wi', 'If you hear a bell in the night, that&rsquo;s me. Habit.']], [['b6wi', 'Best bed I ever floated an inch above.']]],
      think: 'Is it always this loud? I can hear a whole kettle.',
      gift: [['b6wi', 'Now you ask, there <i>is</i> something. Behind the skirting. A lamp, all rose-coloured glass. I gave it a polish, out of habit.'], ['b6wi', 'It isn&rsquo;t mine. It&rsquo;s been waiting for somebody. A lamp can tell you that, if you know lamps.'], ['b6wi', 'It was <i>hers?</i> Then what are we standing here for?']],
    },
    b6ro: {
      check: [['b6ro', 'Merriweather. Rosalind Merriweather. You will have heard of my feet.'], ['L', 'You&rsquo;ve only got one shoe.'], ['b6ro', 'I had <i>two</i> when I came through that door. I have been to a thousand balls, and never been robbed on the mat.'], ['b6ro', 'Something grand, please. With a floor one can turn on. Oh, and music. It&rsquo;s so hard to be graceful in a silence.']],
      enter: [['b6ro', 'Let me look at the floor. One always meets the floor first.']],
      wish: [['b6ro', 'Charming. Truly. I shall just stand very still in it.'], ['b6ro', 'It only wants a little <i>grandeur</i>. A big mirror, perhaps. A chandelier would not be too much. Nothing is too much.'], ['b6ro', 'If there were a piano, or one of those machines with a horn, and a floor with a bit of polish, I might forget myself entirely.']],
      like: { dance: '<i>%!</i> My foot is tapping. Do forgive it.', grand: '<i>%</i>. At last, somebody with ambition.', any: '<i>%</i>. How brave of you.' },
      suits: [['b6ro', 'Oh, you <i>understand</i>. Look at it! One could be late for something in a room like this.'], ['b6ro', 'Shall I tell you? I was the best dancer in nine counties. Everybody watched me. Nobody ever asked me. They thought I must be busy.'], ['b6ro', 'So I danced all night, every night, by myself, beautifully.'], ['P', 'I&rsquo;ll dance with you.'], ['N', 'Presley held up both hands. It was not a dance that anyone had taught them. It was mostly jumping.'], ['N', 'Miss Merriweather had been to a thousand balls. She said afterwards that this was the good one.'], ['b6ro', 'Keep my dance card. It was always empty, you see. Tonight it has a name on it.']],
      keep: ['Miss Merriweather&rsquo;s dance card', 'Every line is blank except the last, which says <i>Presley</i>, twice.'],
      talk: [[['b6ro', 'I waltzed with the hat stand on the landing. He leads.']], [['b6ro', 'Shoulders down, darling. Even when nobody is looking. <i>Especially</i> then.']], [['b6ro', 'Is there a ball on Thursdays? There ought to be a ball on Thursdays.']]],
      think: 'One, two, three. One, two, <i>ow</i>. One, two, three.',
      gift: [['b6ro', 'I found it when I rolled back the carpet to dance. Another carpet! Small and round, and the moths have been at it.'], ['b6ro', 'But look at the middle. It&rsquo;s worn right through, in a little circle. Somebody used to <i>dance</i> on this. By herself.'], ['b6ro', 'You take that straight back to her. And tell her Thursdays.']],
    },
    b6pe: {
      check: [['N', 'There was nobody there. There was only a small trunk, on the floor, with stickers on it.'], ['b6pe', 'Down here! Doctor Tobias Pell, explorer. I have come up your entire front step. It took nine days, and I lost a boot.'], ['b6pe', 'I want a room nobody has ever discovered. Somewhere <i>wild</i>. And nothing too big, please. I get lost in a bath.']],
      enter: [['b6pe', 'Aha! Unknown territory. Stand back. There may be moths.']],
      wish: [['b6pe', 'Most civilised. I shall explore it before breakfast. That is the only trouble. I shall <i>finish</i>.'], ['b6pe', 'What it wants is <i>jungle</i>. A tree. A fern. Something with leaves that a chap could go missing in.'], ['b6pe', 'And some things my own size. A little ship. A globe. A mushroom. You have no idea how rude a large chair can be.']],
      like: { wild: 'I say! <i>%</i>. I shall mount an expedition.', small: '<i>%</i>, and exactly the right size. How do you do?', any: '<i>%</i>. I have named it after myself. I hope that&rsquo;s all right.' },
      suits: [['b6pe', 'Oh, I <i>say</i>. It goes on and on! I can&rsquo;t even see the other side!'], ['b6pe', 'May I confess something? I have discovered eleven mountains and a new kind of beetle. And nobody believed a word, because I&rsquo;m the size of an umbrella.'], ['b6pe', 'They said, &ldquo;How big was the mountain, Pell?&rdquo; and then they all laughed.'], ['L', 'I believe you. What was the beetle called?'], ['b6pe', '&hellip;Nobody ever asked me that.'], ['b6pe', 'I called it Gerald.'], ['N', 'Louis wrote it down in the notebook, with a capital G. Dr. Pell watched him do it, and grew very nearly an inch.'], ['b6pe', 'Here is my map of the whole world. You&rsquo;ll need a magnifying glass. It has your hotel in the middle.']],
      keep: ['Dr. Pell&rsquo;s map of the world', 'It is as big as a stamp. Right in the middle there is a very small hotel, leaning.'],
      talk: [[['b6pe', 'Day two. I have reached the rug. Morale is high.']], [['b6pe', 'There is a creature under the bed. It has a name now. It&rsquo;s called Susan. It is a sock.']], [['b6pe', 'If I am not back by breakfast, send a biscuit.']]],
      think: 'Everything here is enormous. I must on no account look impressed.',
      gift: [['b6pe', 'I made a <i>discovery</i>. Under a floorboard. A drawing, rolled up. It&rsquo;s of this hotel. But look, there&rsquo;s no hotel in it yet, only a cliff, and a lady with a pencil.'], ['b6pe', 'It says: &ldquo;Nine rooms, so there will always be one left.&rdquo;'], ['b6pe', 'It isn&rsquo;t often one finds the person as well as the map. Take it. Hurry. I&rsquo;d run, but I&rsquo;d only get to the door on Wednesday.']],
    },
    b6ag: {
      check: [['b6ag', '<i>Shh</i>.'], ['M', 'I didn&rsquo;t say anything.'], ['b6ag', 'You were about to. Pepperell. Agatha Pepperell, Head Librarian, retired. Then deceased. Then retired again.'], ['b6ag', 'A quiet room. Somewhere one could read until the end of a chapter. I have been trying to finish the same book for seventy years, and people <i>will</i> cough.']],
      enter: [['b6ag', 'Wipe your feet. Are they clean? Then wipe them quietly.']],
      wish: [['b6ag', 'Perfectly adequate. I shall write you a short, polite note.'], ['b6ag', 'One does feel the lack of <i>books</i>. A shelf. A pile. I should settle for wallpaper with books on it, and I am not proud of that.'], ['b6ag', 'Thick carpet, heavy curtains, a green lamp. Anything that makes a noise lie down.']],
      like: { books: '<i>%</i>. Now that is what I call furniture.', quiet: '<i>%</i>. Listen to that. It isn&rsquo;t saying anything. Wonderful.', any: '<i>%</i>. I shall put it under M, for Miscellaneous.' },
      suits: [['b6ag', '&hellip;'], ['N', 'Miss Pepperell opened her mouth to say <i>shh</i>, and found that there was nothing to say it to.'], ['b6ag', 'I told children to be quiet for forty years. I was very good at it. I thought it was the books I was looking after.'], ['b6ag', 'And then one day they closed the library. And it was <i>quite</i> quiet. And I found I did not care for it at all.'], ['P', 'You can hear me read. I read loud. I do the voices!'], ['b6ag', 'Do you do the wolf?'], ['P', 'I do a <i>very</i> good wolf.'], ['N', 'Presley did the wolf. It was extremely loud. Miss Pepperell did not say <i>shh</i>. She said, &ldquo;Again.&rdquo;'], ['b6ag', 'This was my desk bell. It says <i>Please Ring for Silence</i>. You had better keep it. I find I have gone off silence.']],
      keep: ['Miss Pepperell&rsquo;s bell', 'It says <i>Please Ring for Silence</i>. If you ring it, somewhere a small wolf howls.'],
      talk: [[['b6ag', 'Somebody has turned down the corner of a page in this hotel. I can <i>feel</i> it.']], [['b6ag', 'I have reached chapter two. Do not tell me what happens. I have waited since before you had grandparents.']], [['b6ag', 'You may come in. You may even breathe. One at a time.']]],
      think: 'Page forty-one. Page forty-one. Somebody sniffed. Page forty-one.',
      gift: [['b6ag', 'There is a rocking chair behind the curtain. It is not in the inventory. It rocks when nobody is in it, and I <i>told</i> it to stop, and it did.'], ['b6ag', 'That chair has manners. Somebody brought it up very well.'], ['b6ag', 'It is overdue. By about a hundred years. Return it, please. There will be no fine.']],
    },
    b6kn: {
      check: [['b6kn', 'Halt! Who goes there? Ah. You go there. Good.'], ['b6kn', 'Sir Percival Figg. Slayer of the Worm of Wetherby. Defender of the Bridge. I fear <i>nothing</i>.'], ['N', 'The hall lamp flickered. There was a loud clang, and Sir Percival was behind Presley.'], ['b6kn', 'I was only seeing to my boot. One question. Does the room have a <i>lamp?</i> More than one? I ask for a friend.']],
      enter: [['b6kn', 'I shall go in first, in case of dragons. Second. I shall go in second.']],
      wish: [['b6kn', 'A splendid chamber! There are one or two&hellip; corners. That the light does not, as it were, get into.'], ['b6kn', 'A knight does not ask for <i>lamps</i>. But if some lamps were to happen, a knight would not stand in their way.'], ['b6kn', 'Something cheerful. Yellow. Something soft. A stove would keep an eye on one, don&rsquo;t you find?']],
      like: { bright: '<i>%!</i> Well done. I shall stand rather close to it.', cosy: '<i>%</i>. That is a very <i>friendly</i> thing to put in a room.', any: '<i>%</i>. It won&rsquo;t move in the night, will it?' },
      suits: [['b6kn', 'It&rsquo;s light in here. It&rsquo;s light <i>everywhere</i>. Even under the bed. I looked.'], ['b6kn', 'I shall tell you a thing that I have never told anyone. I am not afraid of dragons. I am not afraid of giants.'], ['b6kn', 'I am afraid of the dark. I always have been. I used to sing, on night watch, so that nobody would hear my knees.'], ['L', 'I sleep with the lantern on.'], ['b6kn', 'You do? <i>You?</i> But you are very brave.'], ['L', 'I know. That&rsquo;s when I do it. When I&rsquo;m scared.'], ['N', 'Sir Percival took off his helmet, for the first time in four hundred years. He had very kind ears.'], ['b6kn', 'Take this candle. I have carried it since I was a boy. I believe I have finished with it. &hellip;No. Yes. Take it quickly.']],
      keep: ['Sir Percival&rsquo;s candle', 'Four hundred years old, and still lit. He says you may borrow the dark, if you bring it back.'],
      talk: [[['b6kn', 'I have checked the wardrobe for monsters. It was only my friend Percival, in the mirror. Fine fellow.']], [['b6kn', 'I am not hiding under the blanket. I am <i>guarding</i> it.']], [['b6kn', 'Would you leave the door open a crack? For my friend.']]],
      think: 'I am not afraid. I am not afraid. What was that? That was my own knee.',
      gift: [['b6kn', 'I was looking under things. For a friend. And there was a <i>bed</i>, in pieces, all brass, tied up with ribbon.'], ['b6kn', 'And a label. It says, &ldquo;For whoever is most tired.&rdquo;'], ['b6kn', 'She gave away her own <i>bed</i>. I have met kings who would not lend you a spoon. Stand aside. I will carry it for the lady.'], ['N', 'He did, too. All the way along the corridor, in the dark, without singing once.']],
    },
  },
  pairIn: { b6ro: 'b6pe', b6ag: 'b6kn' },
  regNote: { b6wi: 'Mr. Solomon Wick. Lighthouse keeper.', b6ro: 'Miss R. Merriweather. Dancer. Shoes: 1.', b6pe: 'Dr. Tobias Pell. Explorer. Height: do not ask.', b6ag: 'Miss A. Pepperell. Librarian. <i>Shh.</i>', b6kn: 'Sir Percival Figg. Knight. Brave.', b6co: 'Miss C. Crumpet. Home.' },
  readyIn: ['That will do nicely.', 'The key was warm, as though somebody had been keeping it that way.', 'The bell went <i>ding</i>, and the hotel stood up a little straighter.'],

  bell2: [['N', 'Two suitcases stood by the desk. That is to say, one stood, and one was on its side, and swearing in a very small voice.'], ['M', 'Press Blue Lamp and we can be polite to them.']],
  helps1: [['N', 'At the far end of the corridor a candle was burning. It had not been burning before.'], ['L', 'Did you light that?'], ['M', 'No. Did you?'], ['N', 'The corridor said nothing. It did look longer than it had this afternoon.']],
  helps2: [['L', 'That curtain was torn. It was hanging off. I saw it.'], ['N', 'Now it was mended, with tiny gold stitches, each one exactly the size of the last.'], ['L', 'It&rsquo;s <b>immaculate</b>. That means perfectly clean and neat.'], ['M', 'Mr. Pumble&rsquo;s asleep. Mrs. Stout&rsquo;s got flour on. So <i>who</i>?']],
  helps3: [['N', 'Somebody had left a tray on the little table. A pot of cocoa, still steaming, and three cups.'], ['P', 'That one&rsquo;s <i>Presley</i> size!'], ['L', 'Somebody knew there were three of us. And how big.'], ['N', 'It ought to have been frightening. It was very difficult to be frightened of, because it had biscuits.']],

  // ----- room service -----
  stout1: [['b6st', 'Listen to that! Two bells at once. I&rsquo;d forgotten the tune. That&rsquo;s <i>room service</i>, my ducks. You find out what they want, and you take it.'], ['b6st', 'Miss Merriweather has lost her shoe, and she can only turn to the left. And Dr. Pell has claimed his rug, and he needs a flag to stick in it. A <i>red</i> one, he says, or it isn&rsquo;t legal.'], ['M', 'Where do you keep red things?'], ['b6st', 'The washing basket in the linen room. Everything in this house goes red in the end, if you wash it with my socks.']],
  flag: [['N', 'Right at the bottom, under everything, was a large red handkerchief. It had been a white one, before it met the socks.'], ['P', 'Flag!']],
  er_pe: [['b6pe', 'A flag! By thunder, it&rsquo;s <i>vast</i>. I shall claim the ceiling as well.'], ['b6pe', 'Now, fair is fair. You must have something in return. Take my ship. I found her on the front step. She is silver, and she has a heel.'], ['L', 'Dr. Pell, that&rsquo;s a shoe.'], ['b6pe', 'She is a very fine ship. I sailed her across the mat.'], ['L', 'It&rsquo;s Miss Merriweather&rsquo;s <i>shoe</i>.'], ['b6pe', '&hellip;I did wonder about the buckle.']],
  er_ro: [['b6ro', 'My <i>shoe!</i> Where was she?'], ['M', 'She&rsquo;d been to sea.'], ['b6ro', 'How like her. Now then. Stand back, all of you. I have been wanting to turn <i>right</i> since a quarter past twelve.'], ['N', 'Miss Merriweather danced. She went up the wall and across the ceiling and came down on the other side, and she did not make a sound.'], ['N', 'Downstairs, for the first time in years, the crooked little hotel had music in it. It leaned over to listen.']],
  stout2: [['b6st', 'That&rsquo;s Sir Percival, that is. He&rsquo;s rung eleven times. He says he isn&rsquo;t frightened, and could somebody come.'], ['b6st', 'And I&rsquo;ve had a <i>note</i> from Miss Pepperell. She says somebody in the hotel is squeaking, and she is on page forty-one.'], ['L', 'His armour squeaks. When his knees shake.'], ['b6st', 'Goose fat! Rub it on the joints. It did wonders for Mr. Stout. Here. Take the pot.'], ['M', 'And he needs a light that doesn&rsquo;t go out. Something that glows by itself.'], ['b6st', 'Moonflowers. In the bed outside, by the washing line. Pick the one that&rsquo;s looking at you.']],
  moonLook: [['N', 'The moonflowers only opened at night. They all turned round to see who it was.']],
  moon: [['N', 'The moonflowers only opened at night, and only for people who asked nicely. Malina asked nicely.'], ['M', 'It&rsquo;s warm. It&rsquo;s like holding a very small Tuesday.']],
  er_kn: [['b6kn', 'A flower that <i>glows!</i> And it does not go out? Not even if one stops looking at it?'], ['M', 'Not even then. And this is goose fat. For your knees.'], ['N', 'They oiled Sir Percival from top to bottom. It took the whole pot. When he shook, he shook in perfect silence.'], ['b6ag', 'Thank you. I came to complain, and now I can&rsquo;t.'], ['b6kn', 'Madam! You came along that corridor <i>alone?</i> In the <i>dark?</i>'], ['b6ag', 'I was reading. I didn&rsquo;t notice.'], ['b6kn', 'Then allow me to hold the light for you, while you turn the pages. It would be&hellip; I should be so very glad to.'], ['L', 'That&rsquo;s <b>chivalrous</b>. It means brave and polite at the same time.'], ['N', 'She read to him until he fell asleep. It was page ninety before she noticed that she had stopped counting.']],

  // ----- the Inspector -----
  insp: [
    ['b6qu', 'Quibble. Horace Quibble. <i>Inspector of Hotels</i>. This is a surprise inspection. Were you surprised? Tick one.'], ['M', 'Yes?'], ['b6qu', '&ldquo;Yes.&rdquo; Good. I shall be here until morning. I shall look at everything. I shall measure the soap.'],
    ['b6qu', 'I should tell you that there have been <i>rumours</i> about this hotel. People say it is&hellip; <i>haunted</i>.'], ['N', 'He looked behind him as he said it. Then he looked behind him again, in case it had moved.'],
    ['b6qu', 'I do not like ghosts. I do not like anything that comes through a wall without filling in a form. If I find <i>one single ghost</i> in this building, I shall close it. For ever. With a sticker.'],
    ['P', 'He thinks: <i>Please don&rsquo;t let there be a ghost. Please don&rsquo;t let there be a ghost.</i>'], ['L', 'Good evening, sir. We have a very fine corridor. You could start with that.'], ['b6qu', 'I shall <i>start</i> with the corridor.'],
    ['N', 'He went up the stairs sideways, with his back to the wall. As he went, his collar straightened itself.'], ['L', 'So he can&rsquo;t see a ghost. Not one. Or it all shuts.'],
    ['M', 'Then we turn the lamp <i>off</i> when he&rsquo;s looking. Nobody can see them in ordinary light.'], ['L', 'He&rsquo;ll see their <i>suitcases</i>.'], ['M', 'So we hide while he goes past. There are bits of moonlight by the wall where he never looks. If he does spot us, he&rsquo;ll only ask us questions.'], ['L', 'What sort of questions?'], ['M', 'I think that&rsquo;s the frightening part.'],
  ],
  bell3: [['b6xx', '<i>Ding</i>.'], ['N', 'It was the smallest ding a bell can make. Then somebody said <i>shh</i> to it.'], ['M', 'Two more! Quick, while he&rsquo;s upstairs. Press Blue Lamp.']],
  caught1: [['b6qu', 'AHA! A&mdash; That&mdash; That suitcase was <i>floating!</i>'], ['L', 'It&rsquo;s a very light suitcase.'], ['b6qu', 'I did not see that. I did <i>not</i> see that. I am going to ask you a question from my form until I feel better.']],
  caughtL: [['b6qu', 'WHAT is that <i>blue light?</i> Is there somebody <i>in</i> it?'], ['M', 'It&rsquo;s a night light.'], ['b6qu', 'I shall not look. I shall ask you a question from my form, and by the time you have answered, I shall not have seen anything.']],
  caught: ['Not again! My eyes are closed. Next question.', 'I saw nothing. I am writing down &ldquo;nothing.&rdquo; Question.', 'There is a perfectly good reason for that, and I do not want to hear it. Question.'],
  quiz: [
    ['Question nineteen. How many of your stairs are <i>cross?</i>', ['Only the ninth one', 'All of them, on Mondays', 'None. We say good morning to them'], ['&ldquo;Only the ninth.&rdquo; That is below average. Well done.', '&ldquo;All, Mondays.&rdquo; Same as my house.', '&ldquo;None.&rdquo; Remarkable. I shall try that at home.']],
    ['Question thirty-two. If a guest wishes to keep a <i>goose</i> in the bath, where does the guest wash?', ['In the sink, with a duck', 'After the goose', 'The goose has booked already'], ['&ldquo;Sink. Duck.&rdquo; Yes. That&rsquo;s the rule.', '&ldquo;After the goose.&rdquo; Very polite. Geese notice.', '&ldquo;Goose has booked.&rdquo; Then there&rsquo;s nothing to be done.']],
    ['Question fifty. Is the soup <i>too</i> soup?', ['It is exactly soup enough', 'It used to be stew', 'It has never been so soup'], ['&ldquo;Exactly enough.&rdquo; Tick.', '&ldquo;Used to be stew.&rdquo; It happens to the best of us.', '&ldquo;Never so soup.&rdquo; I shall have two bowls.']],
    ['Question sixty-eight. Describe a pillow, without using the word <i>soft</i>.', ['A bag of sleep', 'A very quiet sheep', 'A cloud that stayed in'], ['&ldquo;A bag of sleep.&rdquo; Oh, that&rsquo;s good. I may use that.', '&ldquo;A very quiet sheep.&rdquo; Correct.', '&ldquo;A cloud that stayed in.&rdquo; Excuse me. I have something in my eye.']],
    ['Question ninety-one. Which is <i>longer</i>, this corridor or last Tuesday?', ['Last Tuesday, easily', 'This corridor, tonight', 'They are the same corridor'], ['&ldquo;Tuesday.&rdquo; I agree. I was there.', '&ldquo;The corridor.&rdquo; I <i>thought</i> it was. I thought it was me.', '&ldquo;The same.&rdquo; I am going to go and stand over there now.']],
    ['Question one hundred and four. Have you ever been a <i>teapot?</i>', ['Not on purpose', 'Only my left arm', 'I would rather not say'], ['&ldquo;Not on purpose.&rdquo; That&rsquo;s what they all say.', '&ldquo;Left arm only.&rdquo; Half a tick.', '&ldquo;Will not say.&rdquo; I shall put you down as a teapot.']],
  ],
  quizEnd: [['b6qu', 'Thank you. I feel much better. I shall now inspect the <i>other</i> end.']],
  quTalk: [[['b6qu', 'Children! Out of bed, at this hour? Ah. You are the staff. Carry on.']], [['b6qu', 'There is a draught in this corridor. It keeps straightening my <i>collar</i>. And then it tuts.']], [['b6qu', 'I am not frightened. I am <i>thorough</i>. They feel the same from the inside.']], [['b6qu', 'My grandmother used to do that. Straighten my collar. She is&hellip; well. She isn&rsquo;t, any more.']]],
  hide: 'In the blue moonlight by the wall he cannot see you.', near: 'He is close. Lamp off, and into the blue moonlight!',
  collar: [['N', 'As Mr. Quibble turned round, his collar straightened itself, all on its own. Behind his large footprints in the dust there was a line of very small ones.'], ['P', 'Somebody&rsquo;s following him.'], ['L', 'He hasn&rsquo;t noticed.'], ['P', 'She says it&rsquo;s because he never stands up <i>straight</i>.']],

  // ----- the Baron -----
  baron: [
    ['b6bs', 'Wooooo. I am a ghost. Good evening. Wooo.'], ['N', 'It was very tall. It was wearing a bed sheet. It had one eyebrow, on the outside, and it had forgotten to do anything about its shoes.'],
    ['b6bs', 'I have been dead for, oh, <i>ages</i>. I should like your best room, for nothing, and I believe there is a breakfast. A <i>free</i> breakfast. For ghosts.'], ['L', 'There&rsquo;s a sheet missing from the washing line.'], ['b6bs', 'What a coincidence. Wooo.'],
    ['N', 'It was then that the others came to look. Mr. Wick came through the wall. Miss Merriweather came down through the ceiling, one shoe at a time.'], ['b6bs', 'Who is <i>there?</i> Is there a window open? My ankles have gone cold.'],
    ['b6wi', 'Oh dear.'], ['b6ro', 'Oh, the poor man. He&rsquo;s <i>walking</i>. On his <i>feet</i>.'], ['b6ag', 'I cannot look. One does not say &ldquo;woo&rdquo;. Nobody has <i>ever</i> said &ldquo;woo&rdquo;.'], ['b6pe', 'I say, should somebody tell him about the eyebrow?'], ['b6kn', 'Leave him be. It takes courage to be that bad at something.'],
    ['L', 'There&rsquo;s a word for what he&rsquo;s got wrong. <b>Etiquette</b>. It&rsquo;s the rules for being polite. He&rsquo;s broken all the ghost ones.'], ['M', 'Hello, Baron Vexmoor.'], ['b6bs', 'I don&rsquo;t know who that is. He sounds handsome.'],
    ['N', 'The sheet slid slowly off, the way sheets do when they are embarrassed.'], ['b6ba', '&hellip;I was <i>hungry</i>.'], ['N', 'He had no plan, for once, and no machine. He had walked eleven miles up a cliff in the dark, because he had heard there were crumpets.'],
    ['M', 'You can have breakfast. Everybody can. It&rsquo;s that sort of hotel.'], ['b6ba', 'I can? For <i>nothing?</i>'], ['M', 'You can wash up.'], ['b6ba', '&hellip;I&rsquo;ve never <i>washed up</i>. Is it difficult?'], ['N', 'Mrs. Stout showed him. He was terrible at it. He did not stop until every plate was done.'],
  ],
  baTalk: [[['b6ba', 'I have washed this plate four times. It keeps being a plate.']], [['b6ba', 'She said &ldquo;well done&rdquo;. Nobody look at me.']], [['b6ba', 'I want it understood that I am doing this for the crumpets, and not because it is <i>nice</i>.']], [['b6ba', 'The suds are warm. I had not been told about the suds.']]],

  // ----- Room 9 -----
  nine_bell: [
    ['b6st', 'All settled? Every one? Well, I never. A full hotel. I could sing.'], ['N', 'And over her head, very gently, a bell rang.'], ['L', 'Which one is that?'],
    ['N', 'It was the last bell in the row. It had a cobweb on it. The cobweb looked surprised.'], ['b6st', 'That&rsquo;s Nine.'], ['b6st', 'My ducks, that&rsquo;s <i>Room 9</i>. That&rsquo;s never rung. Not once. Not in my whole life.'],
    ['P', 'Is it a cross ring?'], ['N', 'They listened. It was not cross. It rang the way you might touch somebody&rsquo;s sleeve.'], ['M', 'Rule one. If the bell rings, you say good evening.'], ['L', 'And rule three is never mind Room 9.'], ['M', 'One comes before three.'], ['b6st', 'You&rsquo;ll want the key, then. It&rsquo;s on the board behind the desk, where it always is. And take a cardigan.'],
  ],
  key9: [['N', 'The key to Room 9 was the only one with no dust on it. Mr. Pumble had seen to that, every day, without ever asking why.'], ['L', 'It&rsquo;s warm.'], ['P', 'It&rsquo;s been <i>waiting</i>.']],
  longer: [['L', 'I counted this corridor. There are four doors, and then the end. That&rsquo;s where the end <i>was</i>.'], ['N', 'It went on. There were windows nobody had seen before, and people in frames who looked as if they had been hoping for company.'], ['L', 'Keep walking?'], ['M', 'Keep walking.']],
  nineIn: [['N', 'Room 9 was not frightening at all. It was only empty.'], ['N', 'There was a floor. There was a window. There was one candle. On the walls were pale shapes, where furniture had been.'], ['L', 'It&rsquo;s the barest room in the whole hotel. Somebody&rsquo;s taken <i>everything</i>.'], ['P', 'Not took. <i>Gave</i>.'], ['M', 'Good evening? We heard your bell. I&rsquo;m going to put the lamp on, if you don&rsquo;t mind.']],
  nine: [
    ['N', 'There was writing on the walls, all the way round, in blue. Lists, and lengths, and little sums. And beside the window, somebody was finishing a drawing.'],
    ['b6co', 'Oh! You can see me. How do you do? I do hope the bell wasn&rsquo;t a bother. I have been wanting to ring it for a hundred years, and I kept thinking, no, Cordelia, they&rsquo;re busy.'],
    ['L', 'Miss C. C.'], ['b6co', 'Cordelia Crumpet. I drew this place. Then I dug it, and then I built it. It came out a bit crooked. I had a cold.'],
    ['M', 'Did you light the candle? And mend the curtain?'], ['b6co', 'And the cocoa. Was it all right? I couldn&rsquo;t taste it to see.'],
    ['L', 'Are you stuck here? Did something keep you in?'], ['b6co', '<i>Stuck?</i> Goodness, no. The door isn&rsquo;t locked. I had the only key made so that somebody would come and <i>ask</i>.'],
    ['b6co', 'I was waiting. The money ran out, you see, and then the people. Every time a room looked sad, I gave it something of mine. A lamp. A chair. I thought, <i>that</i> will cheer it up.'], ['b6co', 'And one day I looked round, and I had run out of things. But the hotel still had a door. So somebody might come.'],
    ['L', 'I know the word for her. <b>Benevolent</b>. It means kind, and wanting good things for other people.'], ['b6co', 'And then tonight, there was hammering, and wallpaper, and <i>laughing</i>. In every room! I stood in the corridor and listened. I don&rsquo;t mind telling you, I had to go and mend a curtain.'],
    ['b6co', 'So I rang to say thank you. That&rsquo;s all. I shan&rsquo;t keep you.'],
    ['N', 'She turned back to the window. There was nothing in the room to sit on. She stood very straight, so that they would not notice.'],
    ['L', 'There&rsquo;s another word. <b>Melancholy</b>. It&rsquo;s a quiet kind of sad, that doesn&rsquo;t make a fuss.'],
    ['M', 'Miss Crumpet? When you gave your things away, where did they <i>go?</i>'], ['b6co', 'Oh, here and there. Under things. Behind things. They&rsquo;ll be in the rooms still, I expect. Being useful.'], ['M', 'Right.'], ['P', 'She&rsquo;s got her <i>plan</i> face.'],
  ],
  giftSt: [['b6st', 'The blue teacup? I&rsquo;ve had that on my dresser since I was a girl. My mother said it was here when <i>she</i> came. We never liked to use it.'], ['b6st', 'It&rsquo;s been hers all along? And she&rsquo;s been up there with nothing to drink out of, and I&rsquo;ve been making soup for nine and wondering who&rsquo;d eaten it?'], ['b6st', 'She can have the cup. And she can have the <i>pot</i>. And she&rsquo;s to come down on Sundays.']],
  giftSee: 'Another of her things! It is in the trays for Room 9.',
  coWait: [['b6co', 'Don&rsquo;t mind me. I&rsquo;m only looking at the wall. I drew it, you know.']],
  try_co: [
    ['M', 'You can turn round now.'], ['N', 'Miss Crumpet turned round.'], ['N', 'She did not say anything. She went to the bed, and put her hand on the brass, just where it was worn.'],
    ['b6co', 'That&rsquo;s my <i>bed</i>.'], ['b6co', 'I gave that away in the winter of the snow. There was a man who had walked from the coast. &hellip;You went and <i>asked</i> for it?'], ['L', 'We didn&rsquo;t have to ask very hard. They were all carrying things before we&rsquo;d finished the sentence.'],
    ['b6co', 'I always thought, if I made enough rooms, somebody would be sure to have a good one.'], ['b6co', 'It never came into my head that it could be me.'], ['P', 'It&rsquo;s your turn!'],
    ['N', 'Miss Cordelia Crumpet stopped looking after everybody, for the first time in a hundred years. The whole hotel gave a long creak from top to bottom, and settled, like somebody getting comfortable.'],
    ['b6co', 'I should like to check out of Room 9, please. And then I should like to check in again. As a <i>guest</i>.'],
  ],
  gran: [
    ['N', 'It was nearly morning. There was toast. They had all forgotten, in the end, about being careful.'], ['N', 'So when Mr. Horace Quibble came down the stairs, Malina&rsquo;s lamp was lit, and the hall was perfectly full of ghosts.'],
    ['b6qu', '&hellip;'], ['b6qu', 'One. Two. Three, four, five&mdash; there&rsquo;s a <i>small</i> one&mdash; six.'], ['N', 'He felt for his sticker. The sticker said <b>CLOSED</b>. His hand was shaking so hard that it said it several times.'], ['b6qu', 'I shall have to&hellip; I am required to&hellip; <i>rules</i> are&hellip;'],
    ['b6gr', 'Horace.'], ['N', 'There was a seventh.'], ['b6gr', 'Horace Augustus Quibble. <i>Stand up straight</i>.'], ['b6qu', '&hellip;<i>Gran?</i>'],
    ['b6gr', 'Who did you think was doing your collar? I&rsquo;ve been behind you for nineteen years. You never turned <i>round</i>.'], ['b6qu', 'I thought it was a <i>ghost</i>.'], ['b6gr', 'It <i>was</i> a ghost, you daft pudding. It was me.'],
    ['N', 'Mr. Quibble&rsquo;s chin did something that was not in the regulations.'], ['b6gr', 'And I&rsquo;ve seen every hotel you ever went to. You always check the pillows twice, so nobody gets a flat one. I tell everybody. &ldquo;That&rsquo;s my Horace,&rdquo; I say. They can&rsquo;t hear me. I say it anyway.'],
    ['b6qu', 'You&rsquo;re&hellip; <i>proud?</i>'], ['b6gr', 'Fit to burst. Now blow your nose, and give these people their stars.'],
    ['N', 'He looked at the sticker. He looked at his gran. Then he turned the sticker over, and wrote on the back.'], ['b6qu', 'Beds: warm. Soup: exactly enough. Guests: <i>very well looked after</i>.'], ['b6qu', 'Five stars. I am so sorry. I seem to have wept on the fifth one.'], ['b6gr', 'He was always a damp child.'],
    ['b6co', 'Would somebody open the front door? It&rsquo;s getting light. I should like to see my hotel with people coming <i>out</i> of it.'],
  ],
  dawn: [['N', 'The sun came up over the sea, in no hurry, and looked at the Crooked Crumpet for a while.'], ['b6co', 'It never had its sign lit. I could not decide on a name that was good enough. &ldquo;Crooked Crumpet&rdquo; was only what the builder called it. I <i>was</i> the builder.'], ['b6co', 'It isn&rsquo;t only mine now. You had better choose.']],
  lit: [['N', 'The letters came on, one by one, and stayed on.'], ['N', 'It was the only hotel in the world with five stars, thirteen o&rsquo;clock, and somebody home in every room.'], ['b6pu', 'Good morning! I feel so much better. Did anybody come?'], ['N', 'Everybody looked at Mr. Pumble. Nobody knew quite where to begin.'], ['P', 'Yes!']],
  end: { title: 'The Hotel for Ghosts', sub: 'Every room is taken. There is always one left.', sign: '★ ★ ★ ★ ★' },

  // ----- afterwards -----
  visit: {
    b6v1: { say: [['b6v1', 'I walked up here on a Tuesday, and I believe I&rsquo;ve stayed. I only came in to dry my socks.'], ['b6v1', 'I had a look round, I hope you don&rsquo;t mind. I got as far as #. <i>%!</i> I stood and smiled at it for an hour.']] },
    b6v2: { say: [['b6v2', 'Ship&rsquo;s been at the bottom of the bay since spring. Very comfortable, but damp.'], ['b6v2', 'So I took a turn through #. <i>%</i>! I said to myself, now <i>that</i> is a well-run ship.']] },
    b6v3: { say: [['b6v3', 'I haunt a cake shop, as a rule. This is my holiday.'], ['b6v3', 'I went into # by mistake, through the wall. <i>%</i>. I had to sit down. It was so <i>kind</i>.']] },
  },
  freeTalk: { b6co: [[['b6co', 'I walk round every room, last thing. I don&rsquo;t touch anything. I only look. You&rsquo;ve no idea how nice it is to only look.']], [['b6co', 'Somebody laughed in the Long Room today, and somebody in the Snug laughed back. That&rsquo;s what the walls are <i>for</i>.']], [['b6co', 'I&rsquo;ve started another drawing. It has a tenth room in it. Don&rsquo;t tell the corridor.']]], b6gr: [[['b6gr', 'He writes every Sunday. He&rsquo;s got lovely handwriting. He gets it from me.']], [['b6gr', 'Shoulders, dear. Lovely. There.']]], b6pu: [[['b6pu', 'Seven bookings! I had to look up how to spell &ldquo;seven&rdquo;.']], [['b6pu', 'I dusted the key to Room 9 this morning, and somebody said &ldquo;thank you&rdquo;. I said &ldquo;not at all&rdquo;. One gets used to things.']]], b6qu: [[['b6qu', 'I am only here for a routine inspection. Of the crumpets. With my gran.']]] },
  freshened: ['Somebody has plumped the cushions.', 'It is just as you left it, only a little happier.'],
  reask: 'Ask how they like it now',

  // ----- Mrs. Stout, when there is time to talk -----
  stTalk: [[['b6st', 'Have a crumpet. Have the plate. Have the <i>chair</i>, my duck, you look worn out.']], [['b6st', 'I talk to the soup. It&rsquo;s the only one that lets me finish.']], [['b6st', 'Mr. Stout used to say I was like a stove. He meant it nicely. I took it nicely.']], [['b6st', 'If it&rsquo;s dark upstairs and you don&rsquo;t care for it, you come down here. That&rsquo;s what a kitchen is.']], [['b6st', 'There was a night the soup had <i>thank you</i> written in the steam. I put more barley in, after that.']]],
  puSleep: [[['N', 'Mr. Pumble was fast asleep. He was smiling, and holding on to a pillow case as if it were somebody&rsquo;s hand.']], [['b6pu', 'Mmf. Tell them the soap is <i>decorative</i>&hellip;']], [['N', 'He snored like a small boat bumping against a big one.']]],

  thoughts: { M: 'If I put a wheel on the wardrobe, it could go to breakfast.', L: 'Nine hooks. Six keys. I don&rsquo;t like it when things don&rsquo;t come out even.', b6pu: 'Did I lock the door? Have I got a door?', b6st: 'More butter. It&rsquo;s always more butter.', b6qu: 'Don&rsquo;t look behind you, Horace. There&rsquo;s nothing there. It&rsquo;s nothing with very cold hands.', b6bs: 'They suspect nothing. I am a master of sheets.', b6ba: 'This is the happiest I have ever been, and I hope it isn&rsquo;t catching.', b6gr: 'Shoulders, Horace.', b6co: 'Listen to them all. Oh, just listen to them.', b6v1: 'I must write this down. I haven&rsquo;t got any hands. I must remember this.', b6v2: 'No fish. Not one. It&rsquo;s very restful.', b6v3: 'Was that a crumpet? That was a crumpet.' },

  // ----- looking at things: [x, z, label, lines] -----
  looks: {
    b6garden: [
      [-2.6, -.9, 'Look at the bench', [['N', 'A bench, facing the hotel instead of the sea. Somebody had wanted to sit and look at it.']]],
      [-4.4, .1, 'Read the milestone', [['L', '&ldquo;Anywhere else, eleven miles.&rdquo;'], ['P', 'I don&rsquo;t want anywhere else.']]],
      [-7.6, -1.9, 'Look at the sea', [['N', 'The sea was a long way down, and it was moving about in its sleep.']]],
      [7.8, -1.9, 'Look in the water butt', [['N', 'A barrel of rain. There was a moon in it, and one frog, who was not sharing.']]],
      [7.4, 1.9, 'Look at the cabbages', [['L', 'Four cabbages. They all look like Mr. Pumble.'], ['N', 'They did, a little. It was the collars.']]],
      [6.0, -.2, 'Look at the washing line', [['N', 'Three things were pegged on the line, and then there was a gap. Two pegs were still holding on to nothing.'], ['L', 'That gap is <i>exactly</i> the size of a bed sheet.']], 'b6sheet'],
    ],
    b6hall: [
      [2.6, -.35, 'Look at the settee', [['N', 'The settee had been waiting for somebody to sit on it for so long that it had nearly forgotten how.']]],
      [.62, -2.35, 'Look at the shelf', [['N', 'Five places on a velvet shelf. It was meant for the things that guests leave behind on purpose.']]],
      [-3.55, 1.95, 'Look at the fern', [['N', 'The fern had been told it could have the corner. It had taken it to mean the hotel.']]],
      [1.5, 2.2, 'Look at the umbrellas', [['L', 'Three umbrellas. One&rsquo;s got a name tag. &ldquo;Property of the Rain.&rdquo;']]],
      [-3.9, -.95, 'Look at the portrait', [['N', 'A portrait of a person who had just been told a joke, and was waiting for the painter to leave.']]],
      [3.4, .75, 'Look at the luggage trolley', [['P', 'Push me! Push me!'], ['N', 'They pushed. It went in a circle. It had only ever wanted to go in a circle.']]],
    ],
    b6kitchen: [
      [-2.75, -1.45, 'Look in the sink', [['N', 'A sink full of suds. Every now and then one of them let go, and went up to see what the ceiling was like.']]],
      [1.0, 1.55, 'Look at the pies', [['P', 'Are those for us?'], ['b6st', 'One is for you. One is for whoever comes. And one is for <i>while you wait</i>.']]],
      [2.85, -1.3, 'Look at the bells', [['L', 'Nine bells on nine springs. The last one has a cobweb on it.']]],
    ],
    b6linen: [
      [-1.1, -1.25, 'Look at the linen', [['L', 'They&rsquo;re in order of size, and then colour, and then <i>mood</i>.']]],
      [-1.45, 1.2, 'Look at the mangle', [['N', 'A mangle. It squeezed the water out of sheets, and the hope out of buttons.']]],
      [1.5, .8, 'Look at the ironing', [['N', 'An iron, very nearly warm. On the board was one pillow case, with a crease in it like the edge of a knife.']]],
    ],
    b6up: [
      [.05, -.55, 'Look out of the window', [['N', 'Outside was the sea, and a long way off a light, going round and round, all by itself.']]],
      [-5.35, -.35, 'Look at the screen', [['N', 'A folding screen, for being private behind. There was nobody behind it. They checked twice.']]],
      [3.05, -.1, 'Look at the laundry', [['N', 'A trolley of clean sheets, folded by somebody who loved them.']]],
      [5.45, -.6, 'Look at the picture', [['L', '&ldquo;Established ages ago.&rdquo; It doesn&rsquo;t say <i>which</i> ages.']]],
    ],
  },
  opens: {
    b6clock: ['Open the clock', [['N', 'Inside the clock hung the pendulum, a key to nothing, and a small notice that said <i>Thirteen is not a mistake.</i>']]],
    b6under: ['Open the cupboard under the stairs', [['N', 'Brooms, a bucket, and eleven left-behind hats, all facing the door.'], ['P', 'Hello, hats.']]],
    b6drawer: ['Open the drawer', [['N', 'String. Every kitchen has a drawer with string in it. This string was labelled <i>Not That String</i>.']]],
    b6oven: ['Open the oven', [['N', 'Something in there was golden, and rising, and nobody was to breathe on it.']]],
    b6flour: ['Open the flour barrel', [['P', 'Achoo!'], ['N', 'For a minute or two, Presley was a ghost as well.']]],
    b6basket: ['Look in the washing basket', [['N', 'Warm, clean and folded. It was all anybody could ask of a basket.']]],
    b6cupb: ['Open the soap cupboard', [['N', 'Forty small soaps shaped like crumpets.'], ['L', 'I wondered why that one tasted of lavender.']]],
  },
  use: {
    ward: ['Open the wardrobe', [['N', 'Six coat hangers and a smell of lavender. The hangers were holding hands.']]], bath: ['Look in the bath', [['N', 'The duck was already in. It moved up.']]], piano: ['Play the piano', [['N', 'It was nearly in tune. It had been nearly in tune for years, and was proud of it.']]], tele: ['Look through the telescope', [['N', 'The moon came up very close, and looked back, and waved. Or it was a moth.']]], tree: ['Look up the tree', [['P', 'There&rsquo;s a nest! There&rsquo;s a <i>button</i> in it!']]], case: ['Take down a book', [['L', '&ldquo;One Hundred and One Things to Do With a Ghost.&rdquo; Number one is <i>say hello</i>.']]],
    gram: ['Wind the gramophone', [['N', 'It played a waltz, slightly too slowly, as if it were enjoying the floor.']]], clock: ['Look at the clock', [['N', 'It said ten to four. It had said so since it was made, and twice a day it was very smug.']]], mirr: ['Look in the mirror', [['N', 'Three children looked back. One of them had butter on their chin. It was not the one you think.']]], stove: ['Warm your hands', [['N', 'The stove ticked and glowed, like something small that was fond of you.']]], desk: ['Open the desk', [['N', 'Inside was a letter that began, &ldquo;Dear Whoever You Are, I am so glad you came.&rdquo; It had not got any further.']]], whaler: ['Rock the whale', [['P', 'Faster! There&rsquo;s a storm!']]], horse: ['Climb on the horse', [['N', 'It had run away from a carousel. It did not say why, and it was rude to ask.']]],
    owl: ['Look at the owl', [['N', 'The owl looked back with the eye it had. It was a very <i>thorough</i> eye.']]], cat: ['Stroke the cat', [['N', 'It was somebody&rsquo;s cat. It had decided that the somebody was you.']]], box: ['Open the musical box', [['N', 'It played four notes, stopped, and waited to see if you knew the rest.']]], hbed: ['Touch the brass bed', [['N', 'The brass was worn smooth in one place, just where a hand would go.']]], hchair: ['Rock the rocking chair', [['N', 'It rocked twice, politely, and then waited for its owner.']]],
  },
};
// lines the chapter puts together itself, so that the recording tool can find them
export const SPOKEN = [];
