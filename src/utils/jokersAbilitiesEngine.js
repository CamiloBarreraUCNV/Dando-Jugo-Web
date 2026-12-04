/**
 * Motor Centralizado de Jokers (D-05) y Habilidades Personales (D-06)
 * Basado en Dando Jugo · Alpha 0.8 + ajustes de balance de sorbos + 5 Jokers de Kamilo.
 *
 * Convención transversal:
 * - Unidad de juego: sorbos (con participación voluntaria / opción sin alcohol).
 * - Motor reutilizable entre juegos (Cuarto Rey, Ruleta, Caballos, Trivia).
 * - Evaluación determinista y 100% serializable para pausa, recarga y reinicio.
 */

export const BALANCE_VERSION = '0.8.1-sorbos';
export const VIRTUAL_CAP = 12;
export const MAX_ACTIVE_TABLE_JOKERS = 3;
export const MAX_PLAYER_ABILITIES = 3;
export const MAX_EVENT_ACTIVATIONS = 3;

export const RARITY_WEIGHTS = {
  comun: 0.55,
  poco_comun: 0.30,
  raro: 0.12,
  legendario: 0.03,
};

export const RARITY_META = {
  comun: { id: 'comun', label: 'Común', color: 'text-stone-200', bg: 'bg-stone-500/20 border-stone-400/40' },
  poco_comun: { id: 'poco_comun', label: 'Poco común', color: 'text-emerald-300', bg: 'bg-emerald-500/20 border-emerald-400/40' },
  raro: { id: 'raro', label: 'Raro', color: 'text-purple-300', bg: 'bg-purple-500/20 border-purple-400/40' },
  legendario: { id: 'legendario', label: 'Legendario', color: 'text-amber-300', bg: 'bg-amber-500/20 border-amber-400/50' },
};

/**
 * 6.1 JOKERS DE MESA (D-05):
 * - 6 candidatos de Sebastián (M01, M02, M04, M05, M06, M07): modificadores sobre sorbos
 * - 5 candidatos de Kamilo (K01–K05): reglas/maldiciones activas de mesa
 */
