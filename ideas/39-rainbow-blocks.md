# 39 - Rainbow Blocks (Kids Learning)

## Pitch
A simplified, kid-friendly Tetris-style block matching game where colorful blocks fall from the top and players arrange them to clear lines. Perfect for ages 3-6, this game builds spatial reasoning, pattern recognition, and strategic thinking through bright, cheerful visuals and simple controls.

## Core Loop
- **Block falling**: Colored tetromino pieces drop from the top of the screen
- **Position control**: Move blocks left/right, rotate them
- **Stack building**: Blocks stack at the bottom, forming rows
- **Line clearing**: Complete a full row to clear it and earn points
- **Game over**: When blocks reach the top, game ends

## Game Mechanics

### Board Specifications
- **Grid size**: 8 columns × 14 rows
- **Cell size**: 30px per cell
- **Play area**: Centered horizontally, starts at y=118px from top
- **Empty cells**: Light grey (0xEEF3F6) with subtle stroke
- **Filled cells**: Colored by block type with white outline

### Block Types (Tetrominoes)
Seven classic shapes, each with a distinct color:

1. **I-piece** (straight line)
   - Color: Sky blue (0x52B6FF)
   - Shape: 4 blocks in a horizontal line

2. **J-piece** (left hook)
   - Color: Royal blue (0x5474E9)
   - Shape: L-shaped with left orientation

3. **L-piece** (right hook)
   - Color: Orange (0xF49A45)
   - Shape: L-shaped with right orientation

4. **O-piece** (square)
   - Color: Yellow (0xF7D857)
   - Shape: 2×2 square

5. **S-piece** (skew left)
   - Color: Green (0x66C97B)
   - Shape: Z-shaped skewing left

6. **T-piece** (T-shape)
   - Color: Purple (0xB27CE3)
   - Shape: T-shape

7. **Z-piece** (skew right)
   - Color: Red (0xE86C78)
   - Shape: Z-shaped skewing right

### Piece Generation
- **Random selection**: Each new piece is randomly chosen from the 7 types
- **Preview**: Show upcoming piece name in Chinese:
  - I = "直线" (straight line)
  - J = "左钩" (left hook)
  - L = "右钩" (right hook)
  - O = "方块" (square)
  - S = "左斜" (left skew)
  - T = "T形" (T-shape)
  - Z = "右斜" (right skew)
- **Default**: "准备中" (preparing) before first piece

### Controls

#### Mobile/Touch
- **Left swipe**: Move block left
- **Right swipe**: Move block right
- **Down swipe**: Soft drop (faster fall)
- **Tap**: Rotate block clockwise
- (2026-12-31: virtual button pad REMOVED by owner decision — touch path is gestures only; keyboard and gamepad schemes unchanged)

#### Keyboard
- **Left arrow**: Move left
- **Right arrow**: Move right
- **Up arrow / Enter / Space**: Rotate clockwise
- **Down arrow**: Manual drop step
- **ESC/P**: Pause (future feature)

#### Gamepad
- **D-pad/L-stick left**: Move left
- **D-pad/L-stick right**: Move right
- **D-pad/L-stick up**: Rotate
- **D-pad/L-stick down**: Drop
- **A/Cross**: Rotate
- **X/Square**: Drop

### Gravity & Timing
- **Auto-fall speed**: 820ms per row (constant, no acceleration)
- **Manual drop**: Instantly moves down one row when down key pressed
- **Soft drop**: Not implemented (kept simple for kids)

### Line Clearing
- **Detection**: When a row is completely filled (no empty cells)
- **Clear animation**: Row flashes and disappears
- **Scoring**: Each cleared line = 1 point
- **Stars at end**: Lines cleared ÷ 3, capped at 3 stars
  - 0-2 lines = 0 stars
  - 3-5 lines = 1 star
  - 6-8 lines = 2 stars
  - 9+ lines = 3 stars

### Game Over Conditions
- **Top-out**: New piece cannot spawn (blocks reach top)
- **Result screen**: Shows total lines cleared
- **Replay button**: Start new game immediately

## Visual Design

### Scene Layout
- **Background**: Gradient sky (light blue to white), clouds
- **Board**: Centered rectangle with border
- **Current piece**: Falling at top of board
- **Next piece preview**: Small display in corner
- **Stats**: Lines cleared counter

### Cell Rendering
- **Empty cell**: 
  - Fill: Light grey (0xEEF3F6)
  - Stroke: Subtle grey border
- **Filled cell**:
  - Fill: Block type color
  - Stroke: White outline
  - Alpha: 0.94 when val===1, 0.7 otherwise (for ghost pieces)
  - Size: 30×30px with 1px padding

### Color Palette
All colors are bright, cheerful, and high-contrast for young eyes:
- Sky blue, royal blue, orange, yellow, green, purple, red
- Each color is distinct and easily distinguishable
- No color combinations that could be confusing

### Animations
- **Piece movement**: Instant position change (no sliding animation for simplicity)
- **Line clear**: Flash effect before removal
- **Drop**: Instant vertical movement
- **Rotate**: Instant 90° clockwise rotation

### HUD Elements
- **Lines cleared**: Top-left counter
- **Pieces dropped**: Top-right counter
- **Next piece preview**: Top-center or corner
- **Tutorial overlay**: Instructions before game starts

## Audio
- **Move**: Soft click sound
- **Rotate**: Whoosh sound
- **Drop**: Thud sound
- **Line clear**: Victory chime + sparkle
- **Game over**: Gentle ending sound (not harsh)
- **Tutorial**: Optional voice narration

## Learning Objectives
- **Spatial reasoning**: Visualize how blocks fit together
- **Pattern recognition**: Identify shapes and gaps
- **Strategic thinking**: Plan where to place blocks
- **Hand-eye coordination**: Time movements correctly
- **Color recognition**: Distinguish block types by color
- **Counting practice**: Count lines cleared

## Technical Notes
- **Grid system**: 2D array representing board state
- **Piece rotation**: Pre-defined rotation states for each tetromino
- **Collision detection**: Check bounds and existing blocks
- **Wall kicks**: Simple rotation adjustment if blocked (future enhancement)
- **State management**: Track current piece, next piece, board, score
- **Mobile-first**: swipe gestures + tap (virtual button pad removed 2026-12-31)
- **Responsive**: Canvas scales to fit screen while maintaining aspect ratio
- **Storage**: Save high score (lines cleared) to localStorage

## Scope
- **Size**: Medium-Large (single HTML file, ~900-1200 lines)
- **Complexity**: Grid management, piece rotation, collision detection, line clearing
- **Assets**: All procedurally drawn (no external images)
- **Time**: 3-4 hours implementation

## Differentiation from Existing Games
- **Genre uniqueness**: Similar to 13 Blokfall but simplified for young kids
  - No hold piece feature
  - No combo system
  - Slower, constant gravity (no acceleration)
  - Simpler scoring
  - More encouraging feedback
- **Kid-focused**: Bright colors, simple mechanics, no complex strategies
- **Educational**: Builds spatial skills through play
- **Accessibility**: Multiple control schemes, clear visuals, gentle feedback

## Simplifications for Young Kids
1. **No wall kicks**: Keep rotation simple (fail if blocked)
2. **No hold piece**: Each piece must be used immediately
3. **Constant gravity**: No speed-up over time
4. **No combo system**: Just count lines cleared
5. **Larger cells**: 30px instead of typical 20px
6. **Smaller board**: 8×14 instead of 10×20
7. **Gentle game over**: Encouraging message, not "GAME OVER"
8. **Tutorial first**: Clear instructions before playing