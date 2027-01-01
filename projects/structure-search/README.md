# What did the longest list miss?

[Try the three selection rules](https://hongruiliu.org/code.html#structure-search) · [中文互动图](https://hongruiliu.org/code-zh.html#structure-search) · [Counts](counts.csv) · [Python check](check.py)

**[Try the interactive demo on Hugging Face](https://huggingface.co/spaces/rayliulhr/protein-evidence?project=structure-search).** Change the shortlist size and see which of three known examples each search recovers.

I wanted to know whether changing the structure used to start a search would change which proteins I would choose to study. I proposed two alternatives to the starting point in a [published plant study by Li and colleagues](https://doi.org/10.15302/vita.2026.10.0078). The three proteins that the authors tested experimentally gave me a small reference set.

The same **110,382 plant protein models** were searched three times. The longest list contained 55 hits and missed every reference protein. Another list contained 52 hits and recovered all three.

## What if I can only inspect 20 models?

| Search | Models passing the fixed cutoff | Examples in that list | Examples in the top 20 | Examples in the top 50 |
|:--|--:|--:|:--|:--|
| A | 0 | 0 of 3 | 1 and 2 | All three |
| B | 52 | 3 of 3 | 2 and 3 | All three |
| C | 55 | 0 of 3 | None | None |

A and B both recovered two examples in the top 20. Only one of them was the same protein. At 50, both found all three. So I would first decide how many results I could review, then ask which known cases I would miss at that limit.

A fixed cutoff can return any number of models. A fixed list length takes the highest-ranked models regardless of that cutoff. The two rules apply separately to the same search results. A's top 50 can contain all three examples even though none of its models passed the fixed cutoff.

## What the numbers measure

- A is the starting structure used as a reference for this comparison. B and C are the alternatives. The letters and example numbers stay fixed across views. Each dot in the website's last column corresponds to one example, in order from left to right.
- The model collection used existing [AlphaFold DB](https://alphafold.ebi.ac.uk/) v4 entries for Arabidopsis (27,434), rice (43,649) and maize (39,299). The three searches produced 331,146 query–model comparisons.
- This retrospective [Foldseek](https://doi.org/10.1038/s41587-023-01773-0) analysis used a common score and query-coverage filter. It differs from the original study's DALI analysis. No tie involving a reference spanned either rank boundary.
- Three published examples can illustrate sensitivity to a search rule. They cannot establish the accuracy of a method across a proteome. Other hits have unknown status in this check. The experiments were done by the original authors.

## Check the summary

Download [counts.csv](counts.csv) and [check.py](check.py) into one directory. Run `python3 check.py` with Python 3.9 or later. No packages or network access are required. Each row contains a list length and three membership flags. The script checks the rows, counts the recovered examples and compares the two top-20 sets.

This is a public summary of the comparison. The script recomputes the table from nine summary rows. It cannot recreate the underlying structure search. Query labels and example numbers keep the focus on how selection changes the result.

I proposed the comparison and the alternative starting structures. AI coding assistants helped run the analysis, check the counts and build the visualization.

## Related questions

- [Human lipid pockets](../pocket-volume-audit/) · How often does a size check still pass after the lipid volumes are shuffled?
- [Disorder Coverage Audit](https://github.com/rayliulhr/disorder-coverage-audit/tree/main/comparison) · What changes if a model sees more sequence around the same residue?
- [FUS Structure Atlas](https://github.com/rayliulhr/fus-structure-atlas) · How many experimentally observed positions would a confidence filter remove?
- [Ensemble Sketch](https://github.com/rayliulhr/ensemble-sketch) · Does choosing three structures exaggerate the difference between two conditions?
