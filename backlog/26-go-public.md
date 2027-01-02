---
id: 26-go-public
type: code
size: S
state: done
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model:
done_when: the page is online, the ruleset asks for gate and guard, and Pedro has said what happens with his address in the history
claim:
---

# Go public

The repo is public since 30 December 2026. Since 1 January 2027 `main` is protected, by the hand of Pedro and read back from GitHub: a pull request, no force push, no deletion, and the check `gate` is green. What is left is below.

Two things from 29 December 2026, when Pedro took his address off the page about privacy "for now":
- [x] The page has a way to write to him again: a law on privacy asks for a contact. Since HK-73 it leads to the issues on GitHub.
- [ ] The history of the repo still shows his address: in the first commit, and as the author of some commits. Public means the history too. Proposed: leave it, for to take it out writes all commits new.

From HK-44, when the site got its address before this item:
- [x] The site is open to search machines since WP-6, on Pedro's word of 30 December 2026: no `noindex`, and `robots.txt` and `sitemap.xml` are on.
- [x] Pages is on, the repo is public, and the ruleset is on.
- [ ] The check `guard` is not in the ruleset yet: a change of the rules can be merged with no label.

## For Pedro
Device: phone or computer.
App: GitHub, this repo: Settings, Rules, Rulesets, guard-main.
Button: under "Require status checks to pass": Add checks, then Save changes.
Paste: guard
You see: two checks in the list, gate and guard.
Minutes: 2

**2 January 2027:** closed. Pedro added the check `guard` to the ruleset and set the policy `allow-guard`, which lets it start in a public repo.
