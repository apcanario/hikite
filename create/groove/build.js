// What the build of groove needs beside its theme (tools/apps.mjs).
/** The sheets of the app stay under this theme, so each view that the theme does not name works too. */
export const over = true;
export const words = [
  [/^index\.html$/, '<link rel="icon" href="data:,">\n', ''], // the build gives the page the icon of hikite
  [/^index\.html$/, '<body>', '<body>\n<noscript><p>groove needs JavaScript. <a href="../privacy.html">Privacy policy</a></p></noscript>'], // the script draws the whole page, and the link to privacy with it
];
/** Files of the app with no use here: the page about privacy is that of hikite. */
export const out = ['privacy.html'];
