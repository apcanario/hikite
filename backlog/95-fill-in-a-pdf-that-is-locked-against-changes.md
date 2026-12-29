---
id: 95-fill-in-a-pdf-that-is-locked-against-changes
type: code
size: M
state: inbox
blocked_by: [23-hikite-editor-fill-in-a-pdf-form]
touches: editor/fill-pdf/
needs_pedro:
place: C-cloud
model:
done_when: a form that opens with no password but is locked against changes, and lets one fill it in, is filled in; one whose maker forbids it is refused with words
claim:
---

# Fill in a PDF that is locked against changes

Found in HK-23. pdf-lib cannot write in a file that is encrypted, also when it opens with no password. Many forms of offices are so: they allow to fill in and forbid other changes (sample: editor/fill-pdf/samples/dd-0293-locked.pdf). Today the page says it plainly and stops. The key for an empty password can be worked out in the browser; what the maker allows (the bits of /P) must be read first and kept to.
