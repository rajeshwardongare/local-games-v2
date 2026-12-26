# Domino Yard

A domino-chain puzzler. Place the chain on a 14×9 yard, press Play, and watch it fall.

Open `index.html` directly in any browser — fully offline.

## The rules
- A falling domino topples the next one only if the next is **within 1.6 tiles** and **within 60° of the fall direction** — sharp zigzags break the chain.
- **Puddles** (blue tiles): a domino standing in a puddle reaches up to 2.8 tiles — use them to leap barriers.
- **Barrels** block placement.
- The chain wins when its last fallen domino is within reach of the gold goal ring.

## Controls
- **Click** an empty tile → place the next domino.
- **Click** a placed domino → remove it and everything placed after it.
- **Undo last / Clear / Play ▶** buttons.

## Scoring
Use ≤ par dominoes for ★★★, par+2 for ★★. Best stars per level are saved; levels unlock in order.

## Saved
- `dy_best` — best stars per level
- `dy_done` — unlocked level count
- `dy_sound` — sound preference
