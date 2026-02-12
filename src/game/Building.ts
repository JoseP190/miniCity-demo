import * as PIXI from 'pixi.js';
import { Building as BuildingData } from '../data/buildings.ts';
import { calculateScore, invalidateScoreCache } from '../utils/calculateScore.ts';
import { getScoreColor } from '../data/synergies.ts';

export class Building extends PIXI.Container {
  public data: BuildingData;
  public gridX: number;
  public gridY: number;
  private cellSize: number;
  private background: PIXI.Graphics;
  private emoji: PIXI.Text;
  private scoreDisplay: PIXI.Text;
  private grid: (BuildingData | null)[][];
  private lastScore: number = 0;
  private needsUpdate: boolean = true;
  private updateQueued: boolean = false;

  constructor(
    buildingData: BuildingData,
    x: number,
    y: number,
    cellSize: number,
    grid: (BuildingData | null)[][]
  ) {
    super();
    
    this.data = buildingData;
    this.gridX = x;
    this.gridY = y;
    this.cellSize = cellSize;
    this.grid = grid;

    this.createVisual();
    this.scheduleUpdate();
  }

  private createVisual(): void {
    // Fondo del edificio
    this.background = new PIXI.Graphics();
    this.background.beginFill(0xffffff);
    this.background.lineStyle(2, 0x333333);
    this.background.drawRoundedRect(0, 0, this.cellSize, this.cellSize, 8);
    this.background.endFill();
    this.addChild(this.background);

    // Emoji del edificio
    this.emoji = new PIXI.Text(this.data.emoji, {
      fontSize: Math.max(12, this.cellSize * 0.4),
      align: 'center'
    });
    this.emoji.x = this.cellSize / 2;
    this.emoji.y = this.cellSize / 2 - Math.max(5, this.cellSize * 0.1);
    this.emoji.anchor.set(0.5);
    this.addChild(this.emoji);

    // Texto de puntuación
    this.scoreDisplay = new PIXI.Text('', {
      fontSize: Math.max(10, this.cellSize * 0.2),
      fill: 0xffffff,
      fontWeight: 'bold',
      align: 'center'
    });
    this.scoreDisplay.x = this.cellSize / 2;
    this.scoreDisplay.y = this.cellSize - Math.max(10, this.cellSize * 0.2);
    this.scoreDisplay.anchor.set(0.5);
    this.addChild(this.scoreDisplay);

    // Hacer interactivo para mostrar información
    this.interactive = true;
    this.buttonMode = true;
    this.on('pointerover', this.onHover.bind(this));
    this.on('pointerout', this.onHoverEnd.bind(this));
  }

  public updateScore(): void {
    if (!this.needsUpdate) return;
    
    const scoreData = calculateScore(this.gridX, this.gridY, this.grid, true);
    const score = scoreData.totalPoints;
    
    // Solo actualizar si el score cambió
    if (score === this.lastScore) {
      this.needsUpdate = false;
      return;
    }
    
    this.lastScore = score;
    this.scoreDisplay.text = `${score}`;
    this.scoreDisplay.style.fill = getScoreColor(score);
    
    // Cambiar color de fondo según la puntuación
    this.updateBackground(score);
    this.needsUpdate = false;
  }

  private updateBackground(score: number): void {
    this.background.clear();
    let backgroundColor = 0xffffff;
    
    if (score <= 0) backgroundColor = 0xffebee; // rojo claro
    else if (score <= 2) backgroundColor = 0xfff3e0; // naranja claro
    else if (score <= 4) backgroundColor = 0xfffde7; // amarillo claro
    else if (score <= 6) backgroundColor = 0xe8f5e8; // verde claro
    else backgroundColor = 0xe0f2f1; // verde intenso claro
    
    this.background.beginFill(backgroundColor);
    this.background.lineStyle(2, getScoreColor(score));
    this.background.drawRoundedRect(0, 0, this.cellSize, this.cellSize, 8);
    this.background.endFill();
  }

  private scheduleUpdate(): void {
    if (this.updateQueued) return;
    
    this.updateQueued = true;
    this.needsUpdate = true;
    
    // Usar requestAnimationFrame para batching de actualizaciones
    requestAnimationFrame(() => {
      this.updateScore();
      this.updateQueued = false;
    });
  }

  private onHover(): void {
    // Efecto de hover - hacer ligeramente más grande
    this.scale.set(1.05);
    
    // Crear tooltip con información del edificio
    this.createTooltip();
  }

  private onHoverEnd(): void {
    this.scale.set(1);
    this.removeTooltip();
  }

  private createTooltip(): void {
    const scoreData = calculateScore(this.gridX, this.gridY, this.grid);
    
    let tooltipText = `${this.data.name}\n`;
    tooltipText += `Puntos base: ${this.data.basePoints}\n`;
    
    if (scoreData.details.length > 0) {
      tooltipText += `Sinergias:\n`;
      for (const detail of scoreData.details) {
        const sign = detail.effect > 0 ? '+' : '';
        tooltipText += `  ${detail.neighborEmoji} ${sign}${detail.effect}\n`;
      }
    }
    
    tooltipText += `Total: ${scoreData.totalPoints}`;

    // Este tooltip se implementaría mejor con HTML/CSS overlay
    // Por simplicidad, solo mostramos la puntuación aquí
    console.log(tooltipText);
  }

  private removeTooltip(): void {
    // Remover tooltip si existe
  }

  public updateGrid(newGrid: (BuildingData | null)[][]): void {
    this.grid = newGrid;
    
    // Invalidar caché para esta posición
    invalidateScoreCache(this.gridX, this.gridY, newGrid.length);
    
    // Programar actualización en lugar de ejecutar inmediatamente
    this.scheduleUpdate();
  }

  public animatePlacement(): void {
    // Animación optimizada usando una duración fija
    this.scale.set(0);
    this.alpha = 0;
    
    const duration = 300; // ms
    const startTime = performance.now();
    
    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function para suavidad
      const easeOut = 1 - Math.pow(1 - progress, 3);
      
      this.scale.set(easeOut);
      this.alpha = easeOut;
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        this.scale.set(1);
        this.alpha = 1;
        // Forzar actualización después de la animación
        this.scheduleUpdate();
      }
    };
    
    requestAnimationFrame(animate);
  }

  public destroy(): void {
    super.destroy({
      children: true,
      texture: false,
      baseTexture: false
    });
  }
} 