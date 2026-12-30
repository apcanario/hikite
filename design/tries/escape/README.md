# escape in hikite: a drawing to press

29 December 2026, on Pedro's order: "Can you send an agent design how esc is going to look like in hikite? Remember, the standalone apps live on, but they will have the hikite version in the OS ui kit". And at 22:19 UTC: "I update the app and both the standalone and hikite get the ui updated". So it is **one app with two themes**: one repo, one engine, one markup on the base of armory. esc keeps its address and its look; this is what it looks like with the theme of hikite. **Pedro saw the scenes on 30 December 2026:** "the visualizers are perfect!", and the colours: "look absolutely gorgeous. Leave it at 10". So the drawing and the movement of the six scenes, their colours and the 10 percent are settled. **He saw the first form on 29 December 2026:** the circles and their animation are "so cool and japanese and calming". Two changes, both drawn since: the pan stands in the middle, clear of the pull, and the tall slot became a small square with a line chevron. It is a drawing: nothing sounds, nothing is saved, and the notes that light by themselves are made up. In create only groove and escape lead somewhere. Looked at beside it: esc 0.29, live, and its `docs/SPEC.md`.

**Open `escape-one-file.html`:** the whole drawing in one file, to press on any device. It is made from the others by `node design/tries/escape/one-file.mjs`; run that after a change. Or open `index.html` through a server (`npx vite design/tries/escape`, or any file server at the root of the repo). `?theme=light` or `?theme=dark` holds one of the two.

## The idea
The pull of a sliding door is what one does here. The round handpan is on the door, and **the scene lives behind it**. Start opens the door a little. See opens it whole. Playing alone shuts it. That is the desktop. **On a phone** the door is a thin veil: the handpan has the whole width, the scene runs behind it at 10 percent (`--faint` in `escape.css`, the one place), and See slides the veil and the pan away.

| Screen | Address | Picture |
|---|---|---|
| First opening: the door is shut, one filled field, "Start" | `index.html` | `pictures/phone-1.jpg`, `desk-1.jpg` |
| Playing | `#playing`, with a mood `#playing:mystic` | `phone-1.jpg`, `desk-1.jpg` |
| A mood is changed: title, scale and scene slide over the old ones | `#mood` | `phone-1.jpg` |
| The handpan alone; its second form | `#play`, `#slide` | `phone-1.jpg`, `desk-1.jpg`, `phone-4-movement.jpg` |
| What do you need? A card runs; its end | `#breathe`, `#panic`, `#calm`, `#unwind`, `#sleep`, `#end` | `phone-2.jpg`, `desk-1.jpg`, `desk-2.jpg` |
| The sounds, the settings | `#sounds`, `#settings`, `#settings:colour` | `phone-2.jpg`, `desk-2.jpg` |
| See on a phone, before the controls leave | `#open`, `#open:happy` | `phone-4-movement.jpg` |
| See, for each mood | `#see:calm` to `#see:sleep`, `#panic:see` | `phone-3-scenes.jpg` |
| The way back to create, and in again | the arrow, or `#create` | `phone-4-movement.jpg` |

## The pull
`pull.css`, with a page to press, `pull.html`, and `pictures/pull.jpg`. A square of 32 px, 24 px on a small door, with the line chevron of the way back. It points the way the door slides next and turns when the door is open. It lies fully beside the line, on the side of the opening. The area to press is the whole opening or the whole row; alone it is 44 px. It is on the door of the scene and on the six doors of the sounds. The knob of the two sliders is a plain square of 17 px on the line; the area to press is 44 px high.

## The place of the pan
The middle of the whole door, on both axes, at every size; the ring of the breath stands in the same place. Measured, in px:

| Window | Pan | At the sides | Above and below |
|---|---|---|---|
| 320 x 640 | 280 | 20 | 78 |
| 360 x 560 | 265 | 48 | 52 |
| 390 x 844 | 342 | 24 | 133 |
| 390 x 664 | 316 | 37 | 72 |
| 1024 x 768 | 340 | 24 | 142 |
| 1440 x 900 | 513 | 32 | 122 |

On a phone it has the whole width; it was 234 to 292 px beside the strip of the scene. The smallest field of the pan is 44 px.