export const TABLE_JOKERS = [
  // --- 6 Jokers de Sebastián ---
  {
    id: 'M01',
    code: 'M01',
    author: 'sebastian',
    kind: 'modifier',
    title: 'Botella de agua',
    icon: '💧',
    rarity: 'comun',
    badge: '50% · −1 sorbo',
    probability: 0.50,
    magnitudeType: 'fixed_reduction',
    magnitude: 1,
    unit: 'sorbo',
    description: 'Tiene un 50% de reducir los sorbos en 1.',
    controlNote: 'Se evalúa en cada evento positivo (mínimo 0 sorbos).',
  },
  {
    id: 'M02',
    code: 'M02',
    author: 'sebastian',
    kind: 'modifier',
    title: 'Coquita de 3 L',
    icon: '🥤',
    rarity: 'comun',
    badge: '15% · Mitad',
    probability: 0.15,
    magnitudeType: 'percent_reduction',
    magnitude: 0.5,
    unit: '% del valor',
    description: 'Tiene un 15% de reducir los sorbos a la mitad (redondeo hacia arriba).',
    controlNote: 'Si el saldo era positivo, nunca redondea a cero.',
  },
  {
    id: 'M04',
    code: 'M04',
    author: 'sebastian',
    kind: 'modifier',
    title: 'Botella de tequila',
    icon: '🌵',
    rarity: 'raro',
    badge: '10% · Shot',
    probability: 0.10,
    magnitudeType: 'convert_to_shot',
    magnitude: 6,
    unit: 'shot',
    description:
      'Tiene un 10% de transformar los sorbos en shot: cada 6 sorbos equivalen a 1 shot (si son menos de 6 sorbos, siempre será 1 shot).',
    controlNote: 'Se evalúa al final sobre los sorbos resultantes.',
  },
  {
    id: 'M05',
    code: 'M05',
    author: 'sebastian',
    kind: 'modifier',
    title: 'Jarra de terremoto',
    icon: '🍷',
    rarity: 'poco_comun',
    badge: '20% · ×2 sorbos',
    probability: 0.20,
    magnitudeType: 'multiplier',
    magnitude: 2,
    unit: '×',
    description: 'Tiene un 20% de multiplicar por 2 los sorbos.',
    controlNote: 'Se aplica sobre eventos positivos respetando tope de 12 sorbos.',
  },
  {
    id: 'M06',
    code: 'M06',
    author: 'sebastian',
    kind: 'modifier',
    title: 'Vodka Black',
    icon: '🖤',
    rarity: 'raro',
    badge: '10% · ×3 sorbos',
    probability: 0.10,
    magnitudeType: 'multiplier',
    magnitude: 3,
    unit: '×',
    description: 'Tiene un 10% de multiplicar por 3 los sorbos.',
    controlNote: 'Se aplica sobre eventos positivos respetando tope de 12 sorbos.',
  },
  {
    id: 'M07',
    code: 'M07',
    author: 'sebastian',
    kind: 'modifier',
    title: 'Bolsa de hielo',
    icon: '🧊',
    rarity: 'poco_comun',
    badge: '30% · Hielo/comida',
    probability: 0.30,
    magnitudeType: 'mouth_challenge',
    magnitude: null,
    unit: 'condición',
    description:
      'Tiene un 30% de activarse: al activarse, debes tomar los sorbos teniendo un hielo o comida en la boca.',
    controlNote: 'Condición especial de consumo; no modifica el número de sorbos.',
  },

  // --- 5 Jokers de Kamilo (Reglas sociales de mesa) ---
  {
    id: 'K01',
    code: 'K01',
    author: 'kamilo',
    kind: 'table_rule',
    title: 'Aplauso de Pie',
    icon: '👏',
    rarity: 'comun',
    badge: 'Ritual de mesa',
    probability: 1.0,
    magnitudeType: 'social_rule',
    magnitude: null,
    unit: 'regla',
    description: 'Al beber (o cumplir una penitencia), debes pararte y aplaudir.',
    controlNote: 'Regla activa de mesa hasta reemplazo o fin de partida.',
  },
  {
    id: 'K02',
    code: 'K02',
    author: 'kamilo',
    kind: 'table_rule',
    title: 'Sin Monosílabos',
    icon: '🤐',
    rarity: 'poco_comun',
    badge: 'Prohibición oral',
    probability: 1.0,
    magnitudeType: 'social_rule',
    magnitude: null,
    unit: 'regla',
    description: 'No puedes hablar palabras con una sílaba ("sí", "no", "el", "la", "que", "tú", etc.).',
    controlNote: 'Regla activa de mesa hasta reemplazo o fin de partida.',
  },
  {
    id: 'K03',
    code: 'K03',
    author: 'kamilo',
    kind: 'table_rule',
    title: 'Remate Prohibido',
    icon: '🗣️',
    rarity: 'poco_comun',
    badge: 'Frase obligatoria',
    probability: 1.0,
    magnitudeType: 'social_rule',
    magnitude: null,
    unit: 'regla',
    description: 'Cada vez que hables, debes terminar la frase con "chúpalo" junto al nombre de una persona no presente.',
    controlNote: 'Regla activa de mesa hasta reemplazo o fin de partida.',
  },
  {
    id: 'K04',
    code: 'K04',
    author: 'kamilo',
    kind: 'table_rule',
    title: 'Peaje del Baño',
    icon: '🚽',
    rarity: 'comun',
    badge: 'Regla de mesa',
    probability: 1.0,
    magnitudeType: 'social_rule',
    magnitude: null,
    unit: 'regla',
    description: 'Cada vez que vayas al baño, debes terminar tu vaso.',
    controlNote: 'Regla activa de mesa hasta reemplazo o fin de partida.',
  },
  {
    id: 'K05',
    code: 'K05',
    author: 'kamilo',
    kind: 'table_rule',
    title: 'Toque Salado',
    icon: '🧂',
    rarity: 'raro',
    badge: 'Recarga maldita',
    probability: 1.0,
    magnitudeType: 'social_rule',
    magnitude: null,
    unit: 'regla',
    description: 'Cada vez que te sirvas un vaso, debes echarle una pizca de sal.',
    controlNote: 'Regla activa de mesa hasta reemplazo o fin de partida.',
  },
];

export const TABLE_JOKER_BY_ID = new Map(TABLE_JOKERS.map((j) => [j.id, j]));

/**
 * 6.2 HABILIDADES PERSONALES (D-06):
 * - Todas tienen 1 solo uso y sin recarga (al usarse se consumen del inventario).
 * - Se aplican DESPUÉS de los Jokers de mesa.
 * - P10 y P12 se mantienen guardadas (enabled: false) sin poder salir en partida hasta nuevo aviso.
 */
