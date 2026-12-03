/**
 * Motor de Baraja y Reglas del Cuarto Rey (King's Cup)
 * Gestiona el mazo tradicional de 52 cartas, la asignación de dinámicas,
 * los Jokers de habilidades activados por Reyes (1 al 3), la integración con
 * minijuegos (Cultura Chupística, Más Probable y Yo Nunca) y el conteo progresivo
 * de los 4 Reyes (Copa del Káiser).
 */

import minijuegosData from '../data/minijuegos.json';

export const SUITS = [
  { id: 'corazones', name: 'Corazones', symbol: '♥', color: 'red' },
  { id: 'diamantes', name: 'Diamantes', symbol: '♦', color: 'red' },
  { id: 'picas', name: 'Picas', symbol: '♠', color: 'black' },
  { id: 'treboles', name: 'Tréboles', symbol: '♣', color: 'black' },
];

export const CARD_RULES = {
  A: {
    value: 'A',
    label: 'As',
    title: 'Historia Encadenada',
    icon: '📖',
    type: 'grupal',
    badge: 'Toda la mesa',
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
    summary: 'Vierte tu trago al vaso central.',
    description:
      '¡Ha salido un Rey! Debes verter un chorro generoso de tu propio trago en la Copa Central y elegir 1 de 3 Jokers (habilidades activas para la mesa).',
    fourthKingTitle: '¡EL CUARTO REY! 👑💀',
    fourthKingDescription:
      '¡DESTAPASTE EL ÚLTIMO REY! La Copa Central está completa: ¡te debes tomar el vaso al seco ("fondo blanco")!',
  },
};

/**
 * Regla de referencia para los Jokers (habilidades elegidas al destapar los Reyes 1 al 3)
 */
export const JOKER_RULE = {
  value: 'JOKER',
  label: 'Joker',
  title: 'Habilidades de Joker (Reyes 1–3)',
  icon: '🃏',
  badge: 'Poder de Rey',
  summary: 'Eliges 1 de 3 habilidades activas.',
  description:
    'Cada vez que sale un Rey (1.°, 2.° o 3.°), además de verter en la Copa Central, eliges 1 entre 3 Jokers con habilidades o maldiciones que quedan activas en la mesa sin alterar el conteo del mazo ni de Reyes.',
};

/**
 * Pool inicial de Jokers de prueba (habilidades activas en mesa al destapar Reyes 1 al 3)
 */
export const JOKER_POOL = [
  {
    id: 'joker_aplauso',
    title: 'Aplauso de Pie',
    icon: '👏',
    badge: 'Ritual de trago',
    description: 'Al beber, debes pararte y aplaudir.',
  },
  {
    id: 'joker_monosilabos',
    title: 'Sin Monosílabos',
    icon: '🤐',
    badge: 'Prohibición oral',
    description:
      'No puedes hablar palabras con una sílaba ("sí", "no", "el", "la", "que", "tú", etc.).',
  },
  {
    id: 'joker_remate',
    title: 'Remate Prohibido',
    icon: '🗣️',
    badge: 'Frase obligatoria',
    description:
      'Cada vez que hables, debes terminar la frase con "chúpalo" junto al nombre de una persona no presente.',
  },
  {
    id: 'joker_bano',
    title: 'Peaje del Baño',
    icon: '🚽',
    badge: 'Regla de mesa',
    description: 'Cada vez que vayas al baño, debes terminar tu vaso.',
  },
  {
    id: 'joker_sal',
    title: 'Toque Salado',
    icon: '🧂',
    badge: 'Recarga maldita',
    description: 'Cada vez que te sirvas un vaso, debes echarle una pizca de sal.',
  },
];

const JOKER_BY_ID = new Map(JOKER_POOL.map((j) => [j.id, j]));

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
 * Gestor del Mazo de Cuarto Rey
 */
export class CuartoReyDeckManager {
  constructor() {
    this.deck = [];
    this.discards = [];
    this.kingsDrawn = 0;
    this.totalKings = 4;
    this.activeJokers = [];
    this.pendingJokerChoices = [];
    this.usedMinigameIds = [];
    this.reset();
  }

  /**
   * Genera las 52 cartas completas y las baraja
   */
  reset() {
    const cards = [];
    for (const suit of SUITS) {
      for (const val of VALUES) {
        const rule = CARD_RULES[val];
        cards.push({
          id: `${val}-${suit.id}`,
          value: val,
          suit: suit,
          isKing: val === 'K',
          rule: { ...rule },
        });
      }
    }

    this.deck = shuffle(cards);
    this.discards = [];
    this.kingsDrawn = 0;
    this.activeJokers = [];
    this.pendingJokerChoices = [];
    this.usedMinigameIds = [];
  }

