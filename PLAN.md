# The Tedious Times — Game Plan

A spooky-funny third-person adventure for my daughter, played in Safari on an iPad.
Designed together with my daughter. Original story, characters and places, inspired by the
*feel* of gloomy-comic orphan adventure stories (not a copy of any book or show).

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
revealed in Chapter 4. My daughter asked for the answer to stay a surprise. It will be decided
during the Chapter 4 build and written in a separate `SECRET.md` for Dad only.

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

## 6. Technical plan

| Area | Approach |
|---|---|
| Code | three.js ES modules. Start with plain files and an import map; add Vite only when asset bundling needs it |
| Rendering | WebGL2 (WebGPU later if it helps). Physically based materials, baked lightmaps for rooms, a few real-time lights for flicker, bloom + colour-grade/grain/vignette post-processing |
| Environments | Modelled in Blender, textured with CC0 scans from **Poly Haven**, lighting baked in Blender, exported as compressed `.glb` (Draco/Meshopt + KTX2 textures) |
| Characters | Semi-realistic stylised characters, modelled in Blender or a character creator **whose licence allows web/game export** (check before buying). Animations: Mixamo (free) retargeted |
| Audio | Original music (commissioned or generated with a tool whose licence allows it), CC0 sound effects. Web Audio, started on first tap (iOS requirement) |
| Saving | `localStorage`: chapter progress, Word Book, notebook clues, Presley's last mind-read date |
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
- The secret answer (Chapter 4)