export const PERSONAL_ABILITIES = [
  {
    id: 'P01',
    code: 'P01',
    title: 'Vaso de agua',
    icon: '🥛',
    rarity: 'comun',
    enabled: true,
    maxUses: 1,
    cooldownTurns: 0,
    description: 'Deja los sorbos que debes tomar en 0 (solo aplica en tu turno).',
  },
  {
    id: 'P02',
    code: 'P02',
    title: 'Tijeras',
    icon: '✂️',
    rarity: 'comun',
    enabled: true,
    maxUses: 1,
    cooldownTurns: 0,
    description: 'Toma solo la mitad de tus sorbos (si es 1 sorbo, queda en 0).',
  },
  {
    id: 'P03',
    code: 'P03',
    title: 'Esponja',
    icon: '🧽',
    rarity: 'comun',
    enabled: true,
    maxUses: 1,
    cooldownTurns: 0,
    description: 'Resta 2 sorbos del total a tomar (si es 1 sorbo, queda en 0).',
  },
  {
    id: 'P04',
    code: 'P04',
    title: 'Comodín',
    icon: '🎲',
    rarity: 'comun',
    enabled: true,
    maxUses: 1,
    cooldownTurns: 0,
    description: 'Genera 2 habilidades aleatorias para el próximo turno (no puede ser Ron ni Comodín).',
  },
  {
    id: 'P05',
    code: 'P05',
    title: 'Regalito',
    icon: '🎁',
    rarity: 'poco_comun',
    enabled: true,
    requiresTarget: true,
    maxUses: 1,
    cooldownTurns: 0,
    description: 'Regala todos los sorbos que debas tomar en tu turno a otro jugador.',
  },
  {
    id: 'P06',
    code: 'P06',
    title: 'Cuerda / Vínculo',
    icon: '🪢',
    rarity: 'poco_comun',
    enabled: true,
    requiresTarget: true,
    maxUses: 1,
    cooldownTurns: 0,
    description: 'Te vinculas a otro jugador: cada vez que tomes un sorbo, este debe hacer lo mismo.',
  },
  {
    id: 'P07',
    code: 'P07',
    title: 'Dado',
    icon: '🎯',
    rarity: 'poco_comun',
    enabled: true,
    maxUses: 1,
    cooldownTurns: 0,
    description: 'Al activar, otro jugador tendrá entre 1 a 6 sorbos adicionales.',
  },
  {
    id: 'P08',
    code: 'P08',
    title: 'Ron',
    icon: '🍾',
    rarity: 'poco_comun',
    enabled: true,
    maxUses: 1,
    cooldownTurns: 0,
    description: 'Al activar, regalas 2 sorbos y generas otra habilidad aleatoria (no puede ser Ron ni Comodín).',
  },
  {
    id: 'P09',
    code: 'P09',
    title: 'Espejo',
    icon: '🪞',
    rarity: 'raro',
    enabled: true,
    requiresTarget: true,
    maxUses: 1,
    cooldownTurns: 0,
    description: 'Seleccionas un jugador: todos los sorbos que sean para ti los debe tomar este jugador durante una ronda.',
  },
  {
    id: 'P10',
    code: 'P10',
    title: 'Cartel STOP',
    icon: '🛑',
    rarity: 'raro',
    enabled: false, // Guardada hasta nuevo aviso; no puede salir en el juego
    maxUses: 1,
    cooldownTurns: 0,
    description: 'Cancela un efecto personal pendiente que te afecte directamente (en reserva).',
  },
  {
    id: 'P11',
    code: 'P11',
    title: 'Calculadora',
    icon: '🧮',
    rarity: 'raro',
    enabled: true,
    maxUses: 1,
    cooldownTurns: 0,
    description: 'Duplica los sorbos de otro jugador al azar durante una ronda.',
  },
  {
    id: 'P12',
    code: 'P12',
    title: 'Pilas',
    icon: '🔋',
    rarity: 'raro',
    enabled: false, // Guardada hasta nuevo aviso; no puede salir en el juego
    maxUses: 1,
    cooldownTurns: 0,
    description: 'Recarga el enfriamiento de otra habilidad propia (en reserva).',
  },
  {
    id: 'P13',
    code: 'P13',
    title: 'Fotocopia',
    icon: '📄',
    rarity: 'legendario',
    enabled: true,
    maxUses: 1,
    cooldownTurns: 0,
    description: 'Al activar, utiliza la última habilidad usada en la partida.',
  },
  {
    id: 'P14',
    code: 'P14',
    title: 'Odio puro',
    icon: '💀',
    rarity: 'legendario',
    enabled: true,
    requiresTarget: true,
    maxUses: 1,
    cooldownTurns: 0,
    description: 'Selecciona un jugador: este debe rebajar a la mitad el contenido de su vaso.',
  },
];

export const ACTIVE_PERSONAL_ABILITIES = PERSONAL_ABILITIES.filter((a) => a.enabled !== false);
export const PERSONAL_ABILITY_BY_ID = new Map(PERSONAL_ABILITIES.map((a) => [a.id, a]));
export const RANDOM_ABILITY_EXCLUDED_IDS = new Set(['P04', 'P08', 'P10', 'P12']);
export const FOTOCOPIA_FORBIDDEN_IDS = new Set(['P13', 'P10', 'P12']);

/**
 * Selección ponderada por rareza (redistribuyendo proporcionalmente entre rarezas disponibles)
 */
export function pickWeightedCandidates(pool, count = 3, excludeIds = [], rng = Math.random) {
  const excluded = new Set(excludeIds);
  const available = pool.filter((item) => !excluded.has(item.id));
  const remaining = [...available];
  const chosen = [];

  while (chosen.length < count && remaining.length > 0) {
    const presentRarities = [...new Set(remaining.map((item) => item.rarity || 'comun'))];
    const totalWeight = presentRarities.reduce(
      (sum, r) => sum + (RARITY_WEIGHTS[r] ?? 0.25),
      0
    );

    let rRoll = rng() * totalWeight;
    let selectedRarity = presentRarities[presentRarities.length - 1];
    for (const r of presentRarities) {
      const w = RARITY_WEIGHTS[r] ?? 0.25;
      if (rRoll < w) {
        selectedRarity = r;
        break;
      }
      rRoll -= w;
    }

    const bucket = remaining.filter((item) => (item.rarity || 'comun') === selectedRarity);
    const pickIndex = Math.floor(rng() * bucket.length);
    const picked = bucket[pickIndex];
    chosen.push({ ...picked });

    const idxInRemaining = remaining.findIndex((item) => item.id === picked.id);
    if (idxInRemaining !== -1) remaining.splice(idxInRemaining, 1);
  }

  return chosen;
}

