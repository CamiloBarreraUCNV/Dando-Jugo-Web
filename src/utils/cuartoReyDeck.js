/**
 * Motor de Baraja y Reglas del Cuarto Rey (King's Cup)
 * Gestiona el mazo tradicional de 52 cartas + cartas extra de Habilidad (GDD D-06),
 * los 12 Jokers de mesa (7 de Sebastián + 5 de Kamilo · GDD D-05), la integración con
 * minijuegos (Cultura Chupística, Más Probable y Yo Nunca) y el conteo progresivo
 * de los 4 Reyes (Copa del Káiser).
 */

import minijuegosData from '../data/minijuegos.json';
import {
  TABLE_JOKERS,
  TABLE_JOKER_BY_ID,
  PERSONAL_ABILITIES,
  PERSONAL_ABILITY_BY_ID,
  MAX_ACTIVE_TABLE_JOKERS,
  pickWeightedCandidates,
  createInitialTableModifierState,
  startNewRoundModifierState,
  resolveTableModifiers,
  AbilitiesInventoryEngine,
} from './jokersAbilitiesEngine';

export { TABLE_JOKERS, PERSONAL_ABILITIES };
export const JOKER_POOL = TABLE_JOKERS;
export const DEFAULT_ABILITY_CARDS_COUNT = 8;

// Mapa de migración para snapshots antiguos que usaban joker_aplauso..joker_sal
const LEGACY_JOKER_ID_MAP = {
  joker_aplauso: 'K01',
  joker_monosilabos: 'K02',
  joker_remate: 'K03',
  joker_bano: 'K04',
  joker_sal: 'K05',
};

export const SUITS = [
  { id: 'corazones', name: 'Corazones', symbol: '♥', color: 'red' },
  { id: 'diamantes', name: 'Diamantes', symbol: '♦', color: 'red' },
  { id: 'picas', name: 'Picas', symbol: '♠', color: 'black' },
  { id: 'treboles', name: 'Tréboles', symbol: '♣', color: 'black' },
];

const ABILITY_SUIT = { id: 'habilidad', name: 'Habilidad', symbol: '⚡', color: 'purple' };

