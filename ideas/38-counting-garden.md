# 38 - Counting Garden (Kids Learning)

## Pitch
A gentle, encouraging math game where kids count objects and solve simple addition/subtraction problems. Perfect for ages 3-6, this game builds number sense, counting skills, and basic arithmetic through colorful visual representations and positive reinforcement.

## Core Loop
- **Question presentation**: Show a math problem with visual aids (dots, flowers, fruits)
- **Multiple choice**: 4 answer options displayed as buttons
- **Tap to answer**: Select the correct answer
- **Immediate feedback**: Green celebration on correct, gentle hint on first wrong, show answer on second wrong
- **Progress through levels**: Complete nodes with 6-10 questions each

## Game Mechanics

### Problem Types

#### 1. Counting Problems (Activity: "count")
- **Prompt**: "How many flowers are in the garden?"
- **Visual**: Single group of colorful objects (flowers, butterflies, apples)
- **Display**: Objects drawn in rows of max 4, spaced 34px apart
- **Range**: 1-10 objects depending on level
- **Color**: Green (0x43A85F) for all objects

#### 2. Addition Problems (Activity: "add")
- **Prompt**: "2 + 3 = ?"
- **Visual**: Two groups side-by-side
  - Left group: green dots (0x43A85F)
  - Right group: orange dots (0xFF9A53)
- **Display**: "a 🟢 + b 🟠 = ?" with visual dots below
- **Range**: Varies by level (see difficulty scaling)

#### 3. Subtraction Problems (Activity: "sub")
- **Prompt**: "5 - 2 = ?"
- **Visual**: Two groups side-by-side (same as addition)
- **Display**: "a 🟢 - b 🟠 = ?" with visual dots
- **Note**: a is always larger than b
- **Range**: Varies by level

### Question Generation
- **Generator**: External mathGenerator module
- **Parameters**: level (1-5) and activity type
- **Output**: Question object with:
  - `a`: first number
  - `b`: second number (for add/sub)
  - `operator`: "+", "-", or null (for count)
  - `answer`: correct answer
  - `options`: array of 4 choices (including correct answer)

### Difficulty Scaling by Level

#### Level 1 (Ages 3-4)
- Counting: 1-5 objects
- Addition: sums up to 5 (e.g., 1+2, 2+3)
- Subtraction: differences up to 3 (e.g., 3-1, 5-2)

#### Level 2 (Ages 3-4)
- Counting: 3-7 objects
- Addition: sums up to 8
- Subtraction: differences up to 5

#### Level 3 (Ages 4-5)
- Counting: 5-10 objects
- Addition: sums up to 12
- Subtraction: differences up to 8

#### Level 4 (Ages 5-6)
- Counting: 8-15 objects
- Addition: sums up to 15
- Subtraction: differences up to 10

#### Level 5 (Ages 5-6)
- Counting: 10-20 objects
- Addition: sums up to 20
- Subtraction: differences up to 15

### Answer System
- **Four options**: Displayed as large buttons (left-to-right)
- **Selection**: Click/tap button or use keyboard/gamepad
- **First wrong answer**: 
  - Show hint: "Try counting slowly, then try again"
  - No penalty, player can retry
  - Reset button styling after 850ms
- **Second wrong answer**:
  - Mark as wrong
  - Highlight correct answer in light green
  - Show feedback: "The answer is X"
  - Move to next question

### Progression Structure
- **Nodes**: 5 nodes per learning world
- **Questions per node**: 6-10 questions (randomized)
- **Completion**: Node clears when correct answers reach required count
- **Rewards**: 
  - Star sprouts (currency)
  - Companion fragments (collect 4 to unlock pet)
  - Progress saved to localStorage

## Controls

### Mobile/Tap
- **Tap button**: Select answer option
- Large touch targets (min 44px height)

### Keyboard
- **Left/Right**: Move selection by 1 option
- **Up/Down**: Move selection by 2 options
- **Enter/Space**: Confirm selected answer
- **1/2/3/4**: Jump directly to that option and submit
- **ESC/Backspace**: Return to map

### Gamepad
- **D-pad/L-stick**: Navigate options
- **A/Cross**: Confirm
- **B/Circle**: Back
- **Number buttons 1-4**: Direct selection

## Visual Design

### Layout
- **Top section**: Question prompt text + visual dots
- **Middle section**: Expression display (e.g., "3 + 2 = ?")
- **Bottom section**: 4 answer buttons in row
- **Background**: Gradient sky, clouds, garden theme

### Visual Elements
- **Dot rendering**: 
  - Rows of max 4 dots
  - Each row horizontally centered
  - 34px spacing between dots
  - Dots are circles with subtle shadow
- **Color coding**:
  - Green dots (0x43A85F) for first group
  - Orange dots (0xFF9A53) for second group
  - Selected button: darker stroke (0x2B8A55), scale 1.08
  - Correct answer feedback: pale green fill (0xBCE8C9)
  - Wrong answer feedback: warm pink fill (0xFFE5DC)
  - Revealed correct answer: light green (0xE1F5C6)

### Animations
- **Correct answer**: 
  - Button fills pale green
  - Particle burst: 14 star particles exploding outward
  - Particles destroyed after 950ms
  - Feedback text: "Found it, awesome!"
- **Wrong answer**:
  - Button fills warm pink
  - Gentle shake animation
  - Hint text appears
- **Selection**:
  - Focused button scales to 1.08
  - Darker stroke outline
  - Unfocused buttons stay muted (0xAFC8B8)

### HUD
- **Progress bar**: Questions completed / required
- **Node indicator**: Current node number
- **Back button**: Top-left corner
- **Encouraging messages**: Bottom feedback area

## Audio
- **Correct answer**: Cheerful chime + encouraging voice
- **Wrong answer**: Soft buzz (not punishing)
- **Button select**: Soft click
- **Question spoken**: Text-to-speech reads prompt aloud
- **Hint spoken**: Text-to-speech reads hint

## Learning Objectives
- **Number recognition**: See numerals and quantities together
- **Counting practice**: Count objects visually
- **Addition concepts**: Combining two groups
- **Subtraction concepts**: Taking away from a group
- **Problem-solving**: Multiple choice reasoning
- **Confidence building**: Gentle failure, always try again

## Technical Notes
- **Question generator**: Separate module (mathGenerator.ts) handles all math logic
- **Scene structure**: Phaser scene with state management
- **Storage**: Track correct/wrong counts, node progress
- **Text-to-speech**: Optional audio narration via Web Speech API
- **Mobile-first**: Large buttons, touch-action:none, viewport meta
- **Responsive**: Canvas scales to fit screen
- **Accessibility**: High contrast, clear fonts, keyboard navigation

## Scope
- **Size**: Medium (single HTML file, ~700-900 lines)
- **Complexity**: Question generation, state management, feedback system
- **Assets**: All procedurally drawn (no external images)
- **Time**: 2-3 hours implementation

## Differentiation from Existing Games
- **Genre uniqueness**: No existing educational math game in collection
- **Kid-focused**: Gentle learning environment, no time pressure
- **Visual learning**: Objects shown visually, not just numbers
- **Encouragement-focused**: Wrong answers lead to hints, not punishment
- **Curriculum-aligned**: Structured levels matching age-appropriate math skills