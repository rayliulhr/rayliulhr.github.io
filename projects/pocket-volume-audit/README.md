# Can pocket size identify a lipid?

**[Try the interactive demo on Hugging Face](https://huggingface.co/spaces/rayliulhr/protein-evidence?project=pocket-volume-audit).** Compare observed and shuffled lipid volumes as you change the evidence required per protein. [Project entry on my website](https://hongruiliu.org/code.html#project-pocket-volume-audit)

A lipid can be small enough to fit many different proteins. How often would a simple size check still pass if we shuffled the lipid volumes?

In 756 published records from 35 human proteins, **700 records passed (92.6%)**. The average after shuffling within each screen was **91.3%**. That made me ask which proteins were driving the difference.

| What gets one vote? | Observed | Average after shuffling | Gap in percentage points |
| --- | ---: | ---: | ---: |
| Each of 756 records | 92.59% | 91.30% | +1.29 |
| Each of 35 proteins | 91.51% | 78.68% | +12.83 |
| Each of 479 records labeled novel in the paper | 88.31% | 88.93% | −0.62 |

## Is a 1.29 point gap unusual?

Yes, within this particular table and shuffle. The [exact distribution](distribution.csv) of passing counts has a central 95% range of **682 to 698**. The observed 700 is above it. But 308 rows would pass with **every** volume from their own screen. A shift in the overall count can coexist with little information about a particular partner.

For the 479 records the original authors labeled novel, the observed 423 falls inside the corresponding **421 to 431** range. That result leaves small differences unresolved. The cutoff came from the known rows, and we held it fixed throughout. The tail fractions describe the possible rearrangements of these selected records. They do not establish independent statistical significance.

[The calculation](distribution.py) sorts pockets by how many volumes they accept. The acceptable sets are nested. Counting ways to assign distinct volumes to a chosen set of passing rows, then correcting for permutations counted more than once, gives the full distribution for each screen. Combining the two gives the total. [Tests](test_distribution.py) check every nested pattern of up to five rows against direct enumeration.

## Why does counting by protein matter?

Four proteins account for 339 rows. Five proteins appear just once each. When every protein gets one vote, those five account for **8.88 of the 12.83 percentage points** with the original pool of volumes held fixed.

A second check removes all five proteins and rebuilds the pools. The gap falls to **4.66 points**. Removing any one protein at a time leaves a gap of 10.32 to 13.59 points. Looking at one influential protein at a time would have missed how much these five matter together.

I would use size as a first check on a proposed match. I'd want separate evidence before choosing one lipid over another.

## How the comparison works

The [original study](https://doi.org/10.1038/s41586-025-10040-y) shows the largest lipid-to-pocket volume ratio among known matches as a dashed line in Figure 1c. I used its rounded value, 0.425, as an inclusive upper limit. The authors supplied the measurements and annotations. The shuffling and weighting questions here are a separate exploratory reanalysis, developed with AI coding assistance.

1. Keep each protein, pocket volume and screen in place. Within each screen, every row can supply a lipid volume, including the row itself.
2. For each pocket, count the fraction of volumes that pass. Averaging those fractions gives the exact expected pass rate over all uniform permutations. No random seed is needed.
3. To give each recipient protein one vote, first average over its rows across screens. Keep the same row-weighted donor pools. For each subset, restrict both donors and recipients to that subset first.

The source table contains repeated proteins and lipids. Its rows are observations with no verified negative set. Shuffling can retain genuine matches. These percentages describe the size check alone and cannot estimate binding accuracy or the study's false discovery rate. The known rows informed the threshold.

[Full results](results.csv) cover six subsets and five cutoffs. Columns starting with balanced give each recipient protein one vote. The other_protein columns draw a volume from a different protein in the same screen. That separate calculation allows reuse. [Coverage checks](sensitivity.csv) and [influence checks](influence.txt) are exploratory. Drawing donor proteins uniformly within each screen and then drawing one of their rows changes the overall row gap to −1.12 points. The high background pass rate persists even as the small difference changes sign.

## Reproduce the numbers

Use Python 3.10 or newer in a fresh environment. The [original workbook](https://pmc-oa-opendata.s3.amazonaws.com/PMC12979188.1/41586_2025_10040_MOESM9_ESM.xlsx) is available from the public article archive. The script checks its SHA-256 digest, sheet name, columns and dimensions. This directory contains only code and aggregate results.

    python -m pip install openpyxl==3.1.5
    curl -fL https://pmc-oa-opendata.s3.amazonaws.com/PMC12979188.1/41586_2025_10040_MOESM9_ESM.xlsx -o source.xlsx
    python -m unittest -v
    python compare.py source.xlsx > check.csv
    python sensitivity.py source.xlsx > coverage.csv 2> influence-check.txt
    python distribution.py source.xlsx > exact.csv
    diff distribution.csv exact.csv
    diff results.csv check.csv
    diff sensitivity.csv coverage.csv
    diff influence.txt influence-check.txt

[Compare three structure searches](https://hongruiliu.org/code.html#structure-search) · [More research projects](https://hongruiliu.org/research.html)