export const CARD_RULES = {
  A: {
    value: 'A',
    label: 'As',
    title: 'Historia Encadenada',
    icon: '📖',
    type: 'grupal',
    badge: 'Toda la mesa',
    virtualBase: 2,
    summary: 'Arman una historia palabra por palabra.',
    description:
      'Quien saca el As dice 1 palabra; el siguiente la repite y suma otra para armar una historia absurda. Quien se equivoque o se trabe bebe 2 sorbos.',
  },
  '2': {
    value: '2',
    label: '2',
    title: 'Francotirador',
    icon: '🎯',
    type: 'regalas',
    badge: 'Regalas sorbos',
    virtualBase: 3,
    summary: 'Repartes 3 sorbos a elección.',
    description:
      'Repartes 3 sorbos como quieras: todos a una sola persona o divididos entre varios jugadores de la mesa.',
  },
  '3': {
    value: '3',
    label: '3',
    title: '5 Segundos',
    icon: '⏱️',
    type: 'agilidad',
    badge: 'Contrarreloj',
    virtualBase: 2,
    summary: '3 respuestas en 5 segundos.',
    description:
      'La persona a tu izquierda te da una categoría fácil (ej: "3 sabores de helado") y tienes 5 segundos para nombrar 3 cosas. Si no alcanzas, bebes 2 sorbos.',
  },
  '4': {
    value: '4',
    label: '4',
    title: 'Estatua',
    icon: '🧊',
    type: 'reflejos',
    badge: 'Reflejos',
    virtualBase: 2,
    summary: 'Poder de congelamiento sorpresa.',
    description:
      'Guardas este poder. En cualquier momento te quedas congelado como estatua; el último en darse cuenta y congelarse bebe 2 sorbos.',
  },
  '5': {
    value: '5',
    label: '5',
    title: 'Cultura Chupística',
    icon: '💬',
    type: 'agilidad',
    badge: 'Dinámica oral',
    virtualBase: 2,
    summary: 'Ronda de conceptos rápidos.',
    description:
      'Quien saca la carta elige un tema (ej: "Marcas de cerveza"). Por turnos tienen 5 segundos para nombrar uno nuevo. Quien repita o se quede en blanco bebe 2 sorbos.',
  },
  '6': {
    value: '6',
    label: '6',
    title: 'Más Probable',
    icon: '👆',
    type: 'grupal',
    badge: 'Votación',
    virtualBase: 2,
    summary: 'Todos señalan a la cuenta de 3.',
    description:
      'Dices una frase ("¿Quién es más probable que...?") y a la cuenta de 3 todos señalan a alguien. La persona más señalada bebe 2 sorbos.',
  },
  '7': {
    value: '7',
    label: '7',
    title: '¡PUM!',
    icon: '🔢',
    type: 'reflejos',
    badge: 'Múltiplos de 7',
    virtualBase: 2,
    summary: 'Cuenta rápida con cambio de sentido.',
    description:
      'Cuentan desde 1 por turnos; en cada múltiplo de 7 o número que contenga 7 dicen "¡PUM!" y cambia el sentido. Quien falle bebe 2 sorbos.',
  },
  '8': {
    value: '8',
    label: '8',
    title: 'Cómplice Secreto',
    icon: '🤫',
    type: 'trampa',
    badge: 'Trampa verbal',
    virtualBase: 2,
    summary: '3 preguntas para colar la palabra.',
    description:
      'Quien saca la carta elige a alguien y le susurra una palabra secreta. Esa persona tiene 3 preguntas para lograr que otra persona de la mesa diga esa palabra. Si lo logra, bebe 2 sorbos quien sacó la carta; si no lo logra, bebe 2 sorbos quien hizo las preguntas.',
  },
  '9': {
    value: '9',
    label: '9',
    title: 'Yo Nunca Nunca',
    icon: '🙈',
    type: 'social',
    badge: 'Confesiones',
    virtualBase: 2,
    summary: 'Confesión en voz alta.',
    description:
      'Quien saca la carta dice "Yo nunca nunca...". Todos los que sí hayan hecho eso beben 2 sorbos.',
  },
  '10': {
    value: '10',
    label: '10',
    title: 'Dos Verdades y una Mentira',
    icon: '🤥',
    type: 'social',
    badge: 'Deducción',
    virtualBase: 2,
    summary: 'Descubre la mentira.',
    description:
      'Dices 3 frases sobre ti y la mesa vota cuál es la mentira. Quienes fallen beben 2 sorbos (si nadie falla, bebes tú).',
  },
  J: {
    value: 'J',
    label: 'Jota',
    title: 'Tararea la Canción',
    icon: '🎵',
    type: 'grupal',
    badge: 'Musical',
    virtualBase: 2,
    summary: 'Adivina el tema en 15 segundos.',
    description:
      'Tarareas una canción conocida; el primero en adivinarla regala 2 sorbos (si nadie adivina en 15 segundos, bebes tú).',
  },
  Q: {
    value: 'Q',
    label: 'Reina',
    title: 'Sin Nombres',
    icon: '🤐',
    type: 'regla',
    badge: 'Ley de mesa',
    virtualBase: 0,
    summary: 'Prohibido decir nombres propios.',
    description:
      'Hasta que salga otra Reina, nadie puede decir el nombre de ninguna persona en la mesa (solo apodos o señalar). Quien diga un nombre bebe 2 sorbos.',
  },
  K: {
    value: 'K',
    label: 'Rey (Káiser)',
    title: 'La Copa del Rey',
    icon: '👑',
    type: 'copa',
    badge: 'Copa Central',
    virtualBase: 0,
    summary: 'Vierte tu trago al vaso central.',
    description:
      '¡Ha salido un Rey! Debes verter un chorro generoso de tu propio trago en la Copa Central y elegir 1 de 3 Jokers de mesa.',
    fourthKingTitle: '¡EL CUARTO REY! 👑💀',
    fourthKingDescription:
      '¡DESTAPASTE EL ÚLTIMO REY! La Copa Central está completa: ¡te debes tomar el vaso al seco ("fondo blanco")!',
  },
};

