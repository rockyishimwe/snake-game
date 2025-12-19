import React, { useState, useEffect, useRef } from "react";
import "./App.css";

const BOARD_SIZE = 400;
const CELL = 20;

function App() {
  const canvasRef = useRef(null);

  const [snake, setSnake] = useState([
    { x: 100, y: 100 },
    { x: 80, y: 100 },
    { x: 60, y: 100 },
  ]);
  const [food, setFood] = useState(getRandomFood());
  const [direction, setDirection] = useState({ x: 20, y: 0 });
  const [score, setScore] = useState(0);
  const [speed, setSpeed] = useState(150);
  const [gameOver, setGameOver] = useState(false);

  function getRandomFood() {
    return {
      x: Math.floor((Math.random() * BOARD_SIZE) / CELL) * CELL,
      y: Math.floor((Math.random() * BOARD_SIZE) / CELL) * CELL,
    };
  }

  useEffect(() => {
    const handleKey = (e) => {
      switch (e.key) {
        case "ArrowUp":
          if (direction.y === 0) setDirection({ x: 0, y: -CELL });
          break;
        case "ArrowDown":
          if (direction.y === 0) setDirection({ x: 0, y: CELL });
          break;
        case "ArrowLeft":
          if (direction.x === 0) setDirection({ x: -CELL, y: 0 });
          break;
        case "ArrowRight":
          if (direction.x === 0) setDirection({ x: CELL, y: 0 });
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [direction]);

  useEffect(() => {
    if (gameOver) return;

    const interval = setInterval(() => {
      moveSnake();
    }, speed);

    return () => clearInterval(interval);
  });

  function moveSnake() {
    const newSnake = [...snake];
    const head = {
      x: newSnake[0].x + direction.x,
      y: newSnake[0].y + direction.y,
    };
    newSnake.unshift(head);

    // Hit wall
    if (
      head.x < 0 ||
      head.x >= BOARD_SIZE ||
      head.y < 0 ||
      head.y >= BOARD_SIZE
    ) {
      setGameOver(true);
      return;
    }

    // Hit self
    for (let i = 1; i < newSnake.length; i++) {
      if (head.x === newSnake[i].x && head.y === newSnake[i].y) {
        setGameOver(true);
        return;
      }
    }

    // Eat food
    if (head.x === food.x && head.y === food.y) {
      setFood(getRandomFood());
      setScore(score + 1);

      if (speed > 50) setSpeed(speed - 5);
    } else {
      newSnake.pop();
    }

    setSnake(newSnake);
  }

  function resetGame() {
    setSnake([
      { x: 100, y: 100 },
      { x: 80, y: 100 },
      { x: 60, y: 100 },
    ]);
    setFood(getRandomFood());
    setDirection({ x: 20, y: 0 });
    setScore(0);
    setSpeed(150);
    setGameOver(false);
  }

  return (
    <div className="container">
      <h1 className="title"> MODERN SNAKE GAME</h1>
      <div className="score">Score: {score}</div>

      <div className="game-board">
        {/* Snake */}
        {snake.map((part, index) => (
          <div
            key={index}
            className={index === 0 ? "snake-head" : "snake-segment"}
            style={{ left: part.x, top: part.y }}
          ></div>
        ))}

        {/* Food */}
        <div className="apple" style={{ left: food.x, top: food.y }}></div>

        {gameOver && (
          <div className="game-over">
            <h2>Game Over</h2>
            <button onClick={resetGame}>Play Again</button>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
