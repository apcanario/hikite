# Stripes

Twelve lines fill the square. Nothing is drawn. The lines swell where the form is. A new app is one line in `masks.py`; `make.py` (needs shapely) calculates two cuts: `icons/` with 12 lines, and `small/` with 8 lines for 24 px and below.

All sizes on `sheet.png` show the large cut. `small.png` shows the small cut at 24 and 16 px.

## What I looked at
From search results, not from the full pages.
- [IBM 8-bar](https://ibm.com/design/language/ibm-logos/8-bar): line and gap should look nearly equal; a bold and a fine cut of one mark.
- [Banknote engraving](https://nap.nationalacademies.org/read/2267/chapter/6): the width of a line makes the tone. Hence no outline.
- [Vasarely, Zebra](https://www.wikiart.org/en/victor-vasarely/zebra-1937): stripes alone suggest a body.
- [Stripes and visual discomfort](https://pmc.ncbi.nlm.nih.gov/articles/PMC2941908): regular stripes can be hard on the eye. Hence a quieter thin state, in colour.

## What it cannot do
- Fine detail: a form has 12 rows, or 8. A page with small things on it fails (`invoice`).
- Tell apps apart by colour.
- Stand in long lists: many together flicker.
- At 24 px the large cut is pale. The small cut is stronger, but breaks the tick in `pdf` and the squares in `code`.
- At 16 px the lines are not sharp.

## Best and weakest
Best: `escape`, `map`, `converter`. Weakest: `invoice`; of the first thirty `data`, a stack of discs that few people know.
