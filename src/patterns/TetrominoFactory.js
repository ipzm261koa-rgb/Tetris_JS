import { Tetromino } from './TetrominoPrototype.js';

const SHAPES = {
  I: [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0]
  ],
  O: [
    [1, 1],
    [1, 1]
  ],
  T: [
    [0, 1, 0],
    [1, 1, 1],
    [0, 0, 0]
  ],
  S: [
    [0, 1, 1],
    [1, 1, 0],
    [0, 0, 0]
  ],
  Z: [
    [1, 1, 0],
    [0, 1, 1],
    [0, 0, 0]
  ],
  J: [
    [1, 0, 0],
    [1, 1, 1],
    [0, 0, 0]
  ],
  L: [
    [0, 0, 1],
    [1, 1, 1],
    [0, 0, 0]
  ]
};

export class TetrominoFactory {
  // Фабричний метод: створює фігуру за типом
  static create(type) {
    const matrix = SHAPES[type];
    if (!matrix) {
      throw new Error(`Unknown tetromino type: ${type}`);
    }
    return new Tetromino(type, matrix);
  }

  // Створює випадкову фігуру
  static createRandom() {
    const types = Object.keys(SHAPES);
    const randomType = types[Math.floor(Math.random() * types.length)];
    return TetrominoFactory.create(randomType);
  }
}