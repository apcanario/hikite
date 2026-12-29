# Freight

**Idea.** One blunt object, seen from the front, bolted together from thick slabs. The thing has one colour, the part that works on it has another. The outline is black, the shadow is concrete.

**Colour.** Eight hues in a ring. Each app takes the next ordered pair; neighbours never meet. 40 pairs, no choice to make.

**Dark ground.** A black outline vanishes there. So it becomes a gap, and the grey shadow closes the form. Both modes use the same colours.

**Looked at** (search summaries, not the full pages or standards)
- [Neobrutalism, NN/g](https://www.nngroup.com/articles/neobrutalism/) and [Gumroad's design system](https://gumroad.com/blog/behind-gumroads-new-design-system): flat colour, heavy border, a small set of fixed parts.
- [ISO 780, shipping marks](https://www.iso.org/standard/59933.html): one mark, one message, plain enough to stencil.
- [ISO 3864, safety signs](https://en.wikipedia.org/wiki/ISO_3864): colours come as fixed pairs, with black.
- [neobrutalism.dev](https://neobrutalism.dev/docs/styling): it keeps black borders in dark. That showed the problem to solve.

**What it cannot do.** It cannot be quiet: thirty together are loud. It cannot show anything that needs a curve. Colour does not say what kind of app it is. At 16 px small marks close up. With many small marks it turns into pixel art; large slabs prevent that.

**Best:** pictures, editor, book. **Weakest:** escape. The way out at the end of a corridor needs its name.

`python3 make.py` draws all; `python3 make.py next` gives the next pair.
