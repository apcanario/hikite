// Pages as a browser prints them, with their fonts in the file: the cases of the review. The page test prints them; nothing of them is kept in the repo.
const LOREM = n => Array.from({ length: n }, (_, i) => `left${i} the harbour of the town was built in stone long before the boats`).join(' ');
const RIGHT = n => Array.from({ length: n }, (_, i) => `right${i} today it is a place for small boats and people who walk there`).join(' ');
const columns = gap => `<div style="column-count:2;column-gap:${gap};text-align:justify;height:400px;column-fill:auto;font:12pt serif;hyphens:none"><div style="break-after:column">${LOREM(9)}</div><div>${RIGHT(9)}</div></div>`;
const table = rows => `<table style="width:100%;border-collapse:collapse;font:12pt serif">${rows.map(r => `<tr>${r.map(c => `<td style="width:50%;padding:4px 0">${c}</td>`).join('')}</tr>`).join('')}</table>`;
export const CASES = {
  narrowGap: columns('0.95em'),
  normalGap: columns('1em'),
  smallGap: columns('0.7em'),
  signs: `<p style="font:12pt serif">Water is H<sub>2</sub>O and the area is 3 m<sup>2</sup> in all.</p>`,
  hebrew: `<p style="font:12pt sans-serif">The first line is English and long enough.</p><p style="font:12pt sans-serif">The second line is English too, as most.</p><p dir="rtl" style="font:12pt sans-serif">שלום (לכולם) 123 עוד Word סוף</p>`,
  arabic: `<p dir="rtl" style="font:14pt sans-serif">سلام (عليكم) للعالم</p>`,
  table: table([['The name of the applicant', 'Ana Maria de Almeida Sousa'], ['The address of the applicant', 'Rua do Norte 12, third floor'], ['The town and its post code', '1000-001 Lisboa, Portugal'], ['The date of the application', 'the third of December 2026']]),
  side: `<div style="display:flex;gap:28px;font:11pt serif"><div style="width:90px">Skills<br>Latin<br>Greek<br>Maps<br>Sailing<br>Ropes<br>Knots<br>Tides</div><div style="flex:1;text-align:justify">${RIGHT(5)}</div></div>`,
};
export const html = names => names.map((n, i) => `<div style="${i ? 'break-before:page' : ''}">${CASES[n]}</div>`).join('');
