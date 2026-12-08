# OR-NeRF project website

This repository inherits [pages/AGENTS.md](../AGENTS.md).

## Maintenance

- Keep the arXiv button linked to the abstract. Host the Paper and Supp PDFs
  on Google Drive. To revise either PDF, upload a new version of the linked
  file and open the same link while signed out to verify the update.
- When updating Supp, start from the public Drive version. The supplementary
  PDF in the LaTeX archive differs from the published copy.
- When changing scene comparisons, keep the videos aligned to the same camera
  path and frame count. Load clips on demand for the visible comparisons.

## Local preview

From the repository root, run `python -m http.server 0 --bind 127.0.0.1` and
open the URL printed in the terminal. The site is static. For comparison
changes, switch scenes, show the available methods, and drag the frame slider
to check that the visible clips stay in sync.

## Publication

Publish through GitHub Pages. Obtain explicit user authorization before
pushing or publishing. After publication, verify the deployment and the
changed content on [the live site](https://ornerf.github.io/).
