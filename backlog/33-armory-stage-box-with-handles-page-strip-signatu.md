---
id: 33-armory-stage-box-with-handles-page-strip-signatu
type: code
size: M
state: done
blocked_by: [32-armory-doors-compare-file-preview-upload-and-pro]
touches: toolkit ui/lib/
needs_pedro:
place: C-cloud
model:
done_when: the five parts are in main of toolkit with contract, guide and tests; each thing that is dragged works with single presses and by key too
claim:
waits_for:
closed: 2026-12-29
---

# Armory: stage, box with handles, page strip, signature, undo

Stage and box are built once, for PDF, slides, pictures and poster. rstr has tested code for the gestures: src/app/gesture.ts. Large picture (AR-18.35) should share its zoom. The planner cuts it into slices; stage first. Needed by item 23.

The rows in the backlog of armory: AR-23.3 (stage), AR-23.4 (box with handles), AR-23.5 (page strip, signature) and AR-23.6 (undo). The planner reports each slice, and it is ticked here with its pull request:
- [x] stage (AR-23.3, toolkit 198, 29 December 2026; a real phone, Safari, Firefox and a screen reader not proved). Its movement is one name, `--stage-glide`, that the theme of hikite can set
- [x] box with handles (AR-23.4, toolkit 207, 29 December 2026; a real phone, Safari, Firefox and a screen reader not proved)
- [x] page strip (AR-23.5, toolkit 205, 29 December 2026; a real phone, Safari, Firefox and a screen reader not proved)
- [x] signature (AR-23.5, toolkit 205, 29 December 2026; a real phone, Safari, Firefox and a screen reader not proved)
- [x] undo (AR-23.6, toolkit 207, 29 December 2026; the same)

All five are in `lib/` since 29 December 2026.
