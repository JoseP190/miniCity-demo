import { Building, getRandomBuildings } from '../data/buildings.ts';

export interface BuildingChoice {
  building: Building;
  selected: boolean;
}

export class BuildingManager {
  public currentChoices: BuildingChoice[];
  private onChoicesUpdate: (choices: BuildingChoice[]) => void;
  private selectedBuilding: Building | null = null;

  constructor(onChoicesUpdate: (choices: BuildingChoice[]) => void) {
    this.currentChoices = [];
    this.onChoicesUpdate = onChoicesUpdate;
    this.generateNewChoices();
  }

  public generateNewChoices(): void {
    const randomBuildings = getRandomBuildings(3);
    
    this.currentChoices = randomBuildings.map(building => ({
      building,
      selected: false
    }));

    // Seleccionar automáticamente el primer edificio
    if (this.currentChoices.length > 0) {
      this.selectBuilding(0);
    }

    this.onChoicesUpdate(this.currentChoices);
  }

  public selectBuilding(index: number): boolean {
    if (index < 0 || index >= this.currentChoices.length) {
      return false;
    }

    // Deseleccionar todos
    this.currentChoices.forEach(choice => choice.selected = false);
    
    // Seleccionar el edificio específico
    this.currentChoices[index].selected = true;
    this.selectedBuilding = this.currentChoices[index].building;

    this.onChoicesUpdate(this.currentChoices);
    return true;
  }

  public getSelectedBuilding(): Building | null {
    return this.selectedBuilding;
  }

  public hasSelectedBuilding(): boolean {
    return this.selectedBuilding !== null;
  }

  public getSelectedBuildingIndex(): number {
    return this.currentChoices.findIndex(choice => choice.selected);
  }

  public buildingPlaced(): void {
    // Después de colocar un edificio, generar nuevas opciones
    this.generateNewChoices();
  }

  public getBuildingByIndex(index: number): Building | null {
    if (index >= 0 && index < this.currentChoices.length) {
      return this.currentChoices[index].building;
    }
    return null;
  }

  public getChoicesForDisplay(): Array<{
    building: Building;
    selected: boolean;
    index: number;
  }> {
    return this.currentChoices.map((choice, index) => ({
      building: choice.building,
      selected: choice.selected,
      index
    }));
  }

  public selectPreviousBuilding(): void {
    const currentIndex = this.getSelectedBuildingIndex();
    const newIndex = currentIndex > 0 ? currentIndex - 1 : this.currentChoices.length - 1;
    this.selectBuilding(newIndex);
  }

  public selectNextBuilding(): void {
    const currentIndex = this.getSelectedBuildingIndex();
    const newIndex = currentIndex < this.currentChoices.length - 1 ? currentIndex + 1 : 0;
    this.selectBuilding(newIndex);
  }

  public getChoicesCount(): number {
    return this.currentChoices.length;
  }

  public reset(): void {
    this.selectedBuilding = null;
    this.currentChoices = [];
    this.generateNewChoices();
  }
} 