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

## For Pedro
Device: laptop
App: the browser, github.com/apcanario/hikite
Button: Settings, General, Change visibility, Public. Then Settings, Pages, Source: GitHub Actions
Paste: git -C toolkit pull && sh toolkit/guard/ruleset.sh --apply hikite
You see: the page at apcanario.github.io/hikite, and no line with STOP
Minutes: about 10
