# The Tedious Times — Game Plan

A spooky-funny third-person adventure for my daughter, played in Safari on an iPad.
Designed together with my daughter. Original story, characters and places, inspired by the
*feel* of gloomy-comic orphan adventure stories (not a copy of any book or show).

What she likes and dislikes is collected in [PLAYER_NOTES.md](PLAYER_NOTES.md). Read it before planning a chapter.

---

## 1. Decisions so far

| Area | Decision |
|---|---|
| Title | **The Tedious Times** |
| Platform | Web page on iPad (Safari, "Add to Home Screen"). No App Store |
| Engine | three.js |
| View | Third person, camera over the shoulder |
| Controls | Left thumb floating joystick, right thumb drag to look, big buttons for powers |
| Look | Realistic moody rooms (photo-scanned textures, baked light, fog), semi-realistic film-style characters (Coraline / stop-motion feel), film grain, vignette, green-grey colour grade |
| Scare level | Spooky-fun. Flickering lights, creaks, shadows. Nothing gory |
| Scope rule | Chapter 1 made amazing before starting Chapter 2 |
| Build model | Fable on high effort, only once Dad says go |

## 2. Story

The Weissman parents were inventors. One stormy night they took a flying machine out
for a test and never came back. They left the children a workshop of half-finished
inventions and a notebook written in secret code.

Since then the children have been passed from one gloomy place to the next, and
**Baron Vexmoor** keeps turning up. He doesn't want to get rid of them. He wants to
**recruit them as his henchpeople**. Every chapter he tries a new trick to get them to join.

**The big mystery:** why the Weissmans, of all children? One clue per chapter,
revealed in Chapter 8 (the last chapter). My daughter asked for the answer to stay a surprise. It will be decided
during the Chapter 8 build and written in a separate `SECRET.md` for Dad only.

## 3. Characters

### The Weissman orphans

| Who | Role | Power | Catch |
|---|---|---|---|
| **Malina** (player) | Eldest, inventor | Combines junk into gadgets | Needs the right parts |
| **Louis** | Middle, reader | Reads books and signs, explains big words, cracks codes | Needs something to read |
| **Presley** | Baby | **Mind-reading**: thought bubbles over everyone nearby, world in slow motion | 10 seconds, **once per real day**. Never required to finish a chapter, only gives bonuses |
| | | **Telekinesis**: move objects with her mind | 5 seconds, only when Baron Vexmoor is in sight **and** her heart meter is full |

**Heart meter:** fills when the children are brave together (standing up to a bad guy,
helping each other, not giving up after failing). When full near Vexmoor, Malina hugs
Presley, the screen goes quiet, the heart glows, and telekinesis triggers.

### Villains

- **Baron Vexmoor**: tall, one bushy eyebrow, crow-feather coat, a terrible actor. In each
  chapter he's in disguise, and **every disguise has one giveaway** (for example his crow-feather
  ring). Spotting it is a mini-game.
- **The Mothball Troupe**: a puppet master and his creepy wind-up marionettes that come
  alive in the dark.

### Grown-ups by chapter

| Chapter | Place | Grown-up |
|---|---|---|
| 1 | St. Shiver's Infirmary | **Dr. Hollow**, always masked |
| 2 | Grimstone Grammar | **Headmistress Vane**, counts everything, never blinks |
| 3 | The Serpentarium | **Great-Aunt Ottilie**, collects glowing creatures |
| 4 | Wailing Window House | **Cousin Barnaby**, a lighthouse keeper who talks to the fog |
| 5 | The Clockwork Works | **Lorinda**, a kind toy-mender |
| 6 | The Moonlight Rattler | **Mrs Claire**, kind and soft, in the cabin next door |
| 7 | Little Shade | A surprise: kind, but does not believe the children at first |

## 4. Core gameplay loop (each chapter)

1. **Arrive.** The narrator sets the scene with a gloomy, funny introduction.
2. **Explore.** Search rooms, collect junk, read clues. Louis teaches big words.
3. **Puzzle.** Use the big words, gadgets and codes to open the way forward.
4. **Vexmoor's offer.** He appears in disguise and tries to recruit the children.
5. **Chase.** He's discovered, so the children run, hide and use gadgets.
6. **Escape the offer.** The children see through his trick. Chapter complete (with a gloomy completion screen).
7. **Mystery clue.** One piece of "why the Weissmans?" goes into the notebook.

