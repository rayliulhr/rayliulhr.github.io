# One frame, two histories

[Interactive figure](https://hongruiliu.org/ai.html#light-histories) · [Results](results.json) · [Reproduce](study.py)

**[Try the interactive demo on Hugging Face](https://huggingface.co/spaces/rayliulhr/microscopy-and-light?project=light-histories).** Choose which frames to show a classifier and see when it can distinguish two simulated light histories.

A protein can have more than one optical behavior. [EosFP](https://pmc.ncbi.nlm.nih.gov/articles/PMC528746/) can change color. [Dronpa](https://pmc.ncbi.nlm.nih.gov/articles/PMC1941826/) can switch reversibly between bright and dark states. The structures help interpret these observations. [Engineered IrisFP](https://pubmed.ncbi.nlm.nih.gov/19017808/) already combines switching and conversion. A label that records just one property can miss another.

## What could an observer miss?

Consider an optical record with four frames and two color channels. In one history the green signal fades, returns briefly, then fades again. In the other it stays dim. Both have a small red background. Could a classifier tell which history occurred if only a summary survives?

This is a deliberately paired counterexample. Each simulated pair shares exact noisy observations outside the third frame. Every deterministic classifier using only those shared observations must make the same prediction twice, once right and once wrong. The 50% result is an identity for balanced pairs. It says nothing about the prevalence of switching in nature. The interesting comparison is how much of the missing information survives noise when frame three is retained.

Run `python3 study.py --check` with Python 3.11 or newer. No downloads or packages. A nearest-centroid classifier learns two mean traces on 500 synthetic pairs, then scores 1,000 fresh pairs per noise level. Noise is additive Gaussian in arbitrary intensity units. Brightness varies by pair. Noise levels share a random seed to make the comparison paired. The webpage shows the noiseless paths at unit brightness. See the integer counts in results.json. For a similarly sized change occurring outside the recorded window even the full record could miss it.

## Where discovery meets design

A useful optical label might preserve a readable color record of a past event while a separate brightness change can be read repeatedly. The scientifically interesting property is whether the record survives repeated reading. IrisFP already has two behaviors. Their mere coexistence cannot establish independent readout. That claim would require measured histories and uncertainty about signal loss. The simulation isolates one ambiguity in reading a signal. It contains no measured protein traces, new biological findings, structure predictor or designed molecule.

Created with OpenAI Codex for Hongrui Liu's portfolio. The cases above are published examples. The paired demonstration and its numerical results are new to this project. No priority claim.

## Does the model recognize a return of light, or just a bright frame at a fixed time?

Run `python3 -B timing.py --check`. This separate five-frame test adds a dim frame after the first observation, shared by each pair. Both classifiers learn on the same fixed histories. In the second test frames three and four exchange places in a random half of the pairs. It is the same noisy record in a different order. A second classifier sees only the brighter of the two middle green readings. Its score must stay unchanged under this swap. The full classifier can lose accuracy even though it has access to more information. See [the paired comparison](timing.json).

This is a test of sensitivity to frame position. The extra dim frame ensures that either peak follows a dim interval. A high peak alone cannot prove that light returned after dimming. A real optical record could also change through motion, bleaching or background. This exercise does not assign a biological cause to a light trace.

## A discovery question behind the example

What else can an already named protein do? My work with fluorescence in CoPIC makes this question tangible. A camera reports light. A scientist wants to know which molecular behavior produced it. Those questions come apart when two different histories give the same picture.

| Published observation | What a single label leaves out |
| --- | --- |
| [EosFP changes color](https://pmc.ncbi.nlm.nih.gov/articles/PMC528746/) | Calling it photoconvertible leaves open whether a signal can also disappear and return. |
| [Dronpa has structurally characterized switching states](https://pmc.ncbi.nlm.nih.gov/articles/PMC1941826/) | A structure captures a state. It does not by itself report how often a transition occurs. |
| [IrisFP combines both behaviors](https://pubmed.ncbi.nlm.nih.gov/19017808/) | Two behaviors in one protein do not guarantee two independent records. |
| [Further work on the EosFP family](https://pubmed.ncbi.nlm.nih.gov/40085482/) | The same family can populate different light-dependent states. A single family annotation misses that diversity. |

### What is original here?

These protein observations belong to the cited researchers. This project asks how easily an extra behavior could disappear from a simplified record. Its contribution is a reproducible paired example, a proof for the uninformative views and a second test that separates sensitivity to brightness from sensitivity to timing. The classifier and the underlying optical phenomena are established ideas.

At noise 0.12, the full four-frame model classified 1,860 of 2,000 records correctly. In the separate five-frame comparison, shifting the flash reduced the full model's score by 22.2 percentage points. The peak model scored 1,835 of 2,000 in both versions because swapping the two values leaves their maximum unchanged. This invariance comes from the summary statistic. It does not show that the simpler model will work better on measured data.

### Scientific significance and feasibility

A missing observation can look like an absent function. That matters when judging a structure-based claim about a second behavior. A clear design goal would be an optical label whose stored color remains readable through repeated changes in brightness. The useful quantity would be the reliability of the earlier record after later readings. Two visible colors alone would say little about that reliability.

The observation problem is tractable on a laptop. The molecular question remains open here. It would need independent physical evidence of record retention and comparable measurements across states. This repository contains neither a newly discovered protein function nor an AI-designed protein. Its synthetic classifier does not use atomic coordinates. There is no claim that the proposed optical property is unprecedented.
