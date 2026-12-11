# 🧠 MINDMAZE – Machine Learning Powered 2D Adventure Game

**Think. Explore. Survive.**

MINDMAZE is an interactive 2D mystery labyrinth game that combines game development with Machine Learning algorithms. Players explore challenging maze environments, avoid enemies and traps, collect treasures, and progress through increasingly difficult levels.

The game integrates two Machine Learning algorithms, **Classification and Regression Trees (CART)** and **Linear Discriminant Analysis (LDA)**, to classify game situations and provide real-time insights into the game environment.

## 🚀 Features

- **Interactive 2D Gameplay:** Explore a maze environment with keyboard and touch controls.
- **Three Progressive Levels:** Choose between three levels with increasing difficulty.
- **Machine Learning Integration:** Implements CART and LDA classification algorithms.
- **Real-Time ML Analysis:** View model predictions and performance metrics through the ML Inspector.
- **Dynamic Game Environment:** Encounter enemies, traps, clues, treasures, and locked doors.
- **Health and Scoring System:** Monitor player health, score, and exploration progress.
- **Mini-Map:** Track your exploration of the maze.
- **Sound Effects:** Includes game audio with mute functionality.
- **Python Project Export:** Access the Python ML project through the in-game interface.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React.js | User Interface |
| TypeScript | Application Logic |
| Vite | Development Server and Build Tool |
| Tailwind CSS | Styling |
| Machine Learning | Game Situation Classification |
| CART | Decision Tree Classification |
| LDA | Linear Discriminant Analysis |
| Lucide React | Icons |
| Canvas Confetti | Visual Effects |

## 🤖 Machine Learning Implementation

MINDMAZE implements two Machine Learning algorithms:

### 1. Classification and Regression Trees (CART)

CART is used to classify game situations into different event categories:

- SAFE
- ENEMY
- TRAP
- CLUE
- TREASURE
- LOCKED_DOOR

### 2. Linear Discriminant Analysis (LDA)

LDA classifies the game environment into three major zones:

- SAFE_ZONE
- DANGER_ZONE
- TREASURE_ZONE

### Dataset and Training

- Generates a synthetic dataset of 1,200 game-state samples.
- Uses an 80:20 training and testing split.
- Trains both CART and LDA models.
- Evaluates model performance using classification metrics.

The trained models are integrated into the game controller to analyse the current game situation.

## 🎮 Game Controls

| Key | Action |
|---|---|
| W / ↑ | Move Up |
| S / ↓ | Move Down |
| A / ← | Move Left |
| D / → | Move Right |
| Shift | Sprint |
| Space / E | Interact |
| M | Open ML Inspector |
| R | Restart / Continue depending on game state |

Touch controls are also available for supported mobile devices.

## 💻 Installation and Setup

### Prerequisites

- Node.js
- npm
- Visual Studio Code (recommended)

### Step 1: Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### Step 2: Navigate to the Project Folder

```bash
cd MINDMAZE
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Start the Development Server

```bash
npm run dev
```

### Step 5: Open the Game

Open the local URL displayed in your terminal. By default:

```text
http://localhost:3000/
```

## 📦 Available Commands

| Command | Description |
|---|---|
| `npm install` | Install project dependencies |
| `npm run dev` | Start development server |
| `npm run lint` | Run TypeScript checks |
| `npm run build` | Generate production build |
| `npm run preview` | Preview production build |

## 📂 Project Structure

```text
MINDMAZE/
│
├── src/
│   ├── components/
│   │   ├── GameCanvas.tsx
│   │   ├── HUD.tsx
│   │   ├── MainMenu.tsx
│   │   ├── Minimap.tsx
│   │   ├── TouchControls.tsx
│   │   ├── GameOverModal.tsx
│   │   ├── VictoryModal.tsx
│   │   ├── MLInspectorModal.tsx
│   │   └── PythonProjectModal.tsx
│   │
│   ├── game/
│   │   ├── gameEngine.ts
│   │   ├── mapData.ts
│   │   └── soundEffects.ts
│   │
│   ├── ml/
│   │   ├── cart.ts
│   │   ├── lda.ts
│   │   ├── datasetGenerator.ts
│   │   ├── gameController.ts
│   │   ├── metrics.ts
│   │   └── types.ts
│   │
│   ├── App.tsx
│   ├── main.tsx
│   ├── index.css
│   └── pythonCodebase.ts
│
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 🎯 Objective

The main objective of MINDMAZE is to demonstrate how Machine Learning algorithms can be integrated into an interactive gaming environment.

The project combines game mechanics, real-time classification, and algorithm performance analysis to create an educational and engaging gaming experience.

## 🔮 Future Enhancements

- Introduce additional Machine Learning algorithms.
- Improve AI-based enemy behaviour.
- Add more challenging maze environments.
- Enhance model accuracy and evaluation.
- Introduce additional gameplay features and levels.

## 👩‍💻 Project Information

**Project Name:** MINDMAZE

**Category:** Game Development | Machine Learning | Artificial Intelligence

**Frontend:** React.js, TypeScript, Tailwind CSS

**ML Algorithms:** CART and LDA

---

⭐ If you find this project interesting, consider giving the repository a star!

**MINDMAZE – Think. Explore. Survive.**
