# The scripts that looked at escape

They are for the worker who changes the drawing, not for the product. Work in an empty folder outside the repo, with `NODE_PATH=$(npm root -g)` where Playwright is global.

1. Serve the root of the repo on port 8099 and the empty folder on port 8098 (`python3 -m http.server`).
2. `mkdir now new film t`, then `node <here>/esc-today.mjs 390 844` and `1440 900`: esc of today, into `now/`.
3. `node <here>/shot.mjs new 390 844 light first,playing,see:happy 2`: screens by their address, into `new/`; the last number is the pixels for each px. `film.mjs`: frames of the movement, into `film/`.
4. `OUT=<repo>/design/tries/escape/pictures node <here>/sheet.mjs`: the six sheets. They need the screens that the file names.
5. `fits.mjs`: ten sizes, also with words 40 percent longer. A line that names "colour..." over "escape guides" is false: closed rows. `pan.mjs`: the place of the pan. `press.mjs` and `review.mjs`: a walk through all, and the finds of the review. The time of a picture: `../../scenes/check/cost.mjs`.
6. `phone.mjs`: the row of moods, the pan in the middle, See and its ways back, the contrast over the faint scene. `still.mjs`: less motion, and the knobs. `jumps.mjs`: a jump from one picture to the next, in 400 seconds of each scene; Rings has some, where a new ring covers a stone, as before. `scene-films.mjs <folder>`: the five films, with ffmpeg.
7. `scenes.mjs`, in the root of the repo, with no server: the one-file page, each of the eleven scenes pressed at 390 and 1440 px, light and dark, with and without motion, and the contrast of the title over each. `?scene=wave` opens the page with one scene.