### Big words

Louis explains each one in plain words when it first appears. Later puzzles need it:
a door code, a riddle, or choosing the right answer to unmask a disguise. Words
unlock into a **Word Book** my daughter can browse.

Chapter 1 list: *ominous, dilapidated, suspicious, infirmary, quarantine, sinister,
diagnosis, apprehensive*.

## 5. Chapter 1 — St. Shiver's Infirmary (the one we make amazing)

The hospital was never finished. The lifts go to floors that shouldn't exist.

| Area | What happens |
|---|---|
| **Entrance corridor** | Tutorial: move, look, pick up junk. Flickering lights. Louis: *ominous* |
| **Ward 7** | Empty beds, curtains moving on their own. Find the first notebook clue |
| **Records Room** | A filing-cabinet maze in near darkness. Louis cracks the code on a patient file |
| **The Lift** | Buttons for floors 1–5 and a scratched-out **13**. The code from Records unlocks it |
| **Floor 13** | Whispering X-ray room: silhouettes on the X-ray screens move when you're not looking |
| **Operating Theatre** | Dr. Hollow offers the children "jobs". Spot the crow-feather ring, unmask Vexmoor. Chase back through the floor. Heart-meter telekinesis to slam the lift doors on him |

**Gadgets in Chapter 1** (Malina's inventions):
- **Grabber-Glove** (bedspring + rubber glove + tape): reaches things on high shelves and through gaps
- **Torch-on-a-stick** (bulb + battery + broom handle): lights up the Records maze
- **Squeak-Distractor** (bedpan + wind-up toy): throw it to draw the Troupe away during the chase

Target length: 25–40 minutes for a first playthrough.

## 5b. Chapter 2 — Grimstone Grammar (designed with my daughter, not built yet)

My daughter's feedback on Chapter 1: her favourite room was Ward 7. What made it creepy was
**places where people should be but aren't** (the empty beds, the wheelchair with nobody in it).
Chapter 2 leans on that, and she asked for it to be **long**.

| | |
|---|---|
| Length | Long. Many rooms, with free exploring between them |
| Rooms | Classroom (chalk writes by itself), library (tall shelves, whispering books), dinner hall (food laid out, nobody there), dormitory (rows of empty made beds), music room (a piano playing one note), clock tower (bell rings at the wrong time), Headmistress Vane's office (everything counted and labelled), empty swimming pool, the principal's office, assembly hall |
| Staring pictures | Portraits whose eyes follow the player. Some move to another wall when your back is turned. One is looking at a clue |
| Villain | Baron Vexmoor disguised as the new principal, **Principal Roomxev**. Headmistress Vane thinks he is marvellous |
| Patrol | He walks around the classes. Being spotted somewhere you shouldn't be sends you to his office. That is not a game over: he makes his offer to join him, and you find a way out |
| Giveaways | **Crows** gather at the windows wherever he is (a warning signal as well as a clue). His name badge is **Vexmoor backwards**, which Louis reads in a mirror |
| The problem | Nobody believes the children. They collect proof for Headmistress Vane, who only believes what she can count |
| Inventions | **Ladder-hook** (gym rope + bent dinner fork) reaches the library shelves. **Chalk-thrower** (ruler + elastic bands) distracts him from far away. **The Vanishing Reflector** (old stage curtain + bits of broken mirror) hides you |
| Vanishing Reflector rule | Works only while Presley is brave (heart meter full). Stops the moment she is scared: the principal too close, a slammed door, crows taking off. Keep her calm with a hug from Malina or a whispered story from Louis |
| Ending | In assembly, Malina rips one of his gloves with the chalk-thrower and shows the crow-feather ring. She holds up the photo of the same ring from the hospital (an X-ray of his hand, kept in the notebook from Chapter 1). Headmistress Vane counts: one ring, one ring. Everyone believes them, the crows burst in, and he runs |
| Secret | Still no hint of why he wants the Weissmans |

Carry over from Chapter 1 before or during this build: it was too short (about 3.5 minutes
for a fast adult) and the characters look toy-like rather than film-style.

## 5c. Chapter 2 fixes (from my daughter's playthrough: 82 minutes, finished)

| What she said | Fix |
|---|---|
| The principal walks too fast down the hall; she felt rushed | Slow him down and give more warning before he sees you |
| He caught her even when his back was turned; he caught her nearly every time | He can only catch you when he is facing you and has a clear line of sight |
| She skipped the words in the office to escape faster | First visit is the full scene; later visits are one new line and straight to the escape |
| "Find the rubber bands" gave no idea where (they were in the office) | Every goal hints at where to look, and Louis gives a hint when tapped |
| She hardly noticed the staring pictures | Much bigger, on the walls you walk past, a sound when one swaps walls, and the narrator points the first one out |
| The read-aloud voice was annoying and too slow | Normal speed and pitch. A recorded human voice is the better long-term fix |
| "I wanted there to be people" | Add other pupils to talk to, teachers who don't believe you, a secret helper, and someone working for the villain |

What she liked: the dormitory ("messed up and creepy"), and showing the proof to Headmistress Vane.
She likes the moment when the grown-ups finally believe the children.

## 5d. Chapter 3 — The Serpentarium (designed with my daughter, not built yet)

A huge glass greenhouse at night, like a jungle indoors. The Weissmans are sent to stay with
Great-Aunt Ottilie, who collects creatures that glow in the dark.

| | |
|---|---|
| Problem | Someone is stealing the creatures one at a time. Each night there is one more empty cage |
| People | **Great-Aunt Ottilie** (kind, scatty, talks to her creatures). **Laura**, a girl the player's age who feeds the creatures, is great at hiding, knows every hiding place, and has seen things the grown-ups missed. **Visiting scientists** who think the creatures are made up and don't believe the children. Plus enough other daytime people that the thief is not obvious |
| The secret disguise | Baron Vexmoor is one of the daytime people. **She asked not to be told which.** The build chooses the disguise, keeps it out of the plan and writes it to `SECRET.md` for Dad. It must NOT be a scientist or a scientist's assistant. Clues: his crows, and the one thing he forgets to hide |
| The thief at night | A tall figure all in black, hooded and gloved, so you cannot tell who it is. The player matches the night-time thief to a daytime person |
| Creatures | **Star-lizards**: tiny, hang from the glass roof like stars, all blink at once. **Echo-frogs**: cushion-sized, copy any sound they hear (they can give you away, or repeat what the thief said) |
| Rhythm | Days for exploring and collecting clues, nights for keeping watch. Tense but never rushed |
| Inventions | **Glow-jar lantern** (jam jar + borrowed star-lizard light). **Movement alarm** (garden twine + flower pots). **The Vanishing Reflector** carried over from Chapter 2, with Presley's rule. Some creatures don't use their eyes, so the Reflector doesn't fool those. **The cage trap** as the finale invention |
| Ending | Malina hangs the biggest empty cage from the roof and baits it with the rarest creature. The movement alarm goes off and wakes the whole Serpentarium; everyone comes running. The cage drops and locks the thief. The lights and the star-lizards come on and everyone sees who is under the hood |
| Escape | The crows arrive carrying a chainsaw, cut the cage open and carry him off. Played for comedy, nothing gory |
| Look | Her favourite rooms are "messed up and creepy": cracked glass, overgrown plants, cages left open. Creepy things must be big and obvious enough to notice |
| Fair play | If it cannot see you, it cannot catch you. Getting caught is rare, fair and short. Goals say where to look. Louis gives hints |
| Secret | Still no hint of why he wants the Weissmans |

## 5e. The game is now 8 chapters

My daughter asked for more chapters. Decided with her:

- **8 chapters in all.** Chapters 1 to 7 are built.
- **The big secret (why Baron Vexmoor wants the Weissmans) moves to Chapter 8**, the last chapter. Every chapter before it leaves one clue. This replaces every earlier mention of the secret being revealed in Chapter 4.
- The title screen says "four chapters" and needs changing to eight.

## 5f. Chapter 3 fixes (from her playthrough: 52 minutes, finished)

| What she said | Fix |
|---|---|
| One suspect "looked like" a character from the series (bald, grey beard) | Professor Gorringe redesigned already: curly ginger hair, no beard, green glasses, yellow scarf. Rule for all chapters: no character may resemble anyone from the series |
| She couldn't open Professor Gorringe's cabinet | Make it open, with something inside |
| The "DELIVERIES. KEEP OUT" door stayed locked | Make it openable before the chapter ends, with something worth finding behind it |

What she liked best: sneaking out at night. She worked out the thief from his pointy shoes.

## 5g. Chapter 4: Wailing Window House (designed with my daughter, not built yet)

A crooked lighthouse on the rocks, with a storm coming in. The keeper is Cousin Barnaby, who talks to the fog.

| | |
|---|---|
| The mystery | What Cousin Barnaby is really talking to: **a ghost ship's crew**, lost, calling up from the fog to ask the way home. He is the only one who answers |
| The ghosts | A bit scary to look at and hear, and they have **claustrophobia**. They cannot come indoors, so inside is always safe. They are lost because they can't bear to go below deck on their own ship |
| Captain Lisa | The ghost captain, a woman. Scary until you know her |
| Hazel | Lisa's daughter, a ghost girl who becomes the player's friend and helps on missions. She **passes through locked gates and railings outdoors** (fetches keys, pulls levers) and **talks to the other ghosts** for you. She is the brave one: she can come inside, but only into big rooms, not tiny ones |
| The rescue | A boat is stuck on the rocks in the storm. The person rescued is **Baron Vexmoor, disguised as a scuba diver** (mask, rubber suit, flippers, which he keeps on indoors). The player knows something is wrong; the grown-ups don't |
| Giveaway | **His flippers leave pointy footprints**, because he still has his pointy shoes on inside them. Wet prints to follow at night |
| The Baron's helper | One of the **Mothball Troupe's wind-up marionettes**, hidden in a sea chest in the diver's room. A puppet by day; at night the chest is empty and you hear clockwork ticking on the stairs. Fair rule applies: if it can't see you, it can't catch you, and you hear it first. She left its weakness to the build: use clockwork running down and salt water seizing it up |
| Other people | **Barnaby's old mother**, kind, in a small cute cottage beside the lighthouse, who has the children in for tea. She is the one grown-up who believes them straight away. Her name and the inside of the cottage are the build's choice and a surprise |
| Inventions | Chosen for her at her request: **the rescue line** (rope, corks, rusty anchor), **the ghost-speaker** (old foghorn + brass telescope, for talking to the ghost ship), **the footprint light** (lantern + seashell lens, makes wet footprints glow). **The Vanishing Reflector** carries over with Presley's rule |
| Moving around | The player walks in and out of the lighthouse freely. Inside: narrow stairs, small rooms, lots to open. Outside: ghosts, fog, rocks, sea. **The outside places are the build's choice and a surprise for her** |
| Ending | Hazel is the hero. The "diver" puts the great light out on the worst night and jams the lamp-room door. The lamp room is the tiniest room in the lighthouse. Only a ghost can slip in, and Hazel is terrified. The children talk her through it from the stairs (the heart meter is Hazel's this time). She relights the lamp, the ghost ship turns from the rocks, and Captain Lisa sees her daughter do what the whole crew was too afraid to do, which gets them back on board and on their way home. The grown-ups see the beam, find the "diver" with lamp oil on his gloves and pointy prints up the stairs, and believe the children |
| Escape | He dives off the rocks in his scuba suit, remembers he can't swim, and the crows fish him out with a net and fly off with him. The crows are getting fed up |
| Rules from her feedback | Lots of sneaking out at night (her favourite). Anything that looks like it opens, opens, with something inside. A locked door is a promise: it opens before the chapter ends. Creepy things are big enough to notice. Goals say where to look. Getting caught is rare, fair and short |
| Big words | Claustrophobia, plus others for the Word Book |
| Secret | One clue towards the Chapter 8 secret, and no hint of the answer |

Keep it original: he is a scuba diver, not a sea captain or sailor, and nothing in this chapter may echo a lakeside house, a storm-wrecked home or a frightened guardian from any book.

## 5h. Chapter 4 fixes (from her playthrough: 55 minutes, finished)

- **Best part:** tea at the cottage, because it was small and cute and the grown-up believed her. Every chapter from now on has a small, cute, safe place and a grown-up who believes the children from the start.
- **Most annoying:** "fill the bucket at the tide pool" did not say which tide pool, so she searched other rooms. Every goal must name the exact place.
- **What helped most:** Presley's mind-read when stuck. Keep it once per real day, and add **the Courageous Clues** (her name): an unlimited hint where a thought bubble shows a picture of exactly where to go next.
- **Sneaking:** never caught, and the difficulty felt just right. Keep it.
- **Originality:** nothing looked like the series.

## 5i. Chapter 5: The Clockwork Works (designed with my daughter, built)

An abandoned toy factory above a sleepy town. Every wind-up toy in the country was made there, including the Baron's marionettes. It is closed, but at night the machines start up by themselves. The Weissmans are visitors, not workers.

| | |
|---|---|
| The problem | Town children are waking up to "free" toys from nobody: **tall fashion dolls** (our own, no brand names) and **little toy cars**. Every one has a tiny brass ear hidden inside and is listening |
| Who hands them out | **Madame Pennywhistle**, the Baron's helper: all smiles at her market stall, giving toys away "for free, dearie" |
| Where the sounds go | **Tin messenger birds** tick from house to house each night, collect what the toys heard, and carry it to a **hidden nest in the factory roof** |
| The mission | Go to **every house** in town and get the toys back by **trading** them for better ones |
| Trade toys | **Malina makes them**: teddy bears, clickers and squishies. Each needs parts from the factory (fluff and fabric, springs and buttons, something stretchy), which is the reason to explore it |
| Quinn | A town girl who joins the missions, nearly as tall as her mum. She carries a picture of the doll and a picture of the car, goes door to door, and asks the grown-ups whether their kids have one. Each "yes" adds a house to the list |
| Quinn's mum | A spy and detective. Met at Quinn's house |
| Safe place | **Lorinda the toy-mender** (her name), in her tiny cosy workshop: shelves of mended toys, a kettle on the stove, a window over the factory floor. Kind, and believes them from the start |
| Rooms (she asked for 7 or 8) | 1 Lorinda's Workshop. 2 The Great Factory Floor (cogs, conveyor belts, machines that start by themselves). 3 The Half-Finished Doll Room (faceless dolls, creepy). 4 The Music-Box Hall (one box plays backwards). 5 The Old Marionette Workshop (strings that sway when nobody is there). 6 The Parts Store. 7 The Boiler Room (hissing, banging pipes). 8 The Rooftop Catwalks to the nest. Town: the market, the houses, Quinn's house |
| Night sneaking | Catwalks, cogs and belts, with ticking clockwork patrollers you hear before you see. Same fair rules as before |
| Presley | Mind-read stays once per real day. New: **the Courageous Clues**, unlimited |
| Inventions | **The Vanishing Cape** carries over (her request). Others are the build's choice and a surprise |
| Surprises | **The Baron's disguise, the ending and the new inventions** are a surprise for her (details in SECRET.md). He escapes at the end, as always, and the crows are involved |
| Rules carried over | Every goal names the exact place. Anything that looks like it opens, opens. Locked doors open before the end. Creepy things big enough to notice. Getting caught is rare, fair and short |
| Secret | One clue towards the Chapter 8 secret, and no hint of the answer |

Keep it original: no child workers, no foreman, no hypnosis, no eye doctor, no lumber or sawmill. The children are guests of the town, not workers.

## 5j. Chapter 5 fixes (from her playthrough: 1 hour, finished)

- **Best part:** going to the houses to trade the toys. Keep visiting people one by one and working out what each one needs.
- **Stuck:** never, the first chapter where that happened. Keep exact-place goals and the Courageous Clues.
- **Length:** 1 hour felt just right. Aim for the same.
- **Sneaking:** caught once, right beside a marionette, when the Vanishing Cape would not work because Presley was scared. She likes that rule and wants it kept.
- **The Baron was too easy:** she knew him the moment he appeared. She wants it hard from now on, and does not want to be told how.
- **Looks:** she noticed nothing wrong. Dad's side found three things to fix in the next build: Lorinda's head reads as a plain white blob, long goal text runs under the Notebook and Sound buttons, and the Market Square cobbles look like polka dots.

## 5k. Chapter 6: The Moonlight Rattler (designed with my daughter, built)

A long, rickety sleeper train racing through a snowy night. Floors creak, lamps swing, doors slide open by themselves, and the carriages wobble round the bends.

| | |
|---|---|
| The problem | **The train won't stop.** It rushes past every station, and nobody has ever seen the driver |
| The mission | Get to the engine, find out who is driving, and stop the train |
| Cabin to cabin | Knock on every passenger's door and collect their **secrets**. Each one saw or heard one strange thing, and some only tell after being helped. The secrets fit together in the notebook like a puzzle |
| Passengers | **As creepy as possible, and some odd.** She has been told about three: the lady who never stops knitting (her scarf runs down the whole corridor), the man who feeds an empty birdcage, and the passenger in the top bunk behind shut curtains who only whispers. The rest are a surprise |
| Olivia | A girl, good at secret missions, who joins the player. Already on the train on a mission of her own |
| Safe place | **The Weissmans' own cabin**, with bunks and a snowy window. **Mrs Claire**, their guardian, has the cabin next door. A small window in the wall and a **microphone on each side** let them see and hear each other (my daughter's idea). She is kind and soft, believes them from the start, and always answers |
| The Baron's helper | **The Sleepwalker**, who wanders the train at night with closed eyes and always seems to end up outside your door |
| Places | 1 The Weissmans' cabin and Mrs Claire's. 2 The Sleeping Carriage. 3 The Dining Car (sliding plates). 4 The Luggage Van (trunks to open). 5 The Library Carriage (books fall at every bend). 6 The Forgotten Carriage (dusty, dark, unused for years). 7 The Roof (wind, snow, low tunnels). 8 The Engine |
| Night sneaking | The Sleepwalker listens. Creep when the train is quiet and move when it rattles. Same fair rules: a warning first, and being caught is rare and short |
| Presley | Mind-read once per real day. The Courageous Clues, unlimited |
| Inventions | **The Vanishing Cape** and Presley's rule carry over. The new ones are a surprise |
| Surprises | **The Baron's disguise, the ending and the new inventions** (details in SECRET.md). He escapes at the end, as always |
| Rules carried over | Every goal names the exact place. Anything that looks like it opens, opens. Locked doors open before the end. Creepy things big enough to notice |
| Secret | One clue towards the Chapter 8 secret, and no hint of the answer |

Keep it original: no murder mystery on the train, and nothing that echoes a scene from any book or film. The name was checked against one obvious clash only: her first choice of place was called "the Midnight Express", which is a film title, so she renamed it.

## 5l. Chapter 6 fixes (from her playthrough: 61 minutes, finished)

- **Best part:** the Forgotten Carriage, because of what she found inside. "It was really creepy." Every chapter should have a forbidden place with something worth finding.
- **Most annoying:** "the coat-stand in the corner" of the Forgotten Carriage. She looked in the "Reserved for Weissman" compartment instead. She pressed Clue and saw the gold light, but from where she stood it seemed to shine in that room. Fix both: name the end of the carriage in the goal, and have Clue draw **a glowing trail along the floor** to the spot, in every chapter.
- **The Baron felt a bit unfair:** "no one ever mentioned him". The false trail (pointy shoes) worked, but she had no fair chance at the real answer. From now on other characters talk about **every** suspect, the real one included, and there is a **suspects page** in the notebook with pictures, the clues found so far and a mark for her own guess.
- **Sneaking:** never caught, and she did not know she could be. Show the danger early, and make it a bit harder with some close calls. Being caught should be funny and creepy at once.
- **Passengers:** she had no favourite, unlike the houses in Chapter 5. Go back to visits where she knows what each person needs and gives them something.
- **Length:** 61 minutes. Keep aiming for an hour.
- **Fixed:** the glowing floor trail works in every chapter and goes round walls and furniture, and the coat-stand goal, hint and Clue now name the exact end of the carriage.

## 5m. Chapter 7: Little Shade (designed with my daughter, built)

A tiny, boiling hot, dusty town in the middle of the Australian outback: red dirt, a huge sky, heat shimmer, wonky tin-roofed houses, some homes dug underground. Days are blazing, nights are cold, black and full of stars and odd noises. The last chapter before the big secret.

| | |
|---|---|
| The problem | **One by one, things start disappearing.** First small things (a teaspoon, one boot, a hat), then bigger ones (a bike, a front door, the town bell), then a whole house, leaving a neat square in the dirt |
| The mission | Go house to house, find out what each person has lost, track it down and bring it back. Each person is different and needs something different (her favourite kind of play) |
| Forbidden place | **The old opal mine** on the edge of town, which nobody will talk about. What is inside is a surprise |
| Alia | A tiny girl, little like Presley, and her friend. She can **find** lost things (she knows where a thing has been) and **teleport everybody**, holding hands, in a puff of red dust, to a place already visited. 3 times per day in the story, topped up by sleeping |
| Safe place | A small, cool **underground home** with round walls, cushions and cold lemonade. Who lives there is a surprise |
| Nobody believes them | Her request, so that it is not too easy. Even the kind grown-up only thinks they have a wonderful imagination. They need real proof, and being believed is a big moment |
| The Baron's helper | **The House Inspector** (her idea). By day a polite man with a clipboard who taps on everyone's walls. By night he creeps about with a lantern: tap, tap, tap. He walks **kind of fast**. Same fair rules: heard and seen first, never catches from behind |
| Getting caught | He takes them **to the Baron**: a pitch-dark room, a lamp in their eyes and only his voice, so the disguise is safe. He holds the worst job interview in the world while loudly eating ice cream (a family joke). The questions are different each time, and every answer delights him. The creepy part: he always knows one thing about them that nobody should. They escape every time, it is short, and it does not use up a teleport |
| What the Baron does | A different short scene each time, funniest first and creepier as they go: **the Disguise Box** (her pick, so it comes first: everybody must put on a fake moustache, Presley eats hers, and Malina and Louis are still wearing theirs until the next morning, which people in town politely mention), the Job Interview, Evil Laugh Practice (marks out of ten, Presley wins), the Uniform Fitting (all the wrong sizes), the Sneaking Lesson (he trips over a bucket), the Bedtime Story (the last page is missing), the Contract (their names in their own handwriting), the Quiet One (no ice cream, no talking, only breathing and a whispered name). **The Family Photo** (a flash, and for one second somebody else is standing behind them) is the best one, so it happens in the story for certain, caught or not: she is rarely caught and would otherwise miss it |
| Suspects | The suspects page, with everybody in town discussing everybody else. Hard, but fair |
| Places | 1 The underground home. 2 The Main Street and its houses. 3 The General Store, emptier every day. 4 The Pub With No Chairs (lemonade only). 5 The Railway Station where no train stops. 6 The Windmill and the dry creek. 7 The Salt Lake, white and silent at night. 8 The Forbidden Opal Mine |
| Presley | Mind-read once per real day. The Courageous Clues, now with the glowing trail |
| Inventions | **The Vanishing Cape** and Presley's rule carry over. The new ones are a surprise |
| Surprises | **The Baron's disguise, the kind grown-up, the inventions, the mine and the ending** (details in SECRET.md). He escapes at the end, as always |
| Rules carried over | Every goal names the exact place. Anything that looks like it opens, opens. Locked doors open before the end. Creepy things big enough to notice |
| Secret | One clue towards the Chapter 8 secret, and no hint of the answer |

**The story in order** (she has seen this version, so keep to it):

1. **Day 1:** they arrive in the heat, meet Alia and settle into the underground home. Small things are missing. First house visits, first lost things found, and the suspects page opens.
2. **Night 1:** tap, tap, tap. The first sneak past the House Inspector.
3. **Day 2:** bigger things are gone. Everybody has a theory and blames somebody else. Nobody believes the children.
4. **Night 2:** out to the Salt Lake in the moonlight. The Family Photo happens.
5. **Day 3:** a whole house is gone. All the tracks lead to the mine.
6. **Night 3:** into the Forbidden Opal Mine, the proof, naming the Baron, and the ending.

Keep it original: no village of crows, no council of elders, no list of town rules, no carnival. Treat the outback with respect: no Aboriginal stories, sacred places, art or objects used as props or decoration.

## 5n. Bonus chapters (a surprise, built)

Three short extra stories, playable in any order once Chapter 6 is finished: **The Longest Night**, **Presley's Night Out** and **The Smallest House in the World**. They stand apart from the main mystery and give nothing away about Chapter 8. Their designs stay out of this file.

## 5o. Three more bonus chapters (built)

Three more short extra stories, each built around something the game had never done. They open with the first three, once Chapter 6 is finished, and give nothing away about Chapter 8. Their twists stay out of this file.

| Chapter | What is new |
|---|---|
| **The Gallery After Dark** | Whatever she draws with her finger stands up and joins the story. Every drawing is kept, and a drawing table stays open after the end |
| **The Day That Wouldn't End** | The same day repeats, and only the children remember. A Good Day List always shows who is left, the next step and the exact place. Nothing is timed, fixed things stay fixed, and the day only moves when she rings a bell |
| **The Hotel for Ghosts** | She runs a hotel and decorates its rooms. Rooms stay as she made them and can be changed after the end |

## 6. Technical plan

| Area | Approach |
|---|---|
| Code | three.js ES modules. Start with plain files and an import map; add Vite only when asset bundling needs it |
| Rendering | WebGL2 (WebGPU later if it helps). Physically based materials, baked lightmaps for rooms, a few real-time lights for flicker, bloom + colour-grade/grain/vignette post-processing |
| Environments | Modelled in Blender, textured with CC0 scans from **Poly Haven**, lighting baked in Blender, exported as compressed `.glb` (Draco/Meshopt + KTX2 textures) |
| Characters | Semi-realistic stylised characters, modelled in Blender or a character creator **whose licence allows web/game export** (check before buying). Animations: Mixamo (free) retargeted |
| Audio | Original music (commissioned or generated with a tool whose licence allows it), CC0 sound effects. Web Audio, started on first tap (iOS requirement) |
| Saving | `localStorage`: chapter progress, Word Book, notebook clues, Presley's last mind-read date |
| Saves across updates | A save must keep working when chapters and features are added. New save fields get defaults; never rename or remove a field, room id or flag that an existing save uses. Only when a chapter's rooms or story order change drastically, bump that chapter's number in `game/js/save.js`: the chapter restarts, learned words are kept, and the player is told why. `node tools/check-save.mjs` checks the rule |
| Title screen | one big button carries on with the last chapter played. Other chapters are behind "Choose a chapter". Tapping a chapter only looks at it; starting it takes a second button, and starting again asks first. Nothing on the title screen may start or wipe a chapter in one stray tap. |
| Releases | change `data-build` in index.html and `BUILD` in js/main.js together. Every file is requested by that number, so Safari cannot mix old and new files. New js files go in the list in index.html. |
| Narrator | recorded with edge-tts (en-CA-LiamNeural) by `node tools/voice-gen.mjs --source edge --go`, run from game/. Run it again after changing any story text. The recordings are not in the repo. |
| iPad budget | 60 fps target on a recent iPad; keep each chapter under about 150 MB of GPU memory, as Safari kills heavy tabs. Pixel ratio capped at 1.5 |
| Testing | Desktop browser with keyboard during the build; the real iPad (same Wi-Fi) for every milestone |

## 7. Milestones

| # | Milestone | Daughter checks |
|---|---|---|
| 0 | **Prototype** (this folder): mood, camera, joystick, followers, big words, mind-reading | "Does it feel right?" |
| 1 | Final character models and animations for Malina, Louis, Presley | Do they look like *her* Weissmans? |
| 2 | Chapter 1 white-box: all areas playable with grey boxes | Is it fun? Too hard or too easy? |
| 3 | Chapter 1 art pass: real rooms, lighting, sound | Is it creepy enough? |
| 4 | Chapter 1 polish: narrator, chase, heart meter, Word Book, saving | Full playthrough |
| 5–7 | Chapters 2–4, one at a time | |

## 8. Rules for staying original

- No names, places, scenes, dialogue or text from any existing book or show.
- No look-alike costumes or catchphrases. The narrator has his own voice.
- All story, characters and art are new, and designed with my daughter.

## 9. Still open (decide at the milestone where it matters)

- Narrator: text only, or a recorded voice? (Dad reading it would be fun)
- Character art route: model in-house, buy a base model, or commission an artist
- Music source
- The secret answer (Chapter 8)
