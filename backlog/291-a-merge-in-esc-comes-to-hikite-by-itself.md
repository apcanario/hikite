---
id: 291-a-merge-in-esc-comes-to-hikite-by-itself
type: code
size: S
state: inbox
blocked_by: []
touches: .github/workflows/, tools/apps.mjs
needs_pedro:
place:
model:
done_when: after a merge in esc a pull request here has the new commit of the app, with the tests of the page run on it
claim:
---

# A merge in esc comes to hikite by itself

Pedro, 29 December 2026: "I update the app and both the standalone and hikite get the ui updated". The step is one line today, node tools/apps.mjs --take esc, and somebody must run it. A workflow of this repo runs it each hour or on a word from esc. HK-42.5 may not change .github.

The same for rstr since HK-42.1: node tools/apps.mjs --take rstr. The build takes the fonts of poster from the site of rstr, so the pull request waits until that site is deployed.

The same for rdr since HK-42.4: node tools/apps.mjs --take rdr. It waits for nothing else.
And for vdo since HK-42.2: node tools/apps.mjs --take vdo.
And for fnt since HK-42.3: node tools/apps.mjs --take fnt.
And for groovebox since HK-40: node tools/apps.mjs --take groovebox.
