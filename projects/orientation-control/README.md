# When does a right angle help?

**[Try the interactive demo on Hugging Face](https://huggingface.co/spaces/rayliulhr/microscopy-and-light?project=orientation-control).** Change the spacing and shape of two ellipses to see when a right angle reduces overlap.

A numerical demonstration of how changing the spacing can reverse a comparison, even when the shape stays fixed. Open the [interactive example](https://hongruiliu.org/code.html#orientation-control) or the [full version](https://hongruiliu.org/projects/orientation-control/). To run it locally, open index.html. It works offline. The illustration uses synthetic ellipses and arbitrary units.

| Square side length | Parallel | Center turned 90° |
|---|---:|---:|
| 3.50 | 58 | 0 |
| 3.60 | 90 | 298 |
| 4.30 | 360 | 360 |

Each number counts how many of 360 initial orientations avoid overlap, in steps of half a degree over a half turn. Each ellipse has semiaxes 1.5 and 1 in this table. Both orientations turn together. At the smallest spacing, a few parallel orientations fit while every crossed pair overlaps. Increasing the side length by about 2.86% allows many more crossed orientations. At the largest spacing, every sampled angle fits.

## Why the ranking flips

The ray from a corner to the center makes a 45° angle with the square sides. A parallel pair whose major axes follow the square sides just fits on the two diagonals when the side length is 4ab / √(a²+b²), for semiaxes a and b, provided the axial neighbors also fit. For a = 1.5 and b = 1, the diagonal threshold is about 3.328. The axial threshold is 3. A crossed pair needs at least √2(a+b), about 3.536, with one major axis along the diagonal. At √(4(a²+b²)), about 3.606, a crossed pair fits at every orientation. The parallel case still has a worst-case diagonal requirement of 2√2a, about 4.243. That gap in the worst cases is why a small increase can reverse the counts.

## Computation

The boundary of the sum of two centered ellipses gives the displacement at tangency. For a unit normal (c, s) the support point of an axis-aligned ellipse is (a²c, b²s) / √(a²c²+b²s²). A 90° turn interchanges the two semiaxes. Add both points and find the normal giving a sum along the desired displacement by bisection. For parallel shapes the result reduces to twice the single-ellipse radial distance.

The square repeats in two directions. Check both axial neighbors and both diagonal axes. All remaining neighbors are at least √2 times the side length away. A necessary condition for two shapes at half a diagonal to fit is a side length of at least 2√2b, since each encloses a disk of radius b. For a/b ≤ 2 this already keeps every more distant neighbor at least 2a away. Boundary contact counts as a fit.

## Reproduce

Use Python 3.9 or newer with the standard library.

```
python3 -m unittest -v
python3 geometry.py > regenerated.csv
diff examples.csv regenerated.csv
```

[The tests](test_geometry.py) include circles, symmetry, known analytic cases and a separate numerical check using supporting half-planes. [The table](examples.csv) covers five aspect ratios at 63 spacings. The web version computes its own results. This illustrative model does not estimate interaction energy or the probability of observing an orientation.

Prepared with AI assistance for Hongrui Liu's quantitative research portfolio.
