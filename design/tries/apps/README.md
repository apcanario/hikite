# poster, video, fonts and chords in hikite: a proposal to press

30 December 2026, row HK-41, on Pedro's order of about 10:17 UTC: "Open an agent for me that takes what we learned from escape and gives me a proposal for the others. For video i want to keep the visualizers we have and add the new ones we created for escape in hikite. The rest of the work there will only be UI, not changing the visualizers".

**Open `proposal-one-file.html`:** all four apps in one file, with a strip at the top to go from app to app and from light to dark. The strip is no part of the design. `#video` opens one app, `?mode=dark` holds a mode. **All screens are drawn since 30 December 2026.** **His first words, 30 December 2026:** "They all look great but in video the main action is play not export. Switch that. Because these are very visual apps, for main actions where tiles are bigger, we need icons. Things like play, pause, etc." Both are done: Play fills the field in video, and the tiles of the row under the work have a sign beside the word. The six tests of fonts show their own letter and need none.

One app, two themes: poster is `rstr`, video is `vdo`, fonts is `fnt`, chords is `rdr` (`create/<id>/tool.json`). Nothing was changed in those repos.
**His second words, the same day:** "Yes, draw all the other screens, video first. For things that have horizontal scrolling, ro make it clear, lets add a square with an arrow, and then another when they start scrolling." Done: `lane` in `kit.js`, one time for all rows. The square at the right says that there is more, the one at the left comes when the row has moved, and a press on one goes on. It has an arrow and no chevron, for the chevron is the pull of a door.

**Approved, all four, 30 December 2026, 14:17 UTC:** "Build and deploy them all, they look great and you can learn from your mistakes".

The four stand in one folder and one file, and not in a folder each: they share one frame, so a change of a row is a change for all.

## The idea of each
| App | The work in the middle | The filled field | The black square |
|---|---|---|---|
| poster | The sheet, whole. A new one slides over the old one as a door. Hold a part, and Shuffle keeps it | Shuffle | Export |
| video | The picture has all of the place. Escape stands beside the four themes, with its eleven scenes | Play, then a quiet Pause | See: the rows leave |
| fonts | Your letters are the page, as large as the place takes. Each test shows its own a | Save TTF | As a page: a door with the letters in a text, on light and on dark |
| chords | The rings stand on the door, and the chords run behind it at 10 percent. Bloom slides the door away | Start, then a quiet Stop | Dice |

The same rows in all four, from the foot up: main action, groups, what the group holds, the finer choice, the row of the app, the work. On a desktop the groups stand at the left, what the group holds at the right, all of it open.

