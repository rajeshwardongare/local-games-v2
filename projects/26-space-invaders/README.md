# Space Invaders (#26)

A classic Space Invaders clone built with Python and Pygame! 🎮

![Pygame](https://img.shields.io/badge/Python-PyGame-blue)
![License](https://img.shields.io/badge/License-MIT-green)

## Controls
- **← → Arrow Keys**: Move player left/right
- **SPACE**: Shoot bullets
- **ESC**: Quit game

## Features
- 🎨 Pixel-art style graphics
- 💥 Explosion particle effects
- 🔄 Progressive difficulty with each wave
- ✨ Smooth animations and collision detection
- 🏆 Score tracking and win/loss screens

## Installation Options

### Option 1: Quick Start (Uses Global Packages)
```bash
pip install pygame>=2.5.0
python space-invader-game.py
```

> On Python 3.14+, use `pip install pygame-ce>=2.5.0` instead (drop-in
> replacement; the game still uses `import pygame`). Upstream pygame 2.6.1's
> font module fails to import on Python 3.14.

### Option 2: Isolated Virtual Environment (Recommended)

**Linux/macOS:**
```bash
./setup-venv.sh
python space-invader-game.py
```

**Windows:**
```bash
setup-venv.bat
python space-invader-game.py
```

### Manual Virtual Environment Setup
```bash
# Create virtual environment
python3 -m venv venv

# Activate it (Linux/macOS)
source venv/bin/activate

# Or activate on Windows
.\\venv\\Scripts\\activate

# Install dependencies
pip install -r requirements.txt

# Run the game
python space-invader-game.py
```

## Requirements
- Python 3.8+
- Pygame >= 2.5.0 (or pygame-ce >= 2.5.0 on Python 3.14+)

## Files
- `index.html` - Game entry for the launcher (HTML5 Canvas + vanilla JavaScript version)
- `space-invader-game.py` - Main game file (all code in one file, Python + Pygame version)
- `venv/` - Virtual environment folder (created by setup scripts)
- `requirements.txt` - Package dependencies
- `setup-venv.sh` - Setup script for Linux/macOS
- `setup-venv.bat` - Setup script for Windows

## How It Works
There are two complete, standalone versions of the game:

- `space-invader-game.py` — full implementation using Python + Pygame.
- `index.html` — full implementation using HTML5 Canvas + vanilla JavaScript (the launcher entry).

Both versions feature alien formations that sweep and descend, player and alien
bullets, scoring, increasingly fast waves, explosion effects, and
game-over/win screens. Open `index.html` in a browser to play that version.

The HTML5 version carries a **pseudo-3D space look (2026-12-26 pilot):** a nebula
backdrop with colored glows, a depth-layered parallax starfield (per-star `z`
drives size, alpha and drift speed), offset drop-shadow copies under the player
and aliens for volume, and glowing bullet bolts with fading trails. Render-only —
formation logic, collisions and scoring are unchanged.

## Mobile-first pass (m1, 2026-12-29) — HTML5 version
Controls/render-only upgrades; formation logic, collisions, scoring and wave
state untouched:
- **Thumb-zone FIRE button** (coarse pointers only): 84px round button bottom-
  right — drag to move, button to fire, so tap-vs-drag no longer competes under
  pressure. Tap-to-fire and keys still work. The container's BUTTON guard keeps
  drags from double-firing.
- **Readable canvas HUD on phones**: Score/Wave font scales up as the canvas
  CSS-scales down (~16px on screen at 375px wide; cached on resize/orientation-
  change).
- **Haptics**: short guarded vibration on fire (12ms), wave clear ([30,50,30]),
  defeat ([90]) — nothing looping.
- **Rotate hint** in portrait on touch devices; `maximum-scale=1.0,
  user-scalable=no` removed from the viewport meta (pinch-zoom is an
  accessibility affordance, not a threat in a `touch-action:none` game).

Design doc: [`ideas/26-space-invaders.md`](../../ideas/26-space-invaders.md) — retroactive, written from the shipped game.

Enjoy playing Space Invaders! 🚀

## Reduced-motion pass (p4, 2026-12-29) — HTML5 version
Render-only gating: explosion bursts and debris particles are skipped under
`prefers-reduced-motion:reduce` (score HUD and wave logic still fire), the
player's engine glow holds steady instead of flickering per-frame, and the
parallax starfield drift and twinkle freeze. Formation logic, collisions,
scoring and the Python twin are untouched.👾

## Mobile-perf pass (b5, 2026-12-29) — HTML5 version, closes campaign B
Render-only bake: `drawNebula` filled the full 800×600 canvas **twice per
frame** with two large radial gradients (r=320/r=280) at completely static
geometry — the two-gradient composite bakes once into an offscreen canvas (the
01 road-cache pattern) and the frame cost drops to a single blit. Source-over
compositing is associative, so the only possible delta is ≤1/255 rounding on a
soft glow. Kept as-is: the bullet glow (blur 10 on 4×12 rects — rate-limited
spawns keep it to a handful per frame, the "few, tiny regions" call from 22 in
B1) and the starfield (plain fillRects, live twinkle). Formation logic,
collisions, scoring and the Python twin are untouched.

## Sound-controls pass (c1, 2026-12-29) — no change (no audio)

Full scan: the HTML5 version synthesizes no sound at all — no AudioContext, no
oscillators, no play path; feedback is haptics-only (`buzz` on fire, wave
clear, defeat and the FIRE button). There is nothing to mute, so no pill and
no key are added (the Python twin is out of scope). Documented as keep-as-is;
if audio is ever added to the HTML5 version, this entry becomes the mute-pill
work order.