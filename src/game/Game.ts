import * as PIXI from 'pixi.js';
import { Grid } from './Grid.ts';
import { BuildingManager } from './BuildingManager.ts';
import { calculateTotalScore, clearAllCaches, invalidateScoreCache } from '../utils/calculateScore.ts';
import { Building } from '../data/buildings.ts';
import { performanceMonitor } from '../utils/PerformanceMonitor.ts';
import { clearAllPools } from '../utils/ObjectPool.ts';

export interface GameState {
  score: number;
  turnsRemaining: number;
  gameOver: boolean;
  gridSize: number;
  maxTurns: number;
}

export class Game {
  public app: PIXI.Application;
  public grid: Grid;
  public buildingManager: BuildingManager;
  public gameState: GameState;
  private container: HTMLElement;
  
  private onScoreUpdate: (score: number) => void;
  private onTurnsUpdate: (turns: number) => void;
  private onGameOver: (finalScore: number) => void;
  private onBuildingChoicesUpdate: (choices: any[]) => void;
  private onGridSizeUpdate: (size: number) => void;
  
  // Optimizaciones de rendimiento
  private scoreUpdateThrottled: (() => void) | null = null;
  private lastScoreUpdate: number = 0;
  private scoreUpdateDelay: number = 16; // ~60fps

  constructor(
    container: HTMLElement,
    callbacks: {
      onScoreUpdate: (score: number) => void;
      onTurnsUpdate: (turns: number) => void;
      onGameOver: (finalScore: number) => void;
      onBuildingChoicesUpdate: (choices: any[]) => void;
      onGridSizeUpdate: (size: number) => void;
    },
    gridSize: number = 6
  ) {
    this.container = container;
    this.onScoreUpdate = callbacks.onScoreUpdate;
    this.onTurnsUpdate = callbacks.onTurnsUpdate;
    this.onGameOver = callbacks.onGameOver;
    this.onBuildingChoicesUpdate = callbacks.onBuildingChoicesUpdate;
    this.onGridSizeUpdate = callbacks.onGridSizeUpdate;

    this.initializePixi(container, gridSize);
    this.initializeGame(gridSize);
  }

  private initializePixi(container: HTMLElement, gridSize: number): void {
    // Calcular tamaño de celda adaptativo basado en el tamaño de la grilla
    const maxCanvasSize = Math.min(window.innerWidth * 0.6, 600);
    const cellSize = Math.floor(maxCanvasSize / gridSize);
    const totalSize = gridSize * cellSize;

    this.app = new PIXI.Application({
      width: totalSize,
      height: totalSize,
      backgroundColor: 0xf8f9fa,
      antialias: true,
      resolution: window.devicePixelRatio || 1
    });

    // Limpiar contenedor antes de agregar nuevo canvas
    container.innerHTML = '';
    container.appendChild(this.app.view as HTMLCanvasElement);
  }

  private initializeGame(gridSize: number): void {
    const maxTurns = gridSize * gridSize;

    // Calcular tamaño de celda adaptativo
    const maxCanvasSize = Math.min(window.innerWidth * 0.6, 600);
    const cellSize = Math.floor(maxCanvasSize / gridSize);

    // Inicializar estado del juego
    this.gameState = {
      score: 0,
      turnsRemaining: maxTurns,
      gameOver: false,
      gridSize,
      maxTurns
    };

    // Crear la cuadrícula
    this.grid = new Grid(gridSize, cellSize, this.onCellClick.bind(this));
    this.app.stage.addChild(this.grid);

    // Crear el gestor de edificios
    this.buildingManager = new BuildingManager(this.onBuildingChoicesUpdate);

    // Inicializar monitor de rendimiento
    performanceMonitor.reset();
    this.startPerformanceMonitoring();

    // Actualizar UI inicial
    this.updateUI();
    this.onGridSizeUpdate(gridSize);
  }

  private startPerformanceMonitoring(): void {
    // Función que se ejecuta en cada frame para monitorear rendimiento
    const updatePerformance = () => {
      performanceMonitor.update();
      
      // Programar para el siguiente frame
      requestAnimationFrame(updatePerformance);
    };
    
    requestAnimationFrame(updatePerformance);
  }

  private onCellClick(x: number, y: number): void {
    if (this.gameState.gameOver) {
      return;
    }

    const selectedBuilding = this.buildingManager.getSelectedBuilding();
    if (!selectedBuilding) {
      return;
    }

    // Intentar colocar el edificio
    const placed = this.grid.placeBuilding(x, y, selectedBuilding);
    
    if (placed) {
      this.buildingPlaced();
    }
  }

  private buildingPlaced(): void {
    // Actualizar turnos
    this.gameState.turnsRemaining--;
    
    // Calcular nueva puntuación
    this.updateScore();
    
    // Generar nuevas opciones de edificio
    this.buildingManager.buildingPlaced();
    
    // Verificar fin de juego
    if (this.gameState.turnsRemaining <= 0 || this.grid.isFull()) {
      this.endGame();
    } else {
      this.updateUI();
    }
  }

