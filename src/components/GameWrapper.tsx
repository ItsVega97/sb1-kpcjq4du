import React, { useState } from 'react';
import { GameCanvas } from '../game/gameCanvas';
import { GameOverlay } from './GameOverlay';
import { ShopOverlay } from './ShopOverlay';

interface GameWrapperProps {
  onGameOver?: (round: number, score: number) => void;
}

export const GameWrapper: React.FC<GameWrapperProps> = ({ onGameOver }) => {
  const [showShop, setShowShop] = useState(false);
  const [gameState, setGameState] = useState({
    tickets: 0,
    isGameOver: false,
    spinsRemaining: 5,
  });

  return (
    <div className="relative w-full h-full">
      <GameCanvas
        onGameOver={(round, score) => {
          setGameState((prev) => ({ ...prev, isGameOver: true }));
          onGameOver?.(round, score);
        }}
      />
      <GameOverlay
        tickets={gameState.tickets}
        onShopClick={() => setShowShop(true)}
        isGameOver={gameState.isGameOver}
        spinsRemaining={gameState.spinsRemaining}
      />
    </div>
  );
};
