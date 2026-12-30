---
id: 312-speed-up-the-gate-page
type: code
size: S
state: inbox
blocked_by: []
touches: tests/page.spec.mjs, .agent/gate.toml
needs_pedro:
place: C-cloud
model:
done_when: gate takes under 5 minutes, and the step page is far from its limit of 10 minutes
claim:
---

# Speed up the gate: page

Found in HK-62. The step `page` is stopped after 600 s (`timeout_minutes` in `.agent/gate.toml`), and all page tests together now take about that long, by the machine that GitHub gives. On 30 December three branches in a row were red with every test green: HK-62 (357 passed in 10.9 min), PF-33 (356 in 11.2), MP-1 (356 in 11.8). Green ones took 492 to 598 s: HK-41, WP-6, HK-56, WP-3. The limit is the emergency, the time is the fault.
