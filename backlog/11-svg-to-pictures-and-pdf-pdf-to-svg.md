---
id: 11-svg-to-pictures-and-pdf-pdf-to-svg
type: code
size: M
state: done
blocked_by: [07-the-result-page]
touches:
needs_pedro:
place: C-cloud
model:
done_when: SVG gives PNG, JPEG, WebP and PDF; PDF gives SVG with no AGPL engine, or docs/decisions says why not
claim:
closed: 2026-12-30
---

# SVG to pictures and PDF, PDF to SVG

svg2pdf.js (MIT). For PDF to SVG try hayro-svg (MIT or Apache) first; it is Rust and needs a build for the browser. If it fails, PDF to SVG goes to the program for EPS.
