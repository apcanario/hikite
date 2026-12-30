---
id: 362-fnt-a-theme-says-where-privacy-stands
type: code
size: S
state: ready
blocked_by: []
touches:
needs_pedro:
place:
model:
done_when: fnt takes the address of the page about privacy from its theme, and create/fonts/build.js has no line for it
claim:
---

# fnt: a theme says where privacy stands

The build of fonts changes the address of the page about privacy in the built app (create/fonts/build.js, words), as that of poster does (341). Better is a place for it in src/look.ts of fnt; then the lines go out here.
