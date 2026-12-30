---
id: 26-go-public
type: code
size: S
state: ready
blocked_by: [25-one-person-who-is-not-pedro-signs-a-form, 28-hikiteos-and-the-three-homes-in-the-look-of-the]
touches:
needs_pedro: Make the repo public, switch on Pages, and run the ruleset. The actions are below.
place: C-cloud
model:
done_when: the page is online, the ruleset is on, and each tool in it passed its test
claim:
---

# Go public

After the items on privacy, on the phone and on the person. His work contract is read before this.

Two things from 29 December 2026, when Pedro took his address off the page about privacy "for now":
- [ ] The page has a way to write to him again: a law on privacy asks for a contact.
- [ ] The history of the repo still shows his address: in the first commit, and as the author of some commits. Public means the history too.

From HK-44, when the site got its address before this item:
- [ ] Switch the search part on (ready since WP-3): `PUBLIC` in `tools/share.mjs` becomes `true`. Then `noindex` goes, and each page gets its one address (canonical), the home and the tools say what they are (JSON-LD), and `robots.txt` and `sitemap.xml` are in the build. That also closes 160.
- [ ] With the switch: the tests that say "off" change (`tests/share.test.mjs`, the last one of `tests/address.page.mjs`, and for escape `create/escape/escape.page.mjs` and `tests/foundation.test.mjs`), and step 6 of "Add a tool" in `AGENTS.md` and the words about `noindex` in `README.md` and `docs/NEXT.md`.
- [ ] Pages is on already then: only the visibility and the ruleset are left of the action below.

## For Pedro
Device: laptop
App: the browser, github.com/apcanario/hikite
Button: Settings, General, Change visibility, Public. Then Settings, Pages, Source: GitHub Actions
Paste: git -C toolkit pull && sh toolkit/guard/ruleset.sh --apply hikite
You see: the page at hikite.org, and no line with STOP
Minutes: about 10
