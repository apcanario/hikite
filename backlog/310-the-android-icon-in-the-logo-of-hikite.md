---
id: 310-the-android-icon-in-the-logo-of-hikite
type: code
size: S
state: inbox
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model:
done_when: an Android build of hikite, if one comes, shows Half on the home screen and in the store, also in a round mask and in one colour
claim:
---

# The Android icon in the logo of hikite

Found by WP-3. The web has the logo Half in all sizes. An app for Play needs more: the front and the ground as two pictures, one in a single colour, and 512 px for the store. hikite has no Android project today, and `npm run icons` (from the template) makes only 192, 512 and 1024 px from `public/icon.svg`, with no room for a round mask. The web picture with room is `public/icon-maskable-512.png`.
