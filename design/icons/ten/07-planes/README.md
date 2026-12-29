# Planes

Small constructions of slabs on a cubic grid: one projection, three flat tones, no lines.

**Why this projection.** Plan oblique at 45 degrees, not isometric. The plan stays a true square, so signs cut into a sheet are not squashed. An L becomes a check or an arrowhead, half a square becomes an upright play sign. Every edge is upright or at 45 degrees. One cube is 2 px at 24 px.

**Looked at** (search summaries, not full pages)
- [Van Doesburg, Contra-Construction](https://www.moma.org/collection/works/232): colour builds, and there is no front.
- [Albers, Structural Constellation](https://museothyssen.org/en/node/17006): few parallel edges give several readings. Escape uses it: its pit is deeper than its slab.
- [Hejduk's axonometrics](https://drawingmatter.org/john-hejduks-axonometric-degree-zero/): choose the projection that keeps the plan true.
- [Streamline, 16 px icons](https://design.streamlinehq.com/16x16-icons): fine detail blurs, so start from the small grid.

**Cannot do**
- Circles, people, faces, soft things.
- A plus: flat, it turns into an X. Create is a piece that goes into its place.
- Very different outlines: some flat signs share the diamond. Pictures and escape are the closest pair.
- More than eight types by colour.
- 16 px for icons with many parts (sound, translate).

**Best:** pdf, pictures, archives. **Weakest:** translate (two sheets that bend into another plane; nobody will guess it). Record and compress also need their word.

`python3 make.py` draws everything and needs shapely. One line is one icon.
