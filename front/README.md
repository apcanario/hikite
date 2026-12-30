# front: the look of hikite as a theme of armory

The rules of the look: `DESIGN.md`. Here they are values for the parts of armory (`apcanario/toolkit`, `ui/lib/`).

| File | What |
|---|---|
| `design/tokens.json` | the colours, the two faces and the movement, light and dark. From `design/tries/os-colour/colour.css` and `design/tries/motion/slide.js`; the salmon of the dark is that of the light since HK-71. `tokens.css` is made from it |
| `theme.css` | first the names of armory (`--a-...`), then the few rules for what no name can say |
| `components.css`, `markup/` | the twelve parts that armory does not draw from names yet: button, card, choice, disclosure, field, pager, row, sheet, slider, switch, tabs, toast. When armory draws one, it goes out of here |
| `fonts/` | DM Sans and Space Mono, each with its licence |
| `app.toml`, `roles.json` | what the checks of the toolkit ask of a look |
| `example/` | the parts of the first converter on one page, to press. The work is played, and no file is read. `npx vite front/example`. It is not in the build |

## Use it in a page
1. Write the markup of armory: `data-part` and `data-el`, with no class. The contract is `lib/<part>.json`.
2. One of the twelve stands in a `<div data-cell="<part>">` with the boxes and classes of `markup/<part>.html`; the example has four of them.
3. Link `./look.css` and run `npm run look`. It makes that file from the parts that the page names, also in the code that it takes from `kit/`: about 76 kB for the home; its whole sheet is 89 kB, 15 kB sent.
4. Where things stand is the CSS of the page. It takes colours and letters from names: `--a-page`, `--a-ink`, `--a-quiet`, `--a-line`, `--a-over` (the large area), `--a-control` (what one presses), `--a-tone` (the colour of the section, for a sign), `--a-font-data` (facts).

Two attributes are of hikite:
- `data-section="convert | edit | make"` on a page or a box: coral, aqua or yellow-orange, on the filled action and on icons.
- `data-wide` on the main button: from edge to edge, large words, an arrow at the end.

Light and dark follow the device. `data-mode="light"` or `"dark"` on a box picks one. All names begin again on such a box, so `data-section` stands on it or inside it, not round it.

## Change it
Change `design/tokens.json` or `theme.css`, then `npm run look`, `npm run check` and the two checks of the toolkit, from a clone of it at the commit of `package.json` after `npm ci`:

```
python3 tools/look.py --judge <toolkit>                                    # directions.py, with the front check of all parts: about 5 minutes
node <toolkit>/ui/front-check.mjs front --part doors,upload,progress       # some parts, while you draw
```

A token must not have a name that armory uses inside a part (`--on`, `--ink`, `--ground`, `--rule`): `take.py` gives the tokens of a look another name, and would change that one too.

## The next commit of armory
`python3 <toolkit>/ui/take.py --into lib`, the same commit in `package.json`, `npm install`, `npm run look`. `npm test` is red when the two commits differ.

## Pictures
`pictures/`: the home before and after, and the parts, on a phone and a desk, light and dark (29 December 2026). They show the state of that day; the page to press is `example/`. `homes-*.jpg`: hikiteOS and the three homes, approved beside built on 29 December 2026, before the menu: on the phone above and below, on a desk left and right. `side-menu-*.jpg`: the same homes before and after the menu (before above), and the menu, the pop-up and info. `door-lines-*.jpg`: the converter door of hikiteOS before and after HK-51, and the converter after it (30 December 2026). `logo-half.jpg`: the sign of hikite before and after WP-3, and the four pictures of a link (30 December 2026).
`hk-52-high-contrast.jpg`: the choices, the list of pages, the chosen door and the menu in high contrast, before the armory of HK-52 and after it (30 December 2026).
`hk-71-salmon-dark-390.jpg`: hikiteOS, the converter and the tool for pictures in the dark at 390 px, before HK-71 above and after it below (30 December 2026).
`hk-71-closed-home-dark.jpg`: hikiteOS of HK-70 with the new salmon in the dark: closed and with the converter open at 390 px, closed at 1280 px (30 December 2026).
`hk-63-sign.jpg`: "Sign a PDF" in the home of the editor and in the search, 390 px (30 December 2026).
`pull-*.jpg`: the tall slot and the small square that took its place, before above and after below, in each place that has it, light and dark.
`search-words-phone.png`: the bar of the homes at 320, 360 and 390 px, before and after the search words had their room.
