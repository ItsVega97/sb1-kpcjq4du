import React from 'react';
import { ShoppingCart } from 'lucide-react';

interface GameOverlayProps {
  tickets: number;
  onShopClick: () => void;
  isGameOver: boolean;
  spinsRemaining: number;
}

export const GameOverlay: React.FC<GameOverlayProps> = ({
  tickets,
  onShopClick,
  isGameOver,
  spinsRemaining,
}) => {
  return (
    <div className="absolute top-4 right-4 flex gap-3 z-40">
      {!isGameOver && spinsRemaining > 0 && (
        <button
          onClick={onShopClick}
          className="flex items-center gap-2 bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-2 px-4 rounded-lg transition-colors shadow-lg hover:shadow-xl"
        >
          <ShoppingCart className="w-4 h-4" />
          SHOP ({tickets})
        </button>
      )}
    </div>
  );
};
