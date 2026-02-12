# 🏙️ Mini Ciudad en Crecimiento

Un juego de gestión urbana estratégico desarrollado con **PixiJS** y **TypeScript**. Construye tu ciudad colocando edificios estratégicamente para maximizar la puntuación a través de sinergias inteligentes.

![Banner del Juego](https://via.placeholder.com/800x200/667eea/ffffff?text=🏙️+Mini+Ciudad+en+Crecimiento)

## 🎮 Descripción del Juego

**Mini Ciudad en Crecimiento** es un juego de estrategia por turnos donde debes construir una ciudad en una cuadrícula personalizable. En cada turno:

- Seleccionas uno de tres edificios aleatorios disponibles
- Lo colocas en una celda vacía de la cuadrícula
- Los edificios generan puntos base y bonificaciones/penalizaciones según sus vecinos
- El objetivo es maximizar tu puntuación total antes de completar la cuadrícula

### 🎛️ Tamaños de Grilla Disponibles

| Tamaño | Dificultad | Turnos | Descripción |
|--------|------------|--------|-------------|
| 4x4 | Rápido | 16 | Partidas rápidas de 5-10 minutos |
| 5x5 | Corto | 25 | Estrategia concentrada |
| 6x6 | Normal | 36 | Experiencia equilibrada (por defecto) |
| 7x7 | Largo | 49 | Mayor complejidad estratégica |
| 8x8 | Épico | 64 | Desafío para jugadores expertos |
| 10x10 | Masivo | 100 | Máxima complejidad y duración |

### 🏗️ Tipos de Edificios

| Edificio | Emoji | Puntos Base | Especialidad |
|----------|-------|-------------|--------------|
| Casa Residencial | 🏠 | 1 | Felicidad cerca de parques |
| Parque | 🌳 | 2 | Mejora calidad de vida |
| Centro Comercial | 🏪 | 3 | Genera actividad económica |
| Fábrica | 🏭 | 4 | Alta productividad, contamina |
| Oficinas | 🏢 | 3 | Empleos de calidad |
| Hospital | 🏥 | 2 | Bienestar ciudadano |
| Escuela | 🏫 | 2 | Educación y futuro |
| Banco | 🏦 | 3 | Centro financiero |

### 🔄 Sistema de Sinergias

Los edificios interactúan entre sí:
- **Sinergias Positivas**: Casas + Parques (+2), Comercio + Oficinas (+2)
- **Sinergias Negativas**: Casas + Fábricas (-2), Hospitales + Fábricas (-2)
- **Neutrales**: Algunos edificios no se afectan mutuamente

## 🚀 Instalación y Configuración

### Prerrequisitos

- **Node.js** (versión 18 o superior)
- **npm** o **yarn**

### Pasos de Instalación

1. **Clona o descarga** este repositorio
2. **Instala las dependencias**:
   ```bash
   npm install
   ```

3. **Inicia el servidor de desarrollo**:
   ```bash
   npm run dev
   ```

4. **Abre tu navegador** en `http://localhost:3000`

### Comandos Disponibles

```bash
# Desarrollo (con hot reload)
npm run dev

# Construir para producción
npm run build

# Vista previa de la build de producción
npm run preview
```

## 🎮 Controles de Juego

### ⚙️ Configuración de Partida
- **Selector de Tamaño**: Elige entre 4x4 hasta 10x10
- **Nueva Partida**: Inicia con el tamaño seleccionado
- **Turnos Adaptativos**: Se calculan automáticamente (tamaño²)

### 🖱️ Controles con Ratón
- **Click en celda vacía**: Colocar el edificio seleccionado
- **Click en botones de edificio**: Seleccionar edificio
- **Hover sobre edificios**: Ver información detallada
- **Botón Reiniciar**: Empezar nueva partida con mismo tamaño
- **Botón Nueva Partida**: Cambiar tamaño de grilla

### ⌨️ Controles de Teclado
- **1, 2, 3**: Seleccionar edificio por número
- **← →**: Cambiar edificio seleccionado
- **R**: Reiniciar partida
- **ESC**: Cerrar pantallas modales

### 📊 Monitor de Rendimiento
- **Checkbox "Mostrar rendimiento"**: Activa el panel de métricas
- **FPS en tiempo real**: Monitoreo de fluidez del juego
- **Contador de edificios**: Número actual de estructuras
- **Estado del rendimiento**: Evaluación automática (Excelente/Bueno/Regular/Malo)
- **Consejos de optimización**: Sugerencias automáticas cuando hay problemas

## 🏆 Sistema de Puntajes

### Records Separados por Tamaño

El juego mantiene récords independientes para cada tamaño de cuadrícula:

| Tamaño | Turnos | Dificultad | Puntaje Típico |
|--------|---------|-----------|----------------|
| **4x4** | 16 | ⭐⭐⭐⭐⭐ Muy Difícil | 50-80 puntos |
| **5x5** | 25 | ⭐⭐⭐⭐ Difícil | 80-120 puntos |
| **6x6** | 36 | ⭐⭐⭐ Moderado | 120-180 puntos |
| **7x7** | 49 | ⭐⭐ Fácil | 180-250 puntos |
| **8x8** | 64 | ⭐ Muy Fácil | 250-350 puntos |
| **10x10** | 100 | 🎯 Sandbox | 400+ puntos |

### ¿Por qué Récords Separados?

- **Equidad**: Un puntaje de 160 en 4x4 es mucho más impresionante que en 10x10
- **Desafío Escalado**: Cada tamaño ofrece un nivel de dificultad único
- **Progresión Natural**: Puedes dominar grids pequeños antes de pasar a grandes
- **Competencia Justa**: Compara tus logros en condiciones similares

### Visualización de Records

- **En Juego**: Muestra el récord del tamaño actual en el header
- **Fin de Partida**: Tabla completa de todos tus récords con el actual destacado
- **Contador Total**: Indica cuántos récords diferentes has establecido

## 🏆 Estrategias de Juego

### Consejos para Maximizar Puntuación

1. **Planifica las Sinergias**
   - Agrupa casas cerca de parques para bonificaciones
   - Evita colocar fábricas junto a residencias

2. **Equilibra la Economía**
   - Combina comercios con oficinas para mayor productividad
   - Los bancos potencian los centros comerciales

3. **Zonificación Inteligente**
   - Crea "distritos" especializados
   - Usa hospitales y escuelas para mejorar áreas residenciales

4. **Gestión de Recursos**
   - Las fábricas dan muchos puntos pero contaminan
   - Los parques son versátiles y mejoran muchos edificios

## 🛠️ Tecnologías Utilizadas

| Tecnología | Propósito | Versión |
|------------|-----------|---------|
| **PixiJS** | Renderizado 2D del juego | ^7.4.0 |
| **TypeScript** | Lógica del juego y tipado | ^5.3.0 |
| **Vite** | Build tool y dev server | ^5.0.0 |
| **HTML5 + CSS3** | Interfaz de usuario | - |

## 📁 Estructura del Proyecto

```
src/
├── main.ts                 # Entrada principal e integración UI
├── game/
│   ├── Game.ts             # Clase principal del juego
│   ├── Grid.ts             # Cuadrícula y colocación visual
│   ├── Building.ts         # Edificio individual con PixiJS
│   └── BuildingManager.ts  # Gestión de opciones de edificio
├── data/
│   ├── buildings.ts        # Definiciones de edificios
│   └── synergies.ts        # Sistema de sinergias
├── utils/
│   ├── getAdjacent.ts      # Funciones de vecindad
│   └── calculateScore.ts   # Cálculo de puntuaciones
└── styles/
    └── main.css            # Estilos de la interfaz
```

## 🎯 Características Implementadas

### ✅ Funcionalidades Principales
- [x] **Cuadrícula personalizable** de 4x4 hasta 10x10 con PixiJS
- [x] **Tamaño adaptativo** de celdas y fuentes según dimensiones
- [x] Sistema completo de edificios con sinergias
- [x] Interfaz moderna y responsiva
- [x] Cálculo de puntuación en tiempo real
- [x] Animaciones suaves de colocación
- [x] **Sistema de récords separados por tamaño** - cada grid size tiene su propio récord
- [x] Controles de teclado y ratón
- [x] Pantalla de fin de juego con **tabla de todos los récords**
- [x] Efectos visuales según puntuación
- [x] **Configuración de dificultad** mediante tamaño de grilla
- [x] **Optimizaciones de rendimiento** para grillas grandes
- [x] **Monitor de FPS** y métricas de rendimiento en tiempo real

### 🎨 Características Visuales
- [x] Colores dinámicos según puntuación de edificios
- [x] Animaciones de colocación y hover optimizadas
- [x] Gradientes modernos y sombras
- [x] Interfaz responsive (móvil/escritorio)
- [x] Emojis para representar edificios

### ⚡ Optimizaciones de Rendimiento
- [x] **Sistema de caché inteligente** para cálculos de puntuación
- [x] **Pool de objetos PixiJS** para reutilización de elementos gráficos
- [x] **Batch processing** para actualizaciones masivas
- [x] **Throttling** de cálculos costosos
- [x] **Monitor de rendimiento** con métricas detalladas
- [x] **Sugerencias automáticas** de optimización

## 🔮 Posibles Expansiones Futuras

### 🆕 Nuevas Características
- [ ] **Modo Campaña**: Niveles con objetivos específicos
- [ ] **Edificios Especiales**: Monumentos con efectos únicos
- [ ] **Sistema de Clima**: Eventos que afectan la ciudad
- [ ] **Multijugador Local**: Turnos alternados
- [ ] **Editor de Mapas**: Crear desafíos personalizados

### 🛠️ Mejoras Técnicas
- [ ] **Sonidos y Música**: Audio ambiente y efectos
- [ ] **Tooltips Mejorados**: Información visual en PixiJS
- [ ] **Guardado de Partidas**: Continuar sesiones
- [ ] **Estadísticas Avanzadas**: Historial de puntuaciones
- [x] **Optimizaciones Avanzadas**: Pool de objetos, caché, throttling
- [ ] **WebWorkers**: Cálculos en hilos separados para grillas muy grandes

## 🐛 Resolución de Problemas

### Problemas Comunes

**El juego no carga:**
- Verifica que Node.js esté instalado correctamente
- Ejecuta `npm install` para instalar dependencias
- Comprueba que el puerto 3000 esté disponible

**Problemas de rendimiento:**
- **Activa el monitor de rendimiento** para ver métricas detalladas
- **Reduce el tamaño de la grilla** si experimentas lentitud (prueba 6x6 en lugar de 10x10)
- Cierra otras pestañas del navegador
- Verifica que tienes aceleración de hardware habilitada
- El juego funciona mejor en navegadores modernos (Chrome, Firefox, Safari)
- **Revisa las sugerencias automáticas** en el panel de rendimiento

**Controles no responden:**
- Recarga la página (F5)
- Verifica que JavaScript esté habilitado
- Comprueba la consola del navegador para errores

## 📄 Licencia

Este proyecto está bajo la **Licencia MIT**. Puedes usarlo, modificarlo y distribuirlo libremente.

## 🤝 Contribuciones

¡Las contribuciones son bienvenidas! Si quieres mejorar el juego:

1. Haz un fork del proyecto
2. Crea una rama para tu característica (`git checkout -b nueva-caracteristica`)
3. Commit tus cambios (`git commit -am 'Añadir nueva característica'`)
4. Push a la rama (`git push origin nueva-caracteristica`)
5. Abre un Pull Request

---

**¡Disfruta construyendo tu Mini Ciudad en Crecimiento!** 🏙️✨

*Desarrollado con ❤️ usando PixiJS y TypeScript* 