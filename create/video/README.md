# video: the app vdo in the look of hikite

One app, two themes. The app is `apcanario/vdo`: its films, its sound, its controls, its Export and what it saves stand there, and only there. Here is what hikite puts over it. The approved drawing: `design/tries/apps/`, "Build and deploy them all" (Pedro, 30 December 2026). What the four apps of that drawing share: `kit/app/README.md`. What a theme of vdo can say: `docs/themes.md` there.

| File | What |
|---|---|
| `tool.json` | the address of the app, and `open` |
| `places.js` | which part of the page of vdo is which place of the frame |
| `theme.ts` | the groups, the signs, the words, the lines of the doors, Mix, the row of the shapes |
| `style.css` | what is only of video |
| `build.js` | what the build needs beside that: the file of vdo that builds it, the page about privacy |
| `video.page.mjs` | the tests of the built page |
| `saved-before-escape.json` | what the video of four themes saved on a device: a kept film and the film of now, for the test that both still open |

`npm run apps` builds it into `.apps/video/`, `npm run page-create` tests it, `node design/tries/apps/check/built.mjs video <folder>` puts each screen beside its drawing. A change of the app: `node tools/apps.mjs --take vdo`, the tests, a pull request.

## What is saved
Under names of its own that begin with `hikite.video`: the film, the last steps, the kept films. What one saved in vdo stays at the address of vdo, for a browser keeps the two apart.

With no network it opens after the first visit.

## Good to know
- `look()` in `theme.ts` runs in the same step when vdo makes new rows (`drawn`), and after each other change before the next picture. It writes only what is another one, so it comes to rest.
- The pads stand in the same places as the rest: the box round them is no box (`display: contents`).
- The main action stands two times in its button, on the fill and under it, so the word can be read at the edge of the fill. The name for a voice is one.
- Escape is the fifth theme, the eleven living pictures of `kit/scenes/`, since HK-73. vdo brings it whole (HK-50 there), with the pads Escape 1 and Escape 2; the theme here has no line for it. The names of themes, scenes and banks are rows that scroll on a phone and a grid of two columns on a desk, so one more needs no change; an odd last one leaves the cell beside it empty.
- Mix is made of the seven effects of vdo. Each one that is on has its own strength beside it.

## What is not as in the drawing
- The shape of the film is always in sight, in a row at the foot of the picture: Screen, 9:16, 4:5, Square, 16:9. The drawing has it in Form. Pedro, 30 December 2026: a film is often shown on another screen than the one in the hand. vdo has no place for a choice there, so `formats()` in `theme.ts` makes the row; what a press does is the control of vdo. The second window of the pads needs no choice: it takes the size of its own screen.
- The pads begin to play when they open; in the drawing the film stood still there until Play.
- Evolve says the time ("4½ min"), Shape in Export also the size of the film in px. Share makes the film and shares it, so "when it is saved" is not there.
- "Middle" stands in Sound only for a theme that hears it. A sound file has its own tile when File is on.
- "Strip on a tablet" is not in the menu: this frame has no strip.
- The file is called as in vdo, `vdo-swiss-889-8s.mp4` (item 351). The size at Shape is that of the moment when Export was opened or last changed.
- How far a film is made, and the name of the file, stand in a line over the main action. The door stays open after it.
