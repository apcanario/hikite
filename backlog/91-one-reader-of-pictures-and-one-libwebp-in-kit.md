---
id: 91-one-reader-of-pictures-and-one-libwebp-in-kit
type: code
size: S
state: inbox
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model:
done_when: kit/ holds one reader of JPEG, PNG and WebP and one libwebp, and pictures and pictures-to-pdf use them
claim:
---

# One reader of pictures and one libwebp in kit

Found in HK-08. converter/pictures/file.ts and converter/pictures-to-pdf/picture.ts read the same bytes for other questions, and libwebp lies in converter/pictures/libwebp/ and in kit/libwebp/. A tool may not change another one, so they stand beside each other.