/**
 * Crea el estado inicial de contadores de modificadores de mesa (D-05)
 */
export function createInitialTableModifierState() {
  return {
    balanceVersion: BALANCE_VERSION,
  };
}

/**
 * Reinicia banderas de inicio de vuelta
 */
export function startNewRoundModifierState(prevState) {
  return {
    ...createInitialTableModifierState(),
    ...(prevState || {}),
  };
}

/**
 * Motor determinista de Modificadores de Mesa (D-05 · Sorbos)
 *
 * Orden de evaluación:
 * Base (sorbos) → M05 Terremoto (20% ×2) → M06 Vodka Black (10% ×3)
 * → M02 Coquita de 3 L (15% mitad ceil) → M01 Botella de agua (50% −1)
 * → Tope (12 sorbos) → M04 Botella de tequila (10% convierte a shots: cada 6 sorbos = 1 shot; <6 = 1 shot)
 * → M07 Bolsa de hielo (30% condición: tomar con hielo o comida en la boca)
 */
export function resolveTableModifiers({
  base,
  activeJokerIds = [],
  modifierState = createInitialTableModifierState(),
  rolls = {},
  rng = Math.random,
}) {
  const originalBase = Math.max(0, Math.floor(Number(base) || 0));
  const activeSet = new Set(activeJokerIds);
  const nextState = { ...createInitialTableModifierState(), ...modifierState };
  const trace = [];
  const usedRolls = {};

  if (originalBase <= 0) {
    return {
      base: originalBase,
      afterMultipliers: 0,
      afterDivisor: 0,
      afterWaterAndCap: 0,
      holderTotal: 0,
      nextPlayerTotal: 0,
      shots: 0,
      iceMouthActive: false,
      trace,
      rolls: usedRolls,
      nextModifierState: nextState,
    };
  }

  const getRoll = (id) => {
    if (typeof rolls[id] === 'number' && rolls[id] >= 0 && rolls[id] < 1) {
      usedRolls[id] = rolls[id];
      return rolls[id];
    }
    const u = rng();
    usedRolls[id] = u;
    return u;
  };

  let current = originalBase;

  // 1. M05 · Jarra de terremoto (20% ×2 sorbos)
  if (activeSet.has('M05')) {
    const p = TABLE_JOKER_BY_ID.get('M05').probability;
    const u = getRoll('M05');
    const activated = u < p;
    if (activated) {
      current = current * 2;
    }
    trace.push({ id: 'M05', title: 'Jarra de terremoto', u, p, activated, result: current });
  }

  // 2. M06 · Vodka Black (10% ×3 sorbos)
  if (activeSet.has('M06')) {
    const p = TABLE_JOKER_BY_ID.get('M06').probability;
    const u = getRoll('M06');
    const activated = u < p;
    if (activated) {
      current = current * 3;
    }
    trace.push({ id: 'M06', title: 'Vodka Black', u, p, activated, result: current });
  }

  const afterMultipliers = current;

  // 3. M02 · Coquita de 3 L (15% reduce sorbos a la mitad, redondeo arriba)
  if (activeSet.has('M02') && current > 0) {
    const p = TABLE_JOKER_BY_ID.get('M02').probability;
    const u = getRoll('M02');
    const activated = u < p;
    if (activated) {
      current = Math.ceil(current * 0.5);
    }
    trace.push({ id: 'M02', title: 'Coquita de 3 L', u, p, activated, result: current });
  }

  const afterDivisor = current;

  // 4. M01 · Botella de agua (50% reduce los sorbos en 1)
  if (activeSet.has('M01') && current > 0) {
    const p = TABLE_JOKER_BY_ID.get('M01').probability;
    const u = getRoll('M01');
    const activated = u < p;
    if (activated) {
      current = Math.max(0, current - 1);
    }
    trace.push({ id: 'M01', title: 'Botella de agua', u, p, activated, result: current });
  }

  // 5. Tope de sorbos (12)
  current = Math.min(VIRTUAL_CAP, current);
  const afterWaterAndCap = current;

  // 6. M04 · Botella de tequila (10% convierte sorbos en shot: cada 6 = 1 shot; <6 siempre = 1 shot)
  let shots = 0;
  if (activeSet.has('M04') && current > 0) {
    const p = TABLE_JOKER_BY_ID.get('M04').probability;
    const u = getRoll('M04');
    const activated = u < p;
    if (activated) {
      shots = Math.max(1, Math.floor(current / 6));
    }
    trace.push({ id: 'M04', title: 'Botella de tequila', u, p, activated, result: shots });
  }

  // 7. M07 · Bolsa de hielo (30% condición: tomar los sorbos con hielo o comida en la boca)
  let iceMouthActive = false;
  if (activeSet.has('M07') && (current > 0 || shots > 0)) {
    const p = TABLE_JOKER_BY_ID.get('M07').probability;
    const u = getRoll('M07');
    const activated = u < p;
    if (activated) {
      iceMouthActive = true;
    }
    trace.push({ id: 'M07', title: 'Bolsa de hielo', u, p, activated, result: iceMouthActive });
  }

  return {
    base: originalBase,
    afterMultipliers,
    afterDivisor,
    afterWaterAndCap,
    holderTotal: current,
    nextPlayerTotal: 0,
    shots,
    iceMouthActive,
    trace,
    rolls: usedRolls,
    nextModifierState: nextState,
  };
}

