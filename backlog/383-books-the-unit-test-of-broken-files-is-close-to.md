---
id: 383-books-the-unit-test-of-broken-files-is-close-to
type: code
size: S
state: done
blocked_by: []
touches: converter/books/books.test.ts
needs_pedro:
place: C-cloud
model:
done_when: The test of the broken files stands in shorter ones with all its checks, none over 2 s alone
claim:
closed: 2026-12-30
---

# books: the unit test of broken files is close to its limit of 5 s

Found in HK-72. "a broken file, an empty one, one that says it is huge, a bomb and a script" takes 4.2 to 4.3 s when it runs alone, and the limit of a unit test is 5 s. Beside the other files it went over the limit in three of five runs of `npm test` in a cloud container (5.3 to 6.0 s). The test has five cases in one: part it, and keep each case.

Done in HK-73. Three books at the limit of tags took about 85 % of the time: 160,000 tags that are read, 600,001 in one chapter, 600,000 in two chapters. The bomb took 0.4 s. The time goes with the number of tags, and the reader stops at its limit, so the converter has no fault. The test is seven now, with the same checks; the limit of 5 s stays.
