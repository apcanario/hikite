# Samples
`make.py` writes them. No person and no office stands in them. The files of Apache POI (Copyright 2003-2026 The Apache Software Foundation) are changed in one way: their core properties, with the names of the authors, are emptied.

| File | What it tests | From |
|---|---|---|
| `japanese.pptx` | Japanese and Gothic letters, lists, tables, links | Apache POI, `test-data/slideshow/with_japanese.pptx` (Apache-2.0, `apache-2.0-of-poi.txt`) |
| `chart.pptx` | a chart | Apache POI, `bar-chart.pptx` |
| `diagram.pptx` | a diagram (SmartArt) | Apache POI, `smartart-simple.pptx` |
| `show.pptx` | notes of the speaker | Apache POI, `SampleShow.pptx` |
| `hard.pptx` | the order of the slides against the names of the files, a hidden slide, notes, groups in groups, a joined cell, an empty title, dates and numbers, a cut picture, a bad link, right to left, both forms of one box | python-pptx (MIT), by `make.py` |
| `hard-office.pptx` | the same, opened and written by LibreOffice | `hard.pptx` |

`diagram.pptx`, `chart.pptx` and `japanese.pptx` stand for the three files of the test of 28 December, which are not in this repo.
