---
id: 311-two-tests-that-are-red-by-chance-on-a-busy-machi
type: code
size: S
state: inbox
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model:
done_when: the first test stays green 200 times on a busy machine, and it still finds a file that is lost
claim:
---

# A test that is red by chance on a busy machine: each file, and a reload with no network

Found by WP-3, on a machine with three jobs on four processors. (1) `tests/page.spec.mjs`, "each file is in the build, and a reload with no network": red one time with "/icon.svg: does not load". The likely cause: the test goes to the next home while the browser still loads the icon of the last one, and the browser stops that request (`net::ERR_ABORTED`). The build from before WP-3 does it as often: 30 of 69 requests, against 29 of 53, when the next page comes within 60 ms. The test itself was then green 24 of 24 times on each build. A request that the next page stopped is no lost file. (2) `converter/books/books.test.ts`, "a broken file, an empty one, ...": over its limit of 5 s two times in the full `npm test`; alone it is green, and needs 4 s. It reads books with 600,000 tags, one after the other: split into tests of their own, each has room.

HK-42.4, a cloud session with four processors: the second one alone takes 5.0 to 5.5 s, so it is red each time there, on the commit before that row too.

**State on 1 January 2027:** (2) is done in HK-73, item 383: that test is seven tests now. (1) is open: `tests/page.spec.mjs` still counts a request that the next page stopped. From item 192, closed as the same test: in HK-10 "desk, dark" was red one time at "with no network" in a full run of 243, and green 32 times alone. That its cause is the same is likely, not proved.
