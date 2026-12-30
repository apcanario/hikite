---
id: 150-toolkit-the-rule-rhythm-is-slow-on-a-long-page
type: code
size: S
state: done
blocked_by: []
touches: toolkit verify/rules/rhythm.ts
needs_pedro:
place: C-cloud
model:
done_when: the rule finds the same on its fixtures, and takes under 0.3 s on info.html with all licences open
claim:
closed: 2026-12-30
---

# Toolkit: the rule rhythm is slow on a long page

Found in HK-48. `rhythm` compares each line of text with each other line. On `info.html`, with all licences open, that is 3.8 s of work for one width, and it looks at five widths in two themes: the two tests of that page are the longest of the whole suite, 20 s each on GitHub, near their limit of 30 s. With three workers they went over it. Lines that are sorted from top to bottom need to be compared with their neighbours only. It saves about 18 s of each check of hikite.

## Done in HK-52
The pin of toolkit is cfc5a88. On `info.html` with all licences open the rule takes 0.04 to 0.06 s for one width (before 0.9 to 6.1 s), and finds the same: none there, and the same on the 27 fixture pages of toolkit.
