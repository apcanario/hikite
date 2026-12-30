---
id: 258-pptx-what-the-review-of-hk-14-left
type: code
size: S
state: inbox
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model:
done_when: a scaled group keeps the order that one sees, a slide number among words is left out or the list says what stays, and two lists side by side stay two in Markdown
claim:
---

# PPTX: what the review of HK-14 left

Points 8, 11 and 12 of the review.

- A group that is scaled (`chExt` against `ext`) is put into rows in its own measure: a group made 10 times larger gave the lower box before the upper one (`converter/pptx/read.ts`, `p:grpSp`).
- "Slide 7 of ten" keeps its number when the field of the slide number stands among other words, while the list of what is lost says that slide numbers are lost.
- In Markdown two lists side by side have only an empty line between them, so by the rules of Markdown they join into one list. Seen in the source, not rendered (`kit/doc-write.ts`).
