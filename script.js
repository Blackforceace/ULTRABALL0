const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const score1El = document.getElementById("score1");
const score2El = document.getElementById("score2");
const statusEl = document.getElementById("status");
const startButton = document.getElementById("startButton");

const W = canvas.width;
const H = canvas.height;
const paddle = { width: 14, height: 100, speed: 7 };
const player1 = { x: 24, y: H / 2 - paddle.height / 2, score: 0 };
const player2 = { x: W - 24 - paddle.width, y: H / 2 - paddle.height / 2, score: 0 };
const ball = { x: W / 2, y: H / 2, radius: 10, vx: 5, vy: 3 };

const keys = {};
let running = false;
let gameOver = false;
const winningScore = 7;

document.addEventListener("keydown", (e) => {
  keys[e.key.toLowerCase()] = true;
  if (e.code === "Space") {
    e.preventDefault();
    if (!running && !gameOver) startGame();
    else if (gameOver) resetGame();
  }
});
document.addEventListener("keyup", (e) => keys[e.key.toLowerCase()] = false);
startButton.addEventListener("click", () => gameOver ? resetGame() : startGame());

function centerBall(direction = 1) {
  ball.x = W / 2;
  ball.y = H / 2;
  ball.vx = 5 * direction;
  ball.vy = (Math.random() * 4 - 2) || 2;
}

function startGame() {
  if (gameOver) return;
  running = true;
  statusEl.textContent = "Game on!";
}

function resetGame() {
  player1.score = 0;
  player2.score = 0;
  score1El.textContent = "0";
  score2El.textContent = "0";
  player1.y = player2.y = H / 2 - paddle.height / 2;
  gameOver = false;
  centerBall(Math.random() < 0.5 ? -1 : 1);
  running = true;
  statusEl.textContent = "Game on!";
}

function movePaddles() {
  if (keys.w) player1.y -= paddle.speed;
  if (keys.s) player1.y += paddle.speed;
  if (keys.arrowup) player2.y -= paddle.speed;
  if (keys.arrowdown) player2.y += paddle.speed;
  player1.y = Math.max(0, Math.min(H - paddle.height, player1.y));
  player2.y = Math.max(0, Math.min(H - paddle.height, player2.y));
}

function scorePoint(player, direction) {
  player.score++;
  score1El.textContent = player1.score;
  score2El.textContent = player2.score;
  if (player.score >= winningScore) {
    running = false;
    gameOver = true;
    statusEl.textContent = (player === player1 ? "PLAYER 1" : "PLAYER 2") + " WINS! Press START / RESTART.";
    return;
  }
  running = false;
  centerBall(direction);
  statusEl.textContent = "Point scored! Press SPACE to continue.";
}

function update() {
  if (!running) return;
  movePaddles();

  ball.x += ball.vx;
  ball.y += ball.vy;

  if (ball.y - ball.radius <= 0 || ball.y + ball.radius >= H) ball.vy *= -1;

  const hitP1 = ball.vx < 0 &&
    ball.x - ball.radius <= player1.x + paddle.width &&
    ball.x > player1.x &&
    ball.y >= player1.y && ball.y <= player1.y + paddle.height;
  const hitP2 = ball.vx > 0 &&
    ball.x + ball.radius >= player2.x &&
    ball.x < player2.x + paddle.width &&
    ball.y >= player2.y && ball.y <= player2.y + paddle.height;

  if (hitP1) {
    ball.x = player1.x + paddle.width + ball.radius;
    ball.vx = Math.abs(ball.vx) * 1.04;
    ball.vy += ((ball.y - (player1.y + paddle.height / 2)) / (paddle.height / 2)) * 1.5;
  }
  if (hitP2) {
    ball.x = player2.x - ball.radius;
    ball.vx = -Math.abs(ball.vx) * 1.04;
    ball.vy += ((ball.y - (player2.y + paddle.height / 2)) / (paddle.height / 2)) * 1.5;
  }

  if (ball.x + ball.radius < 0) scorePoint(player2, -1);
  if (ball.x - ball.radius > W) scorePoint(player1, 1);
}

function draw() {
  ctx.clearRect(0, 0, W, H);
  ctx.strokeStyle = "#555";
  ctx.setLineDash([10, 12]);
  ctx.beginPath();
  ctx.moveTo(W / 2, 0);
  ctx.lineTo(W / 2, H);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = "#f5f5f5";
  ctx.fillRect(player1.x, player1.y, paddle.width, paddle.height);
  ctx.fillRect(player2.x, player2.y, paddle.width, paddle.height);

  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
  ctx.fillStyle = "#fff";
  ctx.shadowColor = "#fff";
  ctx.shadowBlur = 16;
  ctx.fill();
  ctx.shadowBlur = 0;
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}
centerBall();
loop();
