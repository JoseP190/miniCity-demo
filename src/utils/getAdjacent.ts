import { Building } from '../data/buildings.ts';

export interface AdjacentCell {
  x: number;
  y: number;
  building: Building | null;
}

export function getAdjacent(
  grid: (Building | null)[][],
  x: number,
  y: number
): AdjacentCell[] {
  const adjacent: AdjacentCell[] = [];
  const gridSize = grid.length;

  // Direcciones: arriba, abajo, izquierda, derecha
  const directions = [
    { dx: 0, dy: -1 }, // arriba
    { dx: 0, dy: 1 },  // abajo
    { dx: -1, dy: 0 }, // izquierda
    { dx: 1, dy: 0 }   // derecha
  ];

  for (const direction of directions) {
    const newX = x + direction.dx;
    const newY = y + direction.dy;

    // Verificar que las coordenadas estén dentro de la cuadrícula
    if (newX >= 0 && newX < gridSize && newY >= 0 && newY < gridSize) {
      adjacent.push({
        x: newX,
        y: newY,
        building: grid[newX][newY]
      });
    }
  }

  return adjacent;
}

export function isValidPosition(x: number, y: number, gridSize: number): boolean {
  return x >= 0 && x < gridSize && y >= 0 && y < gridSize;
}

export function isEmpty(grid: (Building | null)[][], x: number, y: number): boolean {
  return grid[x][y] === null;
} 