  private updateScore(): void {
    // Throttling para evitar cálculos excesivos
    const now = performance.now();
    if (now - this.lastScoreUpdate < this.scoreUpdateDelay) {
      if (!this.scoreUpdateThrottled) {
        this.scoreUpdateThrottled = () => {
          this.updateScore();
          this.scoreUpdateThrottled = null;
        };
        setTimeout(this.scoreUpdateThrottled, this.scoreUpdateDelay);
      }
      return;
    }
    
    this.lastScoreUpdate = now;
    const newScore = calculateTotalScore(this.grid.getBuildingGrid(), this.gameState.gridSize, true);
    this.gameState.score = newScore;
    this.onScoreUpdate(newScore);
  }

  private updateUI(): void {
    this.onTurnsUpdate(this.gameState.turnsRemaining);
  }

  private endGame(): void {
    this.gameState.gameOver = true;
    this.onGameOver(this.gameState.score);
    
    // Guardar puntuación máxima en localStorage
    this.saveHighScore();
  }

  private saveHighScore(): void {
    const gridKey = `miniCiudadHighScore_${this.gameState.gridSize}x${this.gameState.gridSize}`;
    const currentHigh = parseInt(localStorage.getItem(gridKey) || '0');
    if (this.gameState.score > currentHigh) {
      localStorage.setItem(gridKey, this.gameState.score.toString());
    }
  }

  public getHighScore(): number {
    const gridKey = `miniCiudadHighScore_${this.gameState.gridSize}x${this.gameState.gridSize}`;
    return parseInt(localStorage.getItem(gridKey) || '0');
  }

  // Método para obtener todos los records por tamaño de grid
  public getAllHighScores(): { [key: string]: number } {
    const scores: { [key: string]: number } = {};
    const gridSizes = [4, 5, 6, 7, 8, 10];
    
    gridSizes.forEach(size => {
      const key = `miniCiudadHighScore_${size}x${size}`;
      const score = parseInt(localStorage.getItem(key) || '0');
      if (score > 0) {
        scores[`${size}x${size}`] = score;
      }
    });
    
    return scores;
  }

  public reset(): void {
    // Limpiar cachés y pools para mejor rendimiento
    clearAllCaches();
    clearAllPools();
    
    // Limpiar la cuadrícula
    this.grid.clear();
    
    // Reinicializar estado
    this.gameState = {
      score: 0,
      turnsRemaining: this.gameState.maxTurns,
      gameOver: false,
      gridSize: this.gameState.gridSize,
      maxTurns: this.gameState.maxTurns
    };

    // Reinicializar gestor de edificios
    this.buildingManager.reset();
    
    // Reinicializar monitor de rendimiento
    performanceMonitor.reset();
    
    // Actualizar UI
    this.updateUI();
    this.onScoreUpdate(0);
  }

  public changeGridSize(newSize: number): void {
    // Limpiar todos los cachés y pools antes de cambiar tamaño
    clearAllCaches();
    clearAllPools();
    
    // Destruir la aplicación actual
    this.app.stage.removeChildren();
    
    // Reinicializar con nuevo tamaño
    this.initializePixi(this.container, newSize);
    this.initializeGame(newSize);
    
    // Configurar controles de teclado nuevamente
    this.setupKeyboardControls();
  }

  public selectBuildingByIndex(index: number): void {
    this.buildingManager.selectBuilding(index);
  }

  public selectNextBuilding(): void {
    this.buildingManager.selectNextBuilding();
  }

  public selectPreviousBuilding(): void {
    this.buildingManager.selectPreviousBuilding();
  }

  public getGameState(): GameState {
    return { ...this.gameState };
  }

  public destroy(): void {
    // Limpiar cachés y pools
    clearAllCaches();
    clearAllPools();
    
    // Cancelar throttling pendientes
    if (this.scoreUpdateThrottled) {
      this.scoreUpdateThrottled = null;
    }
    
    if (this.app) {
      this.app.destroy(true, {
        children: true,
        texture: true,
        baseTexture: true
      });
    }
  }

  public getPerformanceStats(): any {
    return performanceMonitor.getDetailedStats();
  }

  public shouldOptimizePerformance(): boolean {
    return performanceMonitor.shouldOptimize();
  }

  public getOptimizationSuggestions(): string[] {
    return performanceMonitor.getOptimizationSuggestions();
  }

  // Métodos para controles por teclado
  public setupKeyboardControls(): void {
    window.addEventListener('keydown', this.handleKeyPress.bind(this));
  }

  private handleKeyPress(event: KeyboardEvent): void {
    if (this.gameState.gameOver) {
      return;
    }

    switch (event.key) {
      case '1':
        this.selectBuildingByIndex(0);
        break;
      case '2':
        this.selectBuildingByIndex(1);
        break;
      case '3':
        this.selectBuildingByIndex(2);
        break;
      case 'ArrowLeft':
        this.selectPreviousBuilding();
        event.preventDefault();
        break;
      case 'ArrowRight':
        this.selectNextBuilding();
        event.preventDefault();
        break;
      case 'r':
      case 'R':
        this.reset();
        break;
    }
  }
} 