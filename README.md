# Hongrui Liu | 刘泓睿

[Website](https://hongruiliu.org/) &emsp; [Hugging Face](https://huggingface.co/rayliulhr) &emsp; [中文](https://hongruiliu.org/index-zh.html) &emsp; [GitHub profile](https://github.com/rayliulhr)

My website brings together my research, scientific software, [AI projects](https://hongruiliu.org/ai.html), interviews and [career notes](https://hongruiliu.org/notes.html). Use the globe in the navigation bar to switch among 16 language versions. Project names and paper links retain their original English labels.

Explore the [protein structure demos](https://huggingface.co/spaces/rayliulhr/protein-evidence) and [microscopy and light demos](https://huggingface.co/spaces/rayliulhr/microscopy-and-light) on Hugging Face.

The site runs on GitHub Pages. To preview a local copy, run `python3 -m http.server 8000` in this directory and open http://localhost:8000/.

## Images and data

The [clinical timeline](https://hongruiliu.org/ai.html#day10) compares an AI draft with a revision of the same fictional cases. The [business example](https://hongruiliu.org/about.html#investing) uses invented amounts to illustrate the difference between transaction volume and company revenue. The two new panel photos come from my conference archive. Please check permissions before reusing event photography.

The research page explains the question behind [our FUS and PAR preprint](https://doi.org/10.1101/2025.07.03.659157). The three stages illustrate a possible course of events. Colors, sizes, positions and timing are schematic.

The [interactive microscopy example](https://hongruiliu.org/code.html#microscopy) uses a separate public micrograph of CBM-ADF3-CBM spider silk protein droplets by Tunn et al., [Zenodo 8337749](https://doi.org/10.5281/zenodo.8337749), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The web version uses a JPEG, a scale bar and outlines computed for 18 settings with the same Otsu threshold method. The home page uses a cropped preview. See the [analysis version and measurements](https://github.com/rayliulhr/condensate-image-quant/tree/a59316bb6519641362cb80bdbd81207802ed575c/results/real_data). Changing the settings shows how sensitive the measurements are to analysis choices.

The ten career stories have a takeaway index and a printable edition. The AI timing example uses fictional subtitles and runs in the browser. The chromatography example uses simulated signals. The microphone illustration was generated with AI. The portraits, event and tennis photographs and podcast cover are personal or event materials. Please ask before reusing them.

## Protein structures and registry results

[Where predictions diverge](https://hongruiliu.org/ai.html#prediction-context) compares an isolated U1 fragment with 18 FUS-bound [6SNJ models](https://www.rcsb.org/structure/6SNJ), and switches to a threshold comparison across FUS, TDP-43 and hnRNPA1. [Data, analysis and checks](https://github.com/rayliulhr/fus-structure-atlas/tree/main/prediction-context). See [Jutzi et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC7733473/), [Conicella et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC5014597/) and [ViennaRNA](https://doi.org/10.1186/1748-7188-6-26). RNAfold and DR-BERT were run on [Neurosnap Inc. (2022)](https://neurosnap.ai/). These outputs, including derived tables and figures, are for academic use under the [Neurosnap terms](https://neurosnap.ai/terms). Any code license applies separately. Analysis, code and writing were AI-assisted.

[Compare FUS predictions](https://hongruiliu.org/ai.html#fus-scores) maps [AlphaFold DB v6](https://alphafold.ebi.ac.uk/entry/P35637) confidence (CC BY 4.0) and [DR-BERT](https://doi.org/10.1016/j.str.2024.04.010) scores from [Neurosnap](https://neurosnap.ai/service/DR-BERT) onto [6SNJ](https://www.rcsb.org/structure/6SNJ). The [131-position table](assets/fus48.csv) uses canonical FUS numbering verified by sequence alignment. Display orientation follows the existing 6SNJ viewer (286–368 fitted to model 1). The numerical Cα spread was calculated separately after an iterative fit of 285–371 to the mean structure. The comparison is illustrative and AI-assisted. It does not establish a physical boundary or measure dynamics.

The [structure viewer](https://hongruiliu.org/research.html#structures) shows the first deposited NMR model of [6SNJ](https://www.rcsb.org/structure/6SNJ), [4BS2](https://www.rcsb.org/structure/4BS2) and [5MPG](https://www.rcsb.org/structure/5MPG). The four views of each complex are PyMOL renderings. See the [coordinates, original papers and rendering script](https://github.com/rayliulhr/fus-structure-atlas/tree/main/illustrations). The [coverage analysis](https://github.com/rayliulhr/fus-structure-atlas) projects wwPDB coordinates onto UniProt sequences using PDBe-UniProt SIFTS. The last track summarizes AlphaFold DB v6 scores from Google DeepMind and EMBL-EBI, © 2021 DeepMind Technologies Limited, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Scores were thresholded at 70 and replotted as intervals. See the analysis for full attribution and sensitivity checks.

The [ALS reporting comparison](https://hongruiliu.org/code.html#als-trials) uses a December 2026 extract from ClinicalTrials.gov, U.S. National Library of Medicine. The [registry analysis](https://github.com/rayliulhr/als-trial-evidence) includes the query, eligibility rules, uncertainty checks and code. Both projects are independent, AI-assisted analyses of public data.


## Images and stories

The ribbon and surface views show the same experimental FUS and RNA coordinates, model 1 of 18 from [PDB 6SNJ](https://www.rcsb.org/structure/6SNJ), rendered with PyMOL. The bowhead whale is a natural history illustration made with generative AI. The FUS drawing uses schematic symbols. The [CoPIC diagrams](https://doi.org/10.1016/j.celrep.2021.109482) show recruitment, a screen of protein pairs and the published MDM2 and p53 inhibitor example. Screening compound libraries is a prospective use. Switch between A, B and both channels. The DNA diagram shows one possible accurate repair beside the [bowhead whale study](https://doi.org/10.1038/s41586-025-09694-5). The C9orf72 plate shows the connectivity of poly(Gly-Ala), one [example of a dipeptide repeat](https://pubmed.ncbi.nlm.nih.gov/26769963/). The bracket marks the repeating unit. Hongrui Liu's AI-assisted day 10 graphic uses fictional cases. It is separate from the day 84 oncology analysis.

The first home card links to the FUS and PAR preprint with Hongrui Liu as first author. The second credits Tunn et al. for the microscopy image. The third links to the structural coordinates.

The original anatomy drawing follows the disease descriptions in [GeneReviews](https://www.ncbi.nlm.nih.gov/books/NBK268647/). The PARP14 sequence shows interferon signaling, the contents of p62 bodies and fluorescence recovery, discussed in [our interferon study](https://doi.org/10.1038/s44318-025-00421-4). Dot counts and timing are schematic.

The [two interview excerpts](https://hongruiliu.org/stories.html#episode) use the original recordings of [Lauren Blake's episode](https://www.youtube.com/watch?v=nlEPrfO-VME). Both include captions and transcripts. The mentoring stories paraphrase feedback in Hongrui's own words.

The event photographs come from personal and event archives. The career stories paraphrase conversations and omit identifying details.

## Motion and controls

The [FUS and RNA viewer](https://hongruiliu.org/ai.html#function) changes the viewing angle around a single deposited NMR model, [6SNJ](https://www.rcsb.org/structure/6SNJ), model 1. PyMOL renders the ribbon and surface at matching angles. Drag, use the slider, or let the view rotate. The images show a change of viewpoint only. The short silent home preview uses the same surface. A lower bandwidth set offers 12 views. The [assembly illustration](https://hongruiliu.org/research.html#mechanism) interpolates the original explanatory drawings. Its positions and timing are schematic. The microscopy reveal uses the existing measured contours.

The appearance menu next to the language selector offers light, dark and device settings. The browser remembers the choice across pages and languages. Printed pages use light backgrounds.

Event photos open in a gallery. Use the arrows, swipe, or press Escape to close. The site respects the device setting for reduced motion. The static illustrations and text remain available without playback.

On the home page, scrolling advances a schematic of FUS assembly. Pause to study a stage. The sequence restarts after a fade. The timing is illustrative. Offscreen sequences pause, and the reduced motion setting keeps the static controls available.
