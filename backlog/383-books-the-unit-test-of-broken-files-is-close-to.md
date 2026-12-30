---
id: 383-books-the-unit-test-of-broken-files-is-close-to
type: code
size: S
state: inbox
blocked_by: []
touches: converter/books/books.test.ts
needs_pedro:
place: C-cloud
model:
done_when: The test of the broken files stands in shorter ones with all its checks, none over 2 s alone
claim:
---

# books: the unit test of broken files is close to its limit of 5 s

Found in HK-72. "a broken file, an empty one, one that says it is huge, a bomb and a script" takes 4.2 to 4.3 s when it runs alone, and the limit of a unit test is 5 s. Beside the other files it went over the limit in three of five runs of `npm test` in a cloud container (5.3 to 6.0 s). The test has five cases in one: part it, and keep each case.
