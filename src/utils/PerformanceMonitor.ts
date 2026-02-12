export class PerformanceMonitor {
  private frameCount: number = 0;
  private lastTime: number = performance.now();
  private fps: number = 60;
  private avgFps: number = 60;
  private fpsHistory: number[] = [];
  private maxHistorySize: number = 60; // 1 segundo a 60fps
  
  private memoryUsage: { used: number, total: number } = { used: 0, total: 0 };
  private renderTime: number = 0;
  private lastRenderStart: number = 0;
  
  // Métricas específicas del juego
  private buildingCount: number = 0;
  private cacheHits: number = 0;
  private cacheMisses: number = 0;
  
  public update(): void {
    const now = performance.now();
    const delta = now - this.lastTime;
    
    this.frameCount++;
    
    if (delta >= 1000) { // Actualizar cada segundo
      this.fps = (this.frameCount * 1000) / delta;
      this.frameCount = 0;
      this.lastTime = now;
      
      // Mantener historial de FPS
      this.fpsHistory.push(this.fps);
      if (this.fpsHistory.length > this.maxHistorySize) {
        this.fpsHistory.shift();
      }
      
      // Calcular FPS promedio
      this.avgFps = this.fpsHistory.reduce((sum, fps) => sum + fps, 0) / this.fpsHistory.length;
      
      // Obtener uso de memoria si está disponible
      if (performance.memory) {
        this.memoryUsage = {
          used: Math.round(performance.memory.usedJSHeapSize / 1024 / 1024),
          total: Math.round(performance.memory.totalJSHeapSize / 1024 / 1024)
        };
      }
    }
  }
  
  public startRenderMeasure(): void {
    this.lastRenderStart = performance.now();
  }
  
  public endRenderMeasure(): void {
    this.renderTime = performance.now() - this.lastRenderStart;
  }
  
  public setBuildingCount(count: number): void {
    this.buildingCount = count;
  }
  
  public recordCacheHit(): void {
    this.cacheHits++;
  }
  
  public recordCacheMiss(): void {
    this.cacheMisses++;
  }
  
  public getFPS(): number {
    return this.fps;
  }
  
  public getAvgFPS(): number {
    return this.avgFps;
  }
  
  public getMemoryUsage(): { used: number, total: number } {
    return this.memoryUsage;
  }
  
  public getRenderTime(): number {
    return this.renderTime;
  }
  
  public getGameMetrics(): {
    buildingCount: number;
    cacheHitRatio: number;
    performance: 'excellent' | 'good' | 'fair' | 'poor';
  } {
    const totalCacheRequests = this.cacheHits + this.cacheMisses;
    const cacheHitRatio = totalCacheRequests > 0 ? this.cacheHits / totalCacheRequests : 0;
    
    let performance: 'excellent' | 'good' | 'fair' | 'poor' = 'excellent';
    if (this.avgFps < 30) performance = 'poor';
    else if (this.avgFps < 45) performance = 'fair';
    else if (this.avgFps < 55) performance = 'good';
    
    return {
      buildingCount: this.buildingCount,
      cacheHitRatio,
      performance
    };
  }
  
  public getDetailedStats(): {
    fps: { current: number, average: number, min: number, max: number };
    memory: { used: number, total: number };
    render: { time: number };
    cache: { hits: number, misses: number, ratio: number };
    buildings: number;
  } {
    const minFps = this.fpsHistory.length > 0 ? Math.min(...this.fpsHistory) : this.fps;
    const maxFps = this.fpsHistory.length > 0 ? Math.max(...this.fpsHistory) : this.fps;
    const totalRequests = this.cacheHits + this.cacheMisses;
    
    return {
      fps: {
        current: Math.round(this.fps),
        average: Math.round(this.avgFps),
        min: Math.round(minFps),
        max: Math.round(maxFps)
      },
      memory: this.memoryUsage,
      render: {
        time: Math.round(this.renderTime * 100) / 100
      },
      cache: {
        hits: this.cacheHits,
        misses: this.cacheMisses,
        ratio: totalRequests > 0 ? Math.round((this.cacheHits / totalRequests) * 100) : 0
      },
      buildings: this.buildingCount
    };
  }
  
  public reset(): void {
    this.frameCount = 0;
    this.lastTime = performance.now();
    this.fps = 60;
    this.avgFps = 60;
    this.fpsHistory = [];
    this.cacheHits = 0;
    this.cacheMisses = 0;
    this.buildingCount = 0;
    this.renderTime = 0;
  }
  
  public shouldOptimize(): boolean {
    return this.avgFps < 45 || this.renderTime > 16; // Menos de 45fps o más de 16ms por frame
  }
  
  public getOptimizationSuggestions(): string[] {
    const suggestions: string[] = [];
    
    if (this.avgFps < 30) {
      suggestions.push('FPS muy bajo - considera reducir el tamaño de la grilla');
    }
    
    if (this.renderTime > 20) {
      suggestions.push('Tiempo de renderizado alto - posibles demasiados objetos en pantalla');
    }
    
    const cacheRatio = (this.cacheHits / (this.cacheHits + this.cacheMisses)) * 100;
    if (cacheRatio < 80) {
      suggestions.push('Bajo ratio de cache hits - revisar estrategia de caching');
    }
    
    if (this.memoryUsage.used > 100) {
      suggestions.push('Alto uso de memoria - considerar limpiar objetos no utilizados');
    }
    
    return suggestions;
  }
}

export const performanceMonitor = new PerformanceMonitor(); 