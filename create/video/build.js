// What the build of video needs beside its theme (tools/apps.mjs).
/** The file of vdo that builds it with a theme. Its tools/build.mjs is that of the template. */
export const tool = 'tools/themed.mjs';
/** Words of the built app that are others here: [a file that has it, the words, ours]. The build stops when one is not there any more. */
export const words = [
  [/^assets\/.*\.js$/, 'https://apcanario.github.io/vdo/privacy.html', '../privacy.html'], // the page about privacy is that of hikite
  [/^index\.html$/, /[ \t]*<link rel="(?:icon|apple-touch-icon)"[^>]*>\n?/g, ''], // the icon and the line for a list are those of hikite (tools/apps.mjs)
  [/^index\.html$/, '<main id="app"></main>', '<main id="app"></main>\n  <noscript><p>video needs JavaScript. <a href="../privacy.html">Privacy policy</a></p></noscript>'], // vdo has its link in the menu alone, which its script makes
  [/^index\.html$/, /[ \t]*<meta name="description"[^>]*>\n?/g, ''],
];
/** Files of vdo with no use here. */
export const out = ['privacy.html', 'icon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'manifest.webmanifest'];