## Each function of esc has its place
| esc today | Here |
|---|---|
| Play and pause, the round button | The field at the foot: filled "Start", then quiet "Pause". It stays in sight in the sounds and in the settings |
| Six moods; title and scale | One row that scrolls sideways: each tile as wide as its word with room, the last one cut by the edge, the chosen one brought into view; the large words of the door. On a desktop a column with the title of each |
| Listen, Play, Breathe | Three fields. The edge of the door stands on one of their lines on a desktop |
| The pad: a tap, a slide over the fields, keys | The same, on the same nine places. Size and places are the same in Listen and in Play |
| Pad: Tap or Slide | Settings, pad. Slide lays nine bands over the pan, the high notes at the top |
| The answer to a note | A plate goes through the field from the top to the foot, and is gone. It never leaves the field. Yours is yellow-orange, a note of escape is grey |
| Breathe: four cards, a ring, the word, the time, again | Four doors. The ring keeps its size and a level in it rises and falls, under the words. A press on it stops it |
| See, the eye | On a phone a black square with a light line eye, beside Start. The scene takes the stage; the pull at the edge and the same square bring the handpan back; after 5 s the controls leave too, and a touch brings them (auto-hide), as in esc. On a desktop "See" at the foot of the opening, and each block leaves to its own edge |
| Six sounds in any mix | Six small doors: open is on, and one sees rain, leaves, birds, river, waves, brown |
| Background; pace of change; next | Two lines with a word and no number; "next" below. On a desktop always in sight |
| Colour, ten | Settings, colour, in the order of esc. They colour the scene only: its ground, a deep tone, its lines and its strong colour. The app keeps the look of hikite. First "Mood": each mood has its own. New, at the end: "hikite", stone or graphite with yellow-orange. Panic is aqua and blue, whatever is chosen, with the ring and its card (a proposal of the planner) |
| Scene: Mood or one of six | Settings, scene |
| Haptics, stop after, play starts, motion, auto-hide in See | Settings, one row each with what is chosen |
| Sleep | Three places, as in esc: the mood, the card (the sound fades), "stop after". The mood and the card are dark always |
| The line on medical devices, the privacy policy | The foot of the settings |

## What gives each part: theme, slot or missing
**THEME:** values alone give it. **SLOT:** the layout of esc needs a named place for it. **MISSING:** armory has no part or form for it yet. Read against esc 0.29 and its `lib/`; an estimate from reading, nothing is built.

| Screen | Part | | Which |
|---|---|---|---|
| All | Colours, letters, lines, light and dark; Sleep always dark | THEME | esc has one mode, hikite two; `data-mode` holds a box dark |
| All | The bar: back | SLOT | `bar start`; empty in esc |
| All | The bar: the name | SLOT | `name`: "esc" or "escape", also in the line on medical devices |
| All | The bar: the menu | THEME | the settings button of esc, with another sign |
| All | Title and scale | THEME | |
| All | Six moods | SLOT | `moods`: a row that scrolls, or a column |
| All | Listen, Play, Breathe | THEME | part choice, the same order |
| All | Start and Pause | SLOT | `play`: a field of its own under the modes, with a word |
| All, desktop | Moods, door, scene, side | SLOT | `columns`: esc has one stage and one row of controls |
| Playing | **The handpan:** form, places, targets, colours | THEME | the part handpan fixes the places for every look |
| Playing | The handpan: the same size in Play on a desktop | SLOT | `stage`: in esc its size follows the mode |
| Playing | The handpan: a plate goes through the field at a note | MISSING | a form of the hit in part handpan. Today a look needs rules or a drawing of its own |
| Playing | Slide, nine bands | THEME | part bands; its lowest band is higher than the drawn one |
| Playing, desktop | **The scene** beside the pan while the controls show | SLOT | `opening`, and a switch: esc draws the scene in See only |
| Playing, phone | **The scene** faintly behind the pan | SLOT | the same switch, and one value for how strong |
| Playing | The scene: the door that opens over it, with the pull | MISSING | a door over a living picture. Part doors opens one of several texts |
| See | The scene: its colours, on a flat deep ground | THEME | the palettes of esc with one ground each, and "hikite" |
| See | The scene: six flat drawings, no soft discs under them | SLOT | `drawings`: part scenes takes them from the app, so esc must choose the set by theme |
| See | Controls that go by a touch and after 5 s | THEME | part hidden-controls |
| Breathe | Four cards | THEME | the same order and words |
| Breathe | The level in the ring, the words over it | MISSING | a form "level" of part breath-ring. Today the ring grows and shrinks in each look |
| Sounds | A screen of its own on a phone, a side on a desktop | SLOT | `sounds`: in esc they stand in the settings |
| Sounds | Six small doors with a picture in each | MISSING | a choice of many with a picture that opens |
| Sounds | Background, pace, next | THEME | part slider, with its word |
| Settings | A door from the right | THEME | part sheet, as the menu of the homes |
| Settings | One row for each, with what is chosen; one open at a time | MISSING | a disclosure that shows its value, and that the theme of esc can keep open |
| Settings | Colour: "hikite" as the first | SLOT | `first colour`, given by the theme |
| All | The movement: plates of words, blocks that leave to their edges, cards one after the other | MISSING | names for the movement of a plate and of a screen (`DESIGN.md` says so too: "a page does not" slide) |
| Create | The way back | MISSING | the same: a slide from page to page. The home itself is of hikite |

