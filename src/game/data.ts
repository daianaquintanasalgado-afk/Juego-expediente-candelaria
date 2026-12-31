import { LetterTile, MedalTier, SceneId } from './types';

export const SCENE_IMAGES: Record<SceneId, string> = {
  1: '/src/assets/images/scene_portada_candelaria_1798682127307.jpg',
  2: '/src/assets/images/scene_habitacion_sospechoso_1798682127705.jpg',
  3: '/src/assets/images/scene_bar_clandestino_1798682129217.jpg',
  4: '/src/assets/images/scene_bodega_plano_1798682127747.jpg',
  5: '/src/assets/images/scene_caja_fuerte_1798682128983.jpg',
  6: '/src/assets/images/scene_caja_fuerte_1798682128983.jpg',
  7: '/src/assets/images/scene_caja_fuerte_1798682128983.jpg',
  8: '/src/assets/images/scene_casa_maletin_1798682129443.jpg',
};

export const SCENE_TITLES: Record<SceneId, string> = {
  1: 'Portada',
  2: 'La habitación y la carpeta del caso',
  3: 'El bar clandestino',
  4: 'El sobre sellado con el mapa',
  5: 'La caja fuerte',
  6: 'El primer sobre del interior',
  7: 'El último enigma de ubicación',
  8: 'El final y el maletín',
};

export function pointsForAttempt(wrongAttemptsBeforeSuccess: number): number {
  if (wrongAttemptsBeforeSuccess === 0) return 30;
  if (wrongAttemptsBeforeSuccess === 1) return 20;
  return 10;
}

export function penaltyForErrorNumber(errorNumber: number): number {
  if (errorNumber === 1) return 10;
  if (errorNumber === 2) return 20;
  if (errorNumber === 3) return 30;
  return 0; // 4th error triggers total defeat
}

export const SCENE_TIME_LIMIT_SECONDS = 60;
export const MAX_ALLOWED_ERRORS = 4;

export function getMedalForScore(score: number): {
  tier: MedalTier;
  range: string;
  subtitle: string;
  color: string;
  accent: string;
} {
  if (score >= 80) {
    return {
      tier: 'Oro',
      range: '80 a 100 puntos',
      subtitle: 'Agente Maestro de Lógica',
      color: '#c49f5e',
      accent: '#efe0be',
    };
  }
  if (score >= 60) {
    return {
      tier: 'Plata',
      range: '60 a 70 puntos',
      subtitle: 'Agente Destacado de Campo',
      color: '#8894a1',
      accent: '#e3e7ec',
    };
  }
  return {
    tier: 'Bronce',
    range: '40 a 50 puntos',
    subtitle: 'Agente Persistente de La Candelaria',
    color: '#a87d63',
    accent: '#e7d2c2',
  };
}

export const RULES_ITEMS = [
  {
    title: 'Duración y avance',
    detail: 'La misión dura entre 5 y 10 minutos, avanzando escena por escena sin saltos.',
  },
  {
    title: 'Límite de un minuto',
    detail: 'Cada escena cuenta con 60 segundos estrictos. Si el tiempo se agota, se pierde el caso.',
  },
  {
    title: 'Pistas sin penalización',
    detail: 'Cada acertijo incluye un botón de Pista para orientar tu avance sin restar puntos.',
  },
  {
    title: 'Alarma y errores',
    detail: 'Cada acierto otorga 30, 20 o 10 pts según intento. Además, los fallos acumulados restan 10 pts (1.°), 20 pts (2.°), 30 pts (3.°) y el 4.° fallo termina la partida en derrota.',
  },
  {
    title: 'Carnet oficial',
    detail: 'Al recuperar el maletín recibirás tu carnet con medalla de Oro, Plata o Bronce (máximo 100 puntos).',
  },
];

