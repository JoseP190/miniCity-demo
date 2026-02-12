import { Building } from '../data/buildings.ts';
import { getAdjacent } from './getAdjacent.ts';
import { scoreCache, ScoreBreakdown } from './ScoreCache.ts';

export type { ScoreBreakdown };

// Caché para resultados de cálculos pesados
const adjacentCache = new Map<string, Array<{ x: number; y: number; building: Building | null }>>();

export function calculateScore(
  x: number,
  y: number,
  grid: (Building | null)[][],
  useCache: boolean = true
): ScoreBreakdown {
  // Intentar obtener del caché primero
  if (useCache) {
    const cached = scoreCache.getScore(x, y);
    if (cached) {
      return cached;
    }
  }

  const building = grid[x][y];
  
  if (!building) {
    return {
      basePoints: 0,
      synergyPoints: 0,
      totalPoints: 0,
      details: []
    };
  }

  // Usar caché de adyacentes si está disponible
  const cacheKey = `${x},${y},${grid.length}`;
  let neighbors = adjacentCache.get(cacheKey);
  
  if (!neighbors) {
    neighbors = getAdjacent(grid, x, y);
    adjacentCache.set(cacheKey, neighbors);
  }

  let synergyPoints = 0;
  const details: ScoreBreakdown['details'] = [];

  // Optimización: solo iterar edificios que realmente tienen efectos
  const buildingEffects = building.effects;
  
  for (const neighbor of neighbors) {
    if (neighbor.building) {
      const effect = buildingEffects[neighbor.building.type];
      if (effect !== undefined && effect !== 0) {
        synergyPoints += effect;
        details.push({
          neighborType: neighbor.building.type,
          neighborEmoji: neighbor.building.emoji,
          effect,
          position: { x: neighbor.x, y: neighbor.y }
        });
      }
    }
  }

  const result: ScoreBreakdown = {
    basePoints: building.basePoints,
    synergyPoints,
    totalPoints: building.basePoints + synergyPoints,
    details
  };

  // Guardar en caché
  if (useCache) {
    scoreCache.setScore(x, y, result);
  }

  return result;
}

export function calculateTotalScore(
  grid: (Building | null)[][], 
  gridSize: number,
  useCache: boolean = true
): number {
  let total = 0;
  
  // Batch processing para mejor rendimiento
  const batchSize = 10;
  let processed = 0;
  
  for (let x = 0; x < gridSize; x++) {
    for (let y = 0; y < gridSize; y++) {
      if (grid[x][y]) {
        const score = calculateScore(x, y, grid, useCache);
        total += score.totalPoints;
        
        processed++;
        
        // Yield control cada batch para evitar bloquear el hilo principal
        if (processed % batchSize === 0) {
          // En el futuro se podría usar requestIdleCallback aquí
        }
      }
    }
  }
  
  return total;
}

export function invalidateScoreCache(x: number, y: number, gridSize: number): void {
  // Invalidar la posición y sus adyacentes
  scoreCache.invalidatePosition(x, y);
  
  // Invalidar caché de adyacentes también
  const directions = [
    { dx: 0, dy: -1 }, { dx: 0, dy: 1 },
    { dx: -1, dy: 0 }, { dx: 1, dy: 0 }
  ];
  
  for (const dir of directions) {
    const newX = x + dir.dx;
    const newY = y + dir.dy;
    
    if (newX >= 0 && newX < gridSize && newY >= 0 && newY < gridSize) {
      scoreCache.invalidatePosition(newX, newY);
      
      // Limpiar caché de adyacentes
      const cacheKey = `${newX},${newY},${gridSize}`;
      adjacentCache.delete(cacheKey);
    }
  }
  
  // También limpiar el caché de adyacentes de la posición actual
  const currentCacheKey = `${x},${y},${gridSize}`;
  adjacentCache.delete(currentCacheKey);
}

export function clearAllCaches(): void {
  scoreCache.clear();
  adjacentCache.clear();
}

export function getScoreDisplayColor(score: number): string {
  if (score <= 0) return '#e74c3c'; // rojo
  if (score <= 2) return '#f39c12'; // naranja
  if (score <= 4) return '#f1c40f'; // amarillo
  if (score <= 6) return '#2ecc71'; // verde claro
  return '#27ae60'; // verde intenso
}

// Función optimizada para batch updates
export function calculateMultipleScores(
  positions: Array<{x: number, y: number}>,
  grid: (Building | null)[][],
  useCache: boolean = true
): Map<string, ScoreBreakdown> {
  const results = new Map<string, ScoreBreakdown>();
  
  for (const pos of positions) {
    const key = `${pos.x},${pos.y}`;
    const score = calculateScore(pos.x, pos.y, grid, useCache);
    results.set(key, score);
  }
  
  return results;
} 