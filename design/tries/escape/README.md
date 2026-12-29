# escape in hikite: a drawing to press

29 December 2026, on Pedro's order: "Can you send an agent design how esc is going to look like in hikite? Remember, the standalone apps live on, but they will have the hikite version in the OS ui kit". So esc keeps its repo, its address and its look; this is the second one, later in `create/`. **Not approved yet.** It is a drawing: nothing sounds, nothing is saved, and the notes that light by themselves are made up. In create only groove and escape lead somewhere. Looked at beside it: esc 0.29, live, and its `docs/SPEC.md`.

Open `index.html` through a server (`npx vite design/tries/escape`, or any file server at the root of the repo). `?theme=light` or `?theme=dark` holds one of the two.

## The idea
The pull of a sliding door is what one does here. The round handpan is on the door, and **the scene lives behind it**. Start opens the door a little. See opens it whole. Playing alone shuts it.

| Screen | Address | Picture |
|---|---|---|
| First opening: the door is shut, one filled field, "Start" | `index.html` | `pictures/phone-1.jpg`, `desk-1.jpg` |
| Playing | `#playing`, with a mood `#playing:mystic` | `phone-1.jpg`, `desk-1.jpg` |
| A mood is changed: title, scale and scene slide over the old ones | `#mood` | `phone-1.jpg` |
| The handpan alone; its second form | `#play`, `#slide` | `phone-1.jpg`, `desk-1.jpg`, `phone-4-movement.jpg` |
| What do you need? A card runs; its end | `#breathe`, `#panic`, `#calm`, `#unwind`, `#sleep`, `#end` | `phone-2.jpg`, `desk-1.jpg`, `desk-2.jpg` |
| The sounds, the settings | `#sounds`, `#settings`, `#settings:colour` | `phone-2.jpg`, `desk-2.jpg` |
| See, for each mood | `#see:calm` to `#see:sleep`, `#panic:see` | `phone-3-scenes.jpg` |
| The way back to create, and in again | the arrow, or `#create` | `phone-4-movement.jpg` |

## Each function of esc has its place
| esc today | Here |
|---|---|
| Play and pause, the round button | The field at the foot: filled "Start", then quiet "Pause". It stays in sight in the sounds and in the settings |
| Six moods; title and scale | Six fields in thirds; the large words of the door. On a desktop a column with the title of each |
| Listen, Play, Breathe | Three fields. The edge of the door stands on one of their lines on a desktop |
| The pad: a tap, a slide over the fields, keys | The same, on the same nine places. Size and places are the same in Listen and in Play |
| Pad: Tap or Slide | Settings, pad. Slide lays nine bands over the pan, the high notes at the top |
| The answer to a note | A plate goes through the field from the top to the foot, and is gone. It never leaves the field. Yours is yellow-orange, a note of escape is grey |
| Breathe: four cards, a ring, the word, the time, again | Four doors. The ring keeps its size and a level in it rises and falls, under the words. A press on it stops it |
| See, the eye | "See" at the foot of the opening. Each block leaves to its own edge; the pull stays. A touch brings them back, and after 5 s they leave again (auto-hide), as in esc |
| Six sounds in any mix | Six small doors: open is on, and one sees rain, leaves, birds, river, waves, brown |
| Background; pace of change; next | Two lines with a word and no number; "next" below. On a desktop always in sight |
| Colour, ten | Settings, colour. They colour the scene only. New and first: "hikite", stone or graphite with yellow-orange |
| Scene: Mood or one of six | Settings, scene |
| Haptics, stop after, play starts, motion, auto-hide in See | Settings, one row each with what is chosen |
| Sleep | Three places, as in esc: the mood, the card (the sound fades), "stop after". The mood and the card are dark always |
| The line on medical devices, the privacy policy | The foot of the settings |

## The scenes in a flat look
- **Four steps of tone and one colour.** No glow, no gradient, nothing see-through.
- **Nothing fades.** A line grows from one end and is drawn in at the other. What is in front covers what is behind.
- **Full:** Tide is waves one over the other, Rings is raked gravel, Light a flat sun over water, Wind lines in one field, Ink bands that go over and under each other, Drift curtains of upright lines.
- With the door on its place one sees a strip of the whole picture, not a small one. esc shows no scene beside its controls; this is new.
- A change of scene is an edge that goes up over the old one.

## What follows from his verdicts, and could be other
- **"Start", not "Play",** at the foot: "Play" is already the mode beside it.
- **While it plays nothing is filled** (`DESIGN.md`: while a tool works there is no main action).
- **The handpan does not grow in Play:** "makes the targets unpredictable". On a desktop it grows in esc.
- **"sounds" stands in the bar,** out of the settings, as "new jam" and "songs" in groove. Everything else is behind the one menu.
- **Going back stops the sound,** because the page is left.

**New words:** Start, Pause and Back to create (esc says Play and Pause only to a screen reader), hikite as a colour, "escape guides a pace" for "esc guides a pace". For a screen reader also "Handpan, slide" and "Back to the controls". All others are those of esc.

## Checked
In Chromium, ten sizes from 320 by 640 to 1920 by 1080, also 360 by 560, 1024 by 540 and a phone on its side; light and dark; words 40 percent longer: nothing cut, nothing over another word. Targets are 44 px and more, but the nine bands of Slide are 31 to 40 px high on a low screen; a finger slides over them. Less motion: blocks jump, the scene goes at half speed.
Not seen: a real phone, Safari, Firefox, a screen reader. What a scene costs on a real phone is not measured (item 111).

`escape.js` the presses, `scenes.js` the pictures, `escape.css` the look and the movement; colours and letters come from `../os-colour/colour.css`, the curve and the plates from `../motion/slide.js`.
