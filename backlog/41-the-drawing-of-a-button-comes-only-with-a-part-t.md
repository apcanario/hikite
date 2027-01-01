---
id: 41-the-drawing-of-a-button-comes-only-with-a-part-t
type: code
size: S
state: ready
blocked_by: []
touches: tools/look.py
needs_pedro:
place: C-cloud
model:
done_when: a page whose only part is a button gets the drawing of the button in its look.css, with a test
claim:
---

# The drawing of a button comes only with a part that holds one

Found with the first converter (item 06). take.py of armory gives the drawing of a button by names only with a part that has a button in its own markup, as compare. A page with buttons alone has those of the browser: Arial on grey. A tool with the result page (item 07) has compare from `kit/result.ts`, so no comment is needed there any more; a page with buttons alone still has the fault. Armory has a drawing of the button from names since AR-22 (`ui/lib/draw/button.css`), but `lib/` here is older: try this again when row MV-11 has brought the newer library (1 January 2027).
