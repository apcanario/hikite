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

**Done in HK-48:** the page tests run on two workers and wait for a sign and not for half a second of rest. The step page went from 8 min 41 s with 216 tests to 4 min 50 s to 6 min 52 s with 239, by the machine, and nothing is stopped at 10 minutes any more.

**Now it stops merges (HK-62, 30 December 2026):** three branches in a row were red with every test green, for the step page was stopped at 600 s: HK-62 (357 tests in 10.9 min), PF-33 (356 in 11.2), MP-1 (356 in 11.8). Green ones of the same day took 492 to 598 s. HK-56 too, at 16:39 UTC: 365 unit and 370 page tests green in 14 min 23 s, and red for the limit alone. Pedro let it go in like that and leaves the repair for later: #70 (HK-64) makes the step shorter.

**What is left:** the whole check takes 5 min 51 s, 7 min 50 s and 8 min 33 s in three runs of one commit. The first had a machine that is twice as fast. The machine of GitHub has 2 cores and both are busy all the time, so more workers make it slower (3 and 4 were tried: tests ran into their own limits). The step needs 290 to 412 s there, and one machine has 215 s for them. The step must go over more machines. The parts are ready in `package.json`: `page-rules`, `page-site`, `page-converter`, `page-editor`; together they are the list of `page`. A new tool falls into its part by its folder.

In `.agent/gate.toml`, `parts` of `[smoke]` becomes the first line, and the rest goes to the end of the file:

```toml
parts = ["page-rules", "page-site", "page-converter", "page-editor", "release"]

[split]
on = true

[split.seconds]
page-rules = 100
page-site = 130
page-converter = 130
page-editor = 75
unit = 8
typecheck = 1
```

Then `python3 <toolkit>/guard/install.py .` of toolkit 0.31.0 writes `.github/workflows/gate.yml` with its three jobs, and `.agent/guard.lock`. Tried in a copy: `gate.py split` gives five machines, and `install.py . --check` is OK. It saves about 4 minutes for each check on a slow machine (8 and a half to a little over 4, reckoned and not measured), and costs the set-up of four more machines, about 70 s each, and two short jobs, from the minutes of a private repo. A public repo has larger machines for nothing (item 26).

## For Pedro
Device: phone or computer.
App: Claude, the conversation of the planner.
Button: none, it is a message.
Paste: "Put the gate of hikite on more machines, as item 103 says. I put the label guard-change on it."
You see: a pull request with these lines, and its check in under 5 minutes.
Minutes: 3
