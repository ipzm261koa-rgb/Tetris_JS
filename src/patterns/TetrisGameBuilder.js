import { getThemeFactory } from './ThemeFactory.js';

export class TetrisGameBuilder {
  constructor() {
    this.config = {
      cols: 10,
      rows: 20,
      blockSize: 30,
      startLevel: 1,
      showGhostPiece: true,
      themeFactory: getThemeFactory('neon'),
      dropInterval: 1000
    };
  }

  setGridSize(cols, rows) {
    this.config.cols = cols;
    this.config.rows = rows;
    return this;
  }

  setBlockSize(size) {
    this.config.blockSize = size;
    return this;
  }

  setStartLevel(level) {
    this.config.startLevel = Math.max(1, level);
    this.config.dropInterval = Math.max(100, 1000 - (this.config.startLevel - 1) * 100);
    return this;
  }

  enableGhostPiece(enabled = true) {
    this.config.showGhostPiece = enabled;
    return this;
  }

  setTheme(themeName) {
    this.config.themeFactory = getThemeFactory(themeName);
    return this;
  }

  build() {
    // Повертає фінальну копію конфігурації
    return { ...this.config };
  }
}