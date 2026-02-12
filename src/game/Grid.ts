import * as PIXI from 'pixi.js';
import { Building as BuildingData } from '../data/buildings.ts';
import { Building } from './Building.ts';
import { isEmpty, isValidPosition } from '../utils/getAdjacent.ts';
import { invalidateScoreCache, calculateMultipleScores } from '../utils/calculateScore.ts';
import { graphicsPool } from '../utils/ObjectPool.ts';
import { performanceMonitor } from '../utils/PerformanceMonitor.ts';

export interface GridCell {
  x: number;
  y: number;
  graphics: PIXI.Graphics;
  building: Building | null;
}

export class Grid extends PIXI.Container {
  public gridSize: number;
  public cellSize: number;
  public cells: GridCell[][];
  public buildingGrid: (BuildingData | null)[][];
  private onCellClick: (x: number, y: number) => void;
  private updateQueue: Set<Building> = new Set();
  private updateScheduled: boolean = false;

  constructor(
    gridSize: number = 6,
    cellSize: number = 80,
    onCellClick: (x: number, y: number) => void
  ) {
    super();
    
    this.gridSize = gridSize;
    this.cellSize = cellSize;
    this.onCellClick = onCellClick;
    
    this.cells = [];
    this.buildingGrid = [];
    
    this.initializeGrid();
    this.createVisualGrid();
  }

  private initializeGrid(): void {
    // Inicializar matriz de datos
    for (let x = 0; x < this.gridSize; x++) {
      this.buildingGrid[x] = [];
      this.cells[x] = [];
      
      for (let y = 0; y < this.gridSize; y++) {
        this.buildingGrid[x][y] = null;
        this.cells[x][y] = {
          x,
          y,
          graphics: graphicsPool.get(), // Usar pool en lugar de new
          building: null
        };
      }
    }
  }

  private createVisualGrid(): void {
    for (let x = 0; x < this.gridSize; x++) {
      for (let y = 0; y < this.gridSize; y++) {
        const cell = this.cells[x][y];
        
        this.createCellGraphics(cell, x, y);
        this.addChild(cell.graphics);
      }
    }
  }

  private createCellGraphics(cell: GridCell, x: number, y: number): void {
    const graphics = cell.graphics;
    graphics.clear();
    
    // Fondo de la celda
    graphics.beginFill(0xf8f9fa);
    graphics.lineStyle(2, 0xdee2e6);
    graphics.drawRoundedRect(
      x * this.cellSize,
      y * this.cellSize,
      this.cellSize,
      this.cellSize,
      4
    );
    graphics.endFill();

    // Hacer la celda interactiva
    graphics.interactive = true;
    graphics.buttonMode = true;
    
    // Eventos
    graphics.on('pointerdown', () => this.onCellClick(x, y));
    graphics.on('pointerover', () => this.onCellHover(x, y));
    graphics.on('pointerout', () => this.onCellHoverEnd(x, y));
  }

  private onCellHover(x: number, y: number): void {
    if (isEmpty(this.buildingGrid, x, y)) {
      const cell = this.cells[x][y];
      cell.graphics.clear();
      
      // Resaltar celda vacía
      cell.graphics.beginFill(0xe3f2fd);
      cell.graphics.lineStyle(3, 0x2196f3);
      cell.graphics.drawRoundedRect(
        x * this.cellSize,
        y * this.cellSize,
        this.cellSize,
        this.cellSize,
        4
      );
      cell.graphics.endFill();
    }
  }

  private onCellHoverEnd(x: number, y: number): void {
    if (isEmpty(this.buildingGrid, x, y)) {
      this.createCellGraphics(this.cells[x][y], x, y);
    }
  }

  public placeBuilding(x: number, y: number, buildingData: BuildingData): boolean {
    if (!isValidPosition(x, y, this.gridSize) || !isEmpty(this.buildingGrid, x, y)) {
      return false;
    }

    performanceMonitor.startRenderMeasure();

    // Actualizar datos
    this.buildingGrid[x][y] = buildingData;

    // Crear visual del edificio
    const building = new Building(
      buildingData,
      x,
      y,
      this.cellSize,
      this.buildingGrid
    );
    
    building.x = x * this.cellSize;
    building.y = y * this.cellSize;
    
    this.cells[x][y].building = building;
    this.addChild(building);

    // Animar colocación
    building.animatePlacement();

    // Actualizar puntuaciones de edificios adyacentes
    this.updateAdjacentBuildingScores(x, y);

    // Actualizar contador de edificios para monitoreo
    this.updateBuildingCount();

    performanceMonitor.endRenderMeasure();

    return true;
  }

