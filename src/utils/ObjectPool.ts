import * as PIXI from 'pixi.js';

export class ObjectPool<T> {
  private pool: T[] = [];
  private createFn: () => T;
  private resetFn: (obj: T) => void;
  private maxSize: number;

  constructor(
    createFn: () => T,
    resetFn: (obj: T) => void,
    maxSize: number = 100
  ) {
    this.createFn = createFn;
    this.resetFn = resetFn;
    this.maxSize = maxSize;
  }

  get(): T {
    if (this.pool.length > 0) {
      return this.pool.pop()!;
    }
    return this.createFn();
  }

  release(obj: T): void {
    if (this.pool.length < this.maxSize) {
      this.resetFn(obj);
      this.pool.push(obj);
    }
  }

  clear(): void {
    this.pool.length = 0;
  }

  getStats(): { poolSize: number, maxSize: number } {
    return {
      poolSize: this.pool.length,
      maxSize: this.maxSize
    };
  }
}

// Pool para PIXI.Graphics (usado en celdas)
export const graphicsPool = new ObjectPool<PIXI.Graphics>(
  () => new PIXI.Graphics(),
  (graphics) => {
    graphics.clear();
    graphics.removeAllListeners();
    graphics.interactive = false;
    graphics.buttonMode = false;
    graphics.alpha = 1;
    graphics.visible = true;
    graphics.scale.set(1);
    graphics.rotation = 0;
    graphics.position.set(0, 0);
  },
  50
);

// Pool para PIXI.Text (usado en puntuaciones)
export const textPool = new ObjectPool<PIXI.Text>(
  () => new PIXI.Text('', { fontSize: 12 }),
  (text) => {
    text.text = '';
    text.alpha = 1;
    text.visible = true;
    text.scale.set(1);
    text.rotation = 0;
    text.position.set(0, 0);
    text.anchor.set(0);
  },
  30
);

// Pool para PIXI.Container (contenedores generales)
export const containerPool = new ObjectPool<PIXI.Container>(
  () => new PIXI.Container(),
  (container) => {
    container.removeChildren();
    container.alpha = 1;
    container.visible = true;
    container.scale.set(1);
    container.rotation = 0;
    container.position.set(0, 0);
    container.interactive = false;
  },
  20
);

// Función para limpiar todos los pools
export function clearAllPools(): void {
  graphicsPool.clear();
  textPool.clear();
  containerPool.clear();
}

// Función para obtener estadísticas de todos los pools
export function getPoolStats(): Record<string, any> {
  return {
    graphics: graphicsPool.getStats(),
    text: textPool.getStats(),
    container: containerPool.getStats()
  };
} 