import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameEngine } from './gameEngine';
import { PixelRenderer } from './pixelRenderer';
import { SoundSystem } from './soundSystem';
import { ShopOverlay } from '../components/ShopOverlay';
import { Bet } from './types';

interface GameCanvasProps {
  onGameOver?: (round: number, score: number) => void;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({ onGameOver }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameEngineRef = useRef<GameEngine>(new GameEngine());
  const rendererRef = useRef<PixelRenderer | null>(null);
  const soundRef = useRef<SoundSystem>(new SoundSystem());
  const [gameState, setGameState] = useState(gameEngineRef.current.getState());
  const [spinning, setSpinning] = useState(false);
  const [betAmount, setBetAmount] = useState(10);
  const [selectedBet, setSelectedBet] = useState<Bet['type']>('red');
  const [lastWinningNumber, setLastWinningNumber] = useState<number | undefined>();
  const [showShop, setShowShop] = useState(false);
  const [spinResult, setSpinResult] = useState<{ payout: number; won: boolean } | null>(null);
  const [purchasedItems, setPurchasedItems] = useState<string[]>([]);
  const animationFrameRef = useRef<number>();

  const gameEngine = gameEngineRef.current;

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    canvas.width = 256 * 4;
    canvas.height = 144 * 4;

    rendererRef.current = new PixelRenderer(canvas, 4);
    gameEngine.startRound();
    setGameState(gameEngine.getState());

    const render = () => {
      const renderer = rendererRef.current;
      if (!renderer) return;

      renderer.clear();
      drawGameUI(renderer, gameState, spinning, lastWinningNumber);

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [gameEngine, gameState, spinning, lastWinningNumber]);

  const drawGameUI = (
    renderer: PixelRenderer,
    state: ReturnType<typeof gameEngine.getState>,
    isSpinning: boolean,
    winningNumber?: number,
  ) => {
    const canvas = renderer.getContext().canvas;
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2.2;
    const rouletteRadius = 50;

    renderer.drawRoulette(centerX, centerY, rouletteRadius, winningNumber);

    const hudY = centerY + rouletteRadius + 15;
    renderer.drawText(`RND:${state.round}`, 20, hudY, '#00ff00', 7);
    renderer.drawText(`$${state.chips}`, 60, hudY, '#ffff00', 7);
    renderer.drawText(`OBJ:$${state.objective}`, 110, hudY, '#ffaa00', 7);
    renderer.drawText(`ACC:$${state.accumulated}`, 190, hudY, '#00ffff', 7);

    const spinsY = hudY + 12;
    renderer.drawText(`SPINS:${state.spinsRemaining}`, 20, spinsY, '#ff9999', 7);
    renderer.drawText(`TICKETS:${state.tickets}`, 110, spinsY, '#ff99ff', 7);

    const barY = spinsY + 12;
    renderer.drawText('GOAL:', 20, barY, '#ffffff', 6);
    renderer.drawBar(
      60,
      barY - 1,
      150,
      8,
      Math.min(1, state.accumulated / state.objective),
      '#00ff00',
    );

    const betY = barY + 20;
    drawBetSection(renderer, betY, selectedBet, betAmount, isSpinning);

    if (!isSpinning && state.spinsRemaining > 0 && !state.gameOver && !showShop) {
      renderer.drawButton(200, betY + 30, 52, 12, 'SPIN!', true);
    }

    if (spinResult && state.spinsRemaining > 0 && !showShop) {
      const resultText = spinResult.won ? `WIN+$${spinResult.payout}` : 'LOST';
      const resultColor = spinResult.won ? '#00ff00' : '#ff0000';
      renderer.drawText(resultText, centerX - 30, hudY - 10, resultColor, 8);
    }

    if (state.spinsRemaining === 0 && !state.gameOver && !showShop) {
      renderer.drawButton(180, betY + 50, 72, 14, 'NEXT ROUND', true);
    }

    if (state.gameOver) {
      renderer.drawText('GAME OVER!', centerX - 35, centerY - 20, '#ff0000', 10);
      renderer.drawText(`REACHED ROUND ${state.round}`, centerX - 50, centerY, '#ffff00', 8);
      renderer.drawButton(centerX - 35, centerY + 20, 70, 14, 'RESTART', true);
    }
  };

  const drawBetSection = (
    renderer: PixelRenderer,
    y: number,
    selected: Bet['type'],
    amount: number,
    disabled: boolean,
  ) => {
    const bets = [
      { label: 'RED', value: 'red' as const },
      { label: 'BLK', value: 'black' as const },
      { label: 'ODD', value: 'odd' as const },
      { label: 'EVN', value: 'even' as const },
    ];

    renderer.drawText('BET:', 20, y, '#ffffff', 6);

    bets.forEach((btn, i) => {
      const x = 45 + i * 40;
      const isSelected = btn.value === selected;
      renderer.ctx.fillStyle = isSelected ? '#ff6b6b' : '#444444';
      renderer.ctx.fillRect(x, y - 2, 38, 10);

      renderer.ctx.strokeStyle = '#ffffff';
      renderer.ctx.lineWidth = 1;
      renderer.ctx.strokeRect(x, y - 2, 38, 10);

      renderer.ctx.fillStyle = '#ffffff';
      renderer.ctx.font = 'bold 5px monospace';
      renderer.ctx.textAlign = 'center';
      renderer.ctx.textBaseline = 'middle';
      renderer.ctx.fillText(btn.label, x + 19, y + 3);
    });

    renderer.drawText(`AMT:$${amount}`, 200, y, '#ffffff', 6);
  };

  const handleSpin = async () => {
    if (spinning || gameState.spinsRemaining <= 0 || gameState.gameOver) return;

    const bet: Bet = {
      type: selectedBet,
      amount: betAmount,
    };

    if (!gameEngine.placeBet(bet)) return;

    setSpinning(true);
    setSpinResult(null);
    soundRef.current.playSpinSound();

    await new Promise((resolve) => setTimeout(resolve, 300));

    const { winningNumber, result } = gameEngine.spin();
    setLastWinningNumber(winningNumber);

    if (result.payout > 0) {
      soundRef.current.playWinSound();
    } else {
      soundRef.current.playLoseSound();
    }

    setSpinResult({
      payout: result.payout,
      won: result.payout > 0,
    });
    setGameState(gameEngine.getState());

    setSpinning(false);
  };

  const handleNextRound = () => {
    const endResult = gameEngine.endRound();

    if (endResult === 'lose') {
      setGameState(gameEngine.getState());
      onGameOver?.(gameState.round, gameState.highScore);
    } else {
      gameEngine.startRound();
      setLastWinningNumber(undefined);
      setSpinResult(null);
      setGameState(gameEngine.getState());
    }
  };

  const handleRestart = () => {
    gameEngine.resetGame();
    gameEngine.startRound();
    setGameState(gameEngine.getState());
    setLastWinningNumber(undefined);
    setSpinResult(null);
    setSpinning(false);
    setShowShop(false);
    setPurchasedItems([]);
  };

  const handlePurchaseItem = (itemId: string) => {
    if (gameEngine.purchaseItem(itemId)) {
      soundRef.current.playClickSound();
      setPurchasedItems([...purchasedItems, itemId]);
      setGameState(gameEngine.getState());
    }
  };

  const handleCanvasClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas || showShop) return;

      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) / 4;
      const y = (e.clientY - rect.top) / 4;

      const betOptions = [
        { x: 45, label: 'red' },
        { x: 85, label: 'black' },
        { x: 125, label: 'odd' },
        { x: 165, label: 'even' },
      ];

      for (const bet of betOptions) {
        if (x > bet.x && x < bet.x + 38 && y > 108 && y < 118) {
          setSelectedBet(bet.label as Bet['type']);
          return;
        }
      }

      if (x > 200 && x < 252 && y > 138 && y < 150) {
        if (!spinning && gameState.spinsRemaining > 0 && !gameState.gameOver) {
          handleSpin();
        }
        if (!spinning && gameState.spinsRemaining === 0 && !gameState.gameOver) {
          handleNextRound();
        }
        if (gameState.gameOver) {
          handleRestart();
        }
      }
    },
    [gameState, spinning, showShop],
  );

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-gray-950 to-black p-4">
      <div className="relative">
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          className="border-4 border-yellow-600 bg-black shadow-2xl cursor-pointer"
          style={{ imageRendering: 'pixelated' }}
        />
        <div className="absolute top-4 right-4 flex gap-3">
          {!gameState.gameOver && gameState.spinsRemaining > 0 && (
            <button
              onClick={() => setShowShop(true)}
              className="flex items-center gap-2 bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-2 px-4 rounded transition-colors shadow-lg text-sm"
            >
              🛍 SHOP ({gameState.tickets})
            </button>
          )}
        </div>
      </div>
      <ShopOverlay
        isOpen={showShop}
        tickets={gameState.tickets}
        availableItems={gameEngine.getAvailableItems()}
        purchasedItems={purchasedItems}
        onPurchase={handlePurchaseItem}
        onClose={() => setShowShop(false)}
      />
    </div>
  );
};
