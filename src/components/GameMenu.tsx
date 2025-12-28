import React from 'react';

interface GameMenuProps {
  highScore: number;
  onStart: () => void;
}

export const GameMenu: React.FC<GameMenuProps> = ({ highScore, onStart }) => {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4 overflow-hidden">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-12 float-animation">
          <h1 className="text-5xl font-black text-yellow-400 glow-text mb-2" style={{ textShadow: '4px 4px 0 #ff3333' }}>
            CASINO
          </h1>
          <h2 className="text-5xl font-black text-red-500 mb-4" style={{ textShadow: '4px 4px 0 #ffff00' }}>
            BOYAL
          </h2>
          <p className="text-yellow-300 text-sm tracking-widest">~ PIXEL ART ROGUELIKE ROULETTE ~</p>
        </div>

        <div className="bg-gray-950 border-4 border-yellow-600 p-8 mb-8 shadow-2xl">
          <div className="mb-8">
            <h3 className="text-yellow-400 font-bold text-lg mb-4">[ MISSION ]</h3>
            <p className="text-yellow-100 mb-3 text-sm">Survive rounds of casino roulette betting. Each round has a profit target you must reach within a limited number of spins.</p>
            <p className="text-yellow-100 mb-3 text-sm">Bet strategically, accumulate chips, and earn tickets for upgrades. Difficulty increases with each round.</p>
            <p className="text-yellow-100 text-sm">Collect traps and items in the shop to boost your odds. How far can you climb?</p>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-gray-900 p-4 border-2 border-cyan-500">
              <h4 className="text-cyan-400 font-bold mb-2 text-sm">[ BET TYPES ]</h4>
              <ul className="text-xs text-cyan-200 space-y-1 font-mono">
                <li>• Red/Black (1:1)</li>
                <li>• Odd/Even (1:1)</li>
                <li>• Column (2:1)</li>
                <li>• Exact Num (35:1)</li>
              </ul>
            </div>
            <div className="bg-gray-900 p-4 border-2 border-green-500">
              <h4 className="text-green-400 font-bold mb-2 text-sm">[ REWARDS ]</h4>
              <ul className="text-xs text-green-200 space-y-1 font-mono">
                <li>• Win round = Ticket</li>
                <li>• +50% bonus = Extra</li>
                <li>• Shop items = Power</li>
                <li>• Per round = Grow</li>
              </ul>
            </div>
          </div>

          <div className="bg-gray-900 border-2 border-yellow-500 p-4 text-center">
            <p className="text-yellow-400 text-xs font-mono mb-1">[ BEST ROUNDS REACHED ]</p>
            <p className="text-3xl font-black text-yellow-300" style={{ textShadow: '2px 2px 0 #ff3333' }}>{highScore}</p>
          </div>
        </div>

        <button
          onClick={onStart}
          className="w-full bg-red-600 hover:bg-red-700 text-white font-black text-xl py-4 transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-2xl border-4 border-red-900"
          style={{ textShadow: '2px 2px 0 rgba(0,0,0,0.8)' }}
        >
          &gt;&gt; START GAME &lt;&lt;
        </button>

        <div className="mt-8 grid grid-cols-3 gap-4 text-center text-xs text-yellow-300 font-mono">
          <div className="border-2 border-yellow-600 p-3 bg-gray-900">
            <p className="font-bold mb-1">[ROUNDS]</p>
            <p className="text-yellow-100">Progressive</p>
          </div>
          <div className="border-2 border-yellow-600 p-3 bg-gray-900">
            <p className="font-bold mb-1">[ITEMS]</p>
            <p className="text-yellow-100">Magic & Power</p>
          </div>
          <div className="border-2 border-yellow-600 p-3 bg-gray-900">
            <p className="font-bold mb-1">[ROGUELIKE]</p>
            <p className="text-yellow-100">Every Run New</p>
          </div>
        </div>
      </div>
    </div>
  );
};
