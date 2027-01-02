---
id: 103-speed-up-the-gate-page
type: code
size: S
state: waiting
blocked_by: [390-a-change-in-one-app-tests-only-that-app]
touches:
needs_pedro: yes
place:
model:
done_when: gate takes under 5 minutes, with the same tests, three runs one after the other
claim:
---

# Speed up the gate: page

**2 January 2027:** after 390, which runs fewer tests. This one runs the same tests on more machines: only if a change still takes over 5 minutes.

Found in HK-09: 9 min 06 s with the converter of pictures (62 tests) and the PDF tool (33) in it; the limit is 5. The slowest step is page, 466 s. No test goes for it: docs/plans/gate-5/apps.md of apcanario/toolkit. A slow machine also makes the rule motion of the pack red by chance: a home was still empty when it was looked at. HK-09 lets the homes ask for tools.json first.

**Done in HK-48:** the page tests run on two workers and wait for a sign and not for half a second of rest. The step page went from 8 min 41 s with 216 tests to 4 min 50 s to 6 min 52 s with 239, by the machine, and nothing is stopped at 10 minutes any more.

**Now it stops merges (HK-62, 30 December 2026):** three branches in a row were red with every test green, for the step page was stopped at 600 s: HK-62 (357 tests in 10.9 min), PF-33 (356 in 11.2), MP-1 (356 in 11.8). Green ones of the same day took 492 to 598 s. HK-56 too, at 16:39 UTC: 365 unit and 370 page tests green in 14 min 23 s, and red for the limit alone. Pedro let it go in like that and leaves the repair for later: #70 (HK-64) makes the step shorter.

**Done in HK-64 (30 December 2026):** three workers and not two. With 362 tests the two cores wait for 13 to 34 percent of the time with two workers, and for 4 to 9 percent with three; four are slower than three. The whole list took 464 s and not 524 s, side by side on two processors of one machine, 11 percent less, and no test ran into its limit in three whole runs. On GitHub the gain is not shown: the machines differ by more than that. In HK-48 three workers were too many: the rule `rhythm` was slow then (150), and it is quick now.

**In the gate since HK-64:** the parts stand in `[smoke]` of `.agent/gate.toml`, one after the other on one machine. `timeout_minutes` stays 10, but it counts for each part and no longer for all page tests together, so no pull request is red by time alone. `tests/parts.test.mjs` and `tests/parts.page.mjs` are red when a part is not in the gate, or when a test is in no part or in two. A new tool falls into its part by its folder.

**What is left:** more machines, so that the gate is under 5 minutes. Two files stand on the deny list of `.claude/settings.json`, so an agent does not write them: `.github/workflows/gate.yml` and `.agent/guard.lock`. Pedro does it by his own hand. At the end of `.agent/gate.toml`:

```toml
[split]
on = true

[split.seconds]
page-rules = 134
page-site = 195
page-address = 100
page-converter = 190
page-editor = 87
page-create = 41
unit = 49
typecheck = 1
```

Then, in the folder of hikite:

```sh
npm ci
python3 node_modules/toolkit/guard/install.py .
python3 node_modules/toolkit/guard/install.py . --check
```

The second command writes the two files; the third must say OK. The seconds are from run 52790765320 on GitHub, where the gate took 14 min 36 s in all on one machine. Tried in a copy in HK-64, with older seconds: five machines, and `--check` was OK. It costs the set-up of four more machines, about 70 s each, and two short jobs, from the minutes of a private repo. The repo is public since 30 December 2026, so its minutes cost nothing.

## For Pedro
Device: computer.
App: the terminal, in the folder of hikite, on a new branch.
Button: none; then the label guard-change on the pull request.
Paste: the lines above into `.agent/gate.toml`, then the three commands.
You see: "OK" from the last command, and later a check in under 5 minutes.
Minutes: 5