/**
 * Motor de Inventario y Resolución de Habilidades Personales (D-06)
 * - 1 solo uso por habilidad, sin recarga (al usarse se elimina del inventario).
 * - Se aplican DESPUÉS de los Jokers de mesa.
 * - P10 y P12 permanecen en reserva (enabled: false) y no salen en ofertas ni aleatorios.
 */
export class AbilitiesInventoryEngine {
  constructor() {
    this.reset();
  }

  reset() {
    this.inventories = {};
    this.activeLinks = {};
    this.activeRedirects = {};
    this.activeDoublers = {};
    this.pendingDadoBonus = {};
    this.pendingNextTurnGrants = {};
    this.playerTurnSerial = {};
    this.lastConfirmedAbilityId = null;
  }

  /**
   * Devuelve la lista de efectos de habilidades actualmente activos sobre `playerId`
   * para mostrarlos en su turno junto a los Jokers (Ej: Efectos activos: Coquita de 3 L | Dado)
   */
  getActiveEffectsForPlayer(playerId) {
    if (!playerId) return [];
    const effects = [];

    if (this.pendingDadoBonus[playerId]) {
      const { extraSorbos, byPlayerId } = this.pendingDadoBonus[playerId];
      effects.push({
        id: 'P07',
        icon: '🎯',
        title: 'Dado',
        extraSorbos,
        detail: `+${extraSorbos} ${extraSorbos === 1 ? 'sorbo' : 'sorbos'}${byPlayerId ? ` (${byPlayerId})` : ''}`,
      });
    }

    if (this.activeDoublers[playerId]) {
      const { byPlayerId } = this.activeDoublers[playerId];
      effects.push({
        id: 'P11',
        icon: '🧮',
        title: 'Calculadora',
        multiplier: 2,
        detail: `×2 sorbos${byPlayerId ? ` (${byPlayerId})` : ''}`,
      });
    }

    for (const [ownerId, redirect] of Object.entries(this.activeRedirects)) {
      if (redirect?.targetId === playerId) {
        effects.push({
          id: 'P09',
          icon: '🪞',
          title: 'Espejo',
          detail: `toma sorbos de ${ownerId}`,
        });
      }
    }

    for (const [ownerId, link] of Object.entries(this.activeLinks)) {
      if (link?.partnerId === playerId) {
        effects.push({
          id: 'P06',
          icon: '🪢',
          title: 'Cuerda',
          detail: `vinculado con ${ownerId}`,
        });
      }
    }

    return effects;
  }

  getLastConfirmedAbility() {
    if (!this.lastConfirmedAbilityId) return null;
    return PERSONAL_ABILITY_BY_ID.get(this.lastConfirmedAbilityId) || null;
  }

  getInventory(playerId) {
    const list = this.inventories[playerId] || [];
    const lastUsed = this.getLastConfirmedAbility();
    return list
      .filter((slot) => PERSONAL_ABILITY_BY_ID.has(slot.id))
      .map((slot) => {
        const def = PERSONAL_ABILITY_BY_ID.get(slot.id);
        const description =
          def.id === 'P13'
            ? `${def.description} (Última usada: ${lastUsed ? `${lastUsed.icon} ${lastUsed.title}` : 'ninguna aún'})`
            : def.description;
        return {
          ...def,
          ...slot,
          description,
          usesLeft: 1,
          cooldownRemaining: 0,
          isDepleted: false,
          isOnCooldown: false,
          isReady: true,
        };
      });
  }

  /**
   * Genera oferta de 3 habilidades activas (excluyendo P10/P12 y las ya equipadas por el jugador)
   */
  rollOffer(playerId, count = 3, rng = Math.random) {
    const ownedIds = (this.inventories[playerId] || []).map((s) => s.id);
    return pickWeightedCandidates(ACTIVE_PERSONAL_ABILITIES, count, ownedIds, rng);
  }

  /**
   * Equipa una habilidad (1 uso) en el inventario del jugador (máx. 3; permite reemplazar replaceId)
   */
  equipAbility(playerId, abilityId, replaceId = null) {
    const def = PERSONAL_ABILITY_BY_ID.get(abilityId);
    if (!def || def.enabled === false || !playerId) {
      return { ok: false, reason: 'invalid_ability' };
    }

    const current = [...(this.inventories[playerId] || [])];
    if (current.some((s) => s.id === abilityId)) {
      return { ok: false, reason: 'duplicate_ability' };
    }

    const newSlot = { id: def.id, usesLeft: 1 };

    if (current.length < MAX_PLAYER_ABILITIES) {
      current.push(newSlot);
      this.inventories[playerId] = current;
      return { ok: true, slot: newSlot };
    }

    if (!replaceId) {
      return { ok: false, reason: 'inventory_full' };
    }

    const replaceIdx = current.findIndex((s) => s.id === replaceId);
    if (replaceIdx === -1) {
      return { ok: false, reason: 'replace_target_not_found' };
    }

    current[replaceIdx] = newSlot;
    this.inventories[playerId] = current;
    return { ok: true, slot: newSlot, replacedId: replaceId };
  }

