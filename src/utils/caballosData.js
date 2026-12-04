/**
 * Motor Lógico de Baraja, Vallas y Apuestas para "Carrera de Caballos" (Turf Club)
 * 
 * Reglas fundamentales:
 * 1. 4 Caballos con 4 Colores Distintos (Rojo, Oro, Esmeralda, Zafiro) asignados a los 4 palos.
 * 2. Fase Inicial de Apuestas: Cada jugador elige su caballo y define sus sorbos apostados (>= 1).
 * 3. 6 Vallas / Obstáculos laterales con cartas boca abajo a lo largo del recorrido.
 * 4. Tropiezo en Vallas: Cuando los 4 caballos superan el escalón de una valla, se revela la carta
 *    lateral y el caballo de ese palo retrocede 1 casilla.
 * 5. Liquidación Final:
 *    - Los que apostaron al caballo ganador regalan/reparten el DOBLE de sus sorbos apostados.
 *    - Los que apostaron a los caballos perdedores beben sus sorbos apostados.
 */

import {
  TABLE_JOKERS,
  MAX_ACTIVE_TABLE_JOKERS,
  pickWeightedCandidates,
  createInitialTableModifierState,
  resolveTableModifiers,
} from './jokersAbilitiesEngine';

// Jokers exclusivos de Carrera de Caballos (sin M01, M02 ni M04; suma C01 y C02)
const EXCLUDED_CABALLOS_JOKER_IDS = new Set(['M01', 'M02', 'M04']);

export const CABALLOS_EXCLUSIVE_JOKERS = [
  {
    id: 'C01',
    code: 'C01',
    author: 'caballos',
    kind: 'race_modifier',
    title: 'Caballo Confundido',
    icon: '😵',
    rarity: 'poco_comun',
    badge: '10% · Retrocede',
    probability: 0.10,
    description:
      'Tiene 10% de probabilidad de que el caballo, en vez de avanzar, retroceda 1 casilla (quienes apostaron por él, en vez de regalar sorbos, deben beberlos).',
  },
  {
    id: 'C02',
    code: 'C02',
    author: 'caballos',
    kind: 'race_rule',
    title: 'Sabotaje',
    icon: '💣',
    rarity: 'raro',
    badge: 'Vallas al 1.°',
    probability: 1.0,
    description: 'Las vallas ahora solo hacen retroceder al caballo que va primero.',
  },
];

export const CABALLOS_JOKERS = [
  ...TABLE_JOKERS.filter((j) => !EXCLUDED_CABALLOS_JOKER_IDS.has(j.id)),
  ...CABALLOS_EXCLUSIVE_JOKERS,
];

const CABALLOS_JOKER_BY_ID = new Map(CABALLOS_JOKERS.map((j) => [j.id, j]));

export { TABLE_JOKERS };

// 1. Identidad de los 4 Caballos Competidores (4 Colores Distintos)
export const HORSES = [
  {
    id: 'corazones',
    suit: 'corazones',
    symbol: '❤️',
    name: 'Furia Roja',
    colorKey: 'rojo',
    hexColor: '#ef4444',
    bgGradient: 'from-red-600 to-rose-700',
    textClass: 'text-rose-400',
    bgClass: 'bg-rose-500',
    borderClass: 'border-rose-500',
    glowClass: 'shadow-rose-500/50',
    badgeClass: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
    laneBg: 'bg-rose-950/30 border-rose-900/40',
    avatar: '🐎',
    silkNumber: 1,
  },
  {
    id: 'diamantes',
    suit: 'diamantes',
    symbol: '♦️',
    name: 'Relámpago Dorado',
    colorKey: 'oro',
    hexColor: '#f59e0b',
    bgGradient: 'from-amber-500 to-yellow-600',
    textClass: 'text-amber-400',
    bgClass: 'bg-amber-500',
    borderClass: 'border-amber-500',
    glowClass: 'shadow-amber-500/50',
    badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    laneBg: 'bg-amber-950/30 border-amber-900/40',
    avatar: '🏇',
    silkNumber: 2,
  },
  {
    id: 'treboles',
    suit: 'treboles',
    symbol: '♣️',
    name: 'Trébol Esmeralda',
    colorKey: 'esmeralda',
    hexColor: '#10b981',
    bgGradient: 'from-emerald-500 to-teal-700',
    textClass: 'text-emerald-400',
    bgClass: 'bg-emerald-500',
    borderClass: 'border-emerald-500',
    glowClass: 'shadow-emerald-500/50',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    laneBg: 'bg-emerald-950/30 border-emerald-900/40',
    avatar: '🐎',
    silkNumber: 3,
  },
  {
    id: 'picas',
    suit: 'picas',
    symbol: '♠️',
    name: 'Sombra Zafiro',
    colorKey: 'zafiro',
    hexColor: '#3b82f6',
    bgGradient: 'from-blue-600 to-indigo-700',
    textClass: 'text-blue-400',
    bgClass: 'bg-blue-500',
    borderClass: 'border-blue-500',
    glowClass: 'shadow-blue-500/50',
    badgeClass: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
    laneBg: 'bg-blue-950/30 border-blue-900/40',
    avatar: '🏇',
    silkNumber: 4,
  },
];