## Each function has its place
| App | Today | Here |
|---|---|---|
| poster | Shuffle; Back, Keep, Kept; Export | The filled field; the bar; the black square. Export opens a door with format, size and file, and the filled field becomes "Save 1 file" |
| | 1:1, 3:4, 9:16, A | Always in sight, one row of four equal cells at the foot of the sheet: Square, 3:4, A size, 9:16. Pedro, 30 December 2026: "In poster there is no way to choose image format. Should be square, 3:4, A size and 9:16". It takes the place of the drawing, which has them only in Export. Export starts with the chosen one, and one Save can hold several |
| | Print size with bleed, several formats in one Save, Share | Export: any of the formats, A3 Print and its bleed when A is on, Share when it is saved |
| | Holds of layout, colour, graphic, type | The row under the sheet, with the name of each |
| | Mood and energy; text; photo; colour; look | Five groups with the words of today |
| | Advanced | The menu, Simple or Advanced. Its seven groups stand in the row of the groups: ten styles, and each control by its name with its choices or its line over it, "Auto" at the end of a line |
| | New layout, graphic, type | Look; in Advanced each in its own group |
| | Seed, own fonts and palettes | The menu. Add font also stands in Type, the shelf of palettes in Colour |
| | Kept: open, delete | "kept" in the bar opens the small sheets |
| | A layer: More, its level, on, remove, move, add | Text: the layers in a row with "+ Add", the words over it, and "more" opens the rest |
| | The full-size view | A press on the sheet; also in the menu |
| video | Theme, Scene | The first group: themes in a row, scenes over it |
| | Evolve, Speed; Density, Size, Echo; Colour, Ground; Effect, Strength; Sound | Film, Form, Colour, Effects, Sound |
| | Play and Stop | The filled field, Play and Pause. The film stands still until one presses it |
| | Next, Hold, Export; Undo, Keep | The row under the picture; the bar. A tap on the picture holds it, as today |
| | Play, the screen with the pads | "pads" in the bar, for Play is the main action now. Eight scenes on pads, on the next bar; five effects while one holds them; themes, colours, tempo by taps, sound and output in the row of the groups; Loop is the black square, with its word, for it has four states |
| | Next scenes, another film | Film |
| | Kept, start again, strip on a tablet | The menu |
| | Inks, new colours, colour drift, React, Bass, Middle, High, Trigger, several effects at once, Afterglow, With sound, the shape of the picture | Colour holds the first three, Sound the next ones when there is a sound, with Afterglow and Trigger; the shape is always in sight, one row at the foot of the picture: Screen, 9:16, 4:5, Square, 16:9 (Pedro, 30 December 2026: "Yes, because some people will want to broadcast to external screens of different format than the controller"; the drawing has it in Form); With sound is in Export. |
| | One effect, or several at once | Effects: "Effect" takes one, "Mix" any of the seven, and each one that is on has its own strength beside them |
| fonts | Test 1 to 6, rename, copy link, delete | The row under the letters; the bar; the menu |
| | Ten sliders, Intensity, form of a and g; eleven more | Sliders, More |
| | Ten families, mix; 35 letters with their forms | Decorative, Letter by letter |
| | As a page | The black square. Its title and text can be written |
| | Which letters are wrong, copy your result | Wrong? |
| | Settings of one's own | The first move of a slider makes "Mine 1" beside the tests. Rename and Delete in the menu |
| chords | Play, Dice, Reset | The filled field; the black square; the bar |
| | Radar, Pad, Bloom: one button that goes round | Three fields |
| | Melody, Harmony or Bloom, Sound, FX, Drum, with all their sliders and lists | Five groups, the same |
| | Eight trigger points | On the rim, as today. A press turns one on |
| | The strip of held voices | Under the picture, low at the left |
| | The drum's three own effects, its own tempo | Drum, when "Its own" and "Free" are on |
| | Editing a stage | A press on Bloom picks the stage and the voice; Stage has the half steps, copy, add and delete, Fine the cents. The first edit makes a copy, "Mine 1" |

"Not drawn" is no cut: the function stays.

## Theme, slot or missing
An estimate from reading; nothing is built. **THEME:** values give it. **SLOT:** the layout of the app needs a named place. **MISSING:** armory has no part or form for it.

| Where | Part | |
|---|---|---|
| All | Colours, letters, lines, fields, light and dark. rstr and rdr have one mode, dark | THEME |
| All | Choices in a row that scrolls, cut by the edge | SLOT `tiles`, `line`, `groups` |
| All | The filled field and the square beside it | SLOT `main`, `second` |
| All | One slider in a row: name, line, word | THEME, part slider |
| All, desktop | Three columns | SLOT `columns` |
| All | The door from the right for menu and Export | THEME, part sheet |
| All | The movement of a plate and of a screen | MISSING, as in escape |
| poster | Poster, holds | SLOT `sheet`, `holds` |
| video | Picture; Escape as a fifth theme | SLOT `picture`; the build is HK-50 |
| video | Rows that leave for See | THEME, part hidden-controls |
| fonts | The page behind the eye | SLOT `page` |
| chords | Rings and chords in flat lines, with no glow, no tail of light and no cloud of colour | MISSING: the drawing of part radar and part bloom is in the app; it needs a flat form by theme |
| chords | The door over a living picture | MISSING, the same as in escape |

