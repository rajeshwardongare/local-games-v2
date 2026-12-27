# 40 - Word Garden (Kids Learning)

## Pitch
An English vocabulary building game for ages 5-10 where children learn spelling and word recognition by growing a virtual garden. Each correct word answer helps flowers bloom, creating a nurturing environment for language learning. Perfect for primary school students learning English as a second language.

## Core Loop
- **Word presentation**: Show an English word with audio pronunciation
- **Multiple choice**: 4 options (correct spelling + 3 distractors)
- **Tap to answer**: Select the correct spelling
- **Garden growth**: Correct answers make flowers bloom and grow
- **Collection**: Complete garden sets to earn rewards

## Game Mechanics

### Word Categories
Words organized by difficulty and theme:

#### Beginner (Ages 5-7)
- **Animals**: cat, dog, bird, fish, horse, cow, pig, sheep
- **Colors**: red, blue, green, yellow, orange, purple, pink, white
- **Numbers**: one, two, three, four, five, six, seven, eight
- **Family**: mom, dad, sister, brother, baby, family

#### Intermediate (Ages 7-9)
- **Food**: apple, banana, bread, cheese, milk, water, rice, egg
- **School**: book, pencil, teacher, student, class, desk, chair
- **Body**: head, hand, foot, eye, ear, nose, mouth, arm
- **Nature**: tree, flower, grass, sun, moon, star, sky, cloud

#### Advanced (Ages 9-10)
- **Weather**: sunny, rainy, cloudy, windy, snowy, stormy
- **Clothes**: shirt, pants, dress, shoes, hat, coat, socks
- **Places**: house, school, park, store, garden, beach, mountain
- **Actions**: run, jump, swim, eat, drink, read, write, play

### Question Types

#### 1. Spelling Challenge
- **Prompt**: "Which spelling is correct?"
- **Audio**: Word is spoken aloud
- **Options**: 4 different spellings (1 correct, 3 common misspellings)
- **Example**: 
  - Correct: "apple"
  - Wrong: "aple", "appel", "aple"

#### 2. Listening Recognition
- **Prompt**: "Listen and choose the word"
- **Audio**: Word pronounced clearly
- **Options**: 4 different words (text only, no audio)
- **Example**: Audio says "banana", options show: banana, bandana, bananna, banane

#### 3. Picture Match (Optional Enhancement)
- **Prompt**: "What is this?"
- **Visual**: Simple emoji/SVG representation
- **Options**: 4 word choices
- **Example**: 🍎 with options: apple, orange, banana, grape

### Garden System

#### Flower Types
Each word category has associated flowers:
- **Animal words** → Dog flowers, cat flowers
- **Color words** → Rainbow flowers
- **Food words** → Fruit flowers
- **Nature words** → Tree flowers

#### Growth Stages
1. **Seed** (0 correct answers)
2. **Sprout** (1 correct answer)
3. **Bud** (2 correct answers)
4. **Flower** (3 correct answers)
5. **Mature flower** (complete - can be collected)

#### Garden Progression
- **Plot 1**: 8 seeds (Beginner words)
- **Plot 2**: 8 seeds (Intermediate words)
- **Plot 3**: 8 seeds (Advanced words)
- **Total**: 24 words to master for complete garden

### Scoring & Rewards
- **Correct answer**: +10 points, water the garden
- **Wrong answer**: Show correct spelling, gentle hint
- **Streak bonus**: 5 correct in a row = +20 bonus points
- **Perfect round**: All 8 questions correct = +50 bonus
- **Stars**: Based on accuracy percentage
  - 90-100% = 3 stars ⭐⭐⭐
  - 70-89% = 2 stars ⭐⭐
  - 50-69% = 1 star ⭐
  - Below 50% = 0 stars

### Difficulty Progression
- **Level 1**: 6 questions, 10 seconds per question (optional timer)
- **Level 2**: 8 questions, no timer
- **Level 3**: 10 questions, mixed difficulty
- **Endless mode**: Continuous questions, track streak

## Controls

### Mobile/Tap
- **Tap answer**: Select spelling option
- **Tap speaker**: Replay audio pronunciation
- **Large buttons**: Min 60px height for easy tapping

### Keyboard
- **1/2/3/4**: Quick select answer option
- **Space/Enter**: Replay audio
- **Arrow keys**: Navigate options
- **Enter**: Confirm selection

### Mouse
- **Click answer**: Select option
- **Click speaker**: Replay audio

## Visual Design

### Garden Theme
- **Background**: Gradient sky (blue to light blue), sun, clouds
- **Garden plot**: Brown soil rectangle with fence border
- **Flowers**: Procedurally drawn with:
  - Stem (green line)
  - Leaves (green ovals)
  - Petals (colored circles in flower pattern)
  - Center (yellow circle)
- **Growth animation**: Smooth transitions between stages

### Word Display
- **Large text**: 2rem font for word options
- **Clear fonts**: Sans-serif, high contrast
- **Audio button**: Speaker icon with pulse animation
- **Progress bar**: Shows question number / total

### Color Scheme
- **Correct answer**: Green highlight (#4CAF50)
- **Wrong answer**: Gentle red (#FF6B6B)
- **Selected**: Blue border (#2196F3)
- **Background**: Soft pastels, not overwhelming

### Animations
- **Flower growth**: Scale up smoothly (0.3s ease-out)
- **Correct answer**: Confetti particles + flower blooms
- **Wrong answer**: Gentle shake, then show correct
- **Streak milestone**: Special celebration effect

## Audio
- **Word pronunciation**: Clear, slow speech (Web Speech API)
- **Correct answer**: Cheerful chime + nature sounds
- **Wrong answer**: Soft buzz (not punishing)
- **Button click**: Subtle click sound
- **Background**: Optional gentle ambient music (toggle)

## Learning Objectives
- **Spelling accuracy**: Practice correct letter sequences
- **Listening skills**: Recognize words when spoken
- **Vocabulary building**: Learn 50+ common English words
- **Phonemic awareness**: Connect sounds to letters
- **Confidence building**: Positive reinforcement, no pressure

## Technical Notes
- **Web Speech API**: Use `speechSynthesis` for pronunciation
  - Fallback: Pre-recorded audio if available
  - Rate: 0.8 (slightly slower for clarity)
  - Pitch: 1.0 (natural)
- **Word bank**: JSON object with categories and difficulty levels
- **Storage**: Save progress (completed words, stars, garden state) to localStorage
- **Mobile-first**: Large touch targets, responsive layout
- **Accessibility**: High contrast, clear fonts, keyboard navigation
- **Performance**: Smooth animations, no lag on mobile

## Scope
- **Size**: Medium-Large (single HTML file, ~1000-1200 lines)
- **Complexity**: Word management, audio synthesis, garden state, animations
- **Assets**: Procedurally drawn flowers, emoji for pictures
- **Time**: 3-4 hours implementation

## Differentiation from Existing Games
- **Genre uniqueness**: No existing English learning game in collection
- **Nurturing mechanic**: Garden growth provides visual progress
- **Multi-sensory**: Combines visual, auditory, and kinesthetic learning
- **Age-appropriate**: Gentle difficulty curve, encouraging feedback
- **Educational value**: Practical English vocabulary for real-world use

## Adaptation Notes
Adapted from [tamakiramimy/kids-learning-games](https://github.com/tamakiramimy/kids-learning-games) repository's "Word Garden" (单词花园) concept, but:
- Simplified for standalone single-file implementation
- Removed complex bridge-building mechanics
- Added garden growth visualization
- Made more suitable for English (not just Chinese) learners
- Added optional picture matching for younger kids