// Configuración de vallas y longitud de pista (Predeterminado: 7 vallas, Mínimo: 4, Máximo: 12)
export const MIN_HURDLES_COUNT = 4;
export const MAX_HURDLES_COUNT = 12;
export const DEFAULT_HURDLES_COUNT = 7; // Vallas en los pasos 1..7
export const DEFAULT_TRACK_LENGTH = DEFAULT_HURDLES_COUNT + 1; // Pasos de 0 a 8 (meta en paso 8)

export const SUIT_NAMES = {
  corazones: 'Corazones',
  diamantes: 'Diamantes',
  treboles: 'Tréboles',
  picas: 'Picas',
};

// Generador de baraja inglesa estándar completa (52 cartas)
export function createDeck() {
  const suits = ['corazones', 'diamantes', 'treboles', 'picas'];
  const values = [
    { value: 'A', name: 'As', rank: 14 },
    { value: '2', name: 'Dos', rank: 2 },
    { value: '3', name: 'Tres', rank: 3 },
    { value: '4', name: 'Cuatro', rank: 4 },
    { value: '5', name: 'Cinco', rank: 5 },
    { value: '6', name: 'Seis', rank: 6 },
    { value: '7', name: 'Siete', rank: 7 },
    { value: '8', name: 'Ocho', rank: 8 },
    { value: '9', name: 'Nueve', rank: 9 },
    { value: '10', name: 'Diez', rank: 10 },
    { value: 'J', name: 'Jota', rank: 11 },
    { value: 'Q', name: 'Reina', rank: 12 },
    { value: 'K', name: 'Rey', rank: 13 },
  ];

  const deck = [];
  suits.forEach((suit) => {
    values.forEach((val) => {
      deck.push({
        id: `${suit}_${val.value}`,
        suit,
        value: val.value,
        name: `${val.name} de ${SUIT_NAMES[suit]}`,
        rank: val.rank,
      });
    });
  });

  return deck;
}

/**
 * Genera el mazo escalado para la carrera: exactamente 2 * x cartas por pinta (sin Ases),
 * donde x = trackLength (cuenta la meta; x - 1 es la cantidad de vallas).
 */
export function createScaledRaceDeck(trackLength = DEFAULT_TRACK_LENGTH) {
  const x = Math.max(MIN_HURDLES_COUNT + 1, Math.floor(trackLength) || DEFAULT_TRACK_LENGTH);
  const perSuit = 2 * x;
  const suits = ['corazones', 'diamantes', 'treboles', 'picas'];
  const nonAceValues = [
    { value: '2', name: 'Dos', rank: 2 },
    { value: '3', name: 'Tres', rank: 3 },
    { value: '4', name: 'Cuatro', rank: 4 },
    { value: '5', name: 'Cinco', rank: 5 },
    { value: '6', name: 'Seis', rank: 6 },
    { value: '7', name: 'Siete', rank: 7 },
    { value: '8', name: 'Ocho', rank: 8 },
    { value: '9', name: 'Nueve', rank: 9 },
    { value: '10', name: 'Diez', rank: 10 },
    { value: 'J', name: 'Jota', rank: 11 },
    { value: 'Q', name: 'Reina', rank: 12 },
    { value: 'K', name: 'Rey', rank: 13 },
  ];

  const deck = [];
  suits.forEach((suit) => {
    for (let i = 0; i < perSuit; i++) {
      const val = nonAceValues[i % nonAceValues.length];
      const copyNum = Math.floor(i / nonAceValues.length) + 1;
      deck.push({
        id: copyNum === 1 ? `${suit}_${val.value}` : `${suit}_${val.value}_c${copyNum}`,
        suit,
        value: val.value,
        name: `${val.name} de ${SUIT_NAMES[suit]}`,
        rank: val.rank,
      });
    }
  });

  return deck;
}

/**
 * Calcula las columnas hito (x/3) donde los 4 caballos disparan elección de 1 de 3 Jokers.
 * Disparo único por hito; excluye 0 y la meta (x).
 */
export function getJokerMilestones(trackLength = DEFAULT_TRACK_LENGTH) {
  const x = Math.max(MIN_HURDLES_COUNT + 1, Math.floor(trackLength) || DEFAULT_TRACK_LENGTH);
  const raw = [Math.floor(x / 3), Math.floor((2 * x) / 3)];
  return [...new Set(raw.filter((m) => m >= 1 && m < x))];
}

