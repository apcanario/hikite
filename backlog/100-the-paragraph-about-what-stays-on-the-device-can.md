---
id: 100-the-paragraph-about-what-stays-on-the-device-can
type: text
size: S
state: waiting
blocked_by: []
touches:
needs_pedro: his yes to the more exact words, or his no
place:
model:
done_when: each sentence of the paragraph is exact, in words that Pedro said yes to
claim:
---

# The paragraph about what stays on the device can be more exact

Found by HK-44, when each sentence of the paragraph "What stays on your device" was looked up in the code. Pedro said yes to the words that stand in the page; the more exact ones below are not in it.

- A copy is also kept when a result goes on to another tool (`kit/result.ts`), not only when a file is opened from the home. Today no tool takes a result, so it does not happen yet.
- A copy that no tool takes stays. It goes the next time that a file is passed on, when it is more than a day old (`kit/pass.ts`).
- With each name the id of the tool and the time are kept, twelve at the most (`kit/last.ts`). The browser also keeps that the first note was closed (`src/main.ts`). A name goes also with the X in the menu.
- The files of the home are kept, and those of each tool from the day that it is opened. A person who only opened the page about privacy or the page info has nothing kept: those two start no shell.
- All apps of apcanario.github.io share one place in the browser. To clear the data of the site also deletes what the six apps of create keep there.
- The date of the page is 29 December 2026, also after this change of the same day. The page promises a new date for a new text.

Proposed: "Your files. The work is done on your device, and no file is sent anywhere. When you open a file from the home, or send a result on to another tool, your browser keeps a copy until the tool takes it. A copy that no tool takes is deleted when you next pass on a file, if it is more than a day old. The names of the last twelve files that you opened are kept too, each with its tool and the time, for the list in the menu, and you can take each one off. Your browser also remembers that you closed the first note. The files of the home, and of each tool that you open, are kept so that they open with no network. To delete all of this, clear the data of the site. That also deletes what my other apps at the same address keep."

## For Pedro
Device: phone or computer.
App: Claude, the conversation of the planner.
Button: none, it is a message.
Paste: "Yes to the more exact words of the page about privacy", or "No, keep the short ones".
You see: the page about privacy with those words and a new date, or this item closed.
Minutes: 3