/**
 * Regla de referencia para los Jokers (D-05: 6 de Sebastián + 5 de Kamilo)
 */
export const JOKER_RULE = {
  value: 'JOKER',
  label: 'Joker',
  title: 'Jokers de Mesa (Reyes 1–3 · Máx. 3 activos)',
  icon: '🃏',
  badge: 'D-05 · Mesa',
  summary: 'Eliges 1 de 3 Jokers al sacar Rey.',
  description:
    'Cada vez que sale un Rey (1.°, 2.° o 3.°), eliges 1 entre 3 Jokers (modificadores de sorbos o reglas sociales de mesa). Se mantienen activos hasta reemplazo o fin de partida sin alterar los conteos del mazo ni de Reyes.',
};

/**
 * Regla de referencia para las Cartas Extra de Habilidad (D-06: 14 habilidades personales)
 */
export const ABILITY_CARD_RULE = {
  value: '⚡',
  label: 'Carta de Habilidad',
  title: 'Carta de Habilidad',
  icon: '⚡',
  badge: 'D-06 · Personal',
  virtualBase: 0,
  summary: 'Eliges 1 entre 3 habilidades personales (1 uso).',
  description:
    'Carta extra (8 en el mazo). Te permite elegir 1 entre 3 habilidades personales de 1 solo uso (sin recarga); solo el jugador que la obtiene puede usarla y sus efectos aplican después de los Jokers.',
};

/**
 * Conexión de cartas específicas de Cuarto Rey con el catálogo real de minijuegos.json
 */
export const MINIGAME_CARD_MAP = {
  '5': { key: 'chupistica', label: 'Cultura Chupística' },
  '6': { key: 'probable', label: '¿Quién es más Probable?' },
  '9': { key: 'nunca', label: 'Yo Nunca Nunca' },
};

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

const MINIGAME_POOLS = {
  chupistica: minijuegosData.filter((d) => normalizeText(d.titulo).includes('chupistica')),
  probable: minijuegosData.filter((d) => normalizeText(d.titulo).includes('probable')),
  nunca: minijuegosData.filter((d) => normalizeText(d.titulo).includes('nunca')),
};

const VALUES = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

/**
 * Algoritmo de barajado Fisher-Yates
 */
function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Gestor del Mazo de Cuarto Rey + Motor D-05 (Jokers) y D-06 (Habilidades)
 */
export class CuartoReyDeckManager {
  constructor(abilityCardsCount = DEFAULT_ABILITY_CARDS_COUNT) {
    this.abilityCardsCount = Math.max(0, Math.floor(abilityCardsCount));
    this.deck = [];
    this.discards = [];
    this.kingsDrawn = 0;
    this.totalKings = 4;
    this.activeJokers = [];
    this.pendingJokerChoices = [];
    this.pendingAbilityOffer = null;
    this.usedMinigameIds = [];
    this.modifierState = createInitialTableModifierState();
    this.abilitiesEngine = new AbilitiesInventoryEngine();
    this.reset();
  }

  /**
   * Genera las 52 cartas tradicionales + cartas extra de Habilidad y las baraja
   */
  reset() {
    const cards = [];
    for (const suit of SUITS) {
      for (const val of VALUES) {
        const rule = CARD_RULES[val];
        cards.push({
          id: `${val}-${suit.id}`,
          value: val,
          suit,
          isKing: val === 'K',
          isAbilityCard: false,
          rule: { ...rule },
        });
      }
    }

    // Cartas extra de Habilidad (GDD D-06: carta extra añadida al mazo de 52)
    for (let i = 1; i <= this.abilityCardsCount; i++) {
      cards.push({
        id: `ABILITY-${i}`,
        value: '⚡',
        suit: ABILITY_SUIT,
        isKing: false,
        isAbilityCard: true,
        rule: { ...ABILITY_CARD_RULE },
      });
    }

    this.deck = shuffle(cards);
    this.discards = [];
    this.kingsDrawn = 0;
    this.activeJokers = [];
    this.pendingJokerChoices = [];
    this.pendingAbilityOffer = null;
    this.usedMinigameIds = [];
    this.modifierState = createInitialTableModifierState();
    this.abilitiesEngine.reset();
  }

