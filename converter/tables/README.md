# tables
XLSX and CSV turn into each other, and into HTML or Markdown, on the device. It takes the file of a home (`kit/pass.ts`) and writes the name of what is opened here to the last list (`kit/last.ts`). The id is `tables`: `sheets` is the line of the editor that is not built.

| File | What |
|---|---|
| `zip-read.ts`, `xml.ts` | a packed ZIP and its XML, from a stranger. No engine: the browser unpacks |
| `xlsx.ts` | XLSX in: sheets, texts, numbers, dates, zeros at the start, links |
| `csv.ts` | CSV in and out: its letters, its separator, the guard against formulas |
| `write.ts` | XLSX (packed with nothing, `kit/zip.ts`), HTML and Markdown out |
| `table.ts` | the table in memory, the limits, when a text is a number |
| `convert.ts` | the work and the check of the new file; `work.ts` runs it in a worker |
| `words.ts` | what one reads before the work, and why a file is refused |
| `main.ts`, `app.css` | the screens and the door, as `converter/pictures/`. The last screen is the result page of all tools |
| `tables.test.ts`, `tables.page.mjs`, `samples/` | the tests and the sample files. `orders.xlsx` and `locked.xlsx` (password `secret`) were saved by LibreOffice |

## What it does with a value
- A text stays a text: `00123`, `+5`, `1e3`, a code of 20 figures, a date in a CSV. In an XLSX a number stays a number only when it comes back the same; `1.50` keeps its two decimals.
- A number with the format `00000` in an XLSX is `00123` everywhere. A date is `2026-03-01`, a time `09:05:00`, a share `12.5%`. A format of zeros and fixed signs is applied (`000\-000` makes 012-345). A share and a part of a second keep all their figures. Each other format (currency, thousands) is not taken: the stored number is, and the page says on how many numbers.
- A time is a time of day; hours go over 24 only for `[h]`, `[m]`, `[s]`.
- A formula is never run. Its last saved value is taken.

## Formulas in a CSV (decided)
A table program runs a CSV cell as a formula when it begins with `=` or `@` (also their wide forms), a tab or a return, or with `+` or `-` followed by more than one number or a telephone number (`-2+3` gets the `'`). Such a cell of an XLSX gets `'` in front, and the page says how many before the work. A number and a telephone number (`-5`, `+351 912 345 678`) are not touched. An XLSX that is made here holds texts as texts, so it needs no guard.

## Limits
A file of 50 MB, 200 MB that comes out of an XLSX (counted as it is unpacked), 2 million cells with the empty ones, 50 million letters, 200 sheets. Over one of them the file is refused; nothing is cut.

## No SheetJS
The item named SheetJS. The copy on npm (`xlsx` 0.18.5) has two known faults with crafted files, and the repaired versions stand only on the site of its maker, which the build machine does not reach. So the reader and the writer are our own, with no dependency.

## Not done
XLS, XLSB and ODS are refused by name. TSV is read; it is not written. Colours, widths, charts, pictures, notes and joined cells are not taken: the page says so before the work. Excel, Safari, Firefox and a real phone have not seen it.