  /**
   * Entrega habilidades aleatorias pendientes del próximo turno (generadas por P04 Comodín)
   */
  deliverPendingGrants(playerId, rng = Math.random) {
    const pendingCount = this.pendingNextTurnGrants[playerId] || 0;
    if (pendingCount <= 0) return [];

    delete this.pendingNextTurnGrants[playerId];
    const current = [...(this.inventories[playerId] || [])];
    const availableSlots = Math.max(0, MAX_PLAYER_ABILITIES - current.length);
    const toGrant = Math.min(pendingCount, availableSlots);
    if (toGrant <= 0) return [];

    const excludeIds = [
      ...RANDOM_ABILITY_EXCLUDED_IDS,
      ...current.map((s) => s.id),
    ];
    const picked = pickWeightedCandidates(ACTIVE_PERSONAL_ABILITIES, toGrant, excludeIds, rng);
    const granted = [];
    for (const ab of picked) {
      const res = this.equipAbility(playerId, ab.id);
      if (res.ok) granted.push(ab);
    }
    return granted;
  }

  /**
   * Avanza el turno completado de `playerId` y expira efectos de 1 ronda (P09 Espejo, P11 Calculadora)
   */
  completePlayerTurn(playerId) {
    if (!playerId) return;
    const prevSerial = this.playerTurnSerial[playerId] || 0;
    const nextSerial = prevSerial + 1;
    this.playerTurnSerial[playerId] = nextSerial;

    if (
      this.activeRedirects[playerId] &&
      this.activeRedirects[playerId].expiresOnOwnerTurnSerial <= nextSerial
    ) {
      delete this.activeRedirects[playerId];
    }

    if (
      this.activeDoublers[playerId] &&
      this.activeDoublers[playerId].expiresOnTargetTurnSerial <= nextSerial
    ) {
      delete this.activeDoublers[playerId];
    }

    if (this.pendingDadoBonus[playerId]) {
      delete this.pendingDadoBonus[playerId];
    }
  }

  /**
   * Consume la habilidad de 1 solo uso y la elimina del inventario
   */
  _consumeSlot(playerId, abilityId) {
    const current = this.inventories[playerId] || [];
    const idx = current.findIndex((s) => s.id === abilityId);
    if (idx === -1) return null;

    const removed = current[idx];
    const nextList = [...current.slice(0, idx), ...current.slice(idx + 1)];
    this.inventories[playerId] = nextList;
    return removed;
  }

