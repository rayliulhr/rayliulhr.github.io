# From fold to fluorescence

[Explore the comparison](https://hongruiliu.org/ai.html#protein-design) · [中文](https://hongruiliu.org/ai-zh.html#protein-design) · [Measurements](measurements.csv) · [Results](results.csv)

**[Try the interactive demo on Hugging Face](https://huggingface.co/spaces/rayliulhr/microscopy-and-light?project=fold-to-fluorescence).** Select a fluorescent protein variant to see how extinction coefficient and quantum yield combine to determine brightness.

When I worked on CoPIC, fluorescence was how we saw protein interactions. That experience led me to a question about AI protein design. When a redesigned fluorescent protein keeps its brightness, what else has stayed the same?

## One number hides two changes

In a [ProteinMPNN study, Table 1](https://doi.org/10.1002/pro.4958), the reference and NeuroFbFP_C both have a reported molecular brightness of 5,200 M⁻¹ cm⁻¹. C has a 12.4% lower extinction coefficient and a 14.7% higher fluorescence quantum yield. It absorbs less strongly at its absorption maximum and emits more photons per photon absorbed.

| Protein | Extinction coefficient | Quantum yield | Reported brightness | Product of printed inputs |
|---|---:|---:|---:|---:|
| CagFbFP | 15,300 | 0.34 | 5,200 | 5,202 |
| NeuroFbFP_A | 13,800 | 0.39 | 5,400 | 5,382 |
| NeuroFbFP_B | 14,300 | 0.40 | 5,700 | 5,720 |
| NeuroFbFP_C | 13,400 | 0.39 | 5,200 | 5,226 |

Extinction coefficient and both brightness columns use M⁻¹ cm⁻¹. Yield is dimensionless. The percentages multiply as ratios. Adding them would overstate the net change.

## How much do the two terms offset?

Write brightness as εΦ. Relative to the reference, the exact change in the product is Δε × mean(Φ) + ΔΦ × mean(ε), taking each mean over the pair. This averages the two possible orders of changing the factors. For C the terms are −693.5 and +717.5, leaving just +24 in the printed-input calculation. This accounting identity cannot assign a molecular cause.

Could the printed precision matter? Assuming rounding to the nearest 100 for ε and 0.01 for Φ, the possible products span 5,108.75 to 5,295.75 for the reference and 5,139.75 to 5,312.75 for C. The intervals overlap. These are rounding bounds only. The four summary rows cannot establish statistical equivalence or predict image intensity in cells. Protein abundance, illumination and detection also affect the signal.

## What the structure tells us

The study used a known flavin-binding scaffold ([6RHF](https://www.rcsb.org/structure/6RHF)) in its design work. The structure anchors the question. The optical measurements answer it. Equal brightness alone cannot establish that two structures are identical.

A separate [β-barrel study by Dou et al., Fig. 3c and Supplementary Table 3](https://doi.org/10.1038/s41586-018-0509-0) illustrates the distinction. Of 56 initial designs, 38 expressed well and were soluble, and 20 were monomeric with β-sheet structure. For one design, b10, the measured backbone was within 0.57 Å RMSD of the model. That number describes one structural comparison. It says nothing quantitative about the brightness of the four proteins above. The two studies are kept separate.

## Reproduce

Run `python3 analyze.py --check` inside this directory with Python 3.9 or later. Run `python3 analyze.py` to regenerate results.csv. No downloads or packages are needed. The script checks row identity, physical ranges, the additive identity, consistency with the stated rounding scenario and agreement with the saved output. Residual means product minus reported brightness. Percentages use the printed reference inputs. The website compares the **reported** brightness values.

Hongrui Liu · AI-assisted secondary analysis and interactive visualization. The [original authors](https://pmc.ncbi.nlm.nih.gov/articles/PMC10949330/) performed the protein design and measurements. This project uses only their published summary values. [CoPIC background](https://doi.org/10.1016/j.celrep.2021.109482).
