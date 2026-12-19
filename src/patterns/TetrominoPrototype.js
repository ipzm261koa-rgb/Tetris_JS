export class Tetromino {
  constructor(type, matrix, x = 3, y = 0) {
    this.type = type;
    this.matrix = matrix.map(row => [...row]);
    this.x = x;
    this.y = y;
  }

  // Патерн Прототип: створює незалежну копію фігури
  clone() {
    return new Tetromino(
      this.type,
      this.matrix.map(row => [...row]),
      this.x,
      this.y
    );
  }

  rotateClockwise() {
    const rows = this.matrix.length;
    const cols = this.matrix[0].length;
    const rotated = Array.from({ length: cols }, () => Array(rows).fill(0));

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        rotated[c][rows - 1 - r] = this.matrix[r][c];
      }
    }
    this.matrix = rotated;
  }
}