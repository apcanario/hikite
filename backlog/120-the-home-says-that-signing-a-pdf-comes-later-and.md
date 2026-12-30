---
id: 120-the-home-says-that-signing-a-pdf-comes-later-and
type: code
size: S
state: done
blocked_by: []
touches: kit/planned.ts, tests/
needs_pedro:
place: C-cloud
model:
done_when: the editor home and the search lead to the tool that signs, and no line says "later" for what works
claim:
closed: 2026-12-30
---

# The home says that signing a PDF comes later, and it is there

Found in HK-24. The editor home shows "Sign a PDF" as off, with the word "later", and the search does too. The tool `fill-pdf` signs now, but a line goes on only with a tool of its own id (`sign-pdf`). Either the line goes out, or a tool.json can say that it does a second line too.
