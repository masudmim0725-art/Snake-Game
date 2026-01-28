const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

canvas.width = 500;
canvas.height = 500;

/* ========= SOUNDS ========= */
const foodSound = new Audio("music/food.mp3");
const moveSound = new Audio("music/move.mp3");
const gameOverSound = new Audio("music/gameover.mp3");
const bgMusic = new Audio("music/music.mp3");

bgMusic.loop = true;
bgMusic.volume = 0.3;

/* ========= SOUND CONTROLS ========= */
let soundOn = true;
const sounds = [foodSound, moveSound, gameOverSound, bgMusic];

document.getElementById("volume").addEventListener("input", e => {
  sounds.forEach(s => (s.volume = e.target.value));
});

const soundBtn = document.getElementById("soundToggle");
soundBtn.addEventListener("click", () => {
  soundOn = !soundOn;
  sounds.forEach(s => (s.muted = !soundOn));
  soundBtn.innerText = soundOn ? "🔊 Sound ON" : "🔇 Sound OFF";
  soundBtn.classList.toggle("off", !soundOn);
  if (!soundOn) bgMusic.pause();
});

/* ========= GAME STATE ========= */
let speed = 2;
let direction = { x: 1, y: 0 };
let started = false;
let paused = false;

let score = 0;
let level = 1;
let highScore = localStorage.getItem("snakeHigh") || 0;

document.getElementById("high").innerText = highScore;

/* ========= SNAKE ========= */
let head = { x: 250, y: 250 };
let snake = [];

for (let i = 0; i < 25; i++) {
  snake.push({ x: head.x - i * 8, y: head.y });
}

/* ========= FOOD ========= */
let food = randomPoint();

/* ========= KEYBOARD ========= */
document.addEventListener("keydown", e => {
  if (e.code === "Space") {
    paused = !paused;
    if (!paused && started && soundOn) bgMusic.play().catch(() => {});
    return;
  }

  if (!started && soundOn) {
    bgMusic.play().catch(() => {});
    started = true;
  }

  if (paused) return;

  if (e.key === "ArrowUp" && direction.y === 0) direction = { x: 0, y: -1 };
  if (e.key === "ArrowDown" && direction.y === 0) direction = { x: 0, y: 1 };
  if (e.key === "ArrowLeft" && direction.x === 0) direction = { x: -1, y: 0 };
  if (e.key === "ArrowRight" && direction.x === 0) direction = { x: 1, y: 0 };

  if (soundOn) {
    moveSound.currentTime = 0;
    moveSound.play().catch(() => {});
  }
});

/* ========= MOBILE SWIPE ========= */
let sx = 0,
  sy = 0;

canvas.addEventListener("touchstart", e => {
  sx = e.touches[0].clientX;
  sy = e.touches[0].clientY;

  if (!started && soundOn) {
    bgMusic.play().catch(() => {});
    started = true;
  }
});

canvas.addEventListener("touchend", e => {
  if (paused) return;

  const dx = e.changedTouches[0].clientX - sx;
  const dy = e.changedTouches[0].clientY - sy;

  if (Math.abs(dx) > Math.abs(dy)) {
    if (dx > 30 && direction.x === 0) direction = { x: 1, y: 0 };
    if (dx < -30 && direction.x === 0) direction = { x: -1, y: 0 };
  } else {
    if (dy > 30 && direction.y === 0) direction = { x: 0, y: 1 };
    if (dy < -30 && direction.y === 0) direction = { x: 0, y: -1 };
  }
});

/* ========= HELPERS ========= */
function randomPoint() {
  return {
    x: Math.random() * (canvas.width - 40) + 20,
    y: Math.random() * (canvas.height - 40) + 20,
  };
}

function drawCircle(x, y, r, c) {
  ctx.beginPath();
  ctx.fillStyle = c;
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/* ========= DRAW ========= */
function drawSnake() {
  for (let i = snake.length - 1; i >= 0; i--) {
    let size = 10 - i * 0.15;
    if (size < 4) size = 4;
    drawCircle(
      snake[i].x,
      snake[i].y,
      size,
      i === 0 ? "#43a047" : "#66bb6a"
    );
  }
  drawEyes();
}

function drawEyes() {
  const o = 5;
  const ox = direction.y * o;
  const oy = -direction.x * o;

  drawCircle(head.x + ox, head.y + oy, 3, "white");
  drawCircle(head.x - ox, head.y - oy, 3, "white");

  drawCircle(head.x + ox + direction.x * 2, head.y + oy + direction.y * 2, 1.5, "black");
  drawCircle(head.x - ox + direction.x * 2, head.y - oy + direction.y * 2, 1.5, "black");
}

function drawFood() {
  drawCircle(food.x, food.y, 6, "#ff5252");
}

/* ========= GAME LOOP ========= */
function update() {
  if (!paused) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    head.x += direction.x * speed;
    head.y += direction.y * speed;

    if (head.x < 0) head.x = canvas.width;
    if (head.x > canvas.width) head.x = 0;
    if (head.y < 0) head.y = canvas.height;
    if (head.y > canvas.height) head.y = 0;

    for (let i = 5; i < snake.length; i++) {
      if (Math.hypot(head.x - snake[i].x, head.y - snake[i].y) < 6) {
        return gameOver();
      }
    }

    snake.unshift({ x: head.x, y: head.y });
    snake.pop();

    if (Math.hypot(head.x - food.x, head.y - food.y) < 12) {
      if (soundOn) foodSound.play().catch(() => {});
      score++;
      document.getElementById("score").innerText = score;

      if (score % 5 === 0) {
        level++;
        speed += 0.4;
        document.getElementById("level").innerText = level;
      }

      for (let i = 0; i < 6; i++) {
        snake.push({ ...snake[snake.length - 1] });
      }

      food = randomPoint();
    }

    drawFood();
    drawSnake();
  }

  requestAnimationFrame(update);
}

/* ========= GAME OVER ========= */
function gameOver() {
  bgMusic.pause();
  if (soundOn) gameOverSound.play().catch(() => {});

  if (score > highScore) {
    localStorage.setItem("snakeHigh", score);
  }

  setTimeout(() => {
    alert(`Game Over 🐍\nScore: ${score}`);
    location.reload();
  }, 300);
}

/* ========= START ========= */
update();
