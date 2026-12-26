# 12 — Caravan Idle

**Genre:** Idle / management sim with offline progress · **Scope:** Small–Medium (~1–2 weeks)

## Pitch

You manage a trade caravan crossing a procedurally described route between towns. The caravan moves on its own (idle), but you make the meaningful decisions: which goods to buy/sell at each town, which route branch to take, which upgrades to buy (wagons, guards, camels). The route is a number line you watch advance; the game is spreadsheet-tactics wearing a frontier coat. It also earns money while closed — offline progress is the headline feature.

## Core loop

1. At a town: buy goods (prices vary by town and by your reputation), pick the next route branch (shorter vs safer vs richer).
2. Travel: caravan advances automatically at speed; events fire on the route (bandits — guards auto-fight, storms, found caches).
3. Arrival: sell for profit; the delta-vs-expected is the scoreboard.
4. Spend profit on caravan stats (capacity, speed, defense, haggling). Towns deepen as reputation grows.
5. **Closed the tab?** On reopen, `localStorage` timestamps compute elapsed travel time and you get an "away report" of what happened.

## Controls

DOM buttons only — this is a management game, not an action game. Number-heavy UI with clean tables and a route progress bar.

## How to build it offline

- **Tick model:** game state is `caravanState` (position, inventory, stats, money) + route segments with `travelTimeSec`. A single `now()` diff on load handles offline progress — the whole feature is one subtraction.
- **Economy:** 6 goods with per-town price curves (base ± town modifier ± noise from run seed). Buy low / sell high is the entire engine; events are a small random table keyed off seed + distance.
- **Content:** ~10 towns, ~15 events, ~20 upgrades, all JS data. Seeded route gen for "route of the day."
- Save: full game state JSON in `localStorage`, autosave on every town arrival + on tab hide (`visibilitychange`).

## Art & audio

Ledger-book UI: cream panels, monospace numbers, small procedural SVG caravan sprites on the route bar. Web Audio: coin ching, wagon rumble on travel start, quiet ambience while away (off by default).

## Stretch goals

- Rival caravans (simulated in parallel) you can overtake for rankings.
- Prestige: retire the caravan, start with a permanent trait.
- Event log export as a shareable journey story.