  /**
   * Devuelve hasta `count` (3 por defecto) Jokers candidatos que aún no estén activos
   */
  getJokerCandidates(count = 3) {
    const activeIds = new Set(this.activeJokers.map((j) => j.id));
    const available = JOKER_POOL.filter((j) => !activeIds.has(j.id));
    const picked = shuffle(available).slice(0, count);

    if (picked.length < count) {
      const pickedIds = new Set(picked.map((j) => j.id));
      const fallback = shuffle(JOKER_POOL.filter((j) => !pickedIds.has(j.id)));
      picked.push(...fallback.slice(0, count - picked.length));
    }

    return picked.map((j) => ({ ...j }));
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
      // Reciclar solo los IDs de esta categoría si ya se vieron todos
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
   * Resuelve la elección de un Joker tras sacar un Rey (1 al 3)
   * No altera deck, discards ni kingsDrawn.
   */
  selectJoker(jokerId, chosenBy = null) {
    const fromPending = this.pendingJokerChoices.find((j) => j.id === jokerId);
    const baseJoker = fromPending || JOKER_BY_ID.get(jokerId);
    if (!baseJoker) return null;

    const alreadyActive = this.activeJokers.some((j) => j.id === baseJoker.id);
    const resolved = {
      ...baseJoker,
      kingNumber: this.kingsDrawn,
      chosenBy: chosenBy || null,
    };

    if (!alreadyActive) {
      this.activeJokers = [...this.activeJokers, resolved];
    }

    this.pendingJokerChoices = [];
    return resolved;
  }

  /**
   * Extrae la siguiente carta del mazo
   * Retorna null si no quedan cartas
   */
  drawCard() {
    if (this.deck.length === 0) {
      return null;
    }

    const card = this.deck.pop();

    if (card.isKing) {
      this.kingsDrawn += 1;
      card.kingNumber = this.kingsDrawn;
      card.isFourthKing = this.kingsDrawn === 4;

      if (card.isFourthKing) {
        card.rule.title = card.rule.fourthKingTitle;
        card.rule.description = card.rule.fourthKingDescription;
        this.pendingJokerChoices = [];
      } else {
        this.pendingJokerChoices = this.getJokerCandidates(3);
        card.jokerChoices = this.pendingJokerChoices.map((j) => ({ ...j }));
      }
    }

    const minigamePrompt = this.drawMinigamePrompt(card.value);
    if (minigamePrompt) {
      card.minigamePrompt = minigamePrompt;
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
    return {
      totalCards: 52,
      remaining: this.deck.length,
      discards: this.discards.length,
      kingsDrawn: this.kingsDrawn,
      kingsRemaining: Math.max(0, this.totalKings - this.kingsDrawn),
      cupLevel: Math.min(100, Math.round((this.kingsDrawn / this.totalKings) * 100)),
      isGameOver: this.kingsDrawn >= 4,
      activeJokersCount: this.activeJokers.length,
      pendingJokerSelection: this.pendingJokerChoices.length > 0,
    };
  }

  /**
   * Exporta el estado del mazo en formato compacto (solo IDs)
   */
  serialize() {
    return {
      deck: this.deck.map((c) => c.id),
      discards: this.discards.map((c) => c.id),
      kingsDrawn: this.kingsDrawn,
      activeJokers: this.activeJokers.map((j) => ({
        id: j.id,
        kingNumber: j.kingNumber ?? null,
        chosenBy: j.chosenBy ?? null,
      })),
      pendingJokerChoices: this.pendingJokerChoices.map((j) => j.id),
      usedMinigameIds: [...this.usedMinigameIds],
    };
  }

  /**
   * Restaura el mazo desde un snapshot serializado sin rebarajar ni repetir cartas
   */
  restore(snapshot) {
    if (!snapshot || typeof snapshot !== 'object') return false;
    if (!Array.isArray(snapshot.deck) && !Array.isArray(snapshot.discards)) return false;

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
          rule: { ...rule },
        });
      }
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

    // Restaurar Jokers activos (retrocompatible con snapshots antiguos)
    const restoredActiveJokers = [];
    const seenJokers = new Set();
    if (Array.isArray(snapshot.activeJokers)) {
      for (const item of snapshot.activeJokers) {
        const id = typeof item === 'string' ? item : item?.id;
        if (id && !seenJokers.has(id) && JOKER_BY_ID.has(id)) {
          seenJokers.add(id);
          restoredActiveJokers.push({
            ...JOKER_BY_ID.get(id),
            kingNumber: typeof item === 'object' ? item.kingNumber ?? null : null,
            chosenBy: typeof item === 'object' ? item.chosenBy ?? null : null,
          });
        }
      }
    }
    this.activeJokers = restoredActiveJokers;

    // Restaurar selección pendiente de Joker si el jugador recargó antes de elegir
    const restoredPending = [];
    if (Array.isArray(snapshot.pendingJokerChoices) && this.kingsDrawn < 4) {
      for (const item of snapshot.pendingJokerChoices) {
        const id = typeof item === 'string' ? item : item?.id;
        if (id && JOKER_BY_ID.has(id) && !seenJokers.has(id)) {
          restoredPending.push({ ...JOKER_BY_ID.get(id) });
        }
      }
    }
    this.pendingJokerChoices = restoredPending;

    // Restaurar IDs de minijuegos ya usados
    this.usedMinigameIds = Array.isArray(snapshot.usedMinigameIds)
      ? snapshot.usedMinigameIds.filter((id) => Number.isInteger(id))
      : [];

    return true;
  }
}

export const cuartoReyDeck = new CuartoReyDeckManager();