// Barajado Fisher-Yates
export function shuffleDeck(deck) {
  const array = [...deck];
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

/**
 * Gestor del Motor de Carrera de Caballos
 */
export class CaballosRaceManager {
  constructor({ trackLength, hurdlesCount = DEFAULT_HURDLES_COUNT } = {}) {
    const clampedHurdles = Math.max(
      MIN_HURDLES_COUNT,
      Math.min(MAX_HURDLES_COUNT, Math.floor(hurdlesCount) || DEFAULT_HURDLES_COUNT)
    );
    this.hurdlesCount = clampedHurdles;
    this.trackLength = Number.isInteger(trackLength)
      ? Math.max(clampedHurdles + 1, trackLength)
      : clampedHurdles + 1;
    this.reset();
  }

  /**
   * Construye el mazo escalado (2 * x por pinta) y separa las cartas de vallas (x - 1)
   */
  _buildDeckAndHurdles() {
    const scaledDeck = shuffleDeck(createScaledRaceDeck(this.trackLength));
    this.hurdles = [];
    for (let i = 0; i < this.hurdlesCount; i++) {
      const card = scaledDeck.pop();
      this.hurdles.push({
        step: i + 1,
        card,
        revealed: false,
      });
    }
    this.raceDeck = scaledDeck;
    this.discardPile = [];
    this.jokerMilestones = getJokerMilestones(this.trackLength);
  }

  /**
   * Ajusta la cantidad de vallas (4 a 12) durante la fase de apuestas sin perder apuestas registradas
   */
  setHurdlesCount(count) {
    if (this.phase !== 'betting') return this.hurdlesCount;
    const clamped = Math.max(
      MIN_HURDLES_COUNT,
      Math.min(MAX_HURDLES_COUNT, Math.floor(count) || DEFAULT_HURDLES_COUNT)
    );
    this.hurdlesCount = clamped;
    this.trackLength = clamped + 1;
    this._buildDeckAndHurdles();
    return this.hurdlesCount;
  }

  /**
   * Inicializa o reinicia la carrera completa
   */
  reset() {
    this.phase = 'betting'; // 'betting' | 'racing' | 'finished'
    this.winner = null;
    this.results = null;
    this.endedByLowPlayers = false;
    this.withdrawnPlayers = [];
    this.history = []; // Historial de eventos turnos/vallas
    this.deckReshuffledCount = 0;

    // Estado de Jokers de mesa (D-05)
    this.activeJokers = [];
    this.pendingJokerChoices = [];
    this.pendingJokerTarget = null;
    this.pendingJokerMilestone = null;
    this.triggeredJokerMilestones = [];
    this.modifierState = createInitialTableModifierState();

    // Posición inicial de cada caballo: paso 0
    this.positions = {
      corazones: 0,
      diamantes: 0,
      treboles: 0,
      picas: 0,
    };

    // Apuestas de los jugadores: { [playerId]: { playerId, playerName, horseId, sipsBet } }
    this.bets = {};

    // Crear mazo escalado (2 * x por pinta) y vallas (x - 1)
    this._buildDeckAndHurdles();
  }

  /**
   * Resuelve la elección de 1 entre 3 Jokers al cruzar un hito x/3 (sin alterar mazo ni posiciones)
   */
  selectJoker(jokerId, chosenBy = null) {
    const fromPending = this.pendingJokerChoices.find((j) => j.id === jokerId);
    const baseJoker = fromPending || CABALLOS_JOKER_BY_ID.get(jokerId);
    if (!baseJoker) return null;

    const alreadyActive = this.activeJokers.some((j) => j.id === baseJoker.id);
    const resolved = {
      ...baseJoker,
      milestone: this.pendingJokerMilestone,
      chosenBy: chosenBy || null,
    };

    if (!alreadyActive && this.activeJokers.length < MAX_ACTIVE_TABLE_JOKERS) {
      this.activeJokers = [...this.activeJokers, resolved];
    }

    this.pendingJokerChoices = [];
    this.pendingJokerTarget = null;
    this.pendingJokerMilestone = null;
    return resolved;
  }

  /**
   * Retira a un jugador en cualquier momento.
   * Si durante la carrera queda bajo el mínimo (< 1 apostador activo), finaliza la partida.
   */
  withdrawPlayer(playerId) {
    const existingBet = this.bets[playerId];
    if (existingBet) {
      delete this.bets[playerId];
      if (!this.withdrawnPlayers.some((p) => p.playerId === playerId)) {
        this.withdrawnPlayers.push({
          playerId,
          playerName: existingBet.playerName,
          horseId: existingBet.horseId,
        });
      }
      this.history.push({
        type: 'player_withdrawn',
        playerId,
        text: `🚪 ${existingBet.playerName} se retiró de la carrera.`,
      });
    }

    const activeBetsCount = Object.keys(this.bets).length;
    if (this.phase === 'racing' && activeBetsCount < 1) {
      this.phase = 'finished';
      this.endedByLowPlayers = true;
      this.winner = null;
      this.results = null;
      this.pendingJokerChoices = [];
      this.pendingJokerMilestone = null;
      this.history.push({
        type: 'ended_low_players',
        text: '⚠️ La carrera finalizó porque quedaron menos de 1 jugador activo.',
      });
      return { endedByLowPlayers: true, activeBetsCount: 0 };
    }

    return { endedByLowPlayers: false, activeBetsCount };
  }

  /**
   * Registra o actualiza la apuesta de un jugador
   * @param {string} playerId
   * @param {string} playerName
   * @param {string} horseId ('corazones', 'diamantes', 'treboles', 'picas')
   * @param {number|string} sipsBet Cantidad de sorbos apostados (>= 1) o 'al_seco'
   * @param {boolean} isAlSeco Si el jugador arriesga el vaso completo al seco
   */
  setBet(playerId, playerName, horseId, sipsBet, isAlSeco = false) {
    if (this.phase !== 'betting') {
      throw new Error('Solo se pueden realizar apuestas durante la ronda de apuestas previa.');
    }

    const horse = HORSES.find((h) => h.id === horseId);
    if (!horse) {
      throw new Error(`Caballo no válido: ${horseId}`);
    }

    const alSeco = Boolean(isAlSeco || sipsBet === 'seco' || sipsBet === 'al_seco');
    const cleanSips = alSeco ? 'AL SECO' : Math.max(1, parseInt(sipsBet, 10) || 1);
    const sipsLabel = alSeco ? '🍺 ¡Vaso al Seco!' : `${cleanSips} sorbo${cleanSips > 1 ? 's' : ''}`;

    this.bets[playerId] = {
      playerId,
      playerName: playerName || `Jugador ${playerId}`,
      horseId,
      horse,
      sipsBet: cleanSips,
      isAlSeco: alSeco,
      sipsLabel,
    };

    return this.bets[playerId];
  }

  /**
   * Obtiene la lista de apuestas en formato array
   */
  getBetsList() {
    return Object.values(this.bets);
  }

  /**
   * Cantidad actual de sorbos que regalan los apostadores cuando su caballo avanza.
   * Regla de carrera: Inicia en 1 y aumenta en +1 cada vez que una valla oculta se revela.
   */
  getSipsPerAdvance() {
    const revealedCount = this.hurdles ? this.hurdles.filter((h) => h.revealed).length : 0;
    return 1 + revealedCount;
  }

  /**
   * Inicia la carrera después de la ronda de apuestas
   */
  startRace() {
    if (this.phase !== 'betting') return;
    this.phase = 'racing';
    this.history.push({
      type: 'race_started',
      timestamp: Date.now(),
      text: '¡Partieron! La carrera de caballos ha comenzado. Cada avance otorga 1 sorbo para regalar a quienes apostaron por él.',
    });
  }

  /**
   * Extrae la siguiente carta del mazo de carrera y procesa:
   * 1. Avance del caballo del palo de la carta (+1 paso).
   * 2. Quienes apostaron por él regalan sorbos (1 al inicio, aumentando con cada valla revelada).
   * 3. Verificación de si alcanzó la meta.
   * 4. Verificación de vallas superadas por todos los caballos (tropiezo, retroceso -1 y subida de valor).
   * 
   * @returns {Object} Detalle de lo sucedido en este turno
   */
  drawNextCard(rng = Math.random) {
    if (this.phase !== 'racing') {
      return { phase: this.phase, isFinished: this.phase === 'finished' };
    }

    // Si el mazo se agota, se rebaraja el descarte; si ambos estuvieran vacíos, reconstruimos el mazo escalado (2 * x por pinta) sin vallas
    let deckReshuffled = false;
    if (this.raceDeck.length === 0) {
      deckReshuffled = true;
      this.deckReshuffledCount += 1;
      if (this.discardPile.length > 0) {
        this.raceDeck = shuffleDeck(this.discardPile);
        this.discardPile = [];
      } else {
        const hurdleIds = new Set((this.hurdles || []).map((h) => h.card?.id));
        const rebuilt = createScaledRaceDeck(this.trackLength).filter((c) => !hurdleIds.has(c.id));
        this.raceDeck = shuffleDeck(rebuilt);
      }
    }

    // 1. Extraer carta
    const drawnCard = this.raceDeck.pop();
    this.discardPile.push(drawnCard);

    const advancingSuit = drawnCard.suit;
    const advancingHorse = HORSES.find((h) => h.id === advancingSuit);
    const activeJokerIds = this.activeJokers.map((j) => j.id);
    const hasConfusedHorse = activeJokerIds.includes('C01');
    const hasSabotage = activeJokerIds.includes('C02');

    // 2. Avanzar o retroceder (C01 Caballo Confundido: 10% retrocede 1 casilla y beben en vez de regalar)
    const isConfusedBacktrack = hasConfusedHorse && rng() < 0.10;
    if (isConfusedBacktrack) {
      this.positions[advancingSuit] = Math.max(0, this.positions[advancingSuit] - 1);
    } else {
      this.positions[advancingSuit] += 1;
    }
    const newPosition = this.positions[advancingSuit];

    // Regla de Regalo por Avance + Evaluación de Jokers de mesa (D-05)
    const baseSipsToGive = this.getSipsPerAdvance();
    const modResult = resolveTableModifiers({
      base: baseSipsToGive,
      activeJokerIds,
      modifierState: this.modifierState,
      rng,
    });
    this.modifierState = modResult.nextModifierState;
    const currentSipsToGive = modResult.holderTotal;
    const backers = this.getBetsList().filter((b) => b.horseId === advancingSuit);
    const activatedJokersList = (modResult.trace || []).filter((t) => t.activated);
    if (isConfusedBacktrack) {
      activatedJokersList.unshift({ id: 'C01', title: 'Caballo Confundido', activated: true });
    }

    const advanceGiftInfo = {
      baseSipsPerBacker: baseSipsToGive,
      sipsPerBacker: currentSipsToGive,
      shots: modResult.shots || 0,
      iceMouthActive: Boolean(modResult.iceMouthActive),
      isConfusedBacktrack,
      activatedJokers: activatedJokersList,
      backers: backers.map((b) => ({
        playerId: b.playerId,
        playerName: b.playerName,
        sipsToGive: currentSipsToGive,
      })),
      totalSipsGifted: backers.length * currentSipsToGive,
    };

    const turnEvent = {
      card: drawnCard,
      advancingHorse,
      newPosition,
      isConfusedBacktrack,
      advanceGiftInfo,
      hurdlesTriggered: [],
      jokerMilestoneTriggered: null,
      deckReshuffled,
      winner: null,
      isFinished: false,
      sipsPerAdvanceNext: baseSipsToGive,
    };

    // 3. ¿El caballo cruzó la meta?
    if (!isConfusedBacktrack && newPosition >= this.trackLength) {
      this.phase = 'finished';
      this.winner = advancingHorse;
      this.results = this.calculateSettlement(advancingHorse.id);

      turnEvent.isFinished = true;
      turnEvent.winner = advancingHorse;
      turnEvent.results = this.results;

      this.history.push({
        type: 'winner',
        card: drawnCard,
        horse: advancingHorse,
        advanceGiftInfo,
        text: `🏆 ¡${advancingHorse.name} (${advancingHorse.symbol}) ha cruzado la meta en 1.er lugar!`,
      });

      return turnEvent;
    }

    // 4. Si aún no termina, verificar hitos de vallas y hitos de Joker (x/3) cuando los 4 caballos alcanzan la columna
    const minPosition = Math.min(
      this.positions.corazones,
      this.positions.diamantes,
      this.positions.treboles,
      this.positions.picas
    );

    // Verificar hitos únicos de Joker (x/3) antes del retroceso por valla para garantizar disparo al llegar los 4 caballos
    if (
      !this.pendingJokerTarget &&
      this.activeJokers.length < MAX_ACTIVE_TABLE_JOKERS
    ) {
      for (const milestone of this.jokerMilestones || []) {
        if (minPosition >= milestone && !this.triggeredJokerMilestones.includes(milestone)) {
          this.triggeredJokerMilestones.push(milestone);
          const activeIds = this.activeJokers.map((j) => j.id);
          const availablePool = CABALLOS_JOKERS.filter((j) => !activeIds.includes(j.id)).map((j) => ({
            ...j,
          }));
          const [rolledJoker] = pickWeightedCandidates(CABALLOS_JOKERS, 1, activeIds, rng);
          if (rolledJoker) {
            this.pendingJokerChoices = availablePool;
            this.pendingJokerTarget = rolledJoker;
            this.pendingJokerMilestone = milestone;
            turnEvent.jokerMilestoneTriggered = {
              milestone,
              pool: availablePool,
              targetJoker: rolledJoker,
            };
            this.history.push({
              type: 'joker_milestone',
              milestone,
              text: `🎡 ¡Hito de pista (columna ${milestone}) alcanzado por los 4 caballos! Giren la Ruleta de Jokers.`,
            });
          }
          break;
        }
      }
    }

    // Revisar vallas que aún no se han revelado
    for (const hurdle of this.hurdles) {
      if (!hurdle.revealed && minPosition >= hurdle.step) {
        // ¡Se activa la valla!
        hurdle.revealed = true;
        let targetSuit = hurdle.card.suit;
        let sabotaged = false;

        // C02 Sabotaje: las vallas ahora solo hacen retroceder al caballo que va primero
        if (hasSabotage) {
          const leaderInfo = this.getLeader();
          if (leaderInfo.horses.length > 0) {
            const matchingLeader = leaderInfo.horses.find((h) => h.id === hurdle.card.suit);
            targetSuit = (matchingLeader || leaderInfo.horses[0]).id;
            sabotaged = true;
          }
        }

        const penalizedHorse = HORSES.find((h) => h.id === targetSuit);

        // El caballo penalizado tropieza y retrocede 1 paso (mínimo 0)
        const previousPos = this.positions[targetSuit];
        this.positions[targetSuit] = Math.max(0, this.positions[targetSuit] - 1);
        const penalizedNewPos = this.positions[targetSuit];

        // El valor por avance aumenta para los siguientes turnos
        const newSipsValue = this.getSipsPerAdvance();
        turnEvent.sipsPerAdvanceNext = newSipsValue;

        const hurdleTrigger = {
          step: hurdle.step,
          card: hurdle.card,
          penalizedHorse,
          previousPos,
          newPos: penalizedNewPos,
          newSipsValue,
          sabotaged,
        };

        turnEvent.hurdlesTriggered.push(hurdleTrigger);

        this.history.push({
          type: 'hurdle_triggered',
          step: hurdle.step,
          card: hurdle.card,
          horse: penalizedHorse,
          sabotaged,
          text: sabotaged
            ? `💣 ¡Sabotaje en Valla ${hurdle.step}! Castiga al puntero ${penalizedHorse.name}, que retrocede a la casilla ${penalizedNewPos}. ¡Cada avance vale ahora ${newSipsValue} sorbos!`
            : `🚧 ¡Valla ${hurdle.step} revelada! Salió ${hurdle.card.name}. ¡${penalizedHorse.name} tropieza y retrocede a la casilla ${penalizedNewPos}! ¡A partir de ahora, cada avance vale ${newSipsValue} sorbos para regalar!`,
        });
      }
    }

    this.history.push({
      type: 'advance',
      card: drawnCard,
      horse: advancingHorse,
      newPosition,
      advanceGiftInfo,
      text: `${advancingHorse.name} avanza a la casilla ${newPosition} con ${drawnCard.name}.` +
        (backers.length > 0
          ? ` (${backers.map((b) => b.playerName).join(', ')} regala${backers.length === 1 ? '' : 'n'} ${currentSipsToGive} sorbo${currentSipsToGive > 1 ? 's' : ''})`
          : ''),
    });

    return turnEvent;
  }

  /**
   * Liquidación de Apuestas:
   * - Si el caballo del jugador ganó: Regala/reparte el DOBLE de sus sorbos apostados.
   * - Si el caballo del jugador perdió: Bebe sus sorbos apostados.
   * 
   * @param {string} winningHorseId
   * @returns {Object} Resumen completo de ganadores, perdedores y total de sorbos
   */
  calculateSettlement(winningHorseId) {
    const betsList = this.getBetsList();
    const winningHorse = HORSES.find((h) => h.id === winningHorseId);

    const winners = [];
    const losers = [];
    let totalSipsToGive = 0;
    let totalSipsToDrink = 0;

    betsList.forEach((bet) => {
      const isWinner = bet.horseId === winningHorseId;

      if (bet.isAlSeco) {
        if (isWinner) {
          winners.push({
            ...bet,
            isWinner: true,
            isAlSeco: true,
            sipsToGive: '2 Vasos al Seco',
            sipsToDrink: 0,
            description: `¡ÉPICO! Apostó el vaso al seco por ${winningHorse.name}. ¡Manda a 2 personas (o 2 vasos) al seco a elección! 🏆🔥`,
          });
        } else {
          losers.push({
            ...bet,
            isWinner: false,
            isAlSeco: true,
            sipsToGive: 0,
            sipsToDrink: '1 Vaso al Seco',
            description: `Apostó el vaso al seco por ${bet.horse.name} y perdió. ¡DEBE TOMARSE EL VASO COMPLETO AL SECO! 🍻💀`,
          });
        }
      } else {
        const numericSips = typeof bet.sipsBet === 'number' ? bet.sipsBet : 1;
        if (isWinner) {
          const sipsToGive = numericSips * 2; // ¡Regala el doble!
          totalSipsToGive += sipsToGive;
          winners.push({
            ...bet,
            isWinner: true,
            sipsToGive,
            sipsToDrink: 0,
            description: `¡Acertó con ${winningHorse.name}! Reparte ${sipsToGive} sorbos a la mesa (el doble de sus ${numericSips} apostados).`,
          });
        } else {
          const sipsToDrink = numericSips; // ¡Bebe lo apostado!
          totalSipsToDrink += sipsToDrink;
          losers.push({
            ...bet,
            isWinner: false,
            sipsToGive: 0,
            sipsToDrink,
            description: `Apostó por ${bet.horse.name}. Debe tomarse ${sipsToDrink} sorbos de castigo.`,
          });
        }
      }
    });

    return {
      winningHorse,
      winners,
      losers,
      totalSipsToGive,
      totalSipsToDrink,
      totalBetsPlaced: betsList.length,
    };
  }

  /**
   * Devuelve una instantánea del estado de la carrera
   */
  getSnapshot() {
    return {
      phase: this.phase,
      trackLength: this.trackLength,
      hurdlesCount: this.hurdlesCount,
      positions: { ...this.positions },
      hurdles: this.hurdles.map((h) => ({ ...h })),
      bets: this.getBetsList(),
      cardsRemaining: this.raceDeck.length,
      cardsDiscarded: this.discardPile.length,
      deckReshuffledCount: this.deckReshuffledCount,
      activeJokers: [...this.activeJokers],
      pendingJokerChoices: [...this.pendingJokerChoices],
      pendingJokerTarget: this.pendingJokerTarget ? { ...this.pendingJokerTarget } : null,
      pendingJokerMilestone: this.pendingJokerMilestone,
      jokerMilestones: [...(this.jokerMilestones || [])],
      triggeredJokerMilestones: [...this.triggeredJokerMilestones],
      winner: this.winner,
      results: this.results,
      endedByLowPlayers: this.endedByLowPlayers,
      withdrawnPlayers: [...this.withdrawnPlayers],
      leader: this.getLeader(),
      sipsPerAdvance: this.getSipsPerAdvance(),
    };
  }

  /**
   * Obtiene el caballo puntero actual
   */
  getLeader() {
    let maxPos = -1;
    let leaders = [];

    HORSES.forEach((horse) => {
      const pos = this.positions[horse.id];
      if (pos > maxPos) {
        maxPos = pos;
        leaders = [horse];
      } else if (pos === maxPos) {
        leaders.push(horse);
      }
    });

    return {
      position: maxPos,
      horses: leaders,
      isTied: leaders.length > 1,
    };
  }

  /**
   * Exporta el estado completo de la carrera en formato compacto
   */
  serialize() {
    return {
      phase: this.phase,
      trackLength: this.trackLength,
      hurdlesCount: this.hurdlesCount,
      positions: { ...this.positions },
      hurdles: this.hurdles.map((h) => ({
        step: h.step,
        cardId: h.card?.id,
        revealed: Boolean(h.revealed),
      })),
      raceDeck: this.raceDeck.map((c) => c.id),
      discardPile: this.discardPile.map((c) => c.id),
      deckReshuffledCount: this.deckReshuffledCount,
      bets: this.bets,
      activeJokers: this.activeJokers.map((j) => ({
        id: j.id,
        milestone: j.milestone ?? null,
        chosenBy: j.chosenBy ?? null,
      })),
      pendingJokerChoices: this.pendingJokerChoices.map((j) => j.id),
      pendingJokerTargetId: this.pendingJokerTarget ? this.pendingJokerTarget.id : null,
      pendingJokerMilestone: this.pendingJokerMilestone,
      triggeredJokerMilestones: [...this.triggeredJokerMilestones],
      modifierState: { ...this.modifierState },
      winnerId: this.winner ? this.winner.id : null,
      results: this.results,
      endedByLowPlayers: Boolean(this.endedByLowPlayers),
      withdrawnPlayers: [...this.withdrawnPlayers],
    };
  }

  /**
   * Restaura una carrera guardada sin perder posiciones, vallas, mazo ni Jokers
   */
  restore(snapshot) {
    if (!snapshot || typeof snapshot !== 'object') return false;

    this.phase = ['betting', 'racing', 'finished'].includes(snapshot.phase) ? snapshot.phase : 'betting';
    this.hurdlesCount = Number.isInteger(snapshot.hurdlesCount)
      ? Math.max(MIN_HURDLES_COUNT, Math.min(MAX_HURDLES_COUNT, snapshot.hurdlesCount))
      : DEFAULT_HURDLES_COUNT;
    this.trackLength = Number.isInteger(snapshot.trackLength)
      ? Math.max(this.hurdlesCount + 1, snapshot.trackLength)
      : this.hurdlesCount + 1;
    this.jokerMilestones = getJokerMilestones(this.trackLength);
    this.deckReshuffledCount = Number.isInteger(snapshot.deckReshuffledCount)
      ? snapshot.deckReshuffledCount
      : 0;

    // Catálogo compatible tanto con baraja escalada (2 * x por pinta) como con la baraja clásica de 52
    const byId = new Map();
    for (const c of createDeck()) byId.set(c.id, c);
    for (const c of createScaledRaceDeck(this.trackLength)) byId.set(c.id, c);

    if (snapshot.positions && typeof snapshot.positions === 'object') {
      this.positions = {
        corazones: Number.isFinite(snapshot.positions.corazones) ? snapshot.positions.corazones : 0,
        diamantes: Number.isFinite(snapshot.positions.diamantes) ? snapshot.positions.diamantes : 0,
        treboles: Number.isFinite(snapshot.positions.treboles) ? snapshot.positions.treboles : 0,
        picas: Number.isFinite(snapshot.positions.picas) ? snapshot.positions.picas : 0,
      };
    }

    if (Array.isArray(snapshot.hurdles) && snapshot.hurdles.length > 0) {
      const hydratedHurdles = snapshot.hurdles
        .filter((h) => h && byId.has(h.cardId))
        .map((h) => ({
          step: h.step,
          card: byId.get(h.cardId),
          revealed: Boolean(h.revealed),
        }));
      if (hydratedHurdles.length > 0) {
        this.hurdles = hydratedHurdles;
      }
    }

    if (Array.isArray(snapshot.raceDeck)) {
      this.raceDeck = snapshot.raceDeck.filter((id) => byId.has(id)).map((id) => byId.get(id));
    }
    if (Array.isArray(snapshot.discardPile)) {
      this.discardPile = snapshot.discardPile.filter((id) => byId.has(id)).map((id) => byId.get(id));
    }

    // Restaurar Jokers activos e hitos ya disparados (catálogo exclusivo de Caballos)
    const restoredActive = [];
    const seenJokers = new Set();
    if (Array.isArray(snapshot.activeJokers)) {
      for (const item of snapshot.activeJokers) {
        const id = typeof item === 'string' ? item : item?.id;
        if (id && !seenJokers.has(id) && CABALLOS_JOKER_BY_ID.has(id)) {
          seenJokers.add(id);
          restoredActive.push({
            ...CABALLOS_JOKER_BY_ID.get(id),
            milestone: typeof item === 'object' ? item.milestone ?? null : null,
            chosenBy: typeof item === 'object' ? item.chosenBy ?? null : null,
          });
        }
      }
    }
    this.activeJokers = restoredActive.slice(0, MAX_ACTIVE_TABLE_JOKERS);

    this.pendingJokerChoices = Array.isArray(snapshot.pendingJokerChoices)
      ? snapshot.pendingJokerChoices
          .filter((id) => CABALLOS_JOKER_BY_ID.has(id) && !seenJokers.has(id))
          .map((id) => ({ ...CABALLOS_JOKER_BY_ID.get(id) }))
      : [];
    this.pendingJokerTarget =
      snapshot.pendingJokerTargetId &&
      CABALLOS_JOKER_BY_ID.has(snapshot.pendingJokerTargetId) &&
      !seenJokers.has(snapshot.pendingJokerTargetId)
        ? { ...CABALLOS_JOKER_BY_ID.get(snapshot.pendingJokerTargetId) }
        : null;
    this.pendingJokerMilestone = Number.isInteger(snapshot.pendingJokerMilestone)
      ? snapshot.pendingJokerMilestone
      : null;
    this.triggeredJokerMilestones = Array.isArray(snapshot.triggeredJokerMilestones)
      ? snapshot.triggeredJokerMilestones.filter((m) => Number.isInteger(m))
      : [];
    this.modifierState =
      snapshot.modifierState && typeof snapshot.modifierState === 'object'
        ? { ...createInitialTableModifierState(), ...snapshot.modifierState }
        : createInitialTableModifierState();

    this.bets = snapshot.bets && typeof snapshot.bets === 'object' ? snapshot.bets : {};
    this.endedByLowPlayers = Boolean(snapshot.endedByLowPlayers);
    this.withdrawnPlayers = Array.isArray(snapshot.withdrawnPlayers)
      ? [...snapshot.withdrawnPlayers]
      : [];
    this.winner = snapshot.winnerId ? HORSES.find((h) => h.id === snapshot.winnerId) || null : null;
    this.results = snapshot.results || (this.winner ? this.calculateSettlement(this.winner.id) : null);
    return true;
  }
}

// Instancia compartida única por defecto
export const caballosRaceManager = new CaballosRaceManager();