  /**
   * Devuelve hasta `count` (3 por defecto) Jokers candidatos ponderados por rareza sin repetir activos
   */
  getJokerCandidates(count = 3, rng = Math.random) {
    const activeIds = this.activeJokers.map((j) => j.id);
    return pickWeightedCandidates(TABLE_JOKERS, count, activeIds, rng);
  }

  /**
   * Obtiene una carta real de minijuegos.json para las cartas 5, 6 y 9 sin repetir hasta agotar la categoría
   */
  drawMinigamePrompt(cardValue) {
    const mapping = MINIGAME_CARD_MAP[cardValue];
    if (!mapping) return null;

    const pool = MINIGAME_POOLS[mapping.key] || [];
    if (pool.length === 0) return null;

    const usedSet = new Set(this.usedMinigameIds);
    let candidates = pool.filter((item) => !usedSet.has(item.id));

    if (candidates.length === 0) {
      const poolIds = new Set(pool.map((item) => item.id));
      this.usedMinigameIds = this.usedMinigameIds.filter((id) => !poolIds.has(id));
      candidates = pool;
    }

    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    if (!chosen) return null;

    this.usedMinigameIds.push(chosen.id);
    return {
      id: chosen.id,
      titulo: chosen.titulo,
      descripcion: chosen.descripcion,
      dificultad: chosen.dificultad ?? null,
      categoryKey: mapping.key,
      categoryLabel: mapping.label,
    };
  }

  /**
   * Resuelve la elección de un Joker tras sacar un Rey (1 al 3).
   * Respeta máximo 3 activos en mesa (permite reemplazo si ya hubiera 3).
   * No altera deck, discards ni kingsDrawn.
   */
  selectJoker(jokerId, chosenBy = null, replaceId = null) {
    const normalizedId = LEGACY_JOKER_ID_MAP[jokerId] || jokerId;
    const fromPending = this.pendingJokerChoices.find((j) => j.id === normalizedId);
    const baseJoker = fromPending || TABLE_JOKER_BY_ID.get(normalizedId);
    if (!baseJoker) return null;

    const alreadyActive = this.activeJokers.some((j) => j.id === baseJoker.id);
    const resolved = {
      ...baseJoker,
      kingNumber: this.kingsDrawn,
      chosenBy: chosenBy || null,
    };

    if (!alreadyActive) {
      if (this.activeJokers.length < MAX_ACTIVE_TABLE_JOKERS) {
        this.activeJokers = [...this.activeJokers, resolved];
      } else {
        const replaceIdx = replaceId
          ? this.activeJokers.findIndex((j) => j.id === replaceId)
          : 0;
        const nextList = [...this.activeJokers];
        nextList[replaceIdx === -1 ? 0 : replaceIdx] = resolved;
        this.activeJokers = nextList;
      }
    }

    this.pendingJokerChoices = [];
    return resolved;
  }

  /**
   * Resuelve la oferta de habilidad personal pendiente (equipar, reemplazar o omitir)
   */
  resolveAbilityOffer(playerId, abilityId = null, replaceId = null) {
    if (!this.pendingAbilityOffer || this.pendingAbilityOffer.playerId !== playerId) {
      return { ok: false, reason: 'no_pending_offer' };
    }

    if (!abilityId) {
      this.pendingAbilityOffer = null;
      return { ok: true, skipped: true };
    }

    const result = this.abilitiesEngine.equipAbility(playerId, abilityId, replaceId);
    if (result.ok) {
      this.pendingAbilityOffer = null;
    }
    return result;
  }

