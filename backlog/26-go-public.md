---
id: 26-go-public
type: code
size: S
state: ready
blocked_by: [25-one-person-who-is-not-pedro-signs-a-form, 28-hikiteos-and-the-three-homes-in-the-look-of-the]
touches:
needs_pedro: Run the ruleset. The action is below.
place: C-cloud
model:
done_when: the page is online, the ruleset is on, and each tool in it passed its test
claim:
---

# Go public

The repo is public since 30 December 2026. What is left is below.

Two things from 29 December 2026, when Pedro took his address off the page about privacy "for now":
- [x] The page has a way to write to him again: a law on privacy asks for a contact. Since HK-73 it leads to the issues on GitHub.
- [ ] The history of the repo still shows his address: in the first commit, and as the author of some commits. Public means the history too.

From HK-44, when the site got its address before this item:
- [x] The site is open to search machines since WP-6, on Pedro's word of 30 December 2026: no `noindex`, and `robots.txt` and `sitemap.xml` are on. What is left here is the repo.
- [ ] Pages is on, and the repo is public: only the ruleset is left of the action below.

## For Pedro
Device: laptop
App: the terminal
Button: none
Paste: git -C toolkit pull && sh toolkit/guard/ruleset.sh --apply hikite
You see: the page at hikite.org, and no line with STOP
Minutes: about 3
