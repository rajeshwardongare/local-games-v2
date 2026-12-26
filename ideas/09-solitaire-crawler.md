# 09 — Solitaire Crawler

**Genre:** Deck-building roguelike with a solitaire twist · **Scope:** Large (~4–6 weeks)

## Pitch

*Slay the Spire* structure crossed with Klondike mechanics. You fight through a branching map of encounters, but your battlefield is a three-column solitaire tableau: revealed cards you play for energy, and a sorted "foundation" pile that determines what returns next fight. Deck-building roguelikes are about the deck; this one is about the *tableau state* you leave behind.

## Core loop

1. Choose a node on the map (combat / event / shop / rest), seeded per run.
2. Combat: play cards from a 3×4 tableau for energy; attacking, blocking, applying status.
3. End of combat: surviving tableau cards you *keep* are placed onto a foundation stack sorted by rank (higher on top). The tableau refills from the draw pile — and the foundation cards slot in on top of it, in order.
4. Between fights: add 1 of 3 reward cards to the deck; events reshape tableau/foundation directly ("shuffle your foundation into the discard", "flip the bottom row").
5. Three acts of ~12 nodes each, a boss per act. Die → new run, new seed.

## Controls

Mouse/touch: click card to play (drag to target when needed), right-click for card text, button bar for end-turn. Full undo within a turn.

## How to build it offline

- **Engine split:** pure game-state JS module (no DOM) + a thin DOM renderer — the state machine is the hard part, keep it testable in isolation.
- **Content:** ~40 cards, ~12 enemies, ~10 events as plain JS data. A card is `{cost, effect fn}`; effects are small composable functions (damage, block, draw, exhaust, add-to-foundation).
- **Tableau logic:** Klondike-style reveal (playing a card exposes the one beneath it). Foundation ordering is the strategic heart — the UI must make the incoming draw order visible ("next 5 cards" strip).
- **Rendering:** DOM/CSS with absolute-positioned card divs; cards styled as CSS-only (rank + suit glyphs, no images). Card-to-card animations via CSS transitions.
- Save: run-in-progress snapshot to `localStorage` after every node — crash-safe, resume-in-another-tab free.

## Art & audio

Playing-card minimalism: white cards, red/black suits, one faction color per act. Web Audio: crisp card flick on play, paper shuffle on refill, heavy stamp on boss hits.

## Stretch goals

- Daily seeded run (seed from date).
- Unlockable starting decks that change the foundation rule (e.g., descending foundation).
- Run-history export as shareable text.
