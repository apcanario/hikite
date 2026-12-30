---
id: 382-the-test-of-a-bomb-in-books-is-at-its-limit
type: code
size: S
state: inbox
blocked_by: []
touches: converter/books/books.test.ts
needs_pedro:
place:
model:
done_when: the test of a broken file in converter/books/ takes less than 2 s on a cloud machine, and still tries each of its files
claim:
---

# The test of a bomb in books is at its limit

Found in HK-42.4: "a broken file, an empty one, one that says it is huge, a bomb and a script" took 5.5 s in a cloud session, and vitest stops a test at 5 s. So `unit` is red there with no change in books, on the commit before HK-42.4 too. First look which of its files takes the time: a real person would wait for it as well. A longer limit alone hides that.
