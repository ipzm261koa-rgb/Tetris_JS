import { TetrisGameBuilder } from './patterns/TetrisGameBuilder.js';
import { getThemeFactory } from './patterns/ThemeFactory.js';
import { TetrisGame } from './core/TetrisGame.js';

const canvas = document.getElementById('gameCanvas');
const nextCanvas = document.getElementById('nextCanvas');
const scoreEl = document.getElementById('score');
const levelEl = document.getElementById('level');
const linesEl = document.getElementById('lines');
const startBtn = document.getElementById('startBtn');
const themeSelect = document.getElementById('themeSelect');

// Патерн Builder: гнучка конфігурація гри
const gameConfig = new TetrisGameBuilder()
  .setGridSize(10, 20)
  .setBlockSize(30)
  .setStartLevel(1)
  .enableGhostPiece(true)
  .setTheme('neon')
  .build();

function updateUI(state) {
  scoreEl.textContent = state.score;
  levelEl.textContent = state.level;
  linesEl.textContent = state.lines;

  if (state.isGameOver) {
    startBtn.textContent = 'Game Over — Restart';
  } else if (state.isPaused) {
    startBtn.textContent = 'Paused (P)';
  } else {
    startBtn.textContent = 'Restart';
  }
}

const game = new TetrisGame(canvas, gameConfig, updateUI, nextCanvas);
game.draw(); // одразу малюємо поле з початковою темою

startBtn.addEventListener('click', () => {
  game.start();
});

// Перемикання тем (Abstract Factory)
if (themeSelect) {
  themeSelect.addEventListener('change', (e) => {
    game.setTheme(getThemeFactory(e.target.value));
  });
}