  /**
   * Ejecuta una habilidad personal (1 solo uso, después de los Jokers)
   */
  useAbility({
    playerId,
    abilityId,
    event,
    targetPlayerId = null,
    otherPlayers = [],
    preRolledExtra = null,
    rng = Math.random,
    isCopiedEffect = false,
  }) {
    const def = PERSONAL_ABILITY_BY_ID.get(abilityId);
    if (!def || def.enabled === false) return { ok: false, reason: 'invalid_ability' };

    const slot = (this.inventories[playerId] || []).find((s) => s.id === abilityId);
    if (!isCopiedEffect && !slot) {
      return { ok: false, reason: 'not_owned' };
    }

    const nextEvent = event
      ? {
          ...event,
          penalties: { ...(event.penalties || {}) },
          modifierBreakdown: event.modifierBreakdown ? { ...event.modifierBreakdown } : undefined,
          log: [...(event.log || [])],
        }
      : { penalties: {}, log: [], activationsCount: 0 };

    const myPenalty = nextEvent.penalties[playerId] || 0;
    const eligibleOthers = otherPlayers.filter((name) => name && name !== playerId);
    const resolvedTarget = targetPlayerId && targetPlayerId !== playerId
      ? targetPlayerId
      : eligibleOthers[0] || null;

    let grantedAbilities = [];

    if (abilityId === 'P01') {
      // Vaso de agua: deja los sorbos que debes tomar en 0 (solo aplica en tu turno)
      nextEvent.penalties[playerId] = 0;
      if (nextEvent.modifierBreakdown) nextEvent.modifierBreakdown.shots = 0;
      nextEvent.log.push(`🥛 ${playerId} usó Vaso de agua (${myPenalty} → 0 sorbos)`);
    } else if (abilityId === 'P02') {
      // Tijeras: toma solo la mitad de tus sorbos (si es 1 sorbo, queda en 0)
      const halved = Math.floor(myPenalty / 2);
      nextEvent.penalties[playerId] = halved;
      nextEvent.log.push(`✂️ ${playerId} usó Tijeras (${myPenalty} → ${halved} sorbos)`);
    } else if (abilityId === 'P03') {
      // Esponja: resta 2 sorbos del total a tomar (si es 1 sorbo, queda en 0)
      const reduced = Math.max(0, myPenalty - 2);
      nextEvent.penalties[playerId] = reduced;
      nextEvent.log.push(`🧽 ${playerId} usó Esponja (${myPenalty} → ${reduced} sorbos)`);
    } else if (abilityId === 'P04') {
      // Comodín: genera 2 habilidades aleatorias para el próximo turno (no puede ser P08 ni P04)
      this.pendingNextTurnGrants[playerId] = (this.pendingNextTurnGrants[playerId] || 0) + 2;
      nextEvent.log.push(`🎲 ${playerId} usó Comodín (+2 habilidades aleatorias en su próximo turno)`);
    } else if (abilityId === 'P05') {
      // Regalito: regala todos los sorbos que debas tomar en tu turno a otro jugador
      if (!resolvedTarget) return { ok: false, reason: 'invalid_transfer' };
      nextEvent.penalties[playerId] = 0;
      nextEvent.penalties[resolvedTarget] = (nextEvent.penalties[resolvedTarget] || 0) + myPenalty;
      nextEvent.log.push(`🎁 ${playerId} usó Regalito (${myPenalty} sorbos → ${resolvedTarget})`);
    } else if (abilityId === 'P06') {
      // Cuerda / Vínculo: cada vez que tomes un sorbo, el vinculado debe hacer lo mismo
      if (!resolvedTarget) return { ok: false, reason: 'invalid_target' };
      this.activeLinks[playerId] = { partnerId: resolvedTarget };
      if (myPenalty > 0) {
        nextEvent.penalties[resolvedTarget] = (nextEvent.penalties[resolvedTarget] || 0) + myPenalty;
      }
      nextEvent.log.push(`🪢 ${playerId} vinculó a ${resolvedTarget} (toma lo mismo que tú)`);
    } else if (abilityId === 'P07') {
      // Dado: otro jugador tendrá entre 1 a 6 sorbos adicionales
      const randomTarget =
        targetPlayerId && targetPlayerId !== playerId
          ? targetPlayerId
          : eligibleOthers.length > 0
          ? eligibleOthers[Math.floor(rng() * eligibleOthers.length)]
          : resolvedTarget;
      if (!randomTarget) return { ok: false, reason: 'invalid_target' };
      const extraSorbos =
        Number.isInteger(preRolledExtra) && preRolledExtra >= 1 && preRolledExtra <= 6
          ? preRolledExtra
          : Math.floor(rng() * 6) + 1;
      const prevExtra = this.pendingDadoBonus[randomTarget]?.extraSorbos || 0;
      this.pendingDadoBonus[randomTarget] = {
        extraSorbos: Math.min(VIRTUAL_CAP, prevExtra + extraSorbos),
        byPlayerId: playerId,
      };
      nextEvent.penalties[randomTarget] = Math.min(
        VIRTUAL_CAP,
        (nextEvent.penalties[randomTarget] || 0) + extraSorbos
      );
      nextEvent.log.push(
        `🎯 ${playerId} activó Dado sobre un jugador aleatorio (se revelará en su turno)`
      );
    } else if (abilityId === 'P08') {
      // Ron: regalas 2 sorbos y generas otra habilidad aleatoria (no puede ser P08 ni P04)
      if (!isCopiedEffect) {
        this._consumeSlot(playerId, 'P08');
      }
      const ownedIds = (this.inventories[playerId] || []).map((s) => s.id);
      const excludeIds = [...RANDOM_ABILITY_EXCLUDED_IDS, ...ownedIds];
      const [newAbility] = pickWeightedCandidates(ACTIVE_PERSONAL_ABILITIES, 1, excludeIds, rng);
      if (newAbility) {
        this.equipAbility(playerId, newAbility.id);
        grantedAbilities.push(newAbility);
      }
      nextEvent.log.push(
        `🍾 ${playerId} usó Ron: regala 2 sorbos${newAbility ? ` y obtuvo ${newAbility.icon} ${newAbility.title}` : ''}`
      );
      if (!isCopiedEffect) {
        nextEvent.activationsCount = (nextEvent.activationsCount || 0) + 1;
        this.lastConfirmedAbilityId = 'P08';
      }
      return { ok: true, event: nextEvent, grantedAbilities };
    } else if (abilityId === 'P09') {
      // Espejo: seleccionas un jugador, todos los sorbos que sean para ti los toma él durante 1 ronda
      if (!resolvedTarget) return { ok: false, reason: 'invalid_target' };
      const currentSerial = this.playerTurnSerial[playerId] || 0;
      this.activeRedirects[playerId] = {
        targetId: resolvedTarget,
        expiresOnOwnerTurnSerial: currentSerial + 1,
      };
      if (myPenalty > 0) {
        nextEvent.penalties[playerId] = 0;
        nextEvent.penalties[resolvedTarget] = (nextEvent.penalties[resolvedTarget] || 0) + myPenalty;
      }
      nextEvent.log.push(`🪞 ${playerId} usó Espejo: ${resolvedTarget} toma sus sorbos por 1 ronda`);
    } else if (abilityId === 'P11') {
      // Calculadora: duplica los sorbos de otro jugador aleatorio durante una ronda (misterio hasta su turno)
      const randomTarget =
        targetPlayerId && targetPlayerId !== playerId
          ? targetPlayerId
          : eligibleOthers.length > 0
          ? eligibleOthers[Math.floor(rng() * eligibleOthers.length)]
          : resolvedTarget;
      if (!randomTarget) return { ok: false, reason: 'invalid_target' };
      const targetSerial = this.playerTurnSerial[randomTarget] || 0;
      this.activeDoublers[randomTarget] = {
        byPlayerId: playerId,
        expiresOnTargetTurnSerial: targetSerial + 1,
      };
      nextEvent.log.push(
        `🧮 ${playerId} activó Calculadora sobre un jugador aleatorio (se revelará en su turno)`
      );
    } else if (abilityId === 'P13') {
      // Fotocopia: utiliza la última habilidad usada (debe indicarse)
      if (!this.lastConfirmedAbilityId || FOTOCOPIA_FORBIDDEN_IDS.has(this.lastConfirmedAbilityId)) {
        return { ok: false, reason: 'no_copyable_ability' };
      }
      const copiedDef = PERSONAL_ABILITY_BY_ID.get(this.lastConfirmedAbilityId);
      const copied = this.useAbility({
        playerId,
        abilityId: this.lastConfirmedAbilityId,
        event: nextEvent,
        targetPlayerId: resolvedTarget,
        otherPlayers,
        preRolledExtra,
        rng,
        isCopiedEffect: true,
      });
      if (!copied.ok) return copied;
      if (!isCopiedEffect) {
        this._consumeSlot(playerId, 'P13');
      }
      copied.event.activationsCount = (nextEvent.activationsCount || 0) + 1;
      copied.event.log.push(`📄 ${playerId} usó Fotocopia → ${copiedDef.icon} ${copiedDef.title}`);
      return { ok: true, event: copied.event, copiedFrom: this.lastConfirmedAbilityId };
    } else if (abilityId === 'P14') {
      // Odio puro (Legendario): selecciona un jugador, este debe rebajar a la mitad el contenido de su vaso
      if (!resolvedTarget) return { ok: false, reason: 'invalid_target' };
      nextEvent.log.push(
        `💀 ${playerId} usó Odio puro sobre ${resolvedTarget}: ¡debe rebajar a la mitad el contenido de su vaso!`
      );
    }

    if (!isCopiedEffect) {
      this._consumeSlot(playerId, abilityId);
      nextEvent.activationsCount = (nextEvent.activationsCount || 0) + 1;
      if (!FOTOCOPIA_FORBIDDEN_IDS.has(abilityId)) {
        this.lastConfirmedAbilityId = abilityId;
      }
    }

    return { ok: true, event: nextEvent, grantedAbilities };
  }

