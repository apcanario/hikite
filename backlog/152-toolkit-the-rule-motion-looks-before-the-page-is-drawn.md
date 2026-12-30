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
done_when: the rule waits two frames after the last width, 500 looks at editor.html give no red, and the hook at the top of tests/page.spec.mjs of hikite is out
claim:
---

# Toolkit: the rule motion looks before the page is drawn

Found in HK-48, and red by chance before it too (103 says so). `motion` sets the last width and takes its first picture at once. In 6 of 280 looks the pop-up of a home was open, in its place and with no movement, but not painted yet; 600 ms later it was there, and the rule said "the screen changed". With two frames of wait after each width: 0 of 785. Until the toolkit does that, `tests/page.spec.mjs` waits for these two frames at each change of the window size.
