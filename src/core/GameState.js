export class GameState {
  static instance = null;

  constructor() {
    if (GameState.instance) {
      return GameState.instance;
    }

    this.score = 0;
    this.lines = 0;
    this.level = 1;
    this.isGameOver = false;
    this.isPaused = false;

    GameState.instance = this;
  }

  static getInstance() {
    if (!GameState.instance) {
      GameState.instance = new GameState();
    }
    return GameState.instance;
  }

  reset(startLevel = 1) {
    this.score = 0;
    this.lines = 0;
    this.level = startLevel;
    this.isGameOver = false;
    this.isPaused = false;
  }

  addClearedLines(count) {
    const points = [0, 100, 300, 500, 800][count] || 0;
    this.score += points * this.level;
    this.lines += count;
    this.level = Math.floor(this.lines / 10) + 1;
  }
}