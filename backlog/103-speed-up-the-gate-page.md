---
id: 103-speed-up-the-gate-page
type: code
size: S
state: ready
blocked_by: []
touches:
needs_pedro: yes
place:
model:
done_when: gate takes under 5 minutes, with the same tests, three runs one after the other
claim:
---

# Speed up the gate: page

Found in HK-09: 9 min 06 s with the converter of pictures (62 tests) and the PDF tool (33) in it; the limit is 5. The slowest step is page, 466 s. No test goes for it: docs/plans/gate-5/apps.md of apcanario/toolkit. A slow machine also makes the rule motion of the pack red by chance: a home was still empty when it was looked at. HK-09 lets the homes ask for tools.json first.

**Done in HK-48:** the page tests run on two workers and wait for a sign and not for half a second of rest. The step page went from 8 min 41 s with 216 tests to about 4 min 40 s with 233, and nothing is stopped at 10 minutes any more.

**What is left:** the whole check takes 5 and a half to 6 minutes. The machine of GitHub has 2 cores and both are busy all the time, so more workers make it slower (3 and 4 were tried: tests ran into their own limits). The tests need about 285 s there, and one machine has 215 s for them. The step must go over more machines. The parts are ready in `package.json`: `page-rules`, `page-site`, `page-converter`, `page-editor`; together they are the list of `page`. A new tool falls into its part by its folder.

In `.agent/gate.toml`, `parts` of `[smoke]` becomes the first line, and the rest goes to the end of the file:

```toml
parts = ["page-rules", "page-site", "page-converter", "page-editor", "release"]

[split]
on = true

[split.seconds]
page-rules = 75
page-site = 100
page-converter = 83
page-editor = 43
unit = 8
typecheck = 1
```

Then `python3 <toolkit>/guard/install.py .` of toolkit 0.31.0 writes `.github/workflows/gate.yml` with its three jobs, and `.agent/guard.lock`. Tried in a copy: `gate.py split` gives five machines, and `install.py . --check` is OK. It saves about 2 minutes for each check (6 to under 4, reckoned and not measured), and costs the set-up of four more machines, about 70 s each, and two short jobs, from the minutes of a private repo. A public repo has larger machines for nothing (item 26).

## For Pedro
Device: phone or computer.
App: Claude, the conversation of the planner.
Button: none, it is a message.
Paste: "Put the gate of hikite on more machines, as item 103 says. I put the label guard-change on it."
You see: a pull request with these lines, and its check in under 5 minutes.
Minutes: 3
