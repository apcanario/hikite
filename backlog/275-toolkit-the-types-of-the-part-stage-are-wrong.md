---
id: 275-toolkit-the-types-of-the-part-stage-are-wrong
type: code
size: S
state: inbox
blocked_by: []
touches: toolkit ui parts/stage.json, ui/types.mjs
needs_pedro:
place: C-cloud
model:
done_when: stage.d.ts names show() and lays() takes two elements, and editor/fill-pdf/stage.d.ts and its two casts are gone
claim:
---

# Toolkit: the types of the part stage are wrong

Found in HK-52. The newer armory ships types made from its contracts. For `stage`, `stage.js` exports `show(el, one)` and the types do not name it; `lays(work, view)` is typed with two `DOMRect`, and the library gives the two elements. hikite has its own declaration in `editor/fill-pdf/stage.d.ts` and two casts in `editor/fill-pdf/main.ts`.

State on 1 January 2027: open. Row MV-1 of armory repairs the types in toolkit, and row MV-11 brings them here; then `editor/fill-pdf/stage.d.ts` and the two casts go.
