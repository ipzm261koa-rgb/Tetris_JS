// Базовий інтерфейс Абстрактної фабрики тем
class ThemeFactory {
  getBackground() {
    throw new Error('Method must be implemented');
  }
  getGridColor() {
    throw new Error('Method must be implemented');
  }
  getBlockColors() {
    throw new Error('Method must be implemented');
  }
  getGhostColor() {
    throw new Error('Method must be implemented');
  }
}

// Тема 1: Dark Neon (за замовчуванням)
export class NeonThemeFactory extends ThemeFactory {
  getBackground() {
    return '#0d0d1a';
  }
  getGridColor() {
    return 'rgba(255, 255, 255, 0.05)';
  }
  getBlockColors() {
    return {
      I: '#00f0f0',
      O: '#f0f000',
      T: '#a000f0',
      S: '#00f000',
      Z: '#f00000',
      J: '#0066ff',
      L: '#ff8800'
    };
  }
  getGhostColor() {
    return 'rgba(255, 255, 255, 0.18)';
  }
}

// Тема 2: Retro Arcade
export class RetroThemeFactory extends ThemeFactory {
  getBackground() {
    return '#1b262c';
  }
  getGridColor() {
    return 'rgba(187, 225, 250, 0.08)';
  }
  getBlockColors() {
    return {
      I: '#3fc1c9',
      O: '#fcbad3',
      T: '#aa96da',
      S: '#a8d8ea',
      Z: '#fc5185',
      J: '#364f6b',
      L: '#f9ed69'
    };
  }
  getGhostColor() {
    return 'rgba(255, 255, 255, 0.25)';
  }
}

// Зручний помічник для вибору фабрики за назвою
export function getThemeFactory(themeName = 'neon') {
  return themeName === 'retro'
    ? new RetroThemeFactory()
    : new NeonThemeFactory();
}