  /**
   * Notifica fin de turno de `playerId` para recargas de habilidades (D-06) y vuelta de mesa (D-05)
   */
  onTurnCompleted(playerId, isNewRound = false, playerCount = 1, rng = Math.random) {
    this.abilitiesEngine.completePlayerTurn(playerId);
    if (isNewRound) {
      this.modifierState = startNewRoundModifierState(this.modifierState, playerCount, rng);
    }
  }

  /**
   * Extrae la siguiente carta del mazo.
   * Retorna null si no quedan cartas.
   */
  drawCard({
    activePlayerId = 'Jugador 1',
    nextPlayerId = null,
    currentTurnIndex = 0,
    hasOtherEligiblePlayer = true,
    rng = Math.random,
  } = {}) {
    if (this.deck.length === 0) {
      return null;
    }

    const card = this.deck.pop();

    // Caso 1: Carta extra de Habilidad (D-06)
    if (card.isAbilityCard) {
      const choices = this.abilitiesEngine.rollOffer(activePlayerId, 3, rng);
      this.pendingAbilityOffer = {
        playerId: activePlayerId,
        choices,
        ronUsed: false,
      };
      card.abilityChoices = choices.map((c) => ({ ...c }));
    }

    // Caso 2: Rey (1 al 3 activa elección de 1 de 3 Jokers; 4.º termina la partida)
    if (card.isKing) {
      this.kingsDrawn += 1;
      card.kingNumber = this.kingsDrawn;
      card.isFourthKing = this.kingsDrawn === 4;

      if (card.isFourthKing) {
        card.rule.title = card.rule.fourthKingTitle;
        card.rule.description = card.rule.fourthKingDescription;
        this.pendingJokerChoices = [];
      } else {
        this.pendingJokerChoices = this.getJokerCandidates(3, rng);
        card.jokerChoices = this.pendingJokerChoices.map((j) => ({ ...j }));
      }
    }

    // Caso 3: Conexión con minijuegos.json para cartas 5, 6 y 9
    const minigamePrompt = this.drawMinigamePrompt(card.value);
    if (minigamePrompt) {
      card.minigamePrompt = minigamePrompt;
    }

    // Caso 4: Evaluación de Jokers de mesa (D-05) y luego efectos de habilidades activas sobre el jugador
    const virtualBase = card.rule?.virtualBase || 0;
    if (virtualBase > 0) {
      const modResult = resolveTableModifiers({
        base: virtualBase,
        activeJokerIds: this.activeJokers.map((j) => j.id),
        modifierState: this.modifierState,
        currentTurnIndex,
        hasOtherEligiblePlayer,
        rng,
      });
      this.modifierState = modResult.nextModifierState;

      // Aplicar efectos de habilidades que afecten al jugador en turno (después de los Jokers)
      const activeAbilityEffects = this.abilitiesEngine.getActiveEffectsForPlayer(activePlayerId);
      let finalHolderSorbos = modResult.holderTotal;
      for (const eff of activeAbilityEffects) {
        if (eff.id === 'P11' && eff.multiplier) {
          finalHolderSorbos = Math.min(12, finalHolderSorbos * eff.multiplier);
        } else if (eff.id === 'P07' && eff.extraSorbos) {
          finalHolderSorbos = Math.min(12, finalHolderSorbos + eff.extraSorbos);
        }
      }

      const penalties = { [activePlayerId]: finalHolderSorbos };
      if (modResult.nextPlayerTotal > 0 && nextPlayerId && nextPlayerId !== activePlayerId) {
        penalties[nextPlayerId] = modResult.nextPlayerTotal;
      }

      card.virtualEvent = {
        base: virtualBase,
        penalties,
        modifierBreakdown: modResult,
        activeAbilityEffects,
        activationsCount: 0,
        log: [],
      };
    }

    this.discards.push(card);

    return {
      ...card,
      cardsRemaining: this.deck.length,
      discardsCount: this.discards.length,
      kingsDrawn: this.kingsDrawn,
      kingsRemaining: this.totalKings - this.kingsDrawn,
      cupLevel: Math.min(100, Math.round((this.kingsDrawn / this.totalKings) * 100)),
      isGameOver: this.kingsDrawn >= 4,
    };
  }

