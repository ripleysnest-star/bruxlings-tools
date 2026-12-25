# tools.bruxlings.com

Free, embeddable small-pet tools by [Bruxlings](https://bruxlings.com): a food checker, a cage size checker and printable charts for nine small pets. Built by `build_tools.py` from the live bruxlings.com data, edit there, not here. Content CC BY 4.0 with a link to bruxlings.com.

## Open JSON API (v1, CC BY 4.0)

Static, CORS-friendly JSON feeds hosted on `tools.bruxlings.com` for community bots, rescue sites, and researchers:

- **Small-Pet Food Safety (`1,382` entries across 9 species):** `https://tools.bruxlings.com/api/v1/foods.json` ([1,291-answer interactive food checker](https://bruxlings.com/pages/food-checker))
- **Measured Small-Pet Cages (`48` cages):** `https://tools.bruxlings.com/api/v1/cages.json` ([interactive cage layout planner](https://bruxlings.com/pages/cage-planner))
- **Zero-dependency Discord `/safe-food` starter:** [`api/discord-bot-starter.js`](api/discord-bot-starter.js)

## Open-Data Archive and Citation

- Canonical interactive food checker (1,291 answers across 9 species): https://bruxlings.com/pages/food-checker
- Zenodo archive (1,271-row CSV and JSON snapshot, DOI `10.5281/zenodo.24530180`): https://zenodo.org/records/24530180
- Cage size dataset on Zenodo: https://zenodo.org/records/24530264
- Official WordPress.org plugin: https://wordpress.org/plugins/bruxlings-small-pet-checker/
- Licence: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (last verified 25 December 2026)

```bibtex
@dataset{bruxlings_tools_2026,
  author = {{Bruxlings by Ripleys Nest}},
  title = {Bruxlings Small-Pet Open Tools and Food Safety API (1,382 Records)},
  year = {2026},
  publisher = {Zenodo},
  doi = {10.5281/zenodo.24530180},
  url = {https://bruxlings.com/pages/food-checker}
}
```
