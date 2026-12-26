# 07 — One-Button Dungeon

**Genre:** Minimal turn-based roguelike · **Scope:** Small (a weekend–1 week)

## Pitch

A dungeon crawler played with a single key. Each turn the game shows you the situation in one short sentence and two or three choices — but the twist is that **every choice is also a combat action**, and the dungeon escalates around whatever you pick. *Choice of the Dragon* speed, *Slay the Spire* economy, one-button pace.

## Core loop

1. A small grid (or straight corridor of cards): each screen shows a monster, treasure, shrine, or fork.
2. One button press = attack; hold = defend; double-tap = use item. (Three inputs, one physical key.)
3. Combat is numbers-war with 3–4 readable mechanics (block, poison, flee) taught one per run-depth.
4. Die → full run in ~5 minutes → restart. Meta-unlock: 6 starting classes.

## Controls

Spacebar (attack), hold Space (defend), Q or double-tap (item). Every UI element also clickable for mouse/touch play.

## How to build it offline

- **Content = data:** monsters, items, events as plain JS objects (~30 of each gets a full game). A seeded PRNG drives run generation and dailies.
- **UI:** DOM + CSS, no canvas needed — big readable type, one screen at a time, tiny inline SVG icons or emoji as art.
- **Save:** run-in-progress snapshot + meta unlocks in `localStorage`; the snapshot means closing the tab mid-run is free.

## Art & audio

Zine/tabloid aesthetic: black on newsprint-white, one red accent, chunky type. Web Audio: single click for attack, low thud for defend, page-flip whisper for events. Silence is fine here — it's a reading game.

## Stretch goals

- Daily challenge: everyone gets the same seeded dungeon.
- Modifier system ("cursed run: all gold is poison") for replay variety.
- Text export of your full run log to share as a plain-text story.
