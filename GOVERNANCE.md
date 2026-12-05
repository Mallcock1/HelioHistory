# Governance

HelioHistory is maintained by Matthew Allcock, who reviews and merges pull
requests and decides what goes into the catalogue.

## Review criteria

Data pull requests are checked for:

1. Schema validity: `npm run data:validate` passes (CI enforces this).
2. Sourcing: quantitative claims cite references in `papers[]`.
3. Accuracy: values match the cited sources, and uncertainty in reconstructed
   or historical values is stated rather than hidden.
4. Notability: the event meets the inclusion criteria in
   [CONTRIBUTING.md](CONTRIBUTING.md).

## Handling uncertain or disputed values

Many historical events have a *range* of published estimates (e.g. the
Carrington Dst). The convention:

- Record a representative published value in the numeric field.
- Describe the range and the disagreement, with citations, in `description`.
- When sources genuinely conflict, prefer the most recent peer-reviewed
  reconstruction and note the alternatives.

Field-level provenance and explicit uncertainty bounds are a planned schema
enhancement; until then, `description` + `papers[]` carry this context.

## Releases and citation

No releases have been tagged yet. When they are, each release will be archived
on Zenodo to mint a citable DOI, which will be recorded in
[CITATION.cff](CITATION.cff).