Where the order of esc works it stands: title, handpan, moods, modes, play. Two things have another place, the sounds and See, and both are a SLOT.

## The scenes: line art, after Japanese patterns
Pedro, 29 December 2026: "I want all as line art like the circles i saw which remind me of japanese patterns", "Filled frames of flowing scenery with color pops", and Ink as "a full frame fabric flowing, not just a line dancing on screen". Rings is the measure and does not change to the eye.
- **Close parallel lines fill flat shapes,** one over the other, from edge to edge. A flat ground, four steps of tone and one strong colour, in a few lines or in one shape. No empty ground, no loose stroke, no glow, no gradient.
- **Tide:** swells before each other. **Rings:** raked gravel. **Light:** the sun goes down; the lines of the sky run round it as gravel round a stone, bands of mist cross it, the lines of the sea come out of the horizon and part, and the view goes nearer and away. **Wind:** gusts over each other, whose lines are pressed together and let go. **Ink:** a woven cloth fills the frame; the wind folds it, and each fold hides what is under it. **Drift:** hills at night of upright lines, with a small moon.
- **Nothing fades.** A line goes under what lies before it. No loop is seen: each layer has its own pace.
- With the door on its place one sees a strip of the whole picture on a desktop, and on a phone the whole picture faintly behind the handpan. The title over it keeps a contrast of 12.5 and more, the small line under it 5.6 and more (`check/phone.mjs`). esc shows no scene beside its controls; this is new. A change of scene is an edge that goes up over the old one.
- **Less motion** (the device, or "motion: Low"): the scene and the small pictures of the sounds stand still. Only the breath goes on, for it is the guide.
- **To take a scene:** `import { SCENES } from './scenes.js'`, then `SCENES.tide(g, { w, h, t, size, big, T, sun, notes: [], part })`. `g` may be scaled, not turned. The scene paints its ground itself. It writes its pixels straight on the canvas, so a clip does not hold it: `part`, a rectangle, does, and what is outside of it costs nothing. `layers()` makes a new scene of flat shapes full of lines from a list of edges.

**The time of a picture,** in ms, at two times the pixels, the processor slowed four times, no graphics card (`check/cost.mjs 4`, each picture read back; 33 ms are 30 a second):

| | Tide | Rings | Light | Wind | Ink | Drift |
|---|---|---|---|---|---|---|
| 390 px, before | 110 | 208 | 29 | 42 | 174 | 6 |
| 390 px, now | 30 to 37 | 41 to 47 | 32 to 35 | 36 to 38 | 33 | 32 to 35 |
| 1440 px, now | 139 | 146 | 120 | 140 | 125 | 129 |

The numbers of now are the middle of five series, and at 390 px of two runs; "before" is one run. **So Ink is at the limit of 33 ms, Tide, Light and Drift are around it, and Rings and Wind miss it.** A reviewer on the same computer while other work ran saw 33 to 47. Light, Wind and Drift were cheap before because most of the frame was empty. On a phone the whole scene is drawn while it plays, for it stands behind the pan; a picture that stands still is drawn one time. A wide screen is far over the time with a slowed processor (item 112). No real phone was measured.

## What follows from his verdicts, and could be other
- **"Start", not "Play",** at the foot: "Play" is already the mode beside it.
- **While it plays nothing is filled in yellow** (`DESIGN.md`: while a tool works there is no main action). Only the square of See is black, on his word: "Black, and the play in yellow".
- **The handpan does not grow in Play:** "makes the targets unpredictable". On a desktop it grows in esc.
- **"sounds" stands in the bar,** out of the settings, as "new jam" and "songs" in groove. Everything else is behind the one menu.
- **Going back stops the sound,** because the page is left.

**New words:** Start, Pause and Back to create (esc says Play and Pause only to a screen reader), hikite as a colour, "escape guides a pace" for "esc guides a pace". For a screen reader also "Handpan, slide", "Back to the controls" and "Back to the handpan". All others are those of esc.

## Checked
In Chromium, ten sizes from 320 by 640 to 1920 by 1080, also 360 by 560, 1024 by 540 and a phone on its side; light and dark; words 40 percent longer: nothing cut, nothing over another word. Targets are 44 px and more, but the nine bands of Slide are 31 to 40 px high on a low screen; a finger slides over them. Less motion: blocks jump, the scene stands still (`check/still.mjs`).
With a phone on its side the stage is the left half, but the scene is drawn for the whole frame: while the controls stand they cover half of the sun and the moon. When they leave, it is right.
Not seen: a real phone, Safari, Firefox, a screen reader. What a scene costs on a real phone is not measured (item 111).

The scripts that looked at it: `check/`. `escape.js` the presses, `pull.css` the pull, `scenes.js` the pictures, `escape.css` the look and the movement; colours and letters come from `../os-colour/colour.css`, the curve and the plates from `../motion/slide.js`.
