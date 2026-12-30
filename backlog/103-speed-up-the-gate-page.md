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

**Now it stops merges (HK-62, 30 December 2026):** three branches in a row were red with every test green, for the step page was stopped at 600 s: HK-62 (357 tests in 10.9 min), PF-33 (356 in 11.2), MP-1 (356 in 11.8). Green ones of the same day took 492 to 598 s.

**Done in HK-64 (30 December 2026):** three workers and not two. With 362 tests the two cores wait for 13 to 34 percent of the time with two workers, and for 4 to 9 percent with three; four are slower than three. The whole list took 464 s and not 524 s, side by side on two processors of one machine, 11 percent less, and no test ran into its limit in three whole runs. On GitHub the gain is not shown: the machines differ by more than that. In HK-48 three workers were too many: the rule `rhythm` was slow then (150), and it is quick now.

**What is left:** one machine cannot do it. The step took 548 s on 30 December with two workers. With three workers the parts took 662 s, one after the other, on a machine that is a third slower. So the step must go over more machines, and each new tool makes that more true. The parts are ready in `package.json`; together they are the list of `page`, each test one time (363 with HK-62). A new tool falls into its part by its folder. The lines that stood here before had no `page-create`: the 17 tests of escape would have gone out of the gate.

In `.agent/gate.toml`, `parts` of `[smoke]` becomes the first line, and the rest goes to the end of the file:

```toml
parts = ["page-rules", "page-site", "page-address", "page-converter", "page-editor", "page-create", "release"]

[split]
on = true

[split.seconds]
page-rules = 113
page-site = 150
page-address = 115
page-converter = 171
page-editor = 82
page-create = 39
unit = 38
typecheck = 1
```

Measured on GitHub, run 52783948274; `page-site` and `page-address` were one part of 257 s there and are shared out by the times of their tests.

Then, after `npm ci`, `python3 node_modules/toolkit/guard/install.py .` writes `.github/workflows/gate.yml` with its three jobs, and `.agent/guard.lock`. Tried in a copy: `gate.py split` gives five machines, the longest with 171 s of tests, and `install.py . --check` is OK. It costs the set-up of four more machines, about 70 s each, and two short jobs, from the minutes of a private repo. A public repo has larger machines for nothing (item 26).

If only the line `parts` is changed, all runs on one machine as today and takes a little longer (the build runs six times), but each part has 10 minutes of its own: no pull request is red by time alone.

## For Pedro
Device: phone or computer.
App: Claude, the conversation of the planner.
Button: none, it is a message.
Paste: "Put the gate of hikite on more machines, as item 103 says. I put the label guard-change on it."
You see: a pull request with these lines, and its check in under 5 minutes.
Minutes: 3
