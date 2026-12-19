import { GameState } from '../patterns/GameState.js';
import { TetrominoFactory } from '../patterns/TetrominoFactory.js';

export class TetrisGame {
  constructor(canvas, config, onStateChange = () => {}, nextCanvas = null) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.nextCanvas = nextCanvas;
    this.nextCtx = nextCanvas ? nextCanvas.getContext('2d') : null;

    this.config = config;
    this.onStateChange = onStateChange;

    this.cols = config.cols;
    this.rows = config.rows;
    this.blockSize = config.blockSize;
    this.themeFactory = config.themeFactory;
    this.showGhostPiece = config.showGhostPiece;

    // Підганяємо розмір canvas під сітку
    this.canvas.width = this.cols * this.blockSize;
    this.canvas.height = this.rows * this.blockSize;

    // Патерн Singleton: єдиний стан гри
    this.state = GameState.getInstance();

    this.board = this.createEmptyBoard();
    this.currentPiece = null;
    this.nextPiece = null;
    this.dropCounter = 0;
    this.lastTime = 0;
    this.animationId = null;

    this.bindEvents();
  }

  createEmptyBoard() {
    return Array.from({ length: this.rows }, () => Array(this.cols).fill(null));
  }

  start() {
    this.board = this.createEmptyBoard();
    this.state.reset(this.config.startLevel);

    // Патерн Factory Method: генерація перших фігур
    this.currentPiece = TetrominoFactory.createRandom();
    this.nextPiece = TetrominoFactory.createRandom();

    this.onStateChange(this.state);
    this.lastTime = performance.now();
    this.dropCounter = 0;

    if (this.animationId) cancelAnimationFrame(this.animationId);
    this.animationId = requestAnimationFrame((t) => this.update(t));
  }

  togglePause() {
    if (this.state.isGameOver) return;
    this.state.isPaused = !this.state.isPaused;
    this.onStateChange(this.state);
    if (!this.state.isPaused) {
      this.lastTime = performance.now();
      this.animationId = requestAnimationFrame((t) => this.update(t));
    } else {
      this.draw();
    }
  }

  // Патерн Abstract Factory: зміна теми на льоту
  setTheme(themeFactory) {
    this.themeFactory = themeFactory;
    this.draw();
  }

  getDropInterval() {
    return Math.max(
      100,
      this.config.dropInterval - (this.state.level - this.config.startLevel) * 80
    );
  }

  update(time = 0) {
    if (this.state.isGameOver || this.state.isPaused) return;

    const deltaTime = time - this.lastTime;
    this.lastTime = time;
    this.dropCounter += deltaTime;

    if (this.dropCounter > this.getDropInterval()) {
      this.moveDown();
      this.dropCounter = 0;
    }

    this.draw();
    this.animationId = requestAnimationFrame((t) => this.update(t));
  }

  checkCollision(piece, offsetX = 0, offsetY = 0) {
    const { matrix, x, y } = piece;
    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix[r].length; c++) {
        if (!matrix[r][c]) continue;
        const newX = x + c + offsetX;
        const newY = y + r + offsetY;

        if (newX < 0 || newX >= this.cols || newY >= this.rows) return true;
        if (newY >= 0 && this.board[newY][newX]) return true;
      }
    }
    return false;
  }

  // Патерн Prototype: тінь фігури (Ghost Piece)
  getGhostPiece() {
    const ghost = this.currentPiece.clone();
    while (!this.checkCollision(ghost, 0, 1)) {
      ghost.y++;
    }
    return ghost;
  }

  moveHorizontal(dir) {
    if (this.state.isGameOver || this.state.isPaused || !this.currentPiece) return;
    if (!this.checkCollision(this.currentPiece, dir, 0)) {
      this.currentPiece.x += dir;
      this.draw();
    }
  }

  moveDown() {
    if (this.state.isGameOver || this.state.isPaused || !this.currentPiece) return;
    if (!this.checkCollision(this.currentPiece, 0, 1)) {
      this.currentPiece.y++;
    } else {
      this.lockPiece();
      this.clearLines();
      this.spawnNextPiece();
    }
    this.draw();
  }

  hardDrop() {
    if (this.state.isGameOver || this.state.isPaused || !this.currentPiece) return;
    while (!this.checkCollision(this.currentPiece, 0, 1)) {
      this.currentPiece.y++;
    }
    this.moveDown();
  }

  // Патерн Prototype: безпечна перевірка повороту через копію
  rotate() {
    if (this.state.isGameOver || this.state.isPaused || !this.currentPiece) return;
    const testPiece = this.currentPiece.clone();
    testPiece.rotateClockwise();

    if (!this.checkCollision(testPiece, 0, 0)) {
      this.currentPiece = testPiece;
      this.draw();
    }
  }

  lockPiece() {
    const { matrix, x, y, type } = this.currentPiece;
    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix[r].length; c++) {
        if (matrix[r][c] && y + r >= 0) {
          this.board[y + r][x + c] = type;
        }
      }
    }
  }

  clearLines() {
    let linesCleared = 0;
    for (let r = this.rows - 1; r >= 0; r--) {
      if (this.board[r].every((cell) => cell !== null)) {
        this.board.splice(r, 1);
        this.board.unshift(Array(this.cols).fill(null));
        linesCleared++;
        r++;
      }
    }

    if (linesCleared > 0) {
      this.state.addClearedLines(linesCleared);
      this.onStateChange(this.state);
    }
  }

  spawnNextPiece() {
    this.currentPiece = this.nextPiece;
    this.nextPiece = TetrominoFactory.createRandom();

    if (this.checkCollision(this.currentPiece, 0, 0)) {
      this.state.isGameOver = true;
      this.onStateChange(this.state);
    }
  }

  drawBlock(x, y, color, isGhost = false) {
    const s = this.blockSize;
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x * s + 1, y * s + 1, s - 2, s - 2);

    if (!isGhost) {
      this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      this.ctx.lineWidth = 1;
      this.ctx.strokeRect(x * s + 1.5, y * s + 1.5, s - 3, s - 3);
    }
  }

  drawNextPiece() {
    if (!this.nextCtx || !this.nextPiece) return;

    const ctx = this.nextCtx;
    const w = this.nextCanvas.width;
    const h = this.nextCanvas.height;
    const size = 20;
    const colors = this.themeFactory.getBlockColors();

    ctx.fillStyle = this.themeFactory.getBackground();
    ctx.fillRect(0, 0, w, h);

    const matrix = this.nextPiece.matrix;
    const offsetX = Math.floor((w - matrix[0].length * size) / 2);
    const offsetY = Math.floor((h - matrix.length * size) / 2);

    matrix.forEach((row, r) => {
      row.forEach((val, c) => {
        if (!val) return;
        ctx.fillStyle = colors[this.nextPiece.type];
        ctx.fillRect(offsetX + c * size + 1, offsetY + r * size + 1, size - 2, size - 2);
      });
    });
  }

  draw() {
    const bg = this.themeFactory.getBackground();
    const gridColor = this.themeFactory.getGridColor();
    const colors = this.themeFactory.getBlockColors();
    const ghostColor = this.themeFactory.getGhostColor();

    // Фон
    this.ctx.fillStyle = bg;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Сітка
    this.ctx.strokeStyle = gridColor;
    this.ctx.lineWidth = 1;
    for (let x = 0; x <= this.cols; x++) {
      this.ctx.beginPath();
      this.ctx.moveTo(x * this.blockSize, 0);
      this.ctx.lineTo(x * this.blockSize, this.canvas.height);
      this.ctx.stroke();
    }
    for (let y = 0; y <= this.rows; y++) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y * this.blockSize);
      this.ctx.lineTo(this.canvas.width, y * this.blockSize);
      this.ctx.stroke();
    }

    // Зафіксовані блоки
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const type = this.board[r][c];
        if (type) this.drawBlock(c, r, colors[type]);
      }
    }

    // Тінь фігури (Ghost Piece)
    if (this.showGhostPiece && this.currentPiece && !this.state.isGameOver) {
      const ghost = this.getGhostPiece();
      ghost.matrix.forEach((row, r) => {
        row.forEach((val, c) => {
          if (val) this.drawBlock(ghost.x + c, ghost.y + r, ghostColor, true);
        });
      });
    }

    // Активна фігура
    if (this.currentPiece) {
      this.currentPiece.matrix.forEach((row, r) => {
        row.forEach((val, c) => {
          if (val && this.currentPiece.y + r >= 0) {
            this.drawBlock(
              this.currentPiece.x + c,
              this.currentPiece.y + r,
              colors[this.currentPiece.type]
            );
          }
        });
      });
    }

    // Прев'ю наступної фігури
    this.drawNextPiece();
  }

  bindEvents() {
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.code === 'ArrowLeft') this.moveHorizontal(-1);
      if (e.code === 'ArrowRight') this.moveHorizontal(1);
      if (e.code === 'ArrowDown') this.moveDown();
      if (e.code === 'ArrowUp') this.rotate();
      if (e.code === 'Space') this.hardDrop();
      if (e.code === 'KeyP') this.togglePause();
    });
  }
}