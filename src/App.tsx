import { useEffect, useRef, useState } from 'react';
import { HudOverlay } from './components/HudOverlay';
import { TitleOverlay } from './components/TitleOverlay';
import { MonsterPuzzleEngine } from './game/engine';
import { GameSnapshot } from './game/types';

const INITIAL_SNAPSHOT: GameSnapshot = {
  phase: 'title',
  level: 1,
  seed: 0,
  score: 0,
  bestScore: 0,
  filledCells: 0,
  totalCells: 16,
  cuts: 0,
  stitches: 0,
  frankensteins: 0,
  elapsedSeconds: 0,
  tool: 'move',
  muted: false,
  canUndo: false,
  canRotate: true,
  inCutMode: false,
  cutSource: null,
  activeBlockCount: 0,
  stitchSeamCount: 0,
  frankensteinSeamCount: 0,
  hintMessage: null,
  isNewBest: false,
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<MonsterPuzzleEngine | null>(null);
  const [snap, setSnap] = useState<GameSnapshot>(INITIAL_SNAPSHOT);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new MonsterPuzzleEngine(canvas, (nextSnap) => {
      setSnap(nextSnap);
    });
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#d7ede1]">
      <canvas
        ref={canvasRef}
        data-testid="game-canvas"
        tabIndex={0}
        className={`block w-full h-full outline-none touch-none ${
          snap.tool === 'cut'
            ? 'cursor-crosshair'
            : snap.tool === 'stitch'
            ? 'cursor-pointer'
            : 'cursor-grab active:cursor-grabbing'
        }`}
        aria-label="Papan Permainan Potong dan Jahit Monster"
      />

      {snap.phase === 'title' ? (
        <TitleOverlay
          bestScore={snap.bestScore}
          level={snap.level}
          onStart={() => engineRef.current?.startGame()}
        />
      ) : (
        <HudOverlay
          snap={snap}
          onTool={(tool) => engineRef.current?.setTool(tool)}
          onRotate={() => engineRef.current?.rotateSelected()}
          onUndo={() => engineRef.current?.undo()}
          onHint={() => engineRef.current?.triggerHint()}
          onRestart={() => engineRef.current?.restartLevel()}
          onRandomLevel={() => engineRef.current?.generateRandomLevel()}
          onNextLevel={() => engineRef.current?.nextLevel()}
          onTogglePause={() => engineRef.current?.togglePause()}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onGoTitle={() => engineRef.current?.goToTitle()}
          onConfirmCut={() => engineRef.current?.confirmCut()}
          onCancelCut={() => engineRef.current?.cancelCutMode()}
        />
      )}
    </main>
  );
}
