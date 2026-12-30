// What the build of chords needs beside its theme (tools/apps.mjs).
/** Words of the built app that are others here: [a file that has it, the words, ours]. The build stops when one is not there any more. */
export const words = [
  // rdr opens all of a group from 481 px of height on, so the frame has its desktop from there on too, and its phone on its side below that or below 900 px of width
  [/^style\.css$/, '(min-width: 900px) and (min-height: 600px)', '(min-width: 900px) and (min-height: 481px)'],
  [/^style\.css$/, '(orientation: landscape) and (max-height: 599px)', '(orientation: landscape) and (max-height: 599px) and (max-width: 899px), (orientation: landscape) and (max-height: 480px)'],
  [/^index\.html$/, '<body>', '<body>\n<noscript><p>chords needs JavaScript. <a href="../privacy.html">Privacy policy</a></p></noscript>'], // the script draws the whole page, and the link to privacy with it
];
/** Files of rdr with no use here: the page about privacy is that of hikite. */
export const out = ['privacy.html'];
