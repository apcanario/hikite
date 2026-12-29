# pdf-to-pictures
Each page of a PDF becomes a JPEG, a PNG or a WebP; more than one go into a ZIP. The screens: `kit/pages.ts`. Ticked pages go alone; with none ticked all go.

`words.ts`: what one reads, and how fine a picture is: 200 dots for an inch, and fewer for a page that would have more than 16.7 million dots, which a phone cannot hold. `main.ts`: the work; each picture is opened again and looked at. `work.ts`: libwebp in a worker, for a browser that cannot write WebP.

Known: a PDF with a password does not open yet (item 90).
