---
id: 250-converter-the-name-documents-breaks-over-two-lin
type: code
size: S
state: done
blocked_by: []
touches:
needs_pedro:
place:
model:
done_when: each name of a door stands in one line on a phone, also when its door is the open one, and a test opens each door
claim:
closed: 2026-12-30
---

# converter: the name documents breaks over two lines on a phone when its door is open

Found by HK-51, and it was so before it: at 390 px the open door "documents" in converter.html shows "document" and "s" under it. The test "the homes fit the window" looks only at the door that is open first, "pictures". With one line for the name, the lines under it get 37 px back: at 390 by 700 px that door scrolls a little since its tools have lines there.

Closed by HK-55: a title takes the size at which its longest word fits (`kit/title.ts`).
