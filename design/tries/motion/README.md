# The movement of the sliding door (approved by Pedro, 29 December 2026: "Lock the movement and merge it")

Pedro, 29 December 2026: "the interactions should function like those Japanese sliding doors where the block components will slide over and under each other as they open and close without shadows or anything, just the shape of them expanding and the others contracting and flowing over and under".

- **Only edges move.** Nothing fades, scales, bounces or casts a shadow.
- **What takes room slides over,** at once. **What gives room passes under,** a moment later. What only changes place goes between them.
- **A strip leads:** the narrow block slides away and the open face lies still behind it.
- **The work is the same door:** the edge of the photo is how far the work is. The result pulls that edge back to compare.
- **Going back** slides the last blocks away, and what was under them is still there.
- Words change as a plate that slides over the old plate.
- 0.68 s for a block: a push, a run, a flat stop. A new press takes over in the middle of a slide. A person who asks for less motion gets none.

`slide.js` is the engine, `walk.js` the walk, for a phone only. The work is played, no file is read.

## All screens (`all.html`, approved by Pedro, 29 December 2026: "Lock it and merge it")
The same movement on a phone and on a desktop: hikiteOS, converter, a file, editor, a letter, create, groove.

- **Nothing is drawn again.** `all.html` is put together from the approved pages. While something moves, the picture of before lies below as a plane and the new blocks slide over it (`over.js`). At rest it is the approved page.
- **Desktop:** all columns stay open; the pressed one takes room from its neighbours, and each neighbour keeps the room of its own name. A second press gives it back.
- **A letter:** the original slides in over the new text, with its pull at the edge.
- **groove:** the lanes come in from left and right in turn. A pressed instrument grows, the others get low, the effects beside them keep in line, and on a desktop the side shows that instrument. A new vibe slides over the old one, lane by lane. The mark under A, B, C, D slides too.
- The first test (`index.html`) stays as the approved reference for the converter on a phone.
