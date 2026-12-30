# The look of hikite: the door

Chosen by Pedro on 28 December 2026. The pictures: `design/approved/`. The parts to press: `front/example/`. The values stand in `front/design/tokens.json` and `front/theme.css`; this page repeats none. The first proposal, with older colours: `design/directions/B/`.

## Why it looks so
A hikite is the pull of a sliding door. A screen is panels beside each other with one line from top to bottom. The line does the work: it runs over the photo as the progress, and then one slides it to compare.

## The family
The same look carries hikiteOS, the homes and the tools ("this is the way to go"): `design/tries/os/`. Its details are not final.

## Rules
- **One filled field on each screen,** and it is the main action ("Only main action should be filled"). While a tool works there is no main action, so nothing is filled.
- Whatever else can be pressed has the lighter ground and a thin sign in colour. Words alone look read only.
- Fields meet, and a line parts them, 1 px, from edge to edge. Nothing floats, no round corner, no shadow.
- **A vertical line of one row stands on the line of the next** when both are near each other. Move the line, not the design: groove, 29 December 2026.
- **No notice in a home** (Pedro, 29 December 2026: "No need to crowd the homepage with notices"). The panels take the whole width, and the main action is one low row at the foot, also on a desktop. What is not a tool stands in the one menu, at the right end of the bar.
- **The pull of a door is a small square with a line chevron** (Pedro, 29 December 2026: "Much rather a small square with a line chevron pointing left right up or down"). It takes the place of the tall slot, which older pictures and tries still show. 32 px, with the line of the way back; drawn one time, in `front/theme.css` (`--pull`).
  - It lies beside the line that slides, and its edge is that line; or on the line, where that lies over a photo. It covers no word and no sign. What one presses is larger: the whole strip, or 44 px.
  - The chevron points the way the door slides next, and turns when that way turns. In the converter and the editor one door is always open and has none; on a desktop all their doors are open and there is no pull. In hikiteOS an open door has its pull too, at the line of its right side beside its sign, for it can close (next rule).
  - Compare slides both ways: the same square with a chevron to each side.
  - The chevron is only for what slides as a door. The knob of a slider of a value, and the grip that makes a box wider, is a small plain square: on the line of the slider, beside the line of the box.
- **hikiteOS starts with its three doors closed** (Pedro, 30 December 2026: "opening the site, the three areas should be closed and the logo of hikiteOS should be in the app name and logo area with a brief description of the suite, and then the user gets to open what they want or even close all to see the logo again"). It takes the place of the rule "one door is always open", which stays for the converter and the editor. The drawing: `design/tries/closed/`.
  - The room beside the doors has the logo Half, the name and one sentence, at the top left, on the large area: the lightest ground in the light, the black one in the dark. The doors slide over it. The sentence is his, word for word.
  - A press opens a door, a press on the open one closes it. A phone has room for one open door. On a desktop one, two or three can be open: with one the logo keeps its room.
  - An address with a door, `/#create`, opens with that door open.
  - A low window makes the sign smaller first, then the air; a phone on its side puts the sign beside the words.
- **The note of the first visit** stands in the place of the filled field, in all four homes. It covers and dims nothing: the panels end where it starts.
- **A title never breaks inside a word** (Pedro, 30 December 2026: "Dinamycally adjust font sizes when needed"). Its letters get smaller until the longest word fits, down to 16 px: `kit/title.ts`.
- **The last line of a door of hikiteOS,** which leads to all of the part, is bold: the lines above it are only a few of them.
- Large words are light; the picture is large and the actions are under the thumb.
- **Colour is the section:** coral converts, aqua blue edits, yellow-orange makes. It is on the icon and on the filled action, never on words. One salmon, #ff6a5c, in both modes (Pedro, 30 December 2026: "The same salmon color from light mode use on dark. It's too pastel in dark mode"); only its icon on stone is a little deeper. The older pictures and tries still show the pastel one. The values: `front/design/tokens.json`.
- **What is not built yet** is there and plainly off: no ground, no sign, quiet words that one can still read, and the word "later". The filled field is empty until it can do something (Pedro, 29 December 2026: "just with things disabled until they are built and added").
- **Icons:** the line set, `design/icons/line/`, with its rules. Each shows the thing itself, in one colour, with one part filled. An icon never stands without its word.
- The person starts the work. Before it starts, the tool says what gets lost.
- The line over a photo is light with a dark edge in both modes.

