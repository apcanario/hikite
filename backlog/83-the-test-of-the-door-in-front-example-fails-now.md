---
id: 83-the-test-of-the-door-in-front-example-fails-now
type: code
size: S
state: inbox
blocked_by: []
touches:
needs_pedro:
place:
model:
done_when: the test 'a door slides as DESIGN.md says' passes 100 times of 100, with the time still held to 0.68 s
claim:
---

# The test of the door in front/example fails now and then

Found in HK-09; the same on main at 4d9c011: 2 of 40 red, with 678.75 ms in place of 680. The browser makes a slide shorter when it turns back one that is not at its end, so perhaps the page still moves from its start when the test presses. Not proved. `tests/page.spec.mjs`, front/example.
