# Illustrations — CC BY 4.0

The source code of Pioneer Wiki · 先锋维基 is licensed under the Apache License 2.0 (see `LICENSE`).

The AI-generated illustrations are licensed separately under the
**Creative Commons Attribution 4.0 International** licence (CC BY 4.0,
https://creativecommons.org/licenses/by/4.0/). The following inventory includes previously published illustrations.

- `public/plates/` — specimen plates and the frontispiece
- `public/vignettes/` — vignettes, phylum emblems, theme sets, bookplate emblems and frames
- `public/stage/` — the entrance plates, including the archived forest scene
- `public/overture/` — the opening-titles montage
- `public/periodic/` — the brass loupe and paper fibre used by the interactive periodic atlas (OpenAI ImageGen; prompts and credit in `public/periodic/manifest.json`)
- `public/orbit/` — original orbital photographs and edge-conditioned continuous planetary and lunar surfaces for the home demo (OpenAI ImageGen; credits and source inventory in `public/orbit/manifest.json`, panel prompts and edge references in `public/orbit/belt/generation.json`)
- `public/bookplate/` — marbled endpapers
- `public/catalogue/` — the archived family, genus and species plates

They were generated with OpenAI-compatible image models (`gpt-image-2` for the
first four entrance plates and the specimen plates, `gpt-image-2.5-sunburst` for
the annals plate, the catalogue plates and the four annals emblems `an-*`); the
prompts are recorded in
`tools/*.json` and the model and prompt of each generated file in its folder's
`manifest.json` — for the catalogue, in `tools/catalogue-plates.json`.

Attribution: **Pioneer Wiki · 先锋维基 (github.com/puresky271)**, CC BY 4.0.

The map of the Links part is not an image file: it is drawn by the code in
`src/lib/links/` (Apache License 2.0). Its coastline, `src/lib/links/realm.json`,
is traced from Natural Earth 1:10m land and minor islands, which are in the
public domain (https://www.naturalearthdata.com); see
`tools/prepare-chart-realm.mjs`.

Not included in this repository: images uploaded by members at run time
(stored in `.data/uploads`, never committed) and private, non-AI reference
material.

The pre-withdrawal inventory and original files are preserved in Git commit
077604de5d24d4cc227f16926a0707cae7230977. It includes the forest entrance
(source and WebP), the catalogue, the earlier specimen plates, the seven family
vignettes and the fern ornament from the entry page. The attribution and licence
above accompany those archived files.
