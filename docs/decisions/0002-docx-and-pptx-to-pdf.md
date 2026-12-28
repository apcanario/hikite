# 2. DOCX and PPTX to PDF: light engines, DOCX first

28 December 2026. Ten public files, seven DOCX and three PPTX. The whole test, with the code and the names of the files: the vault, `system/restructure/reports/tool-os/tests/docx-pptx/`.

- **DOCX: go.** 7 of 7 kept all words and all pictures in the right order, in 1 second or less (4.4 at a quarter of the speed). mammoth reads, pdfmake writes; both and the PPTX reader are 0.9 MB packed.
- **PPTX: go, after three repairs.** 1 of 3 passed at once, 2 of 3 with a chart as a table.
- The rule was 8 of 10 in the first run: reached, exactly.
- **No LibreOffice:** 61 MB, and it hung in 10 of 27 runs.

**The three repairs for PPTX**
1. Letters that the font does not have became boxes with no error. Look for them before "done"; then use another font or the print window of the browser, which takes the fonts of the device.
2. The text of a diagram (SmartArt) was lost and nothing said so. It stands in `ppt/diagrams/data*.xml`.
3. A chart is lost as a picture. Its numbers come as a table.

**The layout is not kept,** on purpose. Each page says it before the work starts.
**Not proved:** a real letter from an office, headers and footers, a phone, Safari.
