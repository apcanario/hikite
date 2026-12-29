# Changelog

The format is [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added
- HK-07: the result page of all tools, `kit/result.ts`. The door lies over the new file and a person slides it to see the original beside it; then the name, the size and the measures, what this file lost (or that nothing is lost), Save, at most three next steps, and another file. The steps are read from `tools.json`, the best first, and the file goes with the person; what is not built, or takes no file, is not shown. Save works again and says where to look. A file that is dropped or pasted on the result comes in. The first converter uses it, and a test plants a second tool that does so with no change in `kit/`. A `tool.json` can say its own words for a step (`next`). In the homes on a phone the words of the search field are whole, from 320 px on. Item 07 is closed. <!-- HK-07 · 2026-12-29 · 20:42 to 21:13 UTC · 31 min -->
- HK-43: one menu at the side in hikiteOS and the three homes, with the recent files of the device, Privacy and Info. A file can be taken off the list. The line "Free, no account" is a pop-up of the first opening, one time on a device. New: the page info, with the copyright and each licence whole. No notice stands in a home any more, the side column of the desktop is gone, and the panels have the whole width; this takes the place of the two notices of HK-28. New: 60 and 61. <!-- HK-43 · 2026-12-29 · 20:31 to 20:55 UTC · 24 min -->
- HK-06: the first converter, `converter/pictures/`: JPEG, PNG and WebP turn into each other on the device. The format comes first, then the file, then the choice with what this one file loses; the work is a door that slides over the picture, and the result is opened again and checked before Save. A wrong name, a broken file and a picture that is too large are said in plain words. The homes turn its formats on, give it the file that a person chose, and show it in "Last on this device"; in the converter home a format that is on keeps the full width for its words. Tools are built from now on beside the armory slices, on Pedro's word. A tool brings its own tests of the built page (`<id>.page.mjs`). Item 06 is closed; new: 40 to 43. <!-- HK-06 · 2026-12-29 · 19:46 to 20:32 UTC · 46 min -->
- HK-28: hikiteOS and the homes of converter, editor and create, in the look of the door, with all that the approved pages show. The six apps of create are on; what is not built is off, says "later" and takes no press and no key. A `tool.json` alone turns a tool on: its formats, its line, "Open a file" and the search. The file that a person chooses goes with it to the tool (`kit/pass.ts`), and the last file is seen only after one was opened (`kit/last.ts`). That notice and the line "Free, no account" each have an X. Item 28 is closed; new: 50, 51 and 52. <!-- HK-28 · 2026-12-29 · 19:46 to 20:11 UTC · 25 min -->
- HK-31: the look is a theme of armory, in `front/`: the colours, the letters and the movement as names, few rules of its own, and a page with the parts of the first converter to press (`front/example/`). The home and the page about privacy stand on it, in light and dark, with one menu button on a phone. `npm run look` makes the look of each page from the parts that it names, and `npm test` says when one is old. `lib/` is armory of today, with doors, compare, file preview, stage, handles, page strip, signature and undo, and the newer upload and progress. Items 31, 32 and 33 are closed; new: 38 and 39. <!-- HK-31 · 2026-12-29 · 18:15 to 19:10 UTC · 55 min -->
- The repo from the project template: an installable first page, the guard, the gate, the board and the deploy workflow.
- The foundation of hikite: a folder for each tool with its `tool.json`, a build of its own for each tool, the home with one search, and the addresses of the six create apps. A test proves that a new tool changes no old one. <!-- foundation · 2026-12-28 · times in the vault -->
- A plan for the day when a create app moves into this repo, with a rehearsal on a throwaway copy: `docs/plans/move-the-apps.md`.
- The test of DOCX and PPTX to PDF: DOCX goes, PPTX goes after three repairs (`docs/decisions/0002`). The first backlog, items 07 to 26, and the first notes for the case study.
- The rules that keep the changelog, the backlog, the ideas and the notes up to date, in `AGENTS.md`.
- Three proposals for the look, A, B and C, as pages that work, with pictures and a list of what armory lacks: `design/directions/`.
- The look is chosen: B, the door. `DESIGN.md` and `design/approved/`.
- A try of hikiteOS, the three homes, a text editor and groove in that look, with new icons: `design/tries/os/`. Pedro: "this is the way to go"; the details come later.
- A line set of 24 icons in the three colours of the sections, in all screens of the try: `design/icons/line/`, `design/tries/os-colour/`. Approved by Pedro on 29 December 2026.
- groove in the try: the lines of the rows meet, on a phone and on a desktop. Approved by Pedro on 29 December 2026.
- The light and dark colours, chosen by Pedro from eight schemes: stone and graphite, in all screens of the try.
- The letters, chosen by Pedro from six sets: DM Sans for words, Space Mono for formats, numbers and small facts.
- How the converter starts, approved by Pedro: the formats and what they can become come first, then the file, then the choice: `design/tries/file-first/`.
- A test of the movement: blocks that slide over and under each other like a Japanese door: `design/tries/motion/`. Approved by Pedro on 29 December 2026.
- The movement on all screens, phone and desktop, made from the approved pages: `design/tries/motion/all.html`. Approved by Pedro on 29 December 2026.
- Every screen fits the window, also a short one: before, the words on the shelves and the main action were cut below about 700 px of height.
- The page about privacy, corrected by Pedro: the MIT licence covers the code and all rights are reserved for the rest, the host can see the IP address, files stay on the device, and no email address for now. Pedro said yes to the text on 29 December 2026.
- Notes for the case study from the design stage, and board item 37: the colour scheme and the font styles.
- The list of the parts that armory lacks for hikite, in the order of the build: board item 27.
- The backlog has an order by priority (`docs/NEXT.md`), and new items for the parts of armory and for the look as a front (31 to 36).
- The parts of armory for hikite run after the last armory slice (`docs/NEXT.md`, items 32 and 33).