  /**
   * Estadísticas actuales de la partida
   */
  getStats() {
    const totalCards = 52 + this.abilityCardsCount;
    const abilityCardsRemaining = this.deck.filter((c) => c.isAbilityCard).length;
    return {
      totalCards,
      traditionalCards: 52,
      abilityCardsTotal: this.abilityCardsCount,
      abilityCardsRemaining,
      remaining: this.deck.length,
      discards: this.discards.length,
      kingsDrawn: this.kingsDrawn,
      kingsRemaining: Math.max(0, this.totalKings - this.kingsDrawn),
      cupLevel: Math.min(100, Math.round((this.kingsDrawn / this.totalKings) * 100)),
      isGameOver: this.kingsDrawn >= 4,
      activeJokersCount: this.activeJokers.length,
      pendingJokerSelection: this.pendingJokerChoices.length > 0,
      pendingAbilityOffer: Boolean(this.pendingAbilityOffer),
    };
  }

  /**
   * Exporta el estado completo (mazo, Jokers D-05, Habilidades D-06 y minijuegos usados)
   */
  serialize() {
    return {
      abilityCardsCount: this.abilityCardsCount,
      deck: this.deck.map((c) => c.id),
      discards: this.discards.map((c) => c.id),
      kingsDrawn: this.kingsDrawn,
      activeJokers: this.activeJokers.map((j) => ({
        id: j.id,
        kingNumber: j.kingNumber ?? null,
        chosenBy: j.chosenBy ?? null,
      })),
      pendingJokerChoices: this.pendingJokerChoices.map((j) => j.id),
      pendingAbilityOffer: this.pendingAbilityOffer
        ? {
            playerId: this.pendingAbilityOffer.playerId,
            ronUsed: Boolean(this.pendingAbilityOffer.ronUsed),
            choices: this.pendingAbilityOffer.choices.map((c) => c.id),
          }
        : null,
      usedMinigameIds: [...this.usedMinigameIds],
      modifierState: { ...this.modifierState },
      abilities: this.abilitiesEngine.serialize(),
    };
  }

