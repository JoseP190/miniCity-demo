import { Building } from './buildings.ts';

export interface Position {
  x: number;
  y: number;
}

export interface SynergyResult {
  totalScore: number;
  breakdown: Array<{
    neighbor: Building;
    effect: number;
    position: Position;
  }>;
}

export function calculateSynergies(
  building: Building,
  neighbors: Array<{ building: Building | null; position: Position }>
): SynergyResult {
  let totalScore = building.basePoints;
  const breakdown: SynergyResult['breakdown'] = [];

  for (const neighbor of neighbors) {
    if (neighbor.building) {
      const effect = building.effects[neighbor.building.type] || 0;
      if (effect !== 0) {
        totalScore += effect;
        breakdown.push({
          neighbor: neighbor.building,
          effect,
          position: neighbor.position
        });
      }
    }
  }

  return {
    totalScore,
    breakdown
  };
}

export function calculateTotalCityScore(grid: (Building | null)[][], gridSize: number): number {
  let totalScore = 0;

  for (let x = 0; x < gridSize; x++) {
    for (let y = 0; y < gridSize; y++) {
      const building = grid[x][y];
      if (building) {
        const neighbors = getAdjacentBuildings(grid, x, y, gridSize);
        const synergy = calculateSynergies(building, neighbors);
        totalScore += synergy.totalScore;
      }
    }
  }

  return totalScore;
}

export function getAdjacentBuildings(
  grid: (Building | null)[][],
  x: number,
  y: number,
  gridSize: number
): Array<{ building: Building | null; position: Position }> {
  const neighbors: Array<{ building: Building | null; position: Position }> = [];
  
  // Direcciones: arriba, abajo, izquierda, derecha
  const directions = [
    { dx: 0, dy: -1 }, // arriba
    { dx: 0, dy: 1 },  // abajo
    { dx: -1, dy: 0 }, // izquierda
    { dx: 1, dy: 0 }   // derecha
  ];

  for (const dir of directions) {
    const newX = x + dir.dx;
    const newY = y + dir.dy;

    if (newX >= 0 && newX < gridSize && newY >= 0 && newY < gridSize) {
      neighbors.push({
        building: grid[newX][newY],
        position: { x: newX, y: newY }
      });
    }
  }

  return neighbors;
}

export function getScoreColor(score: number): number {
  if (score <= 0) return 0xff4757; // rojo
  if (score <= 2) return 0xffa502; // naranja
  if (score <= 4) return 0xffdd59; // amarillo
  if (score <= 6) return 0x7bed9f; // verde claro
  return 0x2ed573; // verde intenso
} 