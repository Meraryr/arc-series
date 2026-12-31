# Verification scope

These checks cover the public presentation, disclosed arithmetic and illustrative models. They do not independently reproduce ARC V9.2 or establish a proposed biological mechanism.

## Reading the evidence

**Published results** and **reported observations** retain their source context. **Live calculations** evaluate disclosed relationships using the selected inputs. A **teaching model** supplies an explicit example. A **conceptual visualization** represents a structure or relationship. A **prospective test** describes an observation that could distinguish hypotheses.

## Numerical checkpoints

The following benchmarks summarize the publication reviews. The Paper II checks were also run directly against the public JavaScript for this documentation revision.

| Paper | Check and interpretation |
| --- | --- |
| [I](../arc-operator/) | The recorded 3 × 3 Jacobi comparison with NumPy covered 66 slider settings and three edge cases. Maximum absolute eigenvalue error was 6.66 × 10⁻¹⁶. The largest absolute eigenpair residual entry was 7.16 × 10⁻¹⁴. At equal dispersion, doubling length takes 42 Hz to 10.5 Hz. Keep the 40–50 Hz published peaks distinct from the 25–50 Hz interval in Proposition 5. |
| [II](../tripartite-constraint/) | In the teaching model, K = 0.62 and ε = 0.15 admit 30–70 Hz. For (β, b) = (0, 0) the intersection has dimension one. (0.4, 0.16) yields a point at w = 0.4 and (0, 0.16) is incompatible. At α = 0.5 and ε = 0.15 the peaks tie at 38 and 62 Hz. A descent target of 1.3 has constrained optimum (1, 0.25). |
| [III](../mitochondrial-encoding/) | At 1,875 bp the signed offsets from the nearest multiples of 312, 625 and 938 bp are +3, 0 and −1 bp. The reported leading eigenvalue of 4.370 accounts for 87.4% of the correlation trace of 5. This fraction measures correlation structure. |
| [IV](../mav-architecture/) | The 13 published association rows are separate from 15 author-encoded entries. For one odds-ratio pair, ln(1.95 / 1.30) ≈ 0.405. The 42 Hz input is author-derived context. Its assigned 0.001 field provides no experimental significance estimate. The reported fused THRESHOLD result has 35 bridges, dimension 9 and concentration 0.277. The geometry illustrates the result without specifying bridge endpoints. |
| [IV-B](../transition-dynamics/) | Under the ideal reciprocal variance model, 64 units give relative variance 1/64 and relative standard deviation 1/8. The accessibility and falsification examples are prospective. |

## Source fidelity and browser coverage

- The five citation titles, years and DOIs were checked against public DataCite metadata. [Citation notes](CITATION.md) document the author spelling. The instrument scripts, published figures and social cards remain unchanged from [the published baseline](https://github.com/Meraryr/arc-series/commit/d7ba446).
- Local Chromium and WebKit checks cover the Hub and five papers at 320, 390 and 1360 CSS pixels with reduced motion. They check initial White under a dark system preference, both appearance actions, the navigation drawer, internal anchors, KaTeX errors and horizontal page overflow.
- At 390 pixels the checks also reload after choosing Obsidian and change one enabled range control per instrument. The expected response is a changed readout in each of 21 sections. This smoke test does not cover every parameter combination.
- To check long equations, scroll the equation container to its right edge. The document should stay within the viewport. In Paper II the bandwidth expression uses a scrollable parent around the typeset math.

## Outstanding checks

Physical iPhone Safari and Android Chrome checks remain open for this revision, including native swipe, rotation and sustained animation performance. A complete keyboard and magnification review, VoiceOver, TalkBack and formal contrast and accessibility audits are also outstanding. Browser emulation alone cannot establish accessibility conformance.

## v1.1.0 typography verification

The visual regression covered six routes in Chromium and WebKit at 320, 390 and 1360 CSS pixels, in White and Obsidian, with reduced motion. All 72 combinations loaded Space Grotesk Medium and Space Mono, reported upright title accents and had no recorded request failures, external font calls, browser errors, KaTeX errors or horizontal page overflow. The width check on selected headings, labels, buttons and outputs identified two pre-existing visually hidden Paper IV status elements. Their accessible presentation is unchanged.

Chromium at 390px compared initial and adjusted share parameters against v1.0.0 for 23 controls across the 21 principal instruments and two supporting views. The first range in each panel was set to 62% of its span with native rounding. Papers I and II also used 31% for supplementary readout comparisons. The recorded values matched. One share state per paper was reopened with a simulated clipboard. Keyboard checks opened the menus and switched appearance. The Hub retained Obsidian on reload and respected a direct White link. Each paper's guide was started. At 320px all five papers drew Canvas labels in Space Mono and the Paper II gap history SVG used the same stack. Wide equations in the sampled scroll containers retained local scrolling.

The six HTML documents match the v1.0.0 baseline byte for byte after removing the single new stylesheet link. This preserves the text, equations, citations and DOI destinations. The original figure assets and KaTeX distribution are unchanged. The comparison checks link preservation, without testing external resolver availability.

These browser checks do not cover every animation frame, input combination, glyph fallback, clipping condition or guide sequence. Physical iPhone and Android checks, assistive technology testing, platform banner cropping and native clipboard permissions remain open.
