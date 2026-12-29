---
id: 101-a-change-of-only-icons-does-not-publish-the-site
type: code
size: S
state: waiting
blocked_by: []
touches:
needs_pedro: his hand on .github: the label guard-change
place:
model:
done_when: a merge that changes only design/icons/ publishes the site
claim:
---

# A change of only icons does not publish the site

Found by the review of HK-44. `src/main.ts` takes its icons from `design/icons/line/`, but `.github/workflows/pages.yml` ignores all of `design/**`. A merge that changes only icons publishes nothing, and the old icons stay until the next merge of code. In `pages.yml` the line `design/**` becomes three: `design/approved/**`, `design/directions/**` and `design/tries/**`.

Until then: Actions, Deploy to GitHub Pages, Run workflow.

## For Pedro
Device: phone or computer.
App: Claude, the conversation of the planner.
Button: none, it is a message.
Paste: "Change pages.yml as item 101 says. I put the label guard-change on it."
You see: a pull request that changes that one line.
Minutes: 3
