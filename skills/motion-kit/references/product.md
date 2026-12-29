# A physical product, and only shop photographs

Read this when the hero is a thing that is sold (a sandal, a bottle, a chair) and the user has no 3D file. Between "a photograph from the shop" and "a thing with light on it" lies measuring. Kit: `kit/solid.ts` and `scripts/trace.py`; example: `evals/films/havaianas`.
First the usual question: does the idea need 3D? The drawn route is compared here too (`drawn.md` § A thing that is sold, drawn: a pen whose whole story is a line scored 9 with no 3D at all).

**A shop photograph is measured, never shown**, unless the user supplies it for that. It belongs to the shop, its light is not the film's, and it cannot turn.

1. **Collect** from above, from the side, and a macro. Write down the real sizes (length, thickness: the shop gives them) and choose a unit (1 unit = 2.7 cm made a sandal 10 long).
2. **Trace** the views that are straight: `python scripts/trace.py sole.jpg --long 10` gives the outline for `slab`, proportions and colours. Look at `…-traced.png`: a shadow of the shop can join the outline.
3. **Build in layers of matter.** `slab(outline, y0, y1, edge)` for each layer (two colours of rubber are two slabs), `ribbon(path, {width, thick, roll})` for straps and handles. The edge is never sharp: its radius carries the highlight.
4. **Find the one detail that is only this product's** (the rice-grain relief of the sole, the stitches of the strap) and give it a real relief with `normals`. The macro lives on it. Without it the thing is a toy.
5. **Repeat it.** `field(geometry, material, n, place)`: a beach of a hundred, never on a grid, never quite straight, neighbours in other colours. In a fixed place of its own the hero stands alone, and that place stays bare in every shot.
6. **The ground is a matter too.** For large surfaces use `heights` (sand, plaster, snow), because `noise` shows its squares there. Sand also wants a real relief of the mesh, loose grains near the lens, and things people left: prints, shells.
7. **Daylight.** One sun, low, from the side; a sky that fades to pale at the horizon and fog of that colour; the shade of something never seen (a palm, `colorWrite: false`) on large empty surfaces. The sun may move between shots, its side may not.
8. **What it does is what it is for.** A sandal leaps and turns to show the colour underneath. A product that only rotates is a catalogue.

Check the finished thing against the photograph once, side by side: proportions first, then colour in light and in shade. Say in the hand-off that the model was built from photographs and what in it is approximate.
