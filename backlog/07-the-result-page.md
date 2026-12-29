---
id: 07-the-result-page
type: code
size: M
state: done
blocked_by: [06-first-converter-pictures]
touches:
needs_pedro:
place: C-cloud
model:
done_when: a converted picture shows Save, what was lost, and at most three next steps read from tools.json, in light and dark
claim:
closed: 2026-12-29
---

# The result page

The most important screen: here a person goes on or leaves. It goes into kit/, because every tool needs it. A tool checks its own result before it says "done", and never writes over the original.

Built: `kit/result.ts`, `kit/steps.ts`; how a tool uses it: `kit/README.md`. The check of the result stays in the tool, for each type is opened in its own way. With the tools of today no next step is shown, for no second tool takes a picture: the first one comes with 08 (PDF) by its `tool.json` alone.