  /**
   * Restaura el mazo desde un snapshot serializado sin rebarajar ni repetir cartas
   */
  restore(snapshot) {
    if (!snapshot || typeof snapshot !== 'object') return false;
    if (!Array.isArray(snapshot.deck) && !Array.isArray(snapshot.discards)) return false;

    const abilityCount = Number.isInteger(snapshot.abilityCardsCount)
      ? Math.max(0, snapshot.abilityCardsCount)
      : 0;
    this.abilityCardsCount = abilityCount;

    const catalog = new Map();
    for (const suit of SUITS) {
      for (const val of VALUES) {
        const rule = CARD_RULES[val];
        const id = `${val}-${suit.id}`;
        catalog.set(id, {
          id,
          value: val,
          suit,
          isKing: val === 'K',
          isAbilityCard: false,
          rule: { ...rule },
        });
      }
    }
    for (let i = 1; i <= Math.max(abilityCount, DEFAULT_ABILITY_CARDS_COUNT); i++) {
      const id = `ABILITY-${i}`;
      catalog.set(id, {
        id,
        value: '⚡',
        suit: ABILITY_SUIT,
        isKing: false,
        isAbilityCard: true,
        rule: { ...ABILITY_CARD_RULE },
      });
    }

    const seen = new Set();
    const restoredDiscards = [];
    let kingsCount = 0;

    for (const id of snapshot.discards || []) {
      if (!seen.has(id) && catalog.has(id)) {
        seen.add(id);
        const card = { ...catalog.get(id), rule: { ...catalog.get(id).rule } };
        if (card.isKing) {
          kingsCount += 1;
          card.kingNumber = kingsCount;
          card.isFourthKing = kingsCount === 4;
          if (card.isFourthKing) {
            card.rule.title = card.rule.fourthKingTitle;
            card.rule.description = card.rule.fourthKingDescription;
          }
        }
        restoredDiscards.push(card);
      }
    }

    const restoredDeck = [];
    for (const id of snapshot.deck || []) {
      if (!seen.has(id) && catalog.has(id)) {
        seen.add(id);
        restoredDeck.push({ ...catalog.get(id), rule: { ...catalog.get(id).rule } });
      }
    }

    this.discards = restoredDiscards;
    this.deck = restoredDeck;
    this.kingsDrawn = Number.isInteger(snapshot.kingsDrawn)
      ? Math.max(kingsCount, Math.min(this.totalKings, snapshot.kingsDrawn))
      : kingsCount;

    // Restaurar Jokers activos (migrando IDs antiguos joker_* -> K01..K05 si existieran)
    const restoredActiveJokers = [];
    const seenJokers = new Set();
    if (Array.isArray(snapshot.activeJokers)) {
      for (const item of snapshot.activeJokers) {
        const rawId = typeof item === 'string' ? item : item?.id;
        const id = LEGACY_JOKER_ID_MAP[rawId] || rawId;
        if (id && !seenJokers.has(id) && TABLE_JOKER_BY_ID.has(id)) {
          seenJokers.add(id);
          restoredActiveJokers.push({
            ...TABLE_JOKER_BY_ID.get(id),
            kingNumber: typeof item === 'object' ? item.kingNumber ?? null : null,
            chosenBy: typeof item === 'object' ? item.chosenBy ?? null : null,
          });
        }
      }
    }
    this.activeJokers = restoredActiveJokers.slice(0, MAX_ACTIVE_TABLE_JOKERS);

    // Restaurar selección pendiente de Joker
    const restoredPending = [];
    if (Array.isArray(snapshot.pendingJokerChoices) && this.kingsDrawn < 4) {
      for (const item of snapshot.pendingJokerChoices) {
        const rawId = typeof item === 'string' ? item : item?.id;
        const id = LEGACY_JOKER_ID_MAP[rawId] || rawId;
        if (id && TABLE_JOKER_BY_ID.has(id) && !seenJokers.has(id)) {
          restoredPending.push({ ...TABLE_JOKER_BY_ID.get(id) });
        }
      }
    }
    this.pendingJokerChoices = restoredPending;

    // Restaurar oferta pendiente de Habilidad
    if (
      snapshot.pendingAbilityOffer &&
      typeof snapshot.pendingAbilityOffer === 'object' &&
      Array.isArray(snapshot.pendingAbilityOffer.choices)
    ) {
      const choices = snapshot.pendingAbilityOffer.choices
        .map((id) => PERSONAL_ABILITY_BY_ID.get(id))
        .filter(Boolean)
        .map((a) => ({ ...a }));
      this.pendingAbilityOffer =
        choices.length > 0
          ? {
              playerId: snapshot.pendingAbilityOffer.playerId || 'Jugador 1',
              ronUsed: Boolean(snapshot.pendingAbilityOffer.ronUsed),
              choices,
            }
          : null;
    } else {
      this.pendingAbilityOffer = null;
    }

    this.usedMinigameIds = Array.isArray(snapshot.usedMinigameIds)
      ? snapshot.usedMinigameIds.filter((id) => Number.isInteger(id))
      : [];

    this.modifierState =
      snapshot.modifierState && typeof snapshot.modifierState === 'object'
        ? { ...createInitialTableModifierState(), ...snapshot.modifierState }
        : createInitialTableModifierState();

    if (snapshot.abilities) {
      this.abilitiesEngine.restore(snapshot.abilities);
    } else {
      this.abilitiesEngine.reset();
    }

    return true;
  }
}

export const cuartoReyDeck = new CuartoReyDeckManager();