  serialize() {
    return {
      inventories: this.inventories,
      activeLinks: this.activeLinks,
      activeRedirects: this.activeRedirects,
      activeDoublers: this.activeDoublers,
      pendingDadoBonus: this.pendingDadoBonus,
      pendingNextTurnGrants: this.pendingNextTurnGrants,
      playerTurnSerial: this.playerTurnSerial,
      lastConfirmedAbilityId: this.lastConfirmedAbilityId,
    };
  }

  restore(snapshot) {
    if (!snapshot || typeof snapshot !== 'object') return false;
    this.reset();

    if (snapshot.inventories && typeof snapshot.inventories === 'object') {
      for (const [playerId, slots] of Object.entries(snapshot.inventories)) {
        if (!Array.isArray(slots)) continue;
        const validSlots = [];
        const seen = new Set();
        for (const s of slots) {
          const def = s ? PERSONAL_ABILITY_BY_ID.get(s.id) : null;
          if (def && def.enabled !== false && !seen.has(s.id) && validSlots.length < MAX_PLAYER_ABILITIES) {
            seen.add(s.id);
            validSlots.push({ id: s.id, usesLeft: 1 });
          }
        }
        this.inventories[playerId] = validSlots;
      }
    }

    if (snapshot.activeLinks && typeof snapshot.activeLinks === 'object') {
      this.activeLinks = { ...snapshot.activeLinks };
    }
    if (snapshot.activeRedirects && typeof snapshot.activeRedirects === 'object') {
      this.activeRedirects = { ...snapshot.activeRedirects };
    }
    if (snapshot.activeDoublers && typeof snapshot.activeDoublers === 'object') {
      this.activeDoublers = { ...snapshot.activeDoublers };
    }
    if (snapshot.pendingDadoBonus && typeof snapshot.pendingDadoBonus === 'object') {
      this.pendingDadoBonus = { ...snapshot.pendingDadoBonus };
    }
    if (snapshot.pendingNextTurnGrants && typeof snapshot.pendingNextTurnGrants === 'object') {
      this.pendingNextTurnGrants = { ...snapshot.pendingNextTurnGrants };
    }
    if (snapshot.playerTurnSerial && typeof snapshot.playerTurnSerial === 'object') {
      this.playerTurnSerial = { ...snapshot.playerTurnSerial };
    }
    if (
      typeof snapshot.lastConfirmedAbilityId === 'string' &&
      PERSONAL_ABILITY_BY_ID.has(snapshot.lastConfirmedAbilityId)
    ) {
      this.lastConfirmedAbilityId = snapshot.lastConfirmedAbilityId;
    }

    return true;
  }
}
