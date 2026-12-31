# How the observatory works

The [Hub](../index.html) connects five standalone publications. Each directory serves an `index.html` with its own narrative, citations, controls and figure references. Pages load static files directly. A browser with JavaScript, Canvas 2D and local font support runs the instruments. Python 3 is one option for [serving the files](../README.md#run-locally).

## Instrument index

The count follows the numbered research links in each publication. Hero models, equation inspectors and the Hub sit outside the 21.

| Publication | Main instruments | Implementation in [assets/js](../assets/js/) |
| --- | --- | --- |
| [I](../arc-operator/) | Operator geometry · Dispersion crossover · Spectral landscape · Scale bridge | `paper-i-visuals.js` |
| [II](../tripartite-constraint/) | Admissible states · Constraint rank · Spectral migration · Projected descent | `tripartite-math.js` contains the teaching functions. `tripartite-geometry.js` and `tripartite-instruments.js` draw and bind the views. |
| [III](../mitochondrial-encoding/) | Genome periods · Kinetic window · Collective mode · Domain length · Frequency offsets | `mitochondrial.js` |
| [IV](../mav-architecture/) | Variant atlas · Biobank pairs · Regime architecture · Fusion cascade | `mav.js` |
| [IV-B](../transition-dynamics/) | Readout clocks · Collective variance · Target tracking · Accessible sets | `transitions.js` |

## From control to readout

- **View.** `hub-visuals.js` draws the five strands. Paper scripts project their own geometry onto Canvas. `spectral-ink.js` supplies shared stroke detail. Animation frames change the view over time. Rotating the mitochondrial model moves the folds with the envelope.
- **State.** `monograph-shell.js` handles shared navigation. `publication.js` supports instrument controls, inspectors and URL parameters. A copied link carries an instrument identifier, configuration and section anchor. `finding.js` coordinates guided steps and `touch-feedback.js` supports touch interaction.
- **Mathematics.** Inspect a numbered equation or select a figure component. `figure-inspector.js` and `figure-equations.js` connect figure views to their mathematical explanations. [KaTeX 0.16.11](../assets/vendor/katex/) typesets the notation locally. Paper scripts perform the numerical calculations.
- **Appearance.** The initial HTML selects White. `appearance.js` reads the collection preference, maps Canvas ink and updates the action label. [Stylesheets](../assets/css/) define page and theme presentation. A link with `?theme=light` selects White once. The parameter is removed so later preferences survive a reload.

## Artwork and sources

[Scientific figures](../assets/figures/) accompany the papers. [Collection images](../assets/collection/) and [social cards](../assets/og/) serve different publishing contexts. The [README plates](artwork/) use stills from the site's own six reduced-motion canvases with the Hub mark and editorial typography. The banner has wide and compact compositions. GitHub can select a light or dark still using picture sources. These static plates have no instrument state or quantitative scale.

## Computational typography

Each page loads [space.css](../assets/css/space.css) last among the stylesheets, before appearance.js. Space Grotesk and Space Mono are the official ARC Series and More Human Than Human Project typefaces. Space Grotesk 400, 500, 600 and 700 serve prose, headings and interface emphasis. Space Mono 400 and 700 serve instrument labels, values, provenance and metadata. The [local subsets and checksums](../assets/vendor/fonts/) require no remote font service. The upright title accent uses color and medium weight. Prose can synthesize italics for scientific emphasis. Platform fonts supply missing symbols. KaTeX retains its own fonts.

Canvas context font strings use the matching stacks in appearance.js. The shared readiness promise requests the annotation and reading faces and waits for the browser font set. Renderers repaint from current values without restarting playback or applying presets. SVG annotations use the CSS stack. The chart and instrument models are unchanged.

The repository plates and six social images reuse the original illustrations with retypeset captions. [Project identity assets](identity/) preserve the separate square emblem and supply reusable portfolio tokens.
