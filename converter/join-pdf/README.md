# join-pdf
Join, split, order and turn the pages of PDFs. The screens: `kit/pages.ts`. The line "Join and split" of the editor leads here too.

`copy.ts`: the pages go into a new PDF by pdf-lib, and what pdf-lib leaves to its user is done here:
- a page that is left out leaves nothing behind. Links to pages, the fields of a form and shared lists of pictures would bring other pages with them, unseen;
- what is filled in stays to be read, as a locked drawing; a hidden layer stays hidden;
- lost, and said before: the form, a signature, the list of chapters, links from page to page, files in the PDF, its title and author.

`words.ts`: which page goes into which new file. `work.ts`: the worker. `main.ts`: the check of the result.

Known: a PDF that is protected against changes does not go. In a file whose pages share one list of pictures and draw it by way of another drawing, the pictures of other pages can stay in it.
