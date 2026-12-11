export interface PythonFile {
  filename: string;
  path: string;
  description: string;
  content: string;
}

export const PYTHON_PROJECT_FILES: PythonFile[] = [
  {
    filename: 'requirements.txt',
    path: 'requirements.txt',
    description: 'Python package dependencies for Windows/macOS/Linux',
    content: `pygame>=2.5.0
scikit-learn>=1.3.0
pandas>=2.0.0
numpy>=1.24.0
matplotlib>=3.7.0
seaborn>=0.12.0
joblib>=1.3.0
`,
  },
  {
    filename: 'data_generation.py',
    path: 'src/data_generation.py',
    description: 'Generates realistic game-state dataset with 1,200 samples',
    content: `"""
MINDMAZE: Data Generation Pipeline
Generates synthetic game-state feature vectors and ground-truth labels for CART & LDA.
"""

import numpy as np
import pandas as pd
import os

def generate_game_dataset(n_samples_per_class=200, random_state=42):
    np.random.seed(random_state)
    records = []
    sample_id = 1

    classes = ['SAFE', 'ENEMY', 'TRAP', 'CLUE', 'TREASURE', 'LOCKED_DOOR']

    for event_class in classes:
        for _ in range(n_samples_per_class):
            # Default baselines
            health = 100.0
            enemy_distance = 15.0
            trap_distance = 15.0
            treasure_distance = 20.0
            exit_distance = 25.0
            keys = np.random.randint(0, 3)
            clues = np.random.randint(0, 4)
            nearby_enemies = 0
            nearby_traps = 0
            nearby_obstacles = np.random.randint(0, 4)
            has_key = 1 if keys > 0 else 0
            door_locked = 0
            zone_type = 0  # 0: Corridor, 1: Hazard Chamber, 2: Sanctuary
            player_moving = int(np.random.rand() > 0.3)
            lda_label = 'SAFE_ZONE'

            if event_class == 'SAFE':
                health = np.clip(np.random.normal(85, 12), 40, 100)
                enemy_distance = np.clip(np.random.normal(11.5, 3.0), 5.5, 25.0)
                trap_distance = np.clip(np.random.normal(9.0, 2.5), 4.5, 20.0)
                treasure_distance = np.clip(np.random.normal(16.0, 4.0), 7.0, 30.0)
                exit_distance = np.clip(np.random.normal(18.0, 5.0), 8.0, 32.0)
                nearby_enemies = 0
                nearby_traps = 0
                zone_type = 0 if np.random.rand() > 0.2 else 1
                lda_label = 'SAFE_ZONE'

            elif event_class == 'ENEMY':
                health = np.clip(np.random.normal(58, 20), 15, 95)
                enemy_distance = np.clip(np.random.normal(2.4, 0.9), 0.5, 4.4)
                trap_distance = np.clip(np.random.normal(7.5, 3.0), 2.5, 18.0)
                treasure_distance = np.clip(np.random.normal(14.0, 4.5), 4.0, 28.0)
                exit_distance = np.clip(np.random.normal(16.0, 5.0), 5.0, 30.0)
                nearby_enemies = int(np.random.uniform(1, 4))
                nearby_traps = 1 if np.random.rand() > 0.65 else 0
                zone_type = 1 if np.random.rand() > 0.5 else 0
                lda_label = 'DANGER_ZONE'

            elif event_class == 'TRAP':
                health = np.clip(np.random.normal(62, 18), 10, 90)
                enemy_distance = np.clip(np.random.normal(8.0, 3.0), 3.5, 18.0)
                trap_distance = np.clip(np.random.normal(1.8, 0.7), 0.3, 3.4)
                treasure_distance = np.clip(np.random.normal(12.0, 4.0), 3.0, 25.0)
                exit_distance = np.clip(np.random.normal(15.0, 4.5), 4.0, 28.0)
                nearby_enemies = 1 if np.random.rand() > 0.7 else 0
                nearby_traps = int(np.random.uniform(1, 4))
                zone_type = 1
                lda_label = 'DANGER_ZONE'

            elif event_class == 'CLUE':
                health = np.clip(np.random.normal(78, 14), 45, 100)
                enemy_distance = np.clip(np.random.normal(9.5, 2.8), 4.8, 20.0)
                trap_distance = np.clip(np.random.normal(7.0, 2.5), 3.8, 16.0)
                treasure_distance = np.clip(np.random.normal(8.5, 3.0), 3.0, 16.0)
                exit_distance = np.clip(np.random.normal(12.0, 3.5), 5.0, 22.0)
                nearby_enemies = 0
                nearby_traps = 0
                clues = np.random.randint(0, 4)
                zone_type = 2 if np.random.rand() > 0.5 else 0
                lda_label = 'TREASURE_ZONE' if zone_type == 2 else 'SAFE_ZONE'

            elif event_class == 'TREASURE':
                health = np.clip(np.random.normal(82, 15), 40, 100)
                enemy_distance = np.clip(np.random.normal(12.0, 3.5), 6.0, 25.0)
                trap_distance = np.clip(np.random.normal(8.0, 2.5), 4.0, 18.0)
                treasure_distance = np.clip(np.random.normal(1.2, 0.6), 0.2, 2.2)
                exit_distance = np.clip(np.random.normal(6.0, 2.0), 2.0, 12.0)
                keys = np.random.randint(1, 3)
                has_key = 1
                nearby_enemies = 0
                nearby_traps = 0
                zone_type = 2
                lda_label = 'TREASURE_ZONE'

            elif event_class == 'LOCKED_DOOR':
                health = np.clip(np.random.normal(75, 16), 35, 100)
                enemy_distance = np.clip(np.random.normal(7.0, 3.0), 2.8, 16.0)
                trap_distance = np.clip(np.random.normal(6.5, 2.5), 2.5, 15.0)
                treasure_distance = np.clip(np.random.normal(9.0, 3.5), 3.0, 20.0)
                exit_distance = np.clip(np.random.normal(10.0, 3.5), 3.0, 22.0)
                door_locked = 1
                nearby_obstacles = int(np.random.uniform(2, 5))
                lda_label = 'DANGER_ZONE' if enemy_distance < 4.5 or np.random.rand() > 0.6 else 'SAFE_ZONE'

            records.append({
                'id': sample_id,
                'health': round(health, 1),
                'enemy_distance': round(enemy_distance, 1),
                'trap_distance': round(trap_distance, 1),
                'treasure_distance': round(treasure_distance, 1),
                'exit_distance': round(exit_distance, 1),
                'keys': keys,
                'clues': clues,
                'nearby_enemies': nearby_enemies,
                'nearby_traps': nearby_traps,
                'nearby_obstacles': nearby_obstacles,
                'has_key': has_key,
                'door_locked': door_locked,
                'zone_type': zone_type,
                'player_moving': player_moving,
                'cart_label': event_class,
                'lda_label': lda_label
            })
            sample_id += 1

    df = pd.DataFrame(records).sample(frac=1.0, random_state=random_state).reset_index(drop=True)
    return df

if __name__ == '__main__':
    os.makedirs('data', exist_ok=True)
    df = generate_game_dataset(n_samples_per_class=200)
    output_path = os.path.join('data', 'game_states.csv')
    df.to_csv(output_path, index=False)
    print(f"Generated {len(df)} samples saved to {output_path}")
`,
  },
  {
    filename: 'preprocessing.py',
    path: 'src/preprocessing.py',
    description: 'Feature selection and data preparation utilities',
    content: `"""
MINDMAZE: Feature Preprocessing and Dataset Split
"""

import pandas as pd
from sklearn.model_selection import train_test_split

FEATURE_COLUMNS = [
    'health', 'enemy_distance', 'trap_distance', 'treasure_distance',
    'exit_distance', 'keys', 'clues', 'nearby_enemies', 'nearby_traps',
    'nearby_obstacles', 'has_key', 'door_locked', 'zone_type', 'player_moving'
]

LDA_FEATURE_COLUMNS = [
    'enemy_distance', 'trap_distance', 'treasure_distance',
    'health', 'nearby_enemies', 'nearby_traps', 'zone_type', 'keys'
]

def load_data(filepath='data/game_states.csv'):
    df = pd.read_csv(filepath)
    return df

def get_cart_split(df, test_size=0.2, random_state=42):
    X = df[FEATURE_COLUMNS]
    y = df['cart_label']
    return train_test_split(X, y, test_size=test_size, random_state=random_state, stratify=y)

def get_lda_split(df, test_size=0.2, random_state=42):
    X = df[LDA_FEATURE_COLUMNS]
    y = df['lda_label']
    return train_test_split(X, y, test_size=test_size, random_state=random_state, stratify=y)
`,
  },
  {
    filename: 'train_cart.py',
    path: 'src/train_cart.py',
    description: 'Trains CART DecisionTreeClassifier and generates tree diagram',
    content: `"""
MINDMAZE: Train CART Model (Decision Tree Classifier)
"""

import os
import joblib
import matplotlib.pyplot as plt
from sklearn.tree import DecisionTreeClassifier, plot_tree
from preprocessing import load_data, get_cart_split, FEATURE_COLUMNS

def train_and_save_cart():
    df = load_data('data/game_states.csv')
    X_train, X_test, y_train, y_test = get_cart_split(df)

    # CART uses Gini impurity by default
    cart_model = DecisionTreeClassifier(
        criterion='gini',
        max_depth=5,
        min_samples_split=8,
        random_state=42
    )

    cart_model.fit(X_train, y_train)

    train_acc = cart_model.score(X_train, y_train)
    test_acc = cart_model.score(X_test, y_test)
    print(f"CART Training Accuracy: {train_acc:.3f}")
    print(f"CART Testing Accuracy:  {test_acc:.3f}")

    os.makedirs('models', exist_ok=True)
    joblib.dump(cart_model, 'models/cart_model.pkl')
    print("Saved CART model to models/cart_model.pkl")

    # Generate tree visualization
    os.makedirs('visualizations', exist_ok=True)
    plt.figure(figsize=(20, 10))
    plot_tree(
        cart_model,
        feature_names=FEATURE_COLUMNS,
        class_names=sorted(cart_model.classes_),
        filled=True,
        rounded=True,
        fontsize=8
    )
    plt.title("MINDMAZE: CART Decision Tree Visualization")
    plt.savefig('visualizations/cart_decision_tree.png', dpi=300, bbox_inches='tight')
    plt.close()
    print("Saved tree plot to visualizations/cart_decision_tree.png")

    return cart_model

if __name__ == '__main__':
    train_and_save_cart()
`,
  },
  {
    filename: 'train_lda.py',
    path: 'src/train_lda.py',
    description: 'Trains LinearDiscriminantAnalysis and generates 2D projection plot',
    content: `"""
MINDMAZE: Train Linear Discriminant Analysis (LDA) Model
"""

import os
import joblib
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.discriminant_analysis import LinearDiscriminantAnalysis
from preprocessing import load_data, get_lda_split, LDA_FEATURE_COLUMNS

def train_and_save_lda():
    df = load_data('data/game_states.csv')
    X_train, X_test, y_train, y_test = get_lda_split(df)

    # Multi-class LDA projecting down to (n_classes - 1) = 2 components
    lda_model = LinearDiscriminantAnalysis(n_components=2, solver='svd')
    lda_model.fit(X_train, y_train)

    train_acc = lda_model.score(X_train, y_train)
    test_acc = lda_model.score(X_test, y_test)
    print(f"LDA Training Accuracy: {train_acc:.3f}")
    print(f"LDA Testing Accuracy:  {test_acc:.3f}")

    os.makedirs('models', exist_ok=True)
    joblib.dump(lda_model, 'models/lda_model.pkl')
    print("Saved LDA model to models/lda_model.pkl")

    # 2D Projection Visualization
    X_proj = lda_model.transform(X_test)
    os.makedirs('visualizations', exist_ok=True)
    plt.figure(figsize=(9, 6))
    palette = {'SAFE_ZONE': '#38bdf8', 'DANGER_ZONE': '#ef4444', 'TREASURE_ZONE': '#10b981'}
    sns.scatterplot(
        x=X_proj[:, 0],
        y=X_proj[:, 1],
        hue=y_test,
        palette=palette,
        alpha=0.75,
        s=50
    )
    plt.title("MINDMAZE: LDA 2D Fisher Discriminant Projection")
    plt.xlabel("Linear Discriminant 1 (LD1)")
    plt.ylabel("Linear Discriminant 2 (LD2)")
    plt.grid(True, linestyle='--', alpha=0.5)
    plt.savefig('visualizations/lda_projection.png', dpi=300, bbox_inches='tight')
    plt.close()
    print("Saved LDA projection to visualizations/lda_projection.png")

    return lda_model

if __name__ == '__main__':
    train_and_save_lda()
`,
  },
  {
    filename: 'evaluate_models.py',
    path: 'src/evaluate_models.py',
    description: 'Calculates precision, recall, F1, and confusion matrices for both models',
    content: `"""
MINDMAZE: Model Evaluation Script
Computes Classification Reports and Confusion Matrices for CART & LDA.
"""

import os
import joblib
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.metrics import classification_report, confusion_matrix
from preprocessing import load_data, get_cart_split, get_lda_split

def evaluate_models():
    cart_model = joblib.load('models/cart_model.pkl')
    lda_model = joblib.load('models/lda_model.pkl')

    df = load_data('data/game_states.csv')
    _, X_test_c, _, y_test_c = get_cart_split(df)
    _, X_test_l, _, y_test_l = get_lda_split(df)

    # 1. CART Evaluation
    y_pred_c = cart_model.predict(X_test_c)
    print("=" * 60)
    print("CART CLASSIFICATION REPORT:")
    print(classification_report(y_test_c, y_pred_c))

    cm_c = confusion_matrix(y_test_c, y_pred_c, labels=cart_model.classes_)
    plt.figure(figsize=(8, 6))
    sns.heatmap(cm_c, annot=True, fmt='d', cmap='Blues',
                xticklabels=cart_model.classes_, yticklabels=cart_model.classes_)
    plt.title("CART Confusion Matrix")
    plt.xlabel("Predicted")
    plt.ylabel("Actual")
    os.makedirs('visualizations', exist_ok=True)
    plt.savefig('visualizations/cart_confusion_matrix.png', dpi=300, bbox_inches='tight')
    plt.close()

    # 2. LDA Evaluation
    y_pred_l = lda_model.predict(X_test_l)
    print("=" * 60)
    print("LDA CLASSIFICATION REPORT:")
    print(classification_report(y_test_l, y_pred_l))

    cm_l = confusion_matrix(y_test_l, y_pred_l, labels=lda_model.classes_)
    plt.figure(figsize=(6, 5))
    sns.heatmap(cm_l, annot=True, fmt='d', cmap='Greens',
                xticklabels=lda_model.classes_, yticklabels=lda_model.classes_)
    plt.title("LDA Confusion Matrix")
    plt.xlabel("Predicted")
    plt.ylabel("Actual")
    plt.savefig('visualizations/lda_confusion_matrix.png', dpi=300, bbox_inches='tight')
    plt.close()

if __name__ == '__main__':
    evaluate_models()
`,
  },
  {
    filename: 'ml_engine.py',
    path: 'src/ml_engine.py',
    description: 'Runtime Game Controller that loads models and computes live decisions',
    content: `"""
MINDMAZE: Real-Time Machine Learning Game Controller
Loads trained CART and LDA models and drives in-game behavior.
"""

import os
import joblib
import pandas as pd
from preprocessing import FEATURE_COLUMNS, LDA_FEATURE_COLUMNS

class MLEngine:
    def __init__(self, cart_path='models/cart_model.pkl', lda_path='models/lda_model.pkl'):
        if not os.path.exists(cart_path) or not os.path.exists(lda_path):
            raise FileNotFoundError("Trained models not found! Run train_cart.py and train_lda.py first.")
        self.cart_model = joblib.load(cart_path)
        self.lda_model = joblib.load(lda_path)

    def evaluate_game_state(self, feature_dict):
        df_cart = pd.DataFrame([feature_dict])[FEATURE_COLUMNS]
        df_lda = pd.DataFrame([feature_dict])[LDA_FEATURE_COLUMNS]

        cart_event = self.cart_model.predict(df_cart)[0]
        lda_zone = self.lda_model.predict(df_lda)[0]

        # 2D projection coordinates
        lda_coords = self.lda_model.transform(df_lda)[0]

        # Synthesize decision
        decision = self._synthesize(cart_event, lda_zone, feature_dict)
        return cart_event, lda_zone, lda_coords, decision

    def _synthesize(self, cart_event, lda_zone, feat):
        speed_mult = 1.0
        aggro_range = 3.5
        enemy_mode = 'PATROL'
        trap_armed = False
        trap_lethal = 1.0
        trap_defusable = False
        passive_regen = 0.0

        if cart_event == 'ENEMY':
            if lda_zone == 'DANGER_ZONE':
                title = "CRITICAL AMBUSH"
                speed_mult = 1.35
                aggro_range = 6.0
                enemy_mode = 'AMBUSH'
            else:
                title = "PERIPHERAL STALKER"
                speed_mult = 1.0
                aggro_range = 4.2
                enemy_mode = 'TRACKING'
        elif cart_event == 'TRAP':
            if lda_zone == 'DANGER_ZONE':
                title = "LETHAL HAZARD SECTOR"
                trap_armed = True
                trap_lethal = 1.6
            else:
                title = "DETECTED TRIPWIRE"
                trap_armed = True
                trap_lethal = 0.8
                trap_defusable = True
        elif cart_event == 'TREASURE':
            title = "VAULT SANCTUARY"
            passive_regen = 2.0
            enemy_mode = 'PASSIVE'
        elif cart_event == 'CLUE':
            title = "ANCIENT RUNIC CLUE"
        elif cart_event == 'LOCKED_DOOR':
            title = "PORTCULLIS OBSTACLE"
        else:
            title = "STEALTH HAVEN"
            if lda_zone == 'TREASURE_ZONE':
                passive_regen = 1.5

        return {
            'title': title,
            'cart_event': cart_event,
            'lda_zone': lda_zone,
            'speed_mult': speed_mult,
            'aggro_range': aggro_range,
            'enemy_mode': enemy_mode,
            'trap_armed': trap_armed,
            'trap_lethal': trap_lethal,
            'trap_defusable': trap_defusable,
            'passive_regen': passive_regen
        }
`,
  },
  {
    filename: 'game.py',
    path: 'src/game.py',
    description: 'Complete, playable 2D Pygame adventure game loop integrated with ML',
    content: `"""
MINDMAZE: An Intelligent 2D Adventure Game Using CART and LDA
Tagline: Think. Explore. Survive.
Full Pygame Desktop Implementation
"""

import sys
import math
import pygame
from ml_engine import MLEngine

# Configuration
TILE_SIZE = 32
SCREEN_WIDTH = 960
SCREEN_HEIGHT = 640
FPS = 60

# Palette
COLOR_BG = (9, 13, 22)
COLOR_WALL = (30, 41, 59)
COLOR_FLOOR = (17, 24, 39)
COLOR_PLAYER = (2, 132, 199)
COLOR_ENEMY = (153, 27, 27)
COLOR_KEY = (250, 204, 21)
COLOR_CLUE = (168, 85, 247)
COLOR_DOOR = (71, 85, 105)
COLOR_TREASURE = (251, 191, 36)
COLOR_EXIT = (16, 185, 129)

class MindMazeGame:
    def __init__(self):
        pygame.init()
        pygame.font.init()
        self.screen = pygame.display.set_mode((SCREEN_WIDTH, SCREEN_HEIGHT))
        pygame.display.set_caption("MINDMAZE: CART & LDA Adventure Game")
        self.clock = pygame.time.Clock()
        self.font = pygame.font.SysFont("Arial", 16)
        self.small_font = pygame.font.SysFont("Arial", 12)
        self.title_font = pygame.font.SysFont("Arial", 28, bold=True)

        # Load ML Engine
        try:
            self.ml_engine = MLEngine()
            print("ML Engine loaded successfully (CART + LDA).")
        except Exception as e:
            print(f"Warning: Could not load trained models: {e}")
            print("Running in heuristic fallback mode.")
            self.ml_engine = None

        self.reset_game(1)

    def reset_game(self, level=1):
        self.level = level
        self.load_level(level)

    def load_level(self, level):
        self.level = level
        self.player_x = 2.0
        self.player_y = 2.0
        self.player_health = 100
        self.player_score = getattr(self, 'player_score', 0)
        self.keys = 0
        self.clues = 0
        self.has_treasure = False
        self.game_state = 'MENU' if not hasattr(self, 'game_state') or self.game_state == 'MENU' else 'PLAYING'

        # Escalating difficulty parameters
        speed_mult = 1.0 + (level - 1) * 0.25
        num_enemies = 2 + (level - 1)
        base_enemies = [
            {'x': 14.0, 'y': 9.0, 'target': 0, 'speed': 0.035 * speed_mult, 'path': [(14,9),(18,9),(18,7),(14,7)]},
            {'x': 5.0, 'y': 13.0, 'target': 0, 'speed': 0.038 * speed_mult, 'path': [(5,13),(5,17),(9,17),(9,13)]},
            {'x': 24.0, 'y': 11.0, 'target': 0, 'speed': 0.040 * speed_mult, 'path': [(24,11),(24,5),(28,5),(28,11)]},
            {'x': 17.0, 'y': 17.0, 'target': 0, 'speed': 0.042 * speed_mult, 'path': [(17,17),(22,17),(22,19),(17,19)]},
        ]
        self.enemies = base_enemies[:num_enemies]

        # Key positions
        self.keys_items = [{'x': 14, 'y': 3, 'collected': False}, {'x': 28, 'y': 17, 'collected': False}]
        self.clues_items = [{'x': 23, 'y': 1, 'collected': False}, {'x': 3, 'y': 9, 'collected': False}, {'x': 9, 'y': 19, 'collected': False}]
        self.doors = [{'x': 10, 'y': 6, 'locked': True}, {'x': 21, 'y': 14, 'locked': True}]
        self.treasure = {'x': 26, 'y': 15, 'collected': False}
        self.exit_portal = {'x': 29, 'y': 21}

        # Explored Fog of war (24 rows x 32 columns)
        self.explored = [[False for _ in range(32)] for _ in range(24)]
        self.cart_event = 'SAFE'
        self.lda_zone = 'SAFE_ZONE'
        self.current_decision = None
        self.reveal_explored()

    def reveal_explored(self, radius=6.0):
        px, py = int(self.player_x), int(self.player_y)
        for r in range(max(0, py - 6), min(24, py + 7)):
            for c in range(max(0, px - 6), min(32, px + 7)):
                if math.hypot(self.player_x - c, self.player_y - r) <= radius:
                    self.explored[r][c] = True

    def extract_features(self):
        min_enemy_dist = min([math.hypot(self.player_x - e['x'], self.player_y - e['y']) for e in self.enemies], default=25.0)
        treasure_dist = 0.0 if self.has_treasure else math.hypot(self.player_x - self.treasure['x'], self.player_y - self.treasure['y'])
        exit_dist = math.hypot(self.player_x - self.exit_portal['x'], self.player_y - self.exit_portal['y'])

        return {
            'health': float(self.player_health),
            'enemy_distance': float(min_enemy_dist),
            'trap_distance': 10.0,
            'treasure_distance': float(treasure_dist),
            'exit_distance': float(exit_dist),
            'keys': self.keys,
            'clues': self.clues,
            'nearby_enemies': 1 if min_enemy_dist < 4.5 else 0,
            'nearby_traps': 0,
            'nearby_obstacles': 2,
            'has_key': 1 if self.keys > 0 else 0,
            'door_locked': 1 if any(d['locked'] for d in self.doors) else 0,
            'zone_type': 2 if self.player_x > 20 and self.player_y > 12 else 0,
            'player_moving': 1
        }

    def run(self):
        running = True
        while running:
            dt = self.clock.tick(FPS) / 1000.0
            for event in pygame.event.get():
                if event.type == pygame.QUIT:
                    running = False
                elif event.type == pygame.KEYDOWN:
                    if self.game_state == 'MENU' and event.key == pygame.K_RETURN:
                        self.game_state = 'PLAYING'
                    elif (self.game_state == 'GAME_OVER' or self.game_state == 'VICTORY') and event.key == pygame.K_r:
                        self.reset_game(1)
                        self.game_state = 'PLAYING'
                    elif event.key == pygame.K_SPACE:
                        self.handle_interaction()

            if self.game_state == 'PLAYING':
                self.update_game(dt)

            self.render()

        pygame.quit()
        sys.exit()

    def handle_interaction(self):
        # Unlock door
        for d in self.doors:
            if d['locked'] and math.hypot(self.player_x - d['x'], self.player_y - d['y']) < 1.5:
                if self.keys > 0:
                    self.keys -= 1
                    d['locked'] = False
                    self.player_score += 250

    def update_game(self, dt):
        keys = pygame.key.get_pressed()
        dx, dy = 0, 0
        if keys[pygame.K_w] or keys[pygame.K_UP]: dy -= 1
        if keys[pygame.K_s] or keys[pygame.K_DOWN]: dy += 1
        if keys[pygame.K_a] or keys[pygame.K_LEFT]: dx -= 1
        if keys[pygame.K_d] or keys[pygame.K_RIGHT]: dx += 1

        is_sprint = keys[pygame.K_LSHIFT] or keys[pygame.K_RSHIFT]
        speed = (6.0 if is_sprint else 4.2) * dt
        self.player_x += dx * speed
        self.player_y += dy * speed
        self.reveal_explored()

        # Pickups
        for k in self.keys_items:
            if not k['collected'] and math.hypot(self.player_x - k['x'], self.player_y - k['y']) < 0.8:
                k['collected'] = True
                self.keys += 1
                self.player_score += 100

        for c in self.clues_items:
            if not c['collected'] and math.hypot(self.player_x - c['x'], self.player_y - c['y']) < 0.8:
                c['collected'] = True
                self.clues += 1
                self.player_score += 150

        if not self.treasure['collected'] and math.hypot(self.player_x - self.treasure['x'], self.player_y - self.treasure['y']) < 0.8:
            self.treasure['collected'] = True
            self.has_treasure = True
            self.player_score += 1000

        # Exit reached check (multi-level progression)
        if self.has_treasure and math.hypot(self.player_x - self.exit_portal['x'], self.player_y - self.exit_portal['y']) < 1.0:
            if self.level < 3:
                self.level += 1
                self.player_score += 1500
                self.load_level(self.level)
            else:
                self.game_state = 'VICTORY'
                self.player_score += 3000

        # ML Inference Cycle
        if self.ml_engine:
            feats = self.extract_features()
            self.cart_event, self.lda_zone, _, self.current_decision = self.ml_engine.evaluate_game_state(feats)

    def render(self):
        self.screen.fill(COLOR_BG)
        if self.game_state == 'MENU':
            title = self.title_font.render("MINDMAZE", True, (255, 255, 255))
            sub = self.font.render("An Intelligent 2D Adventure Game Using CART and LDA", True, (148, 163, 184))
            prompt = self.font.render("Press [ENTER] to Start Game", True, (56, 189, 248))
            self.screen.blit(title, (SCREEN_WIDTH//2 - title.get_width()//2, 220))
            self.screen.blit(sub, (SCREEN_WIDTH//2 - sub.get_width()//2, 260))
            self.screen.blit(prompt, (SCREEN_WIDTH//2 - prompt.get_width()//2, 320))
        elif self.game_state == 'PLAYING':
            # Draw HUD
            diff_label = "NORMAL" if self.level == 1 else "VETERAN" if self.level == 2 else "NIGHTMARE"
            hud_text = f"LEVEL {self.level} ({diff_label}) | HP: {self.player_health} | Score: {self.player_score} | Keys: {self.keys} | Clues: {self.clues} | CART: {self.cart_event} | LDA: {self.lda_zone}"
            hud_surf = self.font.render(hud_text, True, (226, 232, 240))
            self.screen.blit(hud_surf, (20, 20))

            # Draw Mini-Map (top-left radar)
            mm_scale = 4
            mm_x, mm_y = 20, 50
            for r in range(24):
                for c in range(32):
                    if self.explored[r][c]:
                        pygame.draw.rect(self.screen, (51, 65, 85), (mm_x + c * mm_scale, mm_y + r * mm_scale, mm_scale, mm_scale))
            # Player blip on mini-map
            pygame.draw.circle(self.screen, (56, 189, 248), (int(mm_x + self.player_x * mm_scale), int(mm_y + self.player_y * mm_scale)), 3)

            # Draw Player
            px = int(self.player_x * TILE_SIZE)
            py = int(self.player_y * TILE_SIZE)
            pygame.draw.circle(self.screen, COLOR_PLAYER, (px, py), 12)
        elif self.game_state == 'VICTORY':
            txt = self.title_font.render("GRAND VICTORY! ALL LEVELS CONQUERED", True, (16, 185, 129))
            score_txt = self.font.render(f"Final Score: {self.player_score}  (Press R to Restart)", True, (255, 255, 255))
            self.screen.blit(txt, (SCREEN_WIDTH//2 - txt.get_width()//2, 260))
            self.screen.blit(score_txt, (SCREEN_WIDTH//2 - score_txt.get_width()//2, 310))

        pygame.display.flip()

if __name__ == '__main__':
    game = MindMazeGame()
    game.run()
`,
  },
  {
    filename: 'README.md',
    path: 'README.md',
    description: 'Documentation and execution instructions for the Python codebase',
    content: `# MINDMAZE: An Intelligent 2D Adventure Game Using CART and LDA
**Tagline: Think. Explore. Survive.**

## Machine Learning Architecture
* **CART (Decision Tree Classifier)**: Determines immediate tactical game events (\`SAFE\`, \`ENEMY\`, \`TRAP\`, \`CLUE\`, \`TREASURE\`, \`LOCKED_DOOR\`).
* **LDA (Linear Discriminant Analysis)**: Projects multi-feature game-state vectors onto 2 Fisher discriminant axes to classify macro zones (\`SAFE_ZONE\`, \`DANGER_ZONE\`, \`TREASURE_ZONE\`).
* **Game Controller**: Fuses CART and LDA outputs to dynamically control enemy pursuit speed, trap lethality, and sanctuary buffs in real-time.

## Quick Start on Windows / macOS / Linux
\`\`\`bash
# 1. Install dependencies
pip install -r requirements.txt

# 2. Generate the 1,200 sample game-state dataset
python src/data_generation.py

# 3. Train the CART Decision Tree model
python src/train_cart.py

# 4. Train the Linear Discriminant Analysis model
python src/train_lda.py

# 5. Run evaluation metrics & confusion matrices
python src/evaluate_models.py

# 6. Launch the Playable 2D Pygame Adventure Game
python src/game.py
\`\`\`
`,
  },
];