## Video: every visualizer stays
The drawing runs the engine of vdo itself (`engines/vdo.js`), not changed. The source holds 48 scenes; the README of vdo says 47.

| Theme | Scenes |
|---|---|
| Swiss, 17 | Dots, Triangles, Tiles, Dot waves, Ball, Stripes, Hidden disc, Rings, Fine lines, Half circles, Bulge, Globe, Funnel, Corridor, Cubes, Waves, Swarm |
| Phosphor, 13 | Hoops, Hills, Ribbon, Sound bars, Star flight, Sign rain, Sphere, Galaxy, Knot, Tunnel, Smoke, Constellations, Swarm |
| Brutalist, 10 | Slabs, Blocks, Letters, Rubble, Hall, Towers, Dominoes, Cut disc, Sound bars, Waves |
| Liquid, 8 | Contour lines, Ink drops, Combed ink, Stream, Tunnel, Waves, Smoke, Cells |
| Escape, 11, new | Tide, Rings, Light, Wind, Ink, Drift, Wave, Aurora, Sun, River, Whirl, from `kit/scenes/`, with no copy |

Pixel, a fifth theme, lies in the source of vdo and is switched off there. It stays so.

**What HK-50 needs.** The scenes of escape draw on a 2d canvas; a theme of vdo is a shader. So vdo needs a third kind of glass beside `Glass` and `Light` (`src/engine/stream.ts`) that takes `SCENES`. It must answer five things: the doors from scene to scene, for these have none; a loop that closes for Export, for they never repeat; the effects, which now read a WebGL picture; how a sound moves them (`size` for six, nothing for five); and the light test for flashes (`calm.ts`).

## Files
| File | What |
|---|---|
| `apps.js`, `kit.js`, `apps.css` | the frame, the rows, the places |
| `poster.js`, `video.js`, `fonts.js`, `chords.js` | what each app puts in |
| `look.css` | the theme of `front/` for button, choice and slider: `python3 design/tries/apps/look.py` |
| `engines/` | the drawing code of vdo, fnt and rdr, bundled from their `main` by `make.mjs`. In `fnt.js` lies paper (MIT, `LICENSE-paper.txt`), as in fnt |
| `posters/` | 84 sheets that the live rstr made, and `list.json` |
| `one-file.mjs` | makes the one file. Run it after each change |
| `check/` | the scripts that looked at it |
| `pictures/` | `phone.jpg`, `desk.jpg`, and a sheet of all screens for each app: `video.jpg`, `poster.jpg`, `fonts.jpg`, `chords.jpg` |

## What is played, and what was looked at
Nothing sounds, nothing is saved, no file is made. The posters are ready sheets: a mood, a format, a colour and Shuffle choose among them. With a held part only sheets that share it come; when there is no other one (each format but 3:4 has one sheet for a mood) the field gets quiet and says so. A new mood lets go of what did not stay, which is my rule and not looked up in rstr. The controls of Advanced, the layers of words, and what Export and Save say are played: they change no sheet and make no file. Add photo, Add font and a second window are off. A finger on the picture of the pads does not move it, and the sound of Loop is none. The way back to create, the strip on a tablet and "Rings over it" change nothing here. Undo does not take back the words or a hold of poster, and fonts and chords have no Undo, as today. "New layout" and the like stand off when the file has no other sheet for them. What stands off with quiet words is a function of the app that is not in this drawing. Words, photo, energy, look and marks do not change the sheet. Effects, density, size and evolve work on the scenes of video, not on those of Escape. On a desktop chords keeps its pull, as the approved escape does, though `DESIGN.md` says that a desktop has none.

In Chromium at 360 x 560, 390 x 664, 390 x 844, 1024 x 700 and 1440 x 900, light and dark: no word cut but long names of a colour or a font, which rstr shortens itself; a long text of one's own scrolls, each field 44 px or more, no error; each of the 48 scenes draws a picture. Not seen: a real phone, Safari, Firefox, a screen reader.
