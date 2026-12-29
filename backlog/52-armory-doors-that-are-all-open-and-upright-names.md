---
id: 52-armory-doors-that-are-all-open-and-upright-names
type: code
size: S
state: inbox
blocked_by: []
touches:
needs_pedro:
place:
model:
done_when: doors has a form where all are open and one takes room, and the rule collide of the pack does not read upright letters as lines
claim:
---

# Armory: doors that are all open, and upright names in the rule pack

Found in HK-28. 1: the part `doors` keeps one open and closes the rest. The approved desktop has all open: `src/main.ts` does that with data-controlled. 2: the rule `collide` of the verify pack takes each letter of an upright name as a line of a headline. The names of the doors are therefore headings by role and no h2. Both belong to toolkit.