// Scene 2: Acertijo A newspaper cutouts (R:2, E:5, A:3, L:2 + distractors)
export const SCENE2_TILES: LetterTile[] = [
  { id: 't-a', letter: 'A', digit: 3, rotation: -3 },
  { id: 't-n', letter: 'N', digit: 4, rotation: 4 },
  { id: 't-l', letter: 'L', digit: 2, rotation: -2 },
  { id: 't-o', letter: 'O', digit: 6, rotation: 3 },
  { id: 't-r', letter: 'R', digit: 2, rotation: 2 },
  { id: 't-i', letter: 'I', digit: 7, rotation: -4 },
  { id: 't-e', letter: 'E', digit: 5, rotation: -1 },
  { id: 't-s', letter: 'S', digit: 1, rotation: 5 },
];

export const SCENE2_RIDDLE = {
  label: 'Acertijo A',
  prompt:
    'Incluyo a los racionales y a los irracionales, a los positivos, a los negativos y al cero. En la recta ocupo todos los lugares sin dejar espacios. ¿Qué tipo de número soy?',
  hints: [
    'Piensa en el conjunto numérico más grande que llena toda la recta continua sin dejar huecos.',
    'Es una palabra de 4 letras que empieza por R y termina en L: R-E-A-L. Ordena sus recortes para revelar 25 32.',
  ] as [string, string],
  targetWord: 'REAL',
  targetCode: '2532',
};

// Scene 3: Bar clandestino dialogue
export interface DialogueLine {
  speaker: 'Tú (Agente novato)' | 'Agente Vet.';
  side: 'player' | 'partner';
  text: string;
}

export const SCENE3_DIALOGUE: DialogueLine[] = [
  {
    speaker: 'Tú (Agente novato)',
    side: 'player',
    text: '¡Logré descifrar la dirección 25 32 en la carpeta del caso y llegué hasta aquí!',
  },
  {
    speaker: 'Agente Vet.',
    side: 'partner',
    text: 'Buen trabajo. Escucha con atención: el sospechoso robó documentos confidenciales, escondió el maletín en una bodega y protegió cada pista matemática con alarmas que se activan ante cualquier error.',
  },
  {
    speaker: 'Agente Vet.',
    side: 'partner',
    text: 'Usa tu libreta, revisa tus cálculos antes de confirmar y pide pistas si lo necesitas: no restan puntos. Recuerda que al cuarto fallo se cierra el caso.',
  },
  {
    speaker: 'Agente Vet.',
    side: 'partner',
    text: 'Aquí tienes este sobre sellado con el mapa de la bodega. Deslízalo bajo tu linterna: ahí encontrarás la siguiente pista.',
  },
];

// Scene 4: Acertijo B
export const SCENE4_RIDDLE = {
  label: 'Acertijo B',
  prompt:
    'La distancia desde la entrada hasta la caja fuerte es de 1,5 kilómetros en la vida real, pero en mi mapa está dibujada a escala 1:1000. Si queremos ubicarla en el terreno real, ¿cuántos metros debemos recorrer?',
  hints: [
    'Recuerda la equivalencia básica: 1 kilómetro equivale exactamente a 1.000 metros.',
    'Multiplica 1,5 × 1.000 para convertir la distancia del mapa a metros reales.',
  ] as [string, string],
  options: [
    { id: '150', label: '150 metros', correct: false },
    { id: '15000', label: '15.000 metros', correct: false },
    { id: '1500', label: '1.500 metros', correct: true },
  ],
};

