import { Building } from '../data/buildings.ts';

export interface ScoreBreakdown {
  basePoints: number;
  synergyPoints: number;
  totalPoints: number;
  details: Array<{
    neighborType: string;
    neighborEmoji: string;
    effect: number;
    position: { x: number; y: number };
  }>;
}

export class ScoreCache {
  private cache: Map<string, ScoreBreakdown> = new Map();
  private dependencyMap: Map<string, Set<string>> = new Map();

  private getCacheKey(x: number, y: number): string {
    return `${x},${y}`;
  }

  public getScore(x: number, y: number): ScoreBreakdown | null {
    const key = this.getCacheKey(x, y);
    return this.cache.get(key) || null;
  }

  public setScore(x: number, y: number, score: ScoreBreakdown): void {
    const key = this.getCacheKey(x, y);
    this.cache.set(key, score);
  }

  public invalidatePosition(x: number, y: number): void {
    const key = this.getCacheKey(x, y);
    this.cache.delete(key);
    
    // También invalidar posiciones dependientes
    const dependencies = this.dependencyMap.get(key);
    if (dependencies) {
      dependencies.forEach(depKey => {
        this.cache.delete(depKey);
      });
    }
  }

  public addDependency(fromX: number, fromY: number, toX: number, toY: number): void {
    const fromKey = this.getCacheKey(fromX, fromY);
    const toKey = this.getCacheKey(toX, toY);
    
    if (!this.dependencyMap.has(fromKey)) {
      this.dependencyMap.set(fromKey, new Set());
    }
    
    this.dependencyMap.get(fromKey)!.add(toKey);
  }

  public clear(): void {
    this.cache.clear();
    this.dependencyMap.clear();
  }

  public getStats(): { cacheSize: number, hitRatio: number } {
    return {
      cacheSize: this.cache.size,
      hitRatio: 0 // Se implementaría con contadores de hits/misses
    };
  }
}

export const scoreCache = new ScoreCache(); 