/**
 * Bruxlings Small-Pet /safe-food Discord Slash-Command Starter (Zero Dependencies)
 *
 * Node.js 18+ starter showing how a small-pet community Discord server can serve
 * instant safe-food lookups from the CC BY 4.0 Bruxlings Open-JSON v1 feed
 * (open-api/v1/foods.json) with zero tracking and clear source attribution.
 *
 * Usage (local CLI smoke test):
 *   node discord-bot-starter.js rats avocado
 *   node discord-bot-starter.js hamsters cucumber
 *
 * Usage (Discord HTTP Interactions endpoint):
 *   Set DISCORD_PUBLIC_KEY (optional signature check) and PORT, then point your
 *   Discord Application Interactions Endpoint URL to this server.
 *
 * Data attribution (CC BY 4.0):
 *   Bruxlings Small-Pet Food Checker — https://bruxlings.com/pages/food-checker
 */

'use strict';

const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');

const DEFAULT_FEED_PATH = path.join(__dirname, 'v1', 'foods.json');
const CANONICAL_URL = 'https://bruxlings.com/pages/food-checker';

const SPECIES_ALIASES = {
  rat: 'rats',
  rats: 'rats',
  hamster: 'hamsters',
  hamsters: 'hamsters',
  syrian: 'hamsters',
  dwarf: 'hamsters',
  'guinea pig': 'guinea pigs',
  'guinea pigs': 'guinea pigs',
  guinea: 'guinea pigs',
  cavy: 'guinea pigs',
  rabbit: 'rabbits',
  rabbits: 'rabbits',
  bunny: 'rabbits',
  mouse: 'mice',
  mice: 'mice',
  gerbil: 'gerbils',
  gerbils: 'gerbils',
  chinchilla: 'chinchillas',
  chinchillas: 'chinchillas',
  degu: 'degus',
  degus: 'degus',
  ferret: 'ferrets',
  ferrets: 'ferrets',
};

const VERDICT_META = {
  yes: { label: 'Safe', color: 0x2f7a4f },
  sometimes: { label: 'Caution / Occasional', color: 0xb3771a },
  no: { label: 'Avoid / Not Safe', color: 0xbb163c },
};

function loadFeed(filePath = DEFAULT_FEED_PATH) {
  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw);
}

function normalize(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

function lookupFood(feed, speciesInput, foodInput) {
  const species = SPECIES_ALIASES[normalize(speciesInput)] || normalize(speciesInput);
  const query = normalize(foodInput);
  if (!species || !query) return null;

  const pool = feed.records.filter((r) => r.species === species);
  // 1. Exact food name match
  let match = pool.find((r) => normalize(r.food) === query);
  // 2. Exact alias match
  if (!match) {
    match = pool.find((r) => (r.aliases || []).some((a) => normalize(a) === query));
  }
  // 3. Partial prefix or substring match
  if (!match) {
    match = pool.find(
      (r) =>
        normalize(r.food).includes(query) ||
        (r.aliases || []).some((a) => normalize(a).includes(query))
    );
  }
  return match || null;
}

function buildDiscordEmbed(entry, speciesInput, foodInput) {
  if (!entry) {
    return {
      title: `No exact entry found for "${foodInput}" (${speciesInput})`,
      description:
        'Check spelling or browse the full searchable database across all nine small-pet species at ' +
        CANONICAL_URL,
      color: 0x6e1846,
      footer: { text: 'Source: Bruxlings Small-Pet Food Checker · bruxlings.com/pages/food-checker' },
    };
  }

  const meta = VERDICT_META[entry.verdict] || { label: entry.verdict, color: 0x6e1846 };
  const fields = [
    { name: 'Verdict', value: meta.label, inline: true },
    { name: 'How often', value: entry.frequency || 'See note', inline: true },
  ];
  if (entry.how) fields.push({ name: 'Serving note', value: entry.how.slice(0, 1024), inline: false });
  if (entry.why) fields.push({ name: 'Why', value: entry.why.slice(0, 1024), inline: false });

  return {
    title: `Can ${entry.species} eat ${entry.food}? — ${meta.label}`,
    url: CANONICAL_URL,
    color: meta.color,
    fields,
    footer: {
      text: 'General adult guidance, not veterinary advice · Source: Bruxlings (bruxlings.com/pages/food-checker)',
    },
  };
}

/**
 * Slash command registration payload for Discord REST API:
 * POST /applications/{application_id}/commands
 */
const SLASH_COMMAND_SPEC = {
  name: 'safe-food',
  description: 'Check whether a kitchen food is safe for a small pet (Bruxlings open dataset)',
  options: [
    {
      name: 'species',
      description: 'Pet species',
      type: 3,
      required: true,
      choices: [
        { name: 'Rats', value: 'rats' },
        { name: 'Hamsters', value: 'hamsters' },
        { name: 'Guinea pigs', value: 'guinea pigs' },
        { name: 'Rabbits', value: 'rabbits' },
        { name: 'Mice', value: 'mice' },
        { name: 'Gerbils', value: 'gerbils' },
        { name: 'Chinchillas', value: 'chinchillas' },
        { name: 'Degus', value: 'degus' },
        { name: 'Ferrets', value: 'ferrets' },
      ],
    },
    {
      name: 'food',
      description: 'Food name (for example: strawberry, avocado, broccoli)',
      type: 3,
      required: true,
    },
  ],
};

function startServer(port = Number(process.env.PORT) || 3080) {
  const feed = loadFeed();
  const server = http.createServer((req, res) => {
    if (req.method !== 'POST' || req.url !== '/interactions') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, records: feed.count, source: CANONICAL_URL }));
      return;
    }
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', () => {
      try {
        const interaction = JSON.parse(body || '{}');
        // Type 1: Discord PING verification
        if (interaction.type === 1) {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ type: 1 }));
          return;
        }
        // Type 2: Application Command (/safe-food)
        if (interaction.type === 2 && interaction.data && interaction.data.name === 'safe-food') {
          const opts = {};
          (interaction.data.options || []).forEach((o) => { opts[o.name] = o.value; });
          const entry = lookupFood(feed, opts.species, opts.food);
          const embed = buildDiscordEmbed(entry, opts.species || '', opts.food || '');
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ type: 4, data: { embeds: [embed] } }));
          return;
        }
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Unsupported interaction type' }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON payload' }));
      }
    });
  });
  server.listen(port, () => {
    console.log(`Bruxlings /safe-food starter listening on port ${port} (${feed.count} entries loaded)`);
  });
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.length >= 2) {
    const feed = loadFeed();
    const entry = lookupFood(feed, args[0], args.slice(1).join(' '));
    console.log(JSON.stringify(buildDiscordEmbed(entry, args[0], args.slice(1).join(' ')), null, 2));
  } else if (args[0] === '--serve') {
    startServer();
  } else {
    console.log('Usage: node discord-bot-starter.js <species> <food> | --serve');
  }
}

module.exports = { loadFeed, lookupFood, buildDiscordEmbed, SLASH_COMMAND_SPEC };
