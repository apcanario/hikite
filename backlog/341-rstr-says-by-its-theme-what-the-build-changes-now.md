---
id: 341-rstr-says-by-its-theme-what-the-build-changes-now
type: code
size: S
state: inbox
blocked_by: []
touches: create/poster/build.js, kit/app/frame.ts
needs_pedro: 
place:
model:
done_when: create/poster/build.js changes no text of the built app but the icon
claim:
---

# rstr: a theme says where privacy stands and that nothing is asked elsewhere

The build of poster changes three texts in the built app (create/poster/build.js, words): the address of the page about privacy, the address of Google Fonts, the reserve of rstr, and since HK-69 the order of the formats. It stops when one of them is not there. Better is a place for them in src/look.ts of rstr; then the three lines go out here. Small, in the same place: a lane brings the chosen one into sight when it is shown the first time (its words have no size yet, so kit/app/frame.ts does it now), and a second tap beside a door that opens does not shut it.
