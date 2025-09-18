# PokeAPI Proxy

Simple Node + Express server that queries the public PokeAPI and allows filtering pokemons by name.

Install

```bash
npm install
```

Run

```bash
npm start
```

Example

GET http://localhost:3000/pokemons?name=char

Optional query params:
- name: partial or full pokemon name (case-insensitive)
- limit: how many pokemons to fetch from PokeAPI (default 100, max 1000)

The response includes a `count`, `results` (enriched with id, sprite, types for the first 50 matches) and `more` boolean indicating if more matches exist beyond the enrichment limit.
