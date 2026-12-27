# 37 - Whack-a-Mole (Kids Learning)

## Pitch
A fast-paced reaction and recognition game where kids tap or click moles that pop up from holes. Suitable for ages 3-6, this game builds hand-eye coordination, quick decision-making, and number/shape recognition through varied mole types.

## Core Loop
- **Mole spawning**: Moles randomly appear from 9 holes in a 3×3 grid
- **Timing window**: Each mole stays up for 1-2 seconds before hiding
- **Tap to hit**: Click/tap the mole before it disappears to score points
- **Different mole types**: Each type gives different points and effects
- **60-second rounds**: Fast-paced sessions with escalating difficulty

## Game Mechanics

### Mole Types
1. **Normal Mole** 🐹
   - Value: 1 point
   - Duration: 1.5 seconds
   - Health: 1 hit

2. **Golden Mole** ✨
   - Value: 3 points
   - Duration: 1.1 seconds (faster!)
   - Health: 1 hit
   - Special sparkle effect

3. **Helmet Mole** 🪖
   - Value: 2 points
   - Duration: 1.8 seconds
   - Health: 2 hits (needs two taps)
   - Shows crack after first hit

4. **Clock Mole** ⏰
   - Value: 1 point
   - Duration: 1.35 seconds
   - Health: 1 hit
   - Special: Adds +3 seconds to timer!

5. **Bomb** 💣
   - Value: -2 points (penalty)
   - Duration: 1.45 seconds
   - Health: 1 hit (don't tap!)
   - Tapping causes screen shake

### Scoring & Progression
- **Base score**: Sum of tapped moles × combo multiplier
- **Combo system**: Every 4 consecutive hits increases multiplier
  - Example: 4 hits = ×1, 8 hits = ×2, 12 hits = ×3
- **Miss penalty**: Combo resets on:
  - Missing a mole (letting it hide)
  - Tapping empty hole
  - Tapping bomb
- **Accuracy tracking**: Hits ÷ attempts as percentage
- **Stars at end**: 
  - 0-7 points = 0 stars
  - 8-15 points = 1 star  
  - 16-23 points = 2 stars
  - 24+ points = 3 stars

### Difficulty Scaling
- **Easy**: 60 seconds, slower spawn rate (0.86s interval)
- **Normal**: 45 seconds, moderate pace (0.66s interval)
- **Hard**: 35 seconds, fast pace (0.48s interval)
- Spawn probability shifts as round progresses:
  - Early: mostly normal moles
  - Mid: more gold/helmet/clock
  - Late: bombs appear more frequently

## Controls

### Mobile/Tap
- **Tap hole**: Hit the mole in that hole
- Visual feedback: hammer swings on tap

### Keyboard/Gamepad
- **Arrow keys**: Move selection highlight between holes
- **Enter/Space/A**: Hit selected hole
- **ESC/P**: Pause

### Mouse
- **Click hole**: Hit the mole

## Visual Design

### Scene Layout
- **Background**: Gradient sky (blue to light blue), sun, fluffy clouds
- **Ground**: Green grass with rounded hills, grass tufts, flowers
- **Holes**: Dark brown ellipses in 3×3 grid (positions at ~22-78% width, ~31-74% height)
- **Moles**: Procedurally drawn with:
  - Brown/tan body (circles + ellipses)
  - Ears, belly, eyes, blush, teeth, whiskers
  - Type-specific decorations (crown for gold, helmet, clock face, bomb fuse)

### Effects
- **Rising**: Mole slides up 78px over 0.16s with fade-in
- **Hiding**: Mole slides down 78px over 0.18s with fade-out
- **Bobbing**: While up, mole bobs with sine wave (±3px at speed 6)
- **Hit burst**: Exploding star particles (tinted by mole type)
- **Bomb explosion**: Screen shake (180ms, intensity 0.009)
- **Hammer**: Follows cursor, swings with Back.easeOut tween (125ms)

### HUD Elements
- Score display (top-left)
- Timer countdown (top-center)
- Combo counter (top-right)
- Accuracy percentage
- Fading feedback text ("+3!", "Combo!", etc.)
- Timer bar (visual progress)

## Audio
- **Hit normal**: Soft pop sound
- **Hit gold**: Sparkle chime
- **Hit helmet**: Metallic clang
- **Hit clock**: Bell ding
- **Hit bomb**: Explosion boom
- **Miss**: Soft thud
- **Combo milestone**: Victory flourish

## Learning Objectives
- **Reaction time**: Tap quickly when mole appears
- **Decision making**: Identify bombs vs. good targets
- **Hand-eye coordination**: Tap specific holes accurately
- **Counting practice**: See score increase, count hits
- **Time management**: Clock moles add seconds strategically

## Technical Notes
- **Grid system**: 3×3 layout with hole positions as fractions of canvas size
- **Mole state machine**: idle → rising → up → hiding → idle
- **Spawn algorithm**: 
  - Max simultaneous moles: 2 (normal), 3 (late game)
  - Probability table: bomb 8%, gold→19%, helmet→30%, clock→38%, rest normal
  - Random duration multiplier: 0.86-1.12× base duration
- **Animation**: requestAnimationFrame with clamped dt
- **Storage**: Save high score per difficulty level
- **Mobile-first**: Large tap targets (112×114px hit zones), touch-action:none

## Scope
- **Size**: Medium (single HTML file, ~800-1000 lines)
- **Complexity**: State management for 9 moles, timing systems, combo tracking
- **Assets**: All procedurally drawn (no external images)
- **Time**: 2-3 hours implementation

## Differentiation from Existing Games
- Genre uniqueness: No existing reaction/tap game in collection
- Kid-focused: Bright colors, simple mechanics, encouraging feedback
- Educational: Builds coordination while teaching number recognition through scoring