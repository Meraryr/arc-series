<a href="https://meraryr.github.io/arc-series/"><picture><source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="docs/artwork/compact-dark.jpg"><source media="(max-width: 600px)" srcset="docs/artwork/compact-light.jpg"><source media="(prefers-color-scheme: dark)" srcset="docs/artwork/hub-dark.jpg"><img src="docs/artwork/hub-light.jpg" width="100%" alt="The ARC Series · Cross-Scale Regime Architecture · Merary Rodríguez · More Human Than Human Project. Five interwoven strands represent the five publications."></picture></a>

# The ARC Series

**[Enter the interactive collection](https://meraryr.github.io/arc-series/)** · [Run locally](#run-locally) · [Verification](docs/VERIFICATION.md) · [Citation](docs/CITATION.md)

How do local interactions shape collective behavior? Five interactive scientific monographs follow that question from spectral classification to the conditions under which a biological system might change state.

**Classification → Constraints → Encoding → Integration → Accessibility**

The Adaptive Regime Classifier composes three operations. **ℛ** constructs a relation matrix, **𝒮** extracts its spectral structure and **𝒢** assigns a regime.

> **𝒜 = 𝒢 ∘ 𝒮 ∘ ℛ**

The collection pairs the papers with 21 instruments. Move a constraint boundary, inspect a mode or compare two response times. Each instrument identifies the evidence behind its display so readers can tell what changes with their inputs and what the paper reports.

## Interactive monographs

### [Paper I · ARC Spectral Operator](https://meraryr.github.io/arc-series/arc-operator/)

<a href="https://meraryr.github.io/arc-series/arc-operator/"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/artwork/i-dark.jpg"><img src="docs/artwork/i-light.jpg" width="100%" alt="Classification · a curved spectral field and operator axes"></picture></a>

**How can a relation matrix distinguish localized and propagating modes?** Inspect a symmetric matrix and its eigenvectors, then compare linear and quadratic dispersion. With equal dispersion constants, doubling the length divides the frequency by four.

[Explore Paper I](https://meraryr.github.io/arc-series/arc-operator/) · [Zenodo · 10.5281/zenodo.19079394](https://doi.org/10.5281/zenodo.19079394)

### [Paper II · Tripartite Constraint Architecture](https://meraryr.github.io/arc-series/tripartite-constraint/)

<a href="https://meraryr.github.io/arc-series/tripartite-constraint/"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/artwork/ii-dark.jpg"><img src="docs/artwork/ii-light.jpg" width="100%" alt="Constraints · three intersecting constraint families"></picture></a>

**What remains accessible when three constraints act together?** Intersect structural, spectral and scaling conditions. Vary their independence to see a feasible curve collapse to a point, then follow projected descent along a boundary.

[Explore Paper II](https://meraryr.github.io/arc-series/tripartite-constraint/) · [Zenodo · 10.5281/zenodo.19631245](https://doi.org/10.5281/zenodo.19631245)

### [Paper III · Mitochondrial Spectral Encoding](https://meraryr.github.io/arc-series/mitochondrial-encoding/)

<a href="https://meraryr.github.io/arc-series/mitochondrial-encoding/"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/artwork/iii-dark.jpg"><img src="docs/artwork/iii-light.jpg" width="100%" alt="Encoding · a curved mitochondrial envelope with folded inner membrane"></picture></a>

**Can periodicities at different biological scales support a shared frequency band?** Compare genome periods, a kinetic window and collective modes. The rotating cristae model provides anatomical context for the proposed encoding mechanism.

[Explore Paper III](https://meraryr.github.io/arc-series/mitochondrial-encoding/) · [Zenodo · 10.5281/zenodo.19663793](https://doi.org/10.5281/zenodo.19663793)

### [Paper IV · Cross-Scale Regime Architecture](https://meraryr.github.io/arc-series/mav-architecture/)

<a href="https://meraryr.github.io/arc-series/mav-architecture/"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/artwork/iv-dark.jpg"><img src="docs/artwork/iv-light.jpg" width="100%" alt="Integration · three closed structures and a propagating strand"></picture></a>

**How do three BOUND classifications and one FREE classification relate to the fused result?** Compare published host–microbiome associations across cohorts. Explore the reported THRESHOLD classification of the encoded findings and the role assigned to Lachnospiraceae in the analysis.

[Explore Paper IV](https://meraryr.github.io/arc-series/mav-architecture/) · [Zenodo · 10.5281/zenodo.20128668](https://doi.org/10.5281/zenodo.20128668)

### [Paper IV-B · Cross-Scale Transition Dynamics](https://meraryr.github.io/arc-series/transition-dynamics/)

<a href="https://meraryr.github.io/arc-series/transition-dynamics/"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/artwork/iv-b-dark.jpg"><img src="docs/artwork/iv-b-light.jpg" width="100%" alt="Accessibility · coupled response surfaces"></picture></a>

**When can the same input lead to different outcomes?** This extension of Paper IV varies the receiving state, coupling and response time. Compare accessible sets and examine prospective tests that could challenge the transition hypothesis.

[Explore Paper IV-B](https://meraryr.github.io/arc-series/transition-dynamics/) · [Zenodo · 10.5281/zenodo.23021634](https://doi.org/10.5281/zenodo.23021634)

## Inside the instruments

- **Calculate.** Diagonalize a teaching matrix numerically, move a feasible boundary or inspect how frequency offsets accumulate phase differences.
- **Explore.** Rotate a centerpiece by touch or mouse. Pause autonomous motion, use *Explore the Finding* for a guided sequence, or inspect a figure’s equations alongside its readouts.
- **Compare.** Select a variant to trace its links to traits. The fusion view illustrates reported network properties without reconstructing unpublished bridge endpoints.
- **Return.** Copy a configured instrument link. White opens by default and an explicit Obsidian choice persists when browser storage is available.

[Instrument index and architecture](docs/ARCHITECTURE.md) · [Benchmarks and evidence](docs/VERIFICATION.md) · [Version history](CHANGELOG.md)

## Run locally

From the repository root, start a static server with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local Hub](http://127.0.0.1:8000/). HTML, CSS, JavaScript, Canvas and locally hosted KaTeX require no build step.

## Research and rights

[© 2025–2026 Merary Rodríguez · More Human Than Human Project](COPYRIGHT.md)

The public site implements interactive explanations and disclosed calculations. The ARC, ARK and BrainChain Core research implementations remain proprietary. No additional reuse license is granted for original material. Consult the linked records for manuscript terms and the [third-party notices](THIRD_PARTY_NOTICES.md) for KaTeX and its fonts.
