# Worlds

Every storyline plays in a 3D **world**, picked with the storyline's **World** column. A world is a module in `player/` that builds itself from list data and plays a set of named **beats**. Scenes pick a beat with the **Beat** column; empty means the world maps it from the scene type.

| World | File | Beats | Built from |
|---|---|---|---|
| City | `world.js` | hook, tension, enrich, lift, everyday, automate, knowledge, publish, agents, trust, roi, doors | Districts (departments), the customer's brand colour and logo, the story file |
| Network | `world-network.js` | overview, incident, investigate, rewind, protect, govern, prove, restore, close | Workload clusters (`districts:`), agents (`agents:`), the rogue agent's impact (`impact:`), spike and known-good times (`spike:`, `goodpoint:`), stages, destination |

World settings come from the storyline and can be overridden per customer (Customers > World settings).

## Adding a world

1. Copy `world-network.js` as a template. Implement `make<Name>World(B, scene)` returning `{ setKey(beat, t, pastBeats), update(t, dt), tok: [x, y, z] }` plus anything its layouts need, and a `<NAME>LAYOUTS` object with one function per beat returning `wL(labels, shot(a, b, seconds))`.
2. Map scene types to beats (like `NMAP`), and add the world name to the Storylines **World** column choices.
3. Splice it into `player.html` next to the others and add it to `WORLDKIND` and `layoutFor`.
4. Keep it list-driven: names, counts and labels come from World settings and scene Visual data, never from the code.
