---
id: 152-toolkit-the-rule-motion-looks-before-the-page-is-drawn
type: code
size: S
state: inbox
blocked_by: []
touches: toolkit verify/rules/motion.ts
needs_pedro:
place: C-cloud
model:
done_when: the rule waits two frames one time, before its first picture, 500 looks at editor.html give no red, and the hook at the top of tests/page.spec.mjs of hikite is out
claim:
---

# Toolkit: the rule motion looks before the page is drawn

Found in HK-48, and red by chance before it too (103 says so). `motion` sets the last width and takes its first picture at once. In 6 of 280 looks the pop-up of a home was open, in its place and with no movement, but not painted yet; 600 ms later it was there, and the rule said "the screen changed". With two frames of wait before the picture: 0 of 977, and a slide of 150 ms at the load is still red, 10 of 10. Not after each width: then a slide by script of 150 ms at the load is over before the first picture, and nobody sees it. Until the toolkit does that, a hook at the top of `tests/page.spec.mjs` waits for these two frames before each picture.
