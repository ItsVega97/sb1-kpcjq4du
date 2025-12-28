import { useState, useRef } from 'react';
import { GameMenu } from './components/GameMenu';
import { GameCanvas } from './game/gameCanvas';
import { GameEngine } from './game/gameEngine';

function App() {
  const [gameStarted, setGameStarted] = useState(false);
  const [highScore, setHighScore] = useState(1);
  const gameEngineRef = useRef<GameEngine>(new GameEngine());

  const handleGameStart = () => {
    setHighScore(gameEngineRef.current.getState().highScore);
    setGameStarted(true);
  };

  const handleGameOver = (round: number, score: number) => {
    setHighScore(score);
    setGameStarted(false);
  };

  return gameStarted ? (
    <GameCanvas onGameOver={handleGameOver} />
  ) : (
    <GameMenu highScore={highScore} onStart={handleGameStart} />
  );
}

export default App;
