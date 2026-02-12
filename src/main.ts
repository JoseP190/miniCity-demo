import './styles/main.css';
import { Game } from './game/Game.ts';
import { BuildingChoice } from './game/BuildingManager.ts';

class GameUI {
  private game: Game | null = null;
  private pixiContainer: HTMLElement;
  private scoreElement: HTMLElement;
  private turnsElement: HTMLElement;
  private buildingChoicesElement: HTMLElement;
  private resetButton: HTMLElement;
  private newGameButton: HTMLElement;
  private gridSizeSelect: HTMLSelectElement;
  private currentGridSizeElement: HTMLElement;
  
  // Elementos de rendimiento
  private showPerformanceCheckbox: HTMLInputElement;
  private performanceInfoDiv: HTMLElement;
  private fpsDisplay: HTMLElement;
  private buildingsCountDisplay: HTMLElement;
  private performanceStatusDisplay: HTMLElement;
  private optimizationTipsDisplay: HTMLElement;
  
  private performanceUpdateInterval: number | null = null;

  constructor() {
    this.initializeElements();
    this.setupEventListeners();
    this.startGame();
  }

  private initializeElements(): void {
    this.pixiContainer = document.getElementById('pixi-container')!;
    this.scoreElement = document.getElementById('score-value')!;
    this.turnsElement = document.getElementById('turns-left')!;
    this.buildingChoicesElement = document.getElementById('building-choices')!;
    this.resetButton = document.getElementById('reset-btn')!;
    this.newGameButton = document.getElementById('new-game-btn')!;
    this.gridSizeSelect = document.getElementById('grid-size') as HTMLSelectElement;
    this.currentGridSizeElement = document.getElementById('current-grid-size')!;
    
    // Elementos de rendimiento
    this.showPerformanceCheckbox = document.getElementById('show-performance') as HTMLInputElement;
    this.performanceInfoDiv = document.getElementById('performance-info')!;
    this.fpsDisplay = document.getElementById('fps-display')!;
    this.buildingsCountDisplay = document.getElementById('buildings-count')!;
    this.performanceStatusDisplay = document.getElementById('performance-status')!;
    this.optimizationTipsDisplay = document.getElementById('optimization-tips')!;

    if (!this.pixiContainer) {
      throw new Error('No se encontró el contenedor de PixiJS');
    }
  }

