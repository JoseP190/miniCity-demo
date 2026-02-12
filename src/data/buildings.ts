export interface Building {
  type: string;
  name: string;
  emoji: string;
  basePoints: number;
  effects: Record<string, number>;
  description: string;
}

export const BUILDINGS: Building[] = [
  {
    type: 'casa',
    name: 'Casa Residencial',
    emoji: '🏠',
    basePoints: 1,
    effects: {
      parque: +2,
      comercio: +1,
      fabrica: -2,
      hospital: +1
    },
    description: 'Genera felicidad cerca de parques y comercios'
  },
  {
    type: 'parque',
    name: 'Parque',
    emoji: '🌳',
    basePoints: 2,
    effects: {
      casa: +2,
      hospital: +1,
      fabrica: -1,
      oficina: +1
    },
    description: 'Mejora la calidad de vida del área'
  },
  {
    type: 'comercio',
    name: 'Centro Comercial',
    emoji: '🏪',
    basePoints: 3,
    effects: {
      casa: +1,
      oficina: +2,
      fabrica: +1,
      parque: -1
    },
    description: 'Genera ingresos y atrae actividad'
  },
  {
    type: 'fabrica',
    name: 'Fábrica',
    emoji: '🏭',
    basePoints: 4,
    effects: {
      casa: -2,
      parque: -1,
      comercio: +1,
      oficina: -1
    },
    description: 'Alta productividad pero contamina'
  },
  {
    type: 'oficina',
    name: 'Edificio de Oficinas',
    emoji: '🏢',
    basePoints: 3,
    effects: {
      comercio: +2,
      parque: +1,
      fabrica: -1,
      hospital: +1
    },
    description: 'Genera empleos de calidad'
  },
  {
    type: 'hospital',
    name: 'Hospital',
    emoji: '🏥',
    basePoints: 2,
    effects: {
      casa: +1,
      parque: +1,
      oficina: +1,
      fabrica: -2
    },
    description: 'Esencial para el bienestar ciudadano'
  },
  {
    type: 'escuela',
    name: 'Escuela',
    emoji: '🏫',
    basePoints: 2,
    effects: {
      casa: +2,
      parque: +1,
      oficina: +1,
      fabrica: -1
    },
    description: 'Mejora la educación y futuro de la ciudad'
  },
  {
    type: 'banco',
    name: 'Banco',
    emoji: '🏦',
    basePoints: 3,
    effects: {
      comercio: +3,
      oficina: +2,
      casa: +1,
      parque: -1
    },
    description: 'Centro financiero que impulsa la economía'
  }
];

export function getRandomBuildings(count: number = 3): Building[] {
  const shuffled = [...BUILDINGS].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
} 