// Scene 5: Acertijo C
export const SCENE5_RIDDLE = {
  label: 'Acertijo C',
  prompt:
    'La caja tiene forma de cubo y su volumen es de 64 cm³. Además, la clave del teclado es el resultado de la ecuación 2x + 4 = 16. ¿Cuánto mide la arista (lado) del cubo y cuál es el valor de x, respectivamente?',
  hints: [
    'Para el cubo, el volumen es arista³ (a × a × a = 64). Para la ecuación, despeja x paso a paso.',
    'Prueba 4 × 4 × 4 = 64 (arista = 4). En la ecuación: resta 4 (2x = 12) y divide entre 2 (x = 6). Clave: 46.',
  ] as [string, string],
  options: [
    { id: '8-10', label: 'Arista de 8 cm y x = 10', correct: false },
    { id: '16-4', label: 'Arista de 16 cm y x = 4', correct: false },
    { id: '4-6', label: 'Arista de 4 cm y x = 6', correct: true },
  ],
};

// Scene 6: Acertijo D (fill in the blanks)
export const SCENE6_RIDDLE = {
  label: 'Acertijo D',
  blanks: [
    { id: 'b1', answer: 'monomio', label: 'Un solo término algebraico' },
    { id: 'b2', answer: 'coeficiente', label: 'Número que multiplica a la letra' },
    { id: 'b3', answer: 'variable', label: 'Letra cuyo valor desconocemos' },
    { id: 'b4', answer: 'razón', label: 'Comparación mediante un cociente' },
  ],
  wordBank: [
    'coeficiente',
    'polinomio',
    'razón',
    'monomio',
    'exponente',
    'variable',
  ],
  hints: [
    'Clasifica según la cantidad de términos: "mono-" significa uno. El número delante de la letra multiplica a la incógnita.',
    'Orden exacto: 1) monomio · 2) coeficiente · 3) variable · 4) razón.',
  ] as [string, string],
};

// Scene 7: Final location enigma
export const SCENE7_RIDDLE = {
  label: 'Segundo sobre',
  prompt:
    '¡Has llegado muy cerca! Pero antes de conocer el paradero del maletín, debes resolver primero la siguiente pregunta: si la clave que revela su ubicación cumple la ecuación 3x − 7 = 2x + 15, ¿cuál es el número entero exacto?',
  hints: [
    'Reúne todos los términos con x en el lado izquierdo y los números solos en el lado derecho.',
    'Resta 2x a ambos lados (x − 7 = 15) y luego suma 7 en ambos lados: x = 15 + 7.',
  ] as [string, string],
  options: [
    { id: '18', label: '18', correct: false },
    { id: '24', label: '24', correct: false },
    { id: '12', label: '12', correct: false },
    { id: '22', label: '22', correct: true },
  ],
};