  private updateBuildingCount(): void {
    let count = 0;
    for (let x = 0; x < this.gridSize; x++) {
      for (let y = 0; y < this.gridSize; y++) {
        if (this.buildingGrid[x][y]) count++;
      }
    }
    performanceMonitor.setBuildingCount(count);
  }

  private updateAdjacentBuildingScores(x: number, y: number): void {
    const directions = [
      { dx: 0, dy: -1 }, // arriba
      { dx: 0, dy: 1 },  // abajo
      { dx: -1, dy: 0 }, // izquierda
      { dx: 1, dy: 0 }   // derecha
    ];

    // Recopilar todos los edificios adyacentes que necesitan actualización
    const buildingsToUpdate: Building[] = [];

    for (const dir of directions) {
      const newX = x + dir.dx;
      const newY = y + dir.dy;

      if (isValidPosition(newX, newY, this.gridSize)) {
        const adjacentBuilding = this.cells[newX][newY].building;
        if (adjacentBuilding) {
          buildingsToUpdate.push(adjacentBuilding);
        }
      }
    }

    // Actualizar en batch
    this.batchUpdateBuildings(buildingsToUpdate);
  }

  private batchUpdateBuildings(buildings: Building[]): void {
    // Agregar a la cola de actualización
    buildings.forEach(building => this.updateQueue.add(building));
    
    // Programar procesamiento en batch si no está ya programado
    if (!this.updateScheduled) {
      this.updateScheduled = true;
      requestAnimationFrame(() => {
        this.processBatchUpdates();
      });
    }
  }

  private processBatchUpdates(): void {
    // Procesar todas las actualizaciones pendientes
    this.updateQueue.forEach(building => {
      building.updateGrid(this.buildingGrid);
    });
    
    this.updateQueue.clear();
    this.updateScheduled = false;
  }

  public getEmptyCells(): Array<{x: number, y: number}> {
    const emptyCells: Array<{x: number, y: number}> = [];
    
    for (let x = 0; x < this.gridSize; x++) {
      for (let y = 0; y < this.gridSize; y++) {
        if (isEmpty(this.buildingGrid, x, y)) {
          emptyCells.push({x, y});
        }
      }
    }
    
    return emptyCells;
  }

  public isFull(): boolean {
    return this.getEmptyCells().length === 0;
  }

  public clear(): void {
    // Limpiar cola de actualizaciones
    this.updateQueue.clear();
    this.updateScheduled = false;
    
    // Remover todos los edificios visuales en batch
    const buildingsToDestroy: Building[] = [];
    
    for (let x = 0; x < this.gridSize; x++) {
      for (let y = 0; y < this.gridSize; y++) {
        const cell = this.cells[x][y];
        if (cell.building) {
          buildingsToDestroy.push(cell.building);
          cell.building = null;
        }
        this.buildingGrid[x][y] = null;
      }
    }
    
    // Destruir edificios en batch
    buildingsToDestroy.forEach(building => {
      this.removeChild(building);
      building.destroy();
    });
    
    // Devolver gráficos al pool y recrear celdas vacías
    for (let x = 0; x < this.gridSize; x++) {
      for (let y = 0; y < this.gridSize; y++) {
        const cell = this.cells[x][y];
        // Devolver al pool antes de recrear
        graphicsPool.release(cell.graphics);
        cell.graphics = graphicsPool.get();
        this.createCellGraphics(cell, x, y);
      }
    }
    
    // Actualizar contador
    performanceMonitor.setBuildingCount(0);
  }

  public getBuildingGrid(): (BuildingData | null)[][] {
    return this.buildingGrid;
  }

  public getTotalSize(): { width: number, height: number } {
    return {
      width: this.gridSize * this.cellSize,
      height: this.gridSize * this.cellSize
    };
  }
} 