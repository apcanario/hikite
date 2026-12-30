# escape: the app esc in the look of hikite

One app, two themes. The app is `apcanario/esc`: its sound, its breath, its settings and its page stand there, and only there. Here is what hikite puts over it. The approved drawing: `design/tries/escape/`.

| File | What |
|---|---|
| `tool.json` | the address of the app, and `open`: `true` since Pedro's yes to the pictures of the built app (30 December 2026: "Escape looks great, continue") |
| `style.css` | where things stand and how they move. Colours and letters are the names of `front/design/tokens.json` |
| `theme.ts` | what a sheet cannot say: the named places, new words as plates, a note as a plate, the doors of the sounds |
| `scene.ts` | the colours of the scenes and the edge of a new one. The eleven drawings: `kit/scenes/` |
| `lanes.js` | the small pictures of the six sounds |
| `escape.page.mjs` | the tests of the built page |

## To look at it
`npm run apps` builds it into `.apps/escape/`. `npm run page-create` tests it. `node design/tries/escape/check/built.mjs <folder>` puts each screen beside its drawing.

## A change of the app reaches both
1. A pull request in esc is merged. Its own site has it at once.
2. `node tools/apps.mjs --take esc` puts the newest commit of its main into `package.json` and the lock, `npm run page-create` looks at it, and a pull request brings it here. Nothing is written twice.

Step 2 is by hand today. A workflow that does it after each merge is item 291.

## The places that the layout of the app names
In esc: `data-slot` in `index.html`, and all that a theme can say in `engine/look.js`.

| Place | escape puts there |
|---|---|
| `bar-start` | the way back to hikiteOS with the door of create open (`wayBack` in `kit/app/signs.ts`) |
| `bar-end` | "sounds" on a phone |
| `play` | the words Start and Pause with their signs |
| `opening` | the pull of the door |
| `sounds` | the sounds, the background, the pace and "next", out of the settings |

## The next five apps
poster is the second and chords the third, and what it shares with the next ones stands in `kit/app/`: its README has the way. The same way for each: the app gets its named places and a file that says what a theme can say, empty for its own look, with a proof that its page does not change; hikite gets `create/<id>/theme.ts` and `style.css`, and `tools/apps.mjs` finds them. An app that builds with Vite needs its own word for `--theme` in its build.

## What is not as in the drawing
- With the settings open, a press on Pause closes them first: they are a modal dialog of armory, as in esc.
- The lowest of the nine bands is higher than the others: the part of armory fixes the places for each look.
- Sleep turns a light page dark at once. In the drawing one screen slides over the other, and the browser hears no finger for that time: 11 presses in a row were lost.
- On a phone the eye keeps the name "See" for a screen reader and says that it is on. The pull alone is "Back to the handpan".
- The frame ends before a notch and a home bar. The drawing did not know them.
- Going back is a step to another page. It does not slide.

## What is of hikite and what of armory
esc has the parts of armory from before its base (its row 31). So `style.css` draws the handpan, the ring, the choices and the sliders here. When esc stands on the base, the theme of `front/` draws them and most of that goes out.

With no network it opens after the first visit. Rain and waves are kept when it plays the first time, the other recordings when the sounds open. The link to privacy leads to the page of hikite.

The settings stand under `hikite.escape` in the storage of https://hikite.org/. What people saved in esc stays at the address of esc: a browser keeps the two apart, so escape begins with the settings of a new person.
