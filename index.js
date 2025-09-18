const express = require('express');
const fetch = require('node-fetch');

const app = express();
const PORT = process.env.PORT || 3000;

// Helper to fetch a page of pokemon list
async function fetchPokemonList(limit = 100, offset = 0) {
  const url = `https://pokeapi.co/api/v2/pokemon?limit=${limit}&offset=${offset}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch list: ${res.status}`);
  return res.json();
}

// Helper to fetch a single pokemon's details by url
async function fetchPokemonDetail(url) {
  const res = await fetch(url);
  if (!res.ok) return null;
  return res.json();
}

// GET /pokemons?name=<name>
// If name is provided, filter by name (case-insensitive, partial match)
// Returns basic info: name, url, id (if fetched), sprites (front_default)
app.get('/pokemons', async (req, res) => {
  try {
    const { name, limit = 100 } = req.query;
    // We'll fetch the first `limit` pokemons (up to 1000 recommended limit by PokeAPI policy)
    const parsedLimit = Math.min(1000, Math.max(1, parseInt(limit, 10) || 100));

    // The PokeAPI returns results in pages; to keep it simple we'll fetch in one request when possible
    const list = await fetchPokemonList(parsedLimit, 0);
    let results = list.results || [];

    if (name) {
      const q = String(name).toLowerCase();
      results = results.filter(p => p.name.toLowerCase().includes(q));
    }

    // Optionally enrich with id and sprite for each match (limit to first 50 to avoid long waits)
    const enrichLimit = 50;
    const toEnrich = results.slice(0, enrichLimit);
    const enriched = await Promise.all(
      toEnrich.map(async p => {
        try {
          const detail = await fetchPokemonDetail(p.url);
          return {
            name: p.name,
            url: p.url,
            id: detail?.id || null,
            sprite: detail?.sprites?.front_default || null,
            types: detail?.types?.map(t => t.type.name) || []
          };
        } catch (e) {
          return { name: p.name, url: p.url };
        }
      })
    );

    // Return enriched results plus a count
    res.json({ count: results.length, results: enriched, more: results.length > enrichLimit });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/', (req, res) => {
  res.send("PokeAPI proxy: GET /pokemons?name=xxx&limit=200");
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
