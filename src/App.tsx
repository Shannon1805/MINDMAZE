/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { generateGameDataset } from './ml/datasetGenerator';
import { CARTClassifier } from './ml/cart';
import { LDAClassifier } from './ml/lda';
import { evaluateCART, evaluateLDA } from './ml/metrics';
import { MLGameController } from './ml/gameController';
import { GameEngine } from './game/gameEngine';
import { GameCanvas } from './components/GameCanvas';
import { HUD } from './components/HUD';
import { MainMenu } from './components/MainMenu';
import { GameOverModal } from './components/GameOverModal';
import { VictoryModal } from './components/VictoryModal';
import { LevelClearedModal } from './components/LevelClearedModal';
import { MLInspectorModal } from './components/MLInspectorModal';
import { PythonProjectModal } from './components/PythonProjectModal';
import { TouchControls } from './components/TouchControls';
import { Minimap } from './components/Minimap';
import { sounds } from './game/soundEffects';

export default function App() {
  // 1. Train Machine Learning Models on Initial Mount
  const { dataset, cartModel, ldaModel, mlController, cartMetrics, ldaMetrics } =
    useMemo(() => {
      // 1,200 samples generated according to game rules
      const data = generateGameDataset(1200);

      // 80% train / 20% test split
      const trainSize = Math.floor(data.length * 0.8);
      const trainSet = data.slice(0, trainSize);
      const testSet = data.slice(trainSize);

      // Fit CART Decision Tree
      const cart = new CARTClassifier(5, 8);
      cart.fit(trainSet);

      // Fit Linear Discriminant Analysis
      const lda = new LDAClassifier();
      lda.fit(trainSet);

      // Model evaluations
      const cMetrics = evaluateCART(cart, testSet);
      const lMetrics = evaluateLDA(lda, testSet);

      // Combined game controller
      const controller = new MLGameController(cart, lda);

      return {
        dataset: data,
        cartModel: cart,
        ldaModel: lda,
        mlController: controller,
        cartMetrics: cMetrics,
        ldaMetrics: lMetrics,
      };
    }, []);

  // 2. Initialize Game Engine
  const engineRef = useRef<GameEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new GameEngine(mlController);
  }
  const engine = engineRef.current;

  // React UI State
  const [gameState, setGameState] = useState<
    'MENU' | 'PLAYING' | 'LEVEL_CLEARED' | 'GAME_OVER' | 'VICTORY'
  >('MENU');
  const [engineState, setEngineState] = useState(engine.state);
  const [isMuted, setIsMuted] = useState(false);
  const [isMLInspectorOpen, setIsMLInspectorOpen] = useState(false);
  const [isPythonProjectOpen, setIsPythonProjectOpen] = useState(false);

  // Sync React state with GameEngine ticker at 15 Hz for React HUD elements
  useEffect(() => {
    const interval = setInterval(() => {
      if (engineRef.current) {
        setEngineState({ ...engineRef.current.state });
        if (engineRef.current.state.status === 'GAME_OVER') {
          setGameState('GAME_OVER');
        } else if (engineRef.current.state.status === 'LEVEL_CLEARED') {
          setGameState('LEVEL_CLEARED');
        } else if (engineRef.current.state.status === 'VICTORY') {
          setGameState('VICTORY');
        }
      }
    }, 66); // ~15 FPS sync for HUD

    return () => clearInterval(interval);
  }, []);

  // Keyboard controls handler
  const keysPressed = useRef<{ [key: string]: boolean }>({});

  const updateInputFromKeys = useCallback(() => {
    let dx = 0;
    let dy = 0;
    const k = keysPressed.current;

    if (k['ArrowUp'] || k['w'] || k['W']) dy -= 1;
    if (k['ArrowDown'] || k['s'] || k['S']) dy += 1;
    if (k['ArrowLeft'] || k['a'] || k['A']) dx -= 1;
    if (k['ArrowRight'] || k['d'] || k['D']) dx += 1;

    const isSprinting = !!(k['Shift'] || k['ShiftLeft'] || k['ShiftRight']);
    engine.updateInput(dx, dy, isSprinting);
  }, [engine]);

  const handleStartGame = (startingLevel: number = 1) => {
    engine.restart(startingLevel);
    setGameState('PLAYING');
    setEngineState({ ...engine.state });
    sounds.startAmbient();
  };

  const handleAdvanceLevel = () => {
    engine.advanceNextLevel();
    setGameState('PLAYING');
    setEngineState({ ...engine.state });
  };

  const handleRestartCurrentLevel = () => {
    engine.restart(engine.state.currentLevel);
    setGameState('PLAYING');
    setEngineState({ ...engine.state });
  };

  const handleRestartFromBeginning = () => {
    engine.restart(1);
    setGameState('PLAYING');
    setEngineState({ ...engine.state });
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent scrolling on arrows/space
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      keysPressed.current[e.key] = true;

      if (e.key === ' ' || e.key === 'e' || e.key === 'E') {
        engine.interact();
      } else if (e.key === 'm' || e.key === 'M') {
        setIsMLInspectorOpen((prev) => !prev);
      } else if (e.key === 'r' || e.key === 'R') {
        if (gameState === 'GAME_OVER') {
          handleRestartCurrentLevel();
        } else if (gameState === 'VICTORY') {
          handleRestartFromBeginning();
        } else if (gameState === 'LEVEL_CLEARED') {
          handleAdvanceLevel();
        }
      }

      updateInputFromKeys();
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current[e.key] = false;
      updateInputFromKeys();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameState, engine, updateInputFromKeys]);

  const handleToggleMute = () => {
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    sounds.setMuted(newMuted);
  };

  const handleInteract = () => {
    engine.interact();
  };

  return (
    <div className="relative w-screen h-screen bg-slate-950 flex flex-col overflow-hidden font-sans select-none">
      {/* Top HUD Bar */}
      <HUD
        state={engineState}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        onOpenMLInspector={() => setIsMLInspectorOpen(true)}
        onOpenPythonProject={() => setIsPythonProjectOpen(true)}
        onRestart={handleRestartFromBeginning}
      />

      {/* Main Game Canvas Viewport */}
      <main className="flex-1 relative flex items-center justify-center p-2 sm:p-4 overflow-hidden">
        <GameCanvas engine={engine} onInteract={handleInteract} />

        {/* Top-Left Viewport Mini-Map Overlay */}
        {gameState === 'PLAYING' && <Minimap state={engineState} />}

        {/* Mobile Touch Controls */}
        {gameState === 'PLAYING' && (
          <TouchControls
            onDirection={(dx, dy, isSprinting) => engine.updateInput(dx, dy, isSprinting)}
            onInteract={handleInteract}
          />
        )}

        {/* Main Menu Screen */}
        {gameState === 'MENU' && (
          <MainMenu
            onStartGame={handleStartGame}
            onOpenMLInspector={() => setIsMLInspectorOpen(true)}
            onOpenPythonProject={() => setIsPythonProjectOpen(true)}
          />
        )}

        {/* Level Cleared Transition Screen */}
        {gameState === 'LEVEL_CLEARED' && (
          <LevelClearedModal
            state={engineState}
            onAdvanceLevel={handleAdvanceLevel}
          />
        )}

        {/* Game Over Screen */}
        {gameState === 'GAME_OVER' && (
          <GameOverModal
            state={engineState}
            onRestartCurrentLevel={handleRestartCurrentLevel}
            onRestartFromBeginning={handleRestartFromBeginning}
          />
        )}

        {/* Victory Screen */}
        {gameState === 'VICTORY' && (
          <VictoryModal
            state={engineState}
            onRestart={handleRestartFromBeginning}
            onOpenMLInspector={() => setIsMLInspectorOpen(true)}
            onContinueEndless={handleAdvanceLevel}
          />
        )}
      </main>

      {/* Real-time ML Telemetry & Inspector Modal */}
      <MLInspectorModal
        isOpen={isMLInspectorOpen}
        onClose={() => setIsMLInspectorOpen(false)}
        cartModel={cartModel}
        ldaModel={ldaModel}
        dataset={dataset}
        currentFeatures={engineState.currentFeatures}
        currentMLResult={engineState.mlResult}
        cartMetrics={cartMetrics}
        ldaMetrics={ldaMetrics}
      />

      {/* Complete Python Project Source & ZIP Exporter Modal */}
      <PythonProjectModal
        isOpen={isPythonProjectOpen}
        onClose={() => setIsPythonProjectOpen(false)}
        dataset={dataset}
      />
    </div>
  );
}