- **Fine-tune, do not redraw.** The parts of groove stand on one set of lines: eighths of the width on a phone; on a desktop the effects, the lanes and the side end on the same lines. A name is as wide as the button below it.

## The grid gives way to the space
A tile may leave the grid when the space gains from it. Pedro, 29 December 2026: "the width of the tiles can be smaller, doesn't have to always match the grid if the space benefits".

## It fits the window
Pedro, 29 December 2026: "the design should make the content fit the viewport". No screen has a least height; a browser bar or a top bar can take a third of a phone.
- The rows of a list share the room. When there is less: first the letters of the rows get smaller, then the head stands in one line, then what only explains goes. The main action always stays in sight, and what one presses stays 44 px high.
- Only a letter scrolls; a list scrolls as the last way out. Nothing is cut with no sign.
- Looked at from 360 by 560 on a phone and from 1024 by 540 on a desktop.

## Movement
Approved on 29 December 2026: the Japanese sliding door, "slide over and under each other as they open and close without shadows or anything". The engine and a walk to press: `design/tries/motion/`.
- **Only edges move.** Nothing fades, scales, bounces or casts a shadow.
- What takes room slides over its neighbours at once. What gives room passes under, a moment later.
- Progress is the edge of a door, not a bar. New words slide over the old ones as a plate.
- Going back slides the last blocks away; what was under them is still there.
- 0.68 s for a block. A new press takes over in the middle of a slide. A person who asks for less motion gets none.
- **On a desktop** all columns of the converter and the editor stay open: the pressed one takes room from its neighbours, a neighbour keeps the room of its own name, a second press gives it back.
- **In groove** the pressed instrument grows and the others get low; what stands beside a lane keeps in line with it. New notes slide over the old ones, lane by lane.
- **The menu** is a door that comes from the right, **a sheet that asks** one that comes from the foot; each goes back the way it came. The note of the first visit is there from the start and goes out at the foot.
- **The arrow in the bar** of a tool leads always to hikiteOS with the door of its area open, from wherever a person came. Pedro, 30 December 2026: "i should always go back to the homepage with the vertical sliders open to the area I'm in".
- **A line belongs to its block** and moves with it, at the edge that one sees.
- All screens, phone and desktop: `design/tries/motion/all.html`. Not looked at yet: a real phone, Safari.

## Approved, and still open
- **Approved on 29 December 2026:** the icons, the colour for each section, and groove ("That's it."). Pictures: `design/approved/`.
- **Approved too:** light and dark, **stone and graphite**. Never pure white: "the white doesn't blind the eyes". Three levels: the one big area (lightest in the light, black in the dark), the ground around it, and the fields one presses. The page one writes on is dark in the dark. Values: `design/tries/os-colour/colour.css`. They take the place of the first colours in `design/directions/` and in the older pictures.
- **Approved too:** how the converter starts ("Yeah, this is the right start"). It says what goes in and what comes out before one gives a file: the sections stay, each format is a button with all that it can become. A press picks only that kind, the large button only the kinds in the list. Then the file with every choice and what is lost in each. An error is the last way out, and it names a way on. `design/tries/file-first/`.
- **Approved too:** the letters. **DM Sans** for words, light (300) in the large ones. **Space Mono** for what a machine says: formats, numbers, small facts. Names and actions stay in DM Sans, also beside numbers: "morph", "record".

- **Approved too, 30 December 2026:** poster, video, fonts and chords, with all their screens ("Build and deploy them all, they look great"). `design/tries/apps/`. From his words there, for every app:
  - A row that scrolls to the side has a square with an arrow at its right end, and a second one at the left when it has moved. It is an arrow and no chevron, for the chevron is the pull of a door.
  - Large tiles that act have an icon beside the word. Small rows of choices are words.
  - What plays has Play as its main action, not Export.

## Never
- A red point or a red circle, except to record: "looks like record and not start or convert".
- Two filled fields on one screen.

## Where it stands as code
`front/` is this look as a theme of armory: names first, and rules of its own only where no name reaches. The parts of the first converter stand in it, to press: `front/example/`. How it is made and checked: `front/README.md`.

Not seen yet: a real phone, Safari, Firefox and a screen reader (item 22). The sliding of whole screens over each other, as in `design/tries/motion/all.html`, is no part of armory: a door slides, a page does not.
