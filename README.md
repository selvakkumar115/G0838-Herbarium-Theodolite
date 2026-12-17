# G0838 – HERBARIUM THEODOLITE

### 2D Browser-Based Stealth and Strategy Game

**Project ID:** G0838  
**Genre:** Strategy / Stealth  
**Difficulty:** Medium  
**Platform:** Web Browser  
**Technologies:** HTML5, CSS3, JavaScript

---

## About the Game

Herbarium Theodolite is an interactive 2D game focused on precision laser alignment and strategic rail construction.

Players operate a theodolite system inside a greenhouse environment, connecting charged nodes to construct laser viaducts across dangerous gaps.

Moving spores and contamination create additional challenges as players progress through five levels.

## Game Mechanics

### 1. Player Interaction
Players control the game character and interact with the greenhouse environment using keyboard and mouse controls.

### 2. Charged Nodes
The game contains positive and negative charged nodes. Players must consider node compatibility before constructing connections.

### 3. Laser Alignment
Players aim and align straight laser connections between selected nodes to build functional viaducts.

### 4. Rail Network Validation
The game checks connections to prevent invalid combinations of identically charged nodes within the same rail network.

### 5. Spore Contamination
Moving spores introduce hazards that can affect active rail connections and challenge the player's progress.

## Level Overview

| Level | Environment | Difficulty |
|---|---|---|
| 1 | Conservatory Basics | Beginner |
| 2 | Spore Awakening | Easy |
| 3 | Suspended Viaducts | Medium |
| 4 | Contamination Protocol | Hard |
| 5 | Grand Herbarium | Advanced |

## Technical Implementation

**HTML5 Canvas**
- Creates the main game rendering area.
- Displays game objects and interactive elements.
- Supports the 2D game environment.

**CSS3**
- Controls layout and interface styling.
- Provides responsive presentation.
- Styles the game HUD and menus.

**JavaScript**
- Handles keyboard and mouse input.
- Manages game state and level progression.
- Implements node and rail interactions.
- Controls animations and game updates.
- Manages scoring and gameplay events.

## User Controls

| Input | Action |
|---|---|
| W / A / S / D | Movement |
| Arrow Keys | Movement |
| Mouse | Aiming and interaction |
| Mouse Click | Node selection and connection |
| P | Pause / Resume |

## Interface Components

- Main game canvas
- Player indicator
- Charged node indicators
- Laser alignment display
- Rail connection display
- Score information
- Level indicator
- Timer
- Pause and restart controls
- Game completion messages

## Development Methodology

The project follows an incremental development approach.

Each development phase introduces or improves a specific game feature. Git version control is used to track source code and documentation changes throughout development.

### Development Stages

1. Foundation and environment setup
2. Player and interaction systems
3. Charged node mechanics
4. Laser and rail systems
5. Gameplay validation
6. Level design and hazards
7. Score and interface improvements
8. Game state and progression
9. Visual and audio enhancements
10. Testing and documentation

## Running the Project

**Requirements**
- Modern web browser
- Visual Studio Code (recommended)
- Live Server extension (optional)

**Steps**
1. Download or clone the repository.
2. Open the folder in Visual Studio Code.
3. Locate `index.html`.
4. Open it in a browser or use Live Server.
5. Begin playing.

## Source Code Structure

```text
G0838-Herbarium-Theodolite/
│
├── index.html
├── style.css
├── game.js
├── README.md
│
└── assets/
    ├── images/
    └── audio/
```

## Quality Assurance

The following areas should be verified before final submission:

- Canvas rendering and resizing
- Keyboard and mouse input
- Node selection and laser alignment
- Charge compatibility rules
- Spore movement and contamination
- Score and timer behavior
- Level unlocking and progression
- Pause and restart behavior
- Completion and restart states

## Educational Value

This project provides practical experience in:

- Interactive web application development
- JavaScript programming
- 2D graphics and Canvas rendering
- Game mechanics and collision detection
- Event-driven programming
- State management
- Version control using Git and GitHub

## GitHub Repository

https://github.com/selvakkumar115/G0838-Herbarium-Theodolite

## Final Note

Herbarium Theodolite demonstrates how browser technologies can be used to develop an interactive 2D strategy game with multiple levels, dynamic hazards, and precision-based gameplay.

**Align the light. Protect the herbarium. Complete the challenge.**

**Developed by Selvakkumar TK**