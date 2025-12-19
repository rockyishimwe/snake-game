import { useState, useEffect, useRef } from "react";

export default function SnakeGame() {
  const canvasRef = useRef(null);

  const size = 20;        
  const tile = 16;        

  const [snake, setSnake] = useState([[8, 8]]);
  const [food, setFood] = useState([4, 4]);
  const [direction, setDirection] = useState([1, 0]);
  const [speed, setSpeed] = useState(200);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => Number(localStorage.getItem("highScore")) || 0);
  const [gameOver, setGameOver] = useState(false);
  const [paused, setPaused] = useState(false);
  const [menu, setMenu] = useState(true);
  const [obstacles, setObstacles] = useState([[10, 10], [5, 14]]);

  const generateFood = () => {
    let f;
    do {
      f = [Math.floor(Math.random() * size), Math.floor(Math.random() * size)];
    } while (
      snake.some((s) => s[0] === f[0] && s[1] === f[1]) ||
      obstacles.some((o) => o[0] === f[0] && o[1] === f[1])
    );
    return f;
  };

  useEffect(() => {
    const handleKey = (e) => {
      if (menu) return;
      if (e.key === "p") setPaused((p) => !p);
      if (paused || gameOver) return;

      if (e.key === "ArrowUp" && direction[1] !== 1) setDirection([0, -1]);
      if (e.key === "ArrowDown" && direction[1] !== -1) setDirection([0, 1]);
      if (e.key === "ArrowLeft" && direction[0] !== 1) setDirection([-1, 0]);
      if (e.key === "ArrowRight" && direction[0] !== -1) setDirection([1, 0]);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [direction, paused, gameOver, menu]);

  useEffect(() => {
    if (menu || paused || gameOver) return;

    const interval = setInterval(() => {
      setSnake((prev) => {
        const head = prev[0];
        const newHead = [head[0] + direction[0], head[1] + direction[1]];

        if (
          newHead[0] < 0 ||
          newHead[0] >= size ||
          newHead[1] < 0 ||
          newHead[1] >= size
        ) {
          setGameOver(true);
          return prev;
        }

        if (prev.some((p) => p[0] === newHead[0] && p[1] === newHead[1])) {
          setGameOver(true);
          return prev;
        }

        if (obstacles.some((o) => o[0] === newHead[0] && o[1] === newHead[1])) {
          setGameOver(true);
          return prev;
        }

        let newSnake = [newHead, ...prev];

        if (newHead[0] === food[0] && newHead[1] === food[1]) {
          const newFood = generateFood();
          setFood(newFood);
          setScore((s) => s + 1);
          setSpeed((sp) => Math.max(60, sp - 10));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    }, speed);

    return () => clearInterval(interval);
  }, [direction, food, speed, paused, gameOver, menu]);

  //  DRAWING: rounded snake + distinct head 
  useEffect(() => {
    if (menu) return;
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    // clear
    ctx.clearRect(0, 0, size * tile, size * tile);

    // background
    ctx.fillStyle = "#0b1020";
    ctx.fillRect(0, 0, size * tile, size * tile);

    // faint grid
    ctx.strokeStyle = "rgba(255,255,255,0.03)";
    ctx.lineWidth = 1;
    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        ctx.strokeRect(i * tile, j * tile, tile, tile);
      }
    }

    // draw obstacles (square)
    ctx.fillStyle = "#ff7f2a";
    obstacles.forEach(([x, y]) => {
      ctx.fillRect(x * tile + 1, y * tile + 1, tile - 2, tile - 2);
    });

    // helper: draw a rounded segment (circle)
    const drawSegment = (x, y, isHead = false) => {
      const cx = x * tile + tile / 2;
      const cy = y * tile + tile / 2;
      const radius = Math.max(2, tile * 0.42); // radius relative to tile

      // head glow
      if (isHead) {
        ctx.save();
        ctx.shadowBlur = 12;
        ctx.shadowColor = "rgba(0,255,140,0.35)";
      }

      // body / head color
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = isHead ? "#00ff8c" : "#22c55e";
      ctx.fill();
      ctx.closePath();

      if (isHead) {
        ctx.restore();

        // draw simple eyes facing current direction
        const dir = direction || [1, 0];
        // small offset in the direction of travel
        const forwardOffsetX = dir[0] * tile * 0.18;
        const forwardOffsetY = dir[1] * tile * 0.18;
        // perpendicular offset for two eyes
        const perpX = -dir[1];
        const perpY = dir[0];

        const eye1x = cx + forwardOffsetX + perpX * tile * 0.14;
        const eye1y = cy + forwardOffsetY + perpY * tile * 0.14;
        const eye2x = cx + forwardOffsetX - perpX * tile * 0.14;
        const eye2y = cy + forwardOffsetY - perpY * tile * 0.14;

        ctx.beginPath();
        ctx.fillStyle = "#000";
        ctx.arc(eye1x, eye1y, Math.max(1, tile * 0.06), 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(eye2x, eye2y, Math.max(1, tile * 0.06), 0, Math.PI * 2);
        ctx.fill();

        // optional small white highlight on eyes
        ctx.beginPath();
        ctx.fillStyle = "rgba(255,255,255,0.8)";
        ctx.arc(eye1x - (dir[0] * 0.6 + perpX * 0.3), eye1y - (dir[1] * 0.6 + perpY * 0.3), Math.max(0.5, tile * 0.02), 0, Math.PI * 2);
        ctx.fill();
      }
    };

    // draw snake: body then head
    for (let i = snake.length - 1; i >= 0; i--) {
      const [x, y] = snake[i];
      const isHead = i === 0;
      drawSegment(x, y, isHead);
    }

    // draw food (small circle)
    ctx.beginPath();
    const fx = food[0] * tile + tile / 2;
    const fy = food[1] * tile + tile / 2;
    const foodR = Math.max(2, tile * 0.30);
    ctx.arc(fx, fy, foodR, 0, Math.PI * 2);
    ctx.fillStyle = "#ff4d6d";
    ctx.fill();
    ctx.closePath();

  }, [snake, food, obstacles, menu, direction, tile]);

  // ------------------------------------------------------------

  const startGame = () => {
    setMenu(false);
    setGameOver(false);
    setPaused(false);
    setSpeed(200);
    setScore(0);
    setSnake([[8, 8]]);
    setFood(generateFood());
  };

  const saveHighScore = () => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem("highScore", score);
    }
  };

  useEffect(() => {
    if (gameOver) saveHighScore();
  }, [gameOver]);

  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", marginTop: 24, gap: 12 }}>
      <h1 style={{ fontSize: 28, fontWeight: 700 }}>Snake Game</h1>

      {menu && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
          <h2 style={{ fontSize: 20 }}>Welcome!</h2>
          <button style={{ padding: "10px 20px", background: "#10b981", color: "white", borderRadius: 10 }} onClick={startGame}>
            Start Game
          </button>
          <p>High Score: {highScore}</p>
        </div>
      )}

      {!menu && (
        <>
          <div style={{ fontSize: 16 }}>Score: {score} | High Score: {highScore}</div>
          {paused && <p style={{ color: "#f59e0b", fontSize: 16 }}>Paused</p>}
          {gameOver && <p style={{ color: "#ef4444", fontSize: 16 }}>Game Over!</p>}

          <canvas
            ref={canvasRef}
            width={size * tile}
            height={size * tile}
            style={{ border: "1px solid rgba(255,255,255,0.06)", borderRadius: 8, marginTop: 8 }}
          />

          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <button style={{ padding: "8px 12px", background: "#3b82f6", color: "white", borderRadius: 8 }} onClick={() => setPaused((p) => !p)}>
              {paused ? "Resume" : "Pause"}
            </button>
            <button style={{ padding: "8px 12px", background: "#ef4444", color: "white", borderRadius: 8 }} onClick={startGame}>
              Restart
            </button>
          </div>

          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <button onClick={() => setDirection([0, -1])} style={{ padding: 8, borderRadius: 6 }}>▲</button>
            <button onClick={() => setDirection([-1, 0])} style={{ padding: 8, borderRadius: 6 }}>◀</button>
            <button onClick={() => setDirection([1, 0])} style={{ padding: 8, borderRadius: 6 }}>▶</button>
            <button onClick={() => setDirection([0, 1])} style={{ padding: 8, borderRadius: 6 }}>▼</button>
          </div>
        </>
      )}
    </div>
  );
}