  private setupEventListeners(): void {
    this.resetButton?.addEventListener('click', () => {
      this.resetGame();
    });

    this.newGameButton?.addEventListener('click', () => {
      this.startNewGameWithSelectedSize();
    });

    this.gridSizeSelect?.addEventListener('change', () => {
      this.updateGridSizeDisplay();
    });

    this.showPerformanceCheckbox?.addEventListener('change', () => {
      this.togglePerformanceDisplay();
    });

    // Eventos de teclado globales
    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        this.hideGameOverScreen();
      }
    });
  }

  private startGame(gridSize?: number): void {
    if (this.game) {
      this.game.destroy();
    }

    const selectedSize = gridSize || parseInt(this.gridSizeSelect.value) || 6;

    this.game = new Game(this.pixiContainer, {
      onScoreUpdate: this.updateScore.bind(this),
      onTurnsUpdate: this.updateTurns.bind(this),
      onGameOver: this.showGameOver.bind(this),
      onBuildingChoicesUpdate: this.updateBuildingChoices.bind(this),
      onGridSizeUpdate: this.updateGridSizeInfo.bind(this)
    }, selectedSize);

    // Configurar controles de teclado
    this.game.setupKeyboardControls();

    // Mostrar puntuación máxima
    this.showHighScore();

    // Actualizar display del tamaño
    this.updateGridSizeInfo(selectedSize);
  }

  private updateScore(score: number): void {
    this.scoreElement.textContent = score.toString();
    
    // Animación de puntuación
    this.scoreElement.style.transform = 'scale(1.2)';
    setTimeout(() => {
      this.scoreElement.style.transform = 'scale(1)';
    }, 200);
  }

  private updateTurns(turns: number): void {
    this.turnsElement.textContent = turns.toString();
    
    // Cambiar color si quedan pocos turnos
    if (turns <= 5) {
      this.turnsElement.style.color = '#e74c3c';
    } else if (turns <= 10) {
      this.turnsElement.style.color = '#f39c12';
    } else {
      this.turnsElement.style.color = '#495057';
    }
  }

  private updateBuildingChoices(choices: BuildingChoice[]): void {
    this.buildingChoicesElement.innerHTML = '';
    
    choices.forEach((choice, index) => {
      const button = this.createBuildingButton(choice, index);
      this.buildingChoicesElement.appendChild(button);
    });
  }

  private createBuildingButton(choice: BuildingChoice, index: number): HTMLElement {
    const button = document.createElement('button');
    button.className = `building-option ${choice.selected ? 'selected' : ''}`;
    
    button.innerHTML = `
      <span class="building-emoji">${choice.building.emoji}</span>
      ${choice.building.name}
      <span class="building-info">
        Puntos: ${choice.building.basePoints} | ${choice.building.description}
      </span>
    `;

    button.addEventListener('click', () => {
      this.game?.selectBuildingByIndex(index);
    });

    // Atajo de teclado
    button.title = `Presiona ${index + 1} para seleccionar`;

    return button;
  }

  private showGameOver(finalScore: number): void {
    const gameOverDiv = document.createElement('div');
    gameOverDiv.className = 'game-over';
    
    const highScore = this.game?.getHighScore() || 0;
    const allHighScores = this.game?.getAllHighScores() || {};
    const isNewRecord = finalScore > highScore;
    const currentGridSize = this.game?.gameState.gridSize || 6;
    
    // Generar tabla de todos los records
    let recordsTable = '';
    if (Object.keys(allHighScores).length > 0) {
      recordsTable = `
        <div class="records-section">
          <h3 class="records-title">🏆 Récords por Tamaño</h3>
          <div class="records-grid">
            ${Object.entries(allHighScores).map(([gridSize, score]) => `
              <div class="record-item ${gridSize === `${currentGridSize}x${currentGridSize}` ? 'current' : ''}">
                <div class="record-grid-size">${gridSize}</div>
                <div class="record-score">${score}</div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }
    
    gameOverDiv.innerHTML = `
      <div class="game-over-panel">
        <h2>🎉 ¡Partida Terminada!</h2>
        <div class="final-score">
          Puntuación Final: ${finalScore}
        </div>
        ${isNewRecord ? '<div style="color: #f39c12; font-weight: bold;">🏆 ¡Nuevo Récord!</div>' : ''}
        <div style="margin: 20px 0; color: #666;">
          Récord ${currentGridSize}x${currentGridSize}: ${Math.max(finalScore, highScore)}
        </div>
        ${recordsTable}
        <button id="play-again-btn" style="
          background: linear-gradient(45deg, #3498db, #2980b9);
          color: white;
          border: none;
          padding: 15px 30px;
          border-radius: 10px;
          font-size: 1.1em;
          font-weight: bold;
          cursor: pointer;
          margin-right: 10px;
        ">🔄 Jugar de Nuevo</button>
        <button id="close-game-over-btn" style="
          background: #95a5a6;
          color: white;
          border: none;
          padding: 15px 30px;
          border-radius: 10px;
          font-size: 1.1em;
          cursor: pointer;
        ">Cerrar</button>
      </div>
    `;

    document.body.appendChild(gameOverDiv);

    // Event listeners
    const playAgainBtn = gameOverDiv.querySelector('#play-again-btn');
    const closeBtn = gameOverDiv.querySelector('#close-game-over-btn');
    
    playAgainBtn?.addEventListener('click', () => {
      this.hideGameOverScreen();
      this.resetGame();
    });
    
    closeBtn?.addEventListener('click', () => {
      this.hideGameOverScreen();
    });
  }

  private hideGameOverScreen(): void {
    const gameOverScreen = document.querySelector('.game-over');
    if (gameOverScreen) {
      document.body.removeChild(gameOverScreen);
    }
  }

  private resetGame(): void {
    this.hideGameOverScreen();
    if (this.game) {
      this.game.reset();
    }
  }

  private showHighScore(): void {
    const highScore = this.game?.getHighScore() || 0;
    const currentGridSize = this.game?.gameState.gridSize || 6;
    const allHighScores = this.game?.getAllHighScores() || {};
    
    // Limpiar high score previo
    const existingHighScore = document.querySelector('.high-score');
    if (existingHighScore) {
      existingHighScore.remove();
    }
    
    if (highScore > 0 || Object.keys(allHighScores).length > 0) {
      const header = document.querySelector('header');
      if (header) {
        const highScoreDiv = document.createElement('div');
        highScoreDiv.className = 'high-score';
        highScoreDiv.style.cssText = `
          font-size: 0.9em;
          color: #7f8c8d;
          margin-top: 10px;
          text-align: center;
        `;
        
        let content = '';
        if (highScore > 0) {
          content += `🏆 Récord ${currentGridSize}x${currentGridSize}: ${highScore}`;
        }
        
        // Mostrar total de records si hay más de uno
        const recordCount = Object.keys(allHighScores).length;
        if (recordCount > 1) {
          content += ` (${recordCount} récords totales)`;
        }
        
        highScoreDiv.innerHTML = content;
        header.appendChild(highScoreDiv);
      }
    }
  }

  private startNewGameWithSelectedSize(): void {
    const selectedSize = parseInt(this.gridSizeSelect.value);
    this.hideGameOverScreen();
    
    if (this.game) {
      this.game.changeGridSize(selectedSize);
    } else {
      this.startGame(selectedSize);
    }
  }

  private updateGridSizeDisplay(): void {
    const selectedSize = parseInt(this.gridSizeSelect.value);
    const maxTurns = selectedSize * selectedSize;
    
    // Actualizar las opciones para mostrar turnos actualizados
    const options = this.gridSizeSelect.querySelectorAll('option');
    options.forEach(option => {
      const size = parseInt(option.value);
      const turns = size * size;
      const difficulty = this.getDifficultyLabel(size);
      option.textContent = `${size}x${size} (${difficulty} - ${turns} turnos)`;
    });
  }

  private getDifficultyLabel(size: number): string {
    if (size <= 4) return 'Rápido';
    if (size === 5) return 'Corto';
    if (size === 6) return 'Normal';
    if (size === 7) return 'Largo';
    if (size === 8) return 'Épico';
    return 'Masivo';
  }

  private updateGridSizeInfo(gridSize: number): void {
    this.currentGridSizeElement.textContent = `${gridSize}x${gridSize}`;
    this.gridSizeSelect.value = gridSize.toString();
    
    // Actualizar high score para el nuevo tamaño
    this.showHighScore();
  }

  private togglePerformanceDisplay(): void {
    const showPerformance = this.showPerformanceCheckbox.checked;
    this.performanceInfoDiv.style.display = showPerformance ? 'block' : 'none';
    
    if (showPerformance) {
      this.startPerformanceUpdates();
    } else {
      this.stopPerformanceUpdates();
    }
  }

  private startPerformanceUpdates(): void {
    if (this.performanceUpdateInterval) return;
    
    this.performanceUpdateInterval = window.setInterval(() => {
      if (this.game) {
        const stats = this.game.getPerformanceStats();
        this.updatePerformanceDisplay(stats);
      }
    }, 1000); // Actualizar cada segundo
  }

  private stopPerformanceUpdates(): void {
    if (this.performanceUpdateInterval) {
      clearInterval(this.performanceUpdateInterval);
      this.performanceUpdateInterval = null;
    }
  }

  private updatePerformanceDisplay(stats: any): void {
    this.fpsDisplay.textContent = stats.fps.current.toString();
    this.buildingsCountDisplay.textContent = stats.buildings.toString();
    
    // Actualizar estado de rendimiento
    const performance = this.getPerformanceLevel(stats.fps.average);
    this.performanceStatusDisplay.textContent = `Rendimiento: ${this.getPerformanceText(performance)}`;
    this.performanceStatusDisplay.className = `performance-${performance}`;
    
    // Mostrar consejos de optimización si es necesario
    if (this.game?.shouldOptimizePerformance()) {
      const suggestions = this.game.getOptimizationSuggestions();
      this.optimizationTipsDisplay.innerHTML = suggestions.map(tip => `• ${tip}`).join('<br>');
      this.optimizationTipsDisplay.style.display = 'block';
    } else {
      this.optimizationTipsDisplay.style.display = 'none';
    }
  }

  private getPerformanceLevel(fps: number): 'excellent' | 'good' | 'fair' | 'poor' {
    if (fps >= 55) return 'excellent';
    if (fps >= 45) return 'good';
    if (fps >= 30) return 'fair';
    return 'poor';
  }

  private getPerformanceText(level: string): string {
    switch (level) {
      case 'excellent': return 'Excelente';
      case 'good': return 'Bueno';
      case 'fair': return 'Regular';
      case 'poor': return 'Malo';
      default: return 'Desconocido';
    }
  }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
  console.log('🏙️ Iniciando Mini Ciudad en Crecimiento...');
  
  try {
    new GameUI();
    console.log('✅ Juego inicializado correctamente');
  } catch (error) {
    console.error('❌ Error al inicializar el juego:', error);
    
    // Mostrar error al usuario
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: #e74c3c;
      color: white;
      padding: 20px;
      border-radius: 10px;
      text-align: center;
      z-index: 9999;
    `;
    errorDiv.innerHTML = `
      <h3>❌ Error de Inicialización</h3>
      <p>No se pudo cargar el juego. Por favor, recarga la página.</p>
      <button onclick="location.reload()" style="
        background: white;
        color: #e74c3c;
        border: none;
        padding: 10px 20px;
        border-radius: 5px;
        margin-top: 10px;
        cursor: pointer;
      ">Recargar</button>
    `;
    document.body.appendChild(errorDiv);
  }
});

// Manejar redimensionamiento de ventana
window.addEventListener('resize', () => {
  // PixiJS maneja automáticamente el redimensionamiento en este caso
  console.log('Ventana redimensionada');
});

// Mensaje de bienvenida
console.log(`
🏙️ Mini Ciudad en Crecimiento
============================
🎮 Controles:
  • Click en celdas para colocar edificios
  • 1, 2, 3: Seleccionar edificio
  • ← →: Cambiar edificio seleccionado  
  • R: Reiniciar partida
  • ESC: Cerrar pantallas

🎯 Objetivo: Maximiza tu puntuación colocando edificios estratégicamente.
Los edificios cerca de otros compatibles suman puntos, ¡pero algunos se perjudican!
`); 