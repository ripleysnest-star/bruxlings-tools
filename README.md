# tools.bruxlings.com

Free, embeddable small-pet tools by [Bruxlings](https://bruxlings.com): a food checker, a cage size checker and printable charts for nine small pets. Built by `build_tools.py` from the live bruxlings.com data; edit there, not here. Content CC BY 4.0 with a link to bruxlings.com.

## Open JSON API (v1, CC BY 4.0)

Static, CORS-friendly JSON feeds hosted on `tools.bruxlings.com` for community bots, rescue sites, and researchers:

- **Small-Pet Food Safety (`1,271` entries across 9 species):** `https://tools.bruxlings.com/api/v1/foods.json` ([interactive food checker](https://bruxlings.com/pages/food-checker))
- **Measured Small-Pet Cages (`48` cages):** `https://tools.bruxlings.com/api/v1/cages.json` ([interactive cage layout planner](https://bruxlings.com/pages/cage-planner))
- **Zero-dependency Discord `/safe-food` starter:** [`api/discord-bot-starter.js`](api/discord-bot-starter.js)
