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

// Longitud por defecto de la pista (casillas para ganar)
export const DEFAULT_TRACK_LENGTH = 7; // Pasos de 0 a 7 (la meta es el paso 7)
export const DEFAULT_HURDLES_COUNT = 6; // Vallas en los pasos 1, 2, 3, 4, 5 y 6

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
  constructor({ trackLength = DEFAULT_TRACK_LENGTH, hurdlesCount = DEFAULT_HURDLES_COUNT } = {}) {
    this.trackLength = trackLength;
    this.hurdlesCount = Math.min(hurdlesCount, trackLength - 1);
    this.reset();
  }

  /**
   * Inicializa o reinicia la carrera completa
   */
  reset() {
    this.phase = 'betting'; // 'betting' | 'racing' | 'finished'
    this.winner = null;
    this.results = null;
    this.history = []; // Historial de eventos turnos/vallas

    // Posición inicial de cada caballo: paso 0
    this.positions = {
      corazones: 0,
      diamantes: 0,
      treboles: 0,
      picas: 0,
    };

    // Apuestas de los jugadores: { [playerId]: { playerId, playerName, horseId, sipsBet } }
    this.bets = {};

    // 1. Crear baraja completa y extraer los 4 Ases (los competidores)
    const rawDeck = createDeck();
    const aces = rawDeck.filter((c) => c.value === 'A');
    const remainingDeck = rawDeck.filter((c) => c.value !== 'A');

    // 2. Barajar las 48 cartas restantes
    const shuffledRemaining = shuffleDeck(remainingDeck);

    // 3. Separar las cartas de vallas (tantas como hurdlesCount)
    // Se colocan en los pasos 1, 2, 3, ... hurdlesCount
    this.hurdles = [];
    for (let i = 0; i < this.hurdlesCount; i++) {
      const card = shuffledRemaining.pop();
      this.hurdles.push({
        step: i + 1,
        card,
        revealed: false,
      });
    }

    // 4. El resto de cartas forman el mazo de avance de carrera
    this.raceDeck = shuffledRemaining;
    this.discardPile = [];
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
  drawNextCard() {
    if (this.phase !== 'racing') {
      return { phase: this.phase, isFinished: this.phase === 'finished' };
    }

    // Si el mazo se agota, se rebaraja el descarte; si ambos estuvieran vacíos, reconstruimos cartas de carrera sin los Ases ni vallas
    if (this.raceDeck.length === 0) {
      if (this.discardPile.length > 0) {
        this.raceDeck = shuffleDeck(this.discardPile);
        this.discardPile = [];
      } else {
        const hurdleIds = new Set((this.hurdles || []).map((h) => h.card?.id));
        const rebuilt = createDeck().filter((c) => c.value !== 'A' && !hurdleIds.has(c.id));
        this.raceDeck = shuffleDeck(rebuilt);
      }
    }

    // 1. Extraer carta
    const drawnCard = this.raceDeck.pop();
    this.discardPile.push(drawnCard);

    const advancingSuit = drawnCard.suit;
    const advancingHorse = HORSES.find((h) => h.id === advancingSuit);

    // 2. Avanzar el caballo correspondiente 1 paso
    this.positions[advancingSuit] += 1;
    const newPosition = this.positions[advancingSuit];

    // Regla de Regalo por Avance:
    // Quienes apostaron por este caballo regalan sorbos (valor actual según vallas reveladas)
    const currentSipsToGive = this.getSipsPerAdvance();
    const backers = this.getBetsList().filter((b) => b.horseId === advancingSuit);

    const advanceGiftInfo = {
      sipsPerBacker: currentSipsToGive,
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
      advanceGiftInfo,
      hurdlesTriggered: [],
      winner: null,
      isFinished: false,
      sipsPerAdvanceNext: currentSipsToGive,
    };

    // 3. ¿El caballo cruzó la meta?
    if (newPosition >= this.trackLength) {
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

    // 4. Si aún no termina, verificar si todos los 4 caballos han superado alguna valla
    const minPosition = Math.min(
      this.positions.corazones,
      this.positions.diamantes,
      this.positions.treboles,
      this.positions.picas
    );

    // Revisar vallas que aún no se han revelado
    for (const hurdle of this.hurdles) {
      if (!hurdle.revealed && minPosition >= hurdle.step) {
        // ¡Se activa la valla!
        hurdle.revealed = true;
        const hurdleSuit = hurdle.card.suit;
        const penalizedHorse = HORSES.find((h) => h.id === hurdleSuit);

        // El caballo del palo de la valla tropieza y retrocede 1 paso (mínimo 0)
        const previousPos = this.positions[hurdleSuit];
        this.positions[hurdleSuit] = Math.max(0, this.positions[hurdleSuit] - 1);
        const penalizedNewPos = this.positions[hurdleSuit];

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
        };

        turnEvent.hurdlesTriggered.push(hurdleTrigger);

        this.history.push({
          type: 'hurdle_triggered',
          step: hurdle.step,
          card: hurdle.card,
          horse: penalizedHorse,
          text: `🚧 ¡Valla ${hurdle.step} revelada! Salió ${hurdle.card.name}. ¡${penalizedHorse.name} tropieza y retrocede a la casilla ${penalizedNewPos}! ¡A partir de ahora, cada avance vale ${newSipsValue} sorbos para regalar!`,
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
      positions: { ...this.positions },
      hurdles: this.hurdles.map((h) => ({ ...h })),
      bets: this.getBetsList(),
      cardsRemaining: this.raceDeck.length,
      cardsDiscarded: this.discardPile.length,
      winner: this.winner,
      results: this.results,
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
      bets: this.bets,
      winnerId: this.winner ? this.winner.id : null,
      results: this.results,
    };
  }

  /**
   * Restaura una carrera guardada sin perder posiciones, vallas ni mazo
   */
  restore(snapshot) {
    if (!snapshot || typeof snapshot !== 'object') return false;

    const byId = new Map(createDeck().map((c) => [c.id, c]));

    this.phase = ['betting', 'racing', 'finished'].includes(snapshot.phase) ? snapshot.phase : 'betting';
    this.trackLength = Number.isInteger(snapshot.trackLength) ? snapshot.trackLength : DEFAULT_TRACK_LENGTH;
    this.hurdlesCount = Number.isInteger(snapshot.hurdlesCount) ? snapshot.hurdlesCount : DEFAULT_HURDLES_COUNT;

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

    this.bets = snapshot.bets && typeof snapshot.bets === 'object' ? snapshot.bets : {};
    this.winner = snapshot.winnerId ? HORSES.find((h) => h.id === snapshot.winnerId) || null : null;
    this.results = snapshot.results || (this.winner ? this.calculateSettlement(this.winner.id) : null);
    return true;
  }
}

// Instancia compartida única por defecto
export const caballosRaceManager = new CaballosRaceManager();
