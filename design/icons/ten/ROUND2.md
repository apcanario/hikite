# Round 2
1. **Repair** what the critic names in your message. At most six icons change. Keep all else.
2. **The test of the system.** Three apps nobody told you about. Use your own `next_icon` steps and nothing else; the rule may NOT change for them:
   - `invoice`: write a bill and send it
   - `map`: draw a route on a map
   - `subtitles`: put the spoken words under a film
   Write `icons/invoice.svg`, `icons/map.svg`, `icons/subtitles.svg` (sheet.py takes extra files by itself).
3. Add to `system.json`: `"score"` with four whole numbers from 1 to 5, honest and not kind: `stranger` (understood with no word), `small` (clear at 24 px), `family` (looks like one set), `next` (how easily another person makes the next one); and `"test"`: one sentence on how the three new ones went, with the failure if there is one.
4. `python3 ../sheet.py .` must say OK. Look at the sheet. README stays at 250 words. Delete tmp/.
Last message: at most 60 words.
