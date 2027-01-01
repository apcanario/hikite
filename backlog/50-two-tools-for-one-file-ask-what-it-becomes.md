---
id: 50-two-tools-for-one-file-ask-what-it-becomes
type: code
size: S
state: doing
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model:
done_when: a file or a format that two tools take leads to a choice of what it becomes, and each choice opens its own tool
claim: grok/50 2027-01-01T13:16:50Z
---

# Two tools for one file: ask what it becomes

Found in HK-28. The homes pass a file to the first tool that takes it, converters before editors. With one tool for a format that is right. With two (JPEG to PNG, JPEG to PDF), or a PDF that one can convert or sign, the second is found only by the search. The approved answer is the screen "can become" of `design/tries/file-first/`. Together with item 07, before the second tool for one format.

HK-09 (29 December 2026): HEIC, TIFF, BMP and PDF of one page went into `converter/pictures/`, as the approved page shows them, so each format still has one tool.

HK-08 (29 December 2026): JPEG, PNG and WebP go to a second tool now, `pictures-to-pdf`, for many pictures in one PDF; the home opens `pictures`, which makes a PDF of one. A PDF goes to `pdf-to-pictures` in the converter; `join-pdf` takes it too. The others are found by the search, by the list in hikiteOS, in the editor ("Join and split") and as the next step after a result.

State on 1 January 2027: the sheet that asks is there (`offer` in `src/main.ts`), and a file that can be packed too leads to it. What is left: `toolFor` in `kit/shown.ts` gives the first tool alone, so the second one for a PDF or a picture is not in the sheet.
