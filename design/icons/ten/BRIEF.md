# Brief: one of ten icon systems

Pedro, 29 December 2026: "Look at neo brutalist, swiss, minimalist design and come up with 10 different approaches to the icon design that is scalable. I want icons for our possible future apps as well. [...] Maybe colors are per app type, per system, per purpose, each gets their own, random, idk. Thick, thin, filled, stroke, rounded, rectangle, idk. 10 systems. Different. Not variations on a theme."

You make ONE system. Nine other designers make the others, on other grounds. Your ground is in your prompt: stay on it and go far. What is on the forbidden list belongs to somebody else.

## The product
hikite: free tools for files in the browser, for people on a phone. Three sections: converter, editor, create. The look of the product: panels that meet, thin straight lines, light DM Sans, near-black or bone ground, one filled action on a screen. Your icons stand in it, but they do not have to repeat it: contrast is welcome.

## Pedro's taste (read `/home/user/personal-assistant-vault/about-me/taste/principles.md` and `visual.md`, nothing else in that repo)
Loves: Swiss, Bauhaus, Braun, brutalist; a grid; one loud colour on black; circles and dots; flat shapes that suggest depth. One form for all, and one thing in it that changes.
Refuses: cute, cartoon, whimsical, toy-like; cheap 3D with shine or gradients; plain with no edge ("boring"); a sign that means something else (a red circle says record); things that differ by a smidge.

## What you make, in your folder and nowhere else
1. `icons/<id>.svg` for all 30 ids of `../icons.json` (18 now, 12 for later apps). `viewBox="0 0 96 96"`. Colours only as `var(--name)`, each name with a value in `system.json` for `light` and `dark` (the ground there is #efece3 and #0e0e0f, unless your idea needs another). No text, image, style, script or animation elements. An id inside a file begins with `<folder>-<icon>`.
2. `system.json`: name, idea (one sentence), colour_logic (one sentence), rules (4 to 7 short ones, each can be checked), next_icon (how somebody who is not you makes icon 31 in ten minutes, step by step), light, dark.
3. `README.md`, at most 250 words: the idea, what you looked at (with links and what you took from each), what the system cannot do, and which three icons are your best and which is the weakest.
4. `make.py`, if you draw with code: a generator is welcome, it proves that the system scales.
`python3 ../sheet.py .` checks the rules and draws `sheet.png`. It must say OK.

## How to work
1. Research first: 3 to 6 web searches on your ground (history, living examples, why it works small). Some sites cannot be opened from here; use what the search gives. Never copy an icon; take a principle.
2. Write the rule before you draw. Draw 6 hard ones first (converter, pdf, groove, chords, escape, compress). Look at the sheet. If the rule fails there, change the rule.
3. Draw all 30. LOOK at `sheet.png` with the Read tool, at least three rounds. Ask of each icon: what does a stranger see, at 24 px, with no word beside it? Do two look alike? Is it ugly? Repair. Correct code is not the aim: a designer of a good studio would sign it.
4. The system must survive apps that nobody has thought of. If it only works because you were clever 30 times, it is no system.

Plain English, short sentences, no praise. No git commands, no publishing, no messages to anybody. Keep scratch files in your own folder under `tmp/` and delete it at the end. The searches must not name Pedro or the product.
Your last message: at most 120 words: the idea, the colour logic, the best and the weakest icon, what failed on the way.