export function normalizeSpanishWord(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

// Clickable environmental storytelling hotspots
export const AMBIENT_HOTSPOTS: {
  id: string;
  scene: SceneId;
  label: string;
  thought: string;
  left: string;
  top: string;
}[] = [
  {
    id: 'hs-farol',
    scene: 1,
    label: 'Observar farol colonial',
    thought: '«Los faroles titilan bajo la lluvia de La Candelaria… buena noche para resolver un caso.»',
    left: '26%',
    top: '38%',
  },
  {
    id: 'hs-ventana',
    scene: 2,
    label: 'Observar ventana con lluvia',
    thought: '«La lluvia golpea fuerte el cristal. Nadie salió por aquí recientemente.»',
    left: '22%',
    top: '42%',
  },
  {
    id: 'hs-lampara',
    scene: 2,
    label: 'Tocar lámpara de escritorio',
    thought: '«Aún está tibia… el sospechoso no puede estar lejos.»',
    left: '74%',
    top: '34%',
  },
  {
    id: 'hs-cafe',
    scene: 3,
    label: 'Inspeccionar taza de café',
    thought: '«Aún humea y está tibio… mi compañero lleva rato esperándome.»',
    left: '36%',
    top: '68%',
  },
  {
    id: 'hs-mapa-pared',
    scene: 3,
    label: 'Mirar mapa en la pared',
    thought: '«Todas las rutas coloniales parecen señalar hacia la antigua bodega.»',
    left: '82%',
    top: '32%',
  },
  {
    id: 'hs-brujula',
    scene: 4,
    label: 'Inspeccionar brújula',
    thought: '«La tinta del plano está seca, pero la brújula apunta justo al norte de la caja fuerte.»',
    left: '58%',
    top: '76%',
  },
  {
    id: 'hs-farol-bodega',
    scene: 5,
    label: 'Mirar lámpara de la bodega',
    thought: '«La humedad huele a lluvia vieja y hierro. Mejor no equivocarme con el teclado.»',
    left: '64%',
    top: '30%',
  },
  {
    id: 'hs-ventana-casa',
    scene: 8,
    label: 'Observar ventana arqueada',
    thought: '«La tormenta por fin amaina sobre los tejados de La Candelaria.»',
    left: '28%',
    top: '36%',
  },
];

// Step-by-step pedagogical archive shown in "Archivos Desclasificados"
export const DECLASSIFIED_STEPS = [
  {
    title: 'Acertijo A · Números reales (Dirección 25 32)',
    rule: 'Conjunto de los números reales (ℝ)',
    explanation:
      'Los números reales incluyen racionales, irracionales, positivos, negativos y el cero, ocupando toda la recta sin espacios. Al formar REAL con los recortes, las esquinas revelan 2-5-3-2 → dirección 25 32.',
  },
  {
    title: 'Acertijo B · Escalas y conversión (1.500 m)',
    rule: '1 km = 1.000 metros',
    explanation:
      'La distancia real dada es 1,5 km. Para expresarla en metros multiplicamos: 1,5 × 1.000 = 1.500 metros. (La escala 1:1000 indica cómo se dibujó en el mapa, no cambia la distancia real.)',
  },
  {
    title: 'Acertijo C · Volumen del cubo y ecuación (4 y 6)',
    rule: 'V = a³ y 2x + 4 = 16',
    explanation:
      'Si el volumen del cubo es 64 cm³, la arista es ∛64 = 4 cm (porque 4 × 4 × 4 = 64). En la ecuación 2x + 4 = 16, restamos 4 → 2x = 12, y dividimos entre 2 → x = 6. Clave del teclado: 46.',
  },
  {
    title: 'Acertijo D · Lenguaje algebraico y razones',
    rule: 'Monomio · Coeficiente · Variable · Razón',
    explanation:
      'Un solo término algebraico es un monomio; el número que multiplica la letra es el coeficiente; la letra desconocida es la variable; y la comparación mediante cociente se llama razón.',
  },
  {
    title: 'Último enigma · Ecuación con incógnita en ambos lados (22)',
    rule: '3x − 7 = 2x + 15',
    explanation:
      'Restamos 2x en ambos lados: x − 7 = 15. Luego sumamos 7 en ambos lados: x = 15 + 7 = 22. Así se revela la Casa número 22.',
  },
];

export function getEarnedAchievements(params: {
  hintsUsedCount: number;
  totalErrors: number;
  sceneDurations: Partial<Record<SceneId, number>>;
}): { id: 'hawk' | 'scratchless' | 'speed'; title: string; description: string }[] {
  const earned: { id: 'hawk' | 'scratchless' | 'speed'; title: string; description: string }[] = [];

  if (params.hintsUsedCount === 0) {
    earned.push({
      id: 'hawk',
      title: 'Ojo de Halcón',
      description: 'Sin usar ninguna pista',
    });
  }

  if (params.totalErrors === 0) {
    earned.push({
      id: 'scratchless',
      title: 'Sin un Rasguño',
      description: '0 errores en todo el caso',
    });
  }

  const timedScenes: SceneId[] = [2, 3, 4, 5, 6, 7];
  const allUnder25 = timedScenes.every((s) => {
    const t = params.sceneDurations[s];
    return typeof t === 'number' && t < 25;
  });

  if (allUnder25) {
    earned.push({
      id: 'speed',
      title: 'Contrarreloj',
      description: 'Cada escena en menos de 25 s',
    });
  }

  return earned;
}
