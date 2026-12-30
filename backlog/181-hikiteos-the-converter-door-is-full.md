---
id: 181-hikiteos-the-converter-door-is-full
type: code
size: S
state: done
blocked_by: []
touches:
needs_pedro:
place:
model:
done_when: the door holds the lines of the approved picture, does not scroll on a phone, and a new tool changes nothing on it
claim:
closed: 2026-12-30
---

# hikiteOS: the converter door is full, and no line that says later stands in it

With seven tools of the converter, the door has nine lines and "All formats". A long door has lower rows (`src/home.css`), and on a phone 700 high it scrolls a little. "Word to PDF" and "Word to PDF and more" both stand in it. No line that says later has room (`front()` in `kit/shown.ts`, room 6). Found by HK-18; counted again when HK-10 and HK-13 came together.

Done by HK-51, after the approved picture (`design/approved/home-*.png`): HEIC to JPEG, Word to PDF, PDF to pictures, All formats. One list says it, `LINES.converter` in `kit/planned.ts`. All other tools are found in the home of the converter and by the search.
