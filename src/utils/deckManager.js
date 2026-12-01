import triviaData from '../data/trivia.json';
import minijuegosData from '../data/minijuegos.json';
import jugoData from '../data/jugo.json';
import hoja7Data from '../data/hoja7_retos.json';
import variablesData from '../data/variables.json';
import { RETOS_DATA } from './verdadRetoData.js';

// Definición de Modos de Juego y sus multiplicadores/reglas
export const GAME_MODES = [
  {
    id: 'vasito',
    name: 'Vasito de Juguito (250ml)',
    tag: 'Suave x0.5',
    description: 'Todas las variables valen 1 sorbo (excepto retos con tiempo).',
    badgeColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40',
    icon: '🧃'
  },
  {
    id: 'caja',
    name: 'Jugo en Caja (1 Lt)',
    tag: 'Estándar x1',
    description: 'Dificultad recomendada por los creadores (#=1, $=2, %=3, &=4, /=5).',
    badgeColor: 'bg-blue-500/20 text-blue-400 border-blue-500/40',
    icon: '📦'
  },
  {
    id: 'chimbombo',
    name: 'Chimbombo de Jugo (5 Lts)',
    tag: 'Intenso x2',
    description: 'El doble de sufrimiento (sorbos y retos al 200%).',
    badgeColor: 'bg-amber-500/20 text-amber-400 border-amber-500/40',
    icon: '🍶'
  },
  {
    id: 'camion',
    name: 'Camión Jugosero (3 Ton)',
    tag: 'Extremo x4',
    description: 'Para los expertos en el famoso arte del emborrachamiento (sorbos x4).',
    badgeColor: 'bg-red-500/20 text-red-400 border-red-500/40',
    icon: '🚛'
  }
];

// Catálogo de tipos de juegos disponibles para el Modo a la Carta
export const GAME_TYPES = [
  {
    id: 'trivia',
    name: 'Trivia',
    icon: '🧠',
    color: 'from-blue-900/60 to-indigo-950/80',
    borderColor: 'border-blue-500/40 hover:border-blue-400/80',
    description: 'Preguntas con alternativas de cultura, geografía, copete e historia.',
    badge: '100 Preguntas',
  },
  {
    id: 'mimica',
    name: 'Mímica',
    icon: '🎭',
    color: 'from-purple-900/60 to-violet-950/80',
    borderColor: 'border-purple-500/40 hover:border-purple-400/80',
    description: 'Actúa el concepto sin hablar. Si adivinan, ¡tú y esa persona regalan sorbos!',
    badge: '50 Tarjetas',
  },
  {
    id: 'chupistica',
    name: 'Cultura Chupística',
    icon: '🗣️',
    color: 'from-amber-900/60 to-orange-950/80',
    borderColor: 'border-amber-500/40 hover:border-amber-400/80',
    description: '5 segundos por persona para nombrar un objeto del tema y pasar el celular.',
    badge: '50 Tarjetas',
  },
  {
    id: 'nunca',
    name: 'Nunca Nunca',
    icon: '🙈',
    color: 'from-rose-900/60 to-pink-950/80',
    borderColor: 'border-rose-500/40 hover:border-rose-400/80',
    description: 'Confesiones grupales: las personas que hayan realizado el acto, ¡beben!',
    badge: '50 Tarjetas',
  },
  {
    id: 'probable',
    name: '¿Quién es más Probable?',
    icon: '👥',
    color: 'from-cyan-900/60 to-teal-950/80',
    borderColor: 'border-cyan-500/40 hover:border-cyan-400/80',
    description: 'Votación al unísono con el dedo. El que tenga más votos bebe o paga.',
    badge: '50 Tarjetas',
  },
  {
    id: 'versus',
    name: 'Versus',
    icon: '⚔️',
    color: 'from-red-900/60 to-orange-950/80',
    borderColor: 'border-red-500/40 hover:border-red-400/80',
    description: 'Duelo 1 vs 1 contra otro jugador. El ganador regala sorbos.',
    badge: '35 Tarjetas',
  },
  {
    id: 'reto',
    name: 'Retos Grupales',
    icon: '🔥',
    color: 'from-amber-900/60 to-red-950/80',
    borderColor: 'border-amber-600/40 hover:border-amber-500/80',
    description: 'Reglas de trago directo, "Toman Todos" y dinámicas con castigo.',
    badge: '91 Tarjetas',
  },
  {
    id: 'jugo',
    name: 'Jugo & Retos Personales',
    icon: '🍹',
    color: 'from-fuchsia-900/60 to-purple-950/80',
    borderColor: 'border-fuchsia-500/40 hover:border-fuchsia-400/80',
    description: 'Desafíos individuales de fiesta y personajes jugosos.',
    badge: '60 Tarjetas',
  },
  {
    id: 'random',
    name: 'Al Azar (Sorpresa)',
    icon: '🎲',
    color: 'from-amber-950/60 via-stone-900/90 to-amber-950/60',
    borderColor: 'border-amber-500/50 hover:border-amber-400',
    description: 'Saca una tarjeta al azar entre todas las categorías sin girar ruleta.',
    badge: 'Todo el mazo',
  },
];

// Algoritmo Fisher-Yates
function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Reemplazar símbolos dinámicos según el modo de juego
export function resolverTexto(texto, modeId = 'caja') {
  if (!texto) return '';
  const lower = texto.toLowerCase();
  const isTimeRelated = lower.includes('segund') || lower.includes('minut') || lower.includes('tiempo');

  let res = texto;
  for (const [simbolo, baseVal] of Object.entries(variablesData)) {
    let finalVal = baseVal;

    switch (modeId) {
      case 'vasito':
        finalVal = isTimeRelated ? baseVal : 1;
        break;
      case 'caja':
        finalVal = baseVal;
        break;
      case 'chimbombo':
        finalVal = baseVal * 2;
        break;
      case 'camion':
        finalVal = baseVal * 4;
        break;
      default:
        finalVal = baseVal;
    }

    res = res.replaceAll(simbolo, `${finalVal}`);
  }
  return res;
}

// Normalizar títulos y términos de búsqueda (sin tildes, minúsculas, sin signos)
export function normalizeTitle(text) {
  if (!text || typeof text !== 'string') return '';
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[¿?¡!]/g, '')
    .trim();
}

// Resolver dinámicamente la instrucción según el tipo de minijuego
export function resolverInstruccionMinijuego(titulo, modeId = 'caja') {
  if (!titulo) return '¡Sigue la dinámica en grupo!';
  const normalizado = normalizeTitle(titulo);

  let template = '';
  if (normalizado.includes('probable')) {
    template = 'Cuenten hasta 3 y apunten al mismo tiempo. Quien reciba más votos, ¡debe beber o pagar el reto!';
  } else if (normalizado.includes('chupistica')) {
    template = 'Tienes 5 segundos para decir un objeto relacionado con el tema y pasar el teléfono para el lado.';
  } else if (normalizado.includes('mimica')) {
    template = 'Debes recrear el tema dado sin decir ninguna palabra, si alguien adivina, tú y esa persona regalan $ sorbos.';
  } else if (normalizado.includes('nunca')) {
    template = 'Debes leer el enunciado en voz alta y las personas que hayan realizado ese acto, deben tomar.';
  } else if (normalizado.includes('versus')) {
    template = 'Compite con otro jugador, el ganador regala $ sorbos.';
  } else {
    template = 'Cuenten hasta 3 y apunten al mismo tiempo. Quien reciba más votos, ¡debe beber o pagar el reto!';
  }

  const res = resolverTexto(template, modeId);
  return res.replace(/\b1 sorbos\b/g, '1 sorbo');
}

class DeckManager {
  constructor() {
    this.reset();
  }

  _getMainSources() {
    return {
      trivia: triviaData,
      minijuego: minijuegosData,
      jugo: jugoData,
      reto: hoja7Data,
    };
  }

  _getSubSources() {
    return {
      probable: minijuegosData.filter((d) => normalizeTitle(d.titulo).includes('probable')),
      chupistica: minijuegosData.filter((d) => normalizeTitle(d.titulo).includes('chupistica')),
      mimica: minijuegosData.filter((d) => normalizeTitle(d.titulo).includes('mimica')),
      nunca: minijuegosData.filter((d) => normalizeTitle(d.titulo).includes('nunca')),
      versus: minijuegosData.filter((d) => normalizeTitle(d.titulo).includes('versus')),
    };
  }

  reset() {
    const mainSources = this._getMainSources();
    const subSources = this._getSubSources();

    this.decks = {
      trivia: shuffle(mainSources.trivia),
      minijuego: shuffle(mainSources.minijuego),
      jugo: shuffle(mainSources.jugo),
      reto: shuffle(mainSources.reto),
    };

    this.discards = {
      trivia: [],
      minijuego: [],
      jugo: [],
      reto: [],
    };

    // Sub-mazos independientes para selección libre / a la carta (filtrado normalizado tolerante a tildes y variantes)
    this.subDecks = {
      probable: shuffle(subSources.probable),
      chupistica: shuffle(subSources.chupistica),
      mimica: shuffle(subSources.mimica),
      nunca: shuffle(subSources.nunca),
      versus: shuffle(subSources.versus),
    };

    this.subDiscards = {
      probable: [],
      chupistica: [],
      mimica: [],
      nunca: [],
      versus: [],
    };
  }

  /**
   * Exporta el estado actual de mazos y descartes usando solo IDs para persistencia compacta.
   */
  serialize() {
    const mapIds = (group) => {
      const result = {};
      for (const [key, list] of Object.entries(group)) {
        result[key] = Array.isArray(list) ? list.map((card) => card.id) : [];
      }
      return result;
    };

    return {
      decks: mapIds(this.decks),
      discards: mapIds(this.discards),
      subDecks: mapIds(this.subDecks),
      subDiscards: mapIds(this.subDiscards),
    };
  }

  /**
   * Hidrata mazos y descartes desde un snapshot serializado sin rebarajar ni repetir descartes.
   * Si el catálogo tiene cartas nuevas que no estaban en el snapshot, se añaden al fondo del mazo.
   */
  restore(snapshot) {
    if (!snapshot || typeof snapshot !== 'object') return false;

    const hydrateGroup = (sources, savedDecks, savedDiscards) => {
      const nextDecks = {};
      const nextDiscards = {};

      for (const [key, sourceList] of Object.entries(sources)) {
        const byId = new Map(sourceList.map((card) => [card.id, card]));
        const rawDeckIds = savedDecks && Array.isArray(savedDecks[key]) ? savedDecks[key] : null;
        const rawDiscardIds = savedDiscards && Array.isArray(savedDiscards[key]) ? savedDiscards[key] : null;

        if (!rawDeckIds && !rawDiscardIds) {
          nextDecks[key] = shuffle(sourceList);
          nextDiscards[key] = [];
          continue;
        }

        const seen = new Set();
        const hydratedDiscards = [];
        for (const id of rawDiscardIds || []) {
          if (!seen.has(id) && byId.has(id)) {
            seen.add(id);
            hydratedDiscards.push(byId.get(id));
          }
        }

        const hydratedDeck = [];
        for (const id of rawDeckIds || []) {
          if (!seen.has(id) && byId.has(id)) {
            seen.add(id);
            hydratedDeck.push(byId.get(id));
          }
        }

        // Cartas nuevas del catálogo que no estaban ni en mazo ni en descarte van al fondo (sin alterar el tope)
        const unseenCards = [];
        for (const card of sourceList) {
          if (!seen.has(card.id)) {
            unseenCards.push(card);
          }
        }

        nextDecks[key] = unseenCards.length > 0 ? [...shuffle(unseenCards), ...hydratedDeck] : hydratedDeck;
        nextDiscards[key] = hydratedDiscards;
      }

      return { nextDecks, nextDiscards };
    };

    const main = hydrateGroup(this._getMainSources(), snapshot.decks, snapshot.discards);
    const sub = hydrateGroup(this._getSubSources(), snapshot.subDecks, snapshot.subDiscards);

    this.decks = main.nextDecks;
    this.discards = main.nextDiscards;
    this.subDecks = sub.nextDecks;
    this.subDiscards = sub.nextDiscards;

    return true;
  }

  // Extracción tradicional por categoría principal (Ruleta)
  drawCard(category, modeId = 'caja') {
    const key = category.toLowerCase();
    if (!this.decks[key]) {
      console.warn(`Categoría no reconocida: ${category}`);
      return null;
    }

    if (this.decks[key].length === 0) {
      if (this.discards[key].length === 0) return null;
      this.decks[key] = shuffle(this.discards[key]);
      this.discards[key] = [];
    }

    const card = this.decks[key].pop();
    this.discards[key].push(card);

    return {
      ...card,
      categoriaJuego: category,
      descripcionFormateada: resolverTexto(card.descripcion || card.pregunta || '', modeId),
      castigoFormateado: card.castigo ? resolverTexto(card.castigo, modeId) : null,
      instruccionMinijuego: key === 'minijuego'
        ? resolverInstruccionMinijuego(card.titulo, modeId)
        : null,
    };
  }

  // Extracción específica para el "Modo a la Carta" (Sin ruleta)
  drawSpecificCard(typeId, modeId = 'caja') {
    if (typeId === 'trivia') {
      return this.drawCard('trivia', modeId);
    }
    if (typeId === 'reto') {
      return this.drawCard('reto', modeId);
    }
    if (typeId === 'jugo') {
      return this.drawCard('jugo', modeId);
    }
    if (typeId === 'random') {
      const allTypes = ['trivia', 'reto', 'jugo', 'mimica', 'chupistica', 'nunca', 'probable', 'versus'];
      const chosen = allTypes[Math.floor(Math.random() * allTypes.length)];
      return this.drawSpecificCard(chosen, modeId);
    }

    const subKey = typeId.toLowerCase();
    if (!this.subDecks[subKey]) {
      console.warn(`Sub-tipo no reconocido: ${typeId}`);
      return this.drawCard('minijuego', modeId);
    }

    if (this.subDecks[subKey].length === 0) {
      if (this.subDiscards[subKey].length === 0) return null;
      this.subDecks[subKey] = shuffle(this.subDiscards[subKey]);
      this.subDiscards[subKey] = [];
    }

    const card = this.subDecks[subKey].pop();
    this.subDiscards[subKey].push(card);

    return {
      ...card,
      categoriaJuego: 'minijuego',
      descripcionFormateada: resolverTexto(card.descripcion || card.pregunta || '', modeId),
      castigoFormateado: card.castigo ? resolverTexto(card.castigo, modeId) : null,
      instruccionMinijuego: resolverInstruccionMinijuego(card.titulo, modeId),
    };
  }

  // Obtener un reto de acción o penitencia para realizar en la Ruleta del Jugoso (Castigo)
  getRandomReto(modeId = 'caja', targetPlayerName = 'otro jugador') {
    const PASSIVE_PATTERNS = [
      'toman todos',
      'los solteros',
      'el jugador más longevo',
      'cada uno debe beber',
      'regalas',
      'toman los ex',
      'solteros vs en pareja',
      'tributo al anfitrión',
      'la familia',
      'tercera edad',
      'ultra sobrio',
      'a tu salud',
      'suertudo',
      'quien haya llegado primero',
    ];

    const candidates = [];

    // 1. Retos de Desafío Personal (Jugo) — 100% acciones y penitencias
    for (const item of jugoData) {
      if (item.descripcion) {
        candidates.push({
          titulo: item.titulo || 'Reto de Jugo',
          descripcion: resolverTexto(item.descripcion, modeId),
          castigo: item.castigo ? resolverTexto(item.castigo, modeId) : 'Bebe 3 sorbos si no cumples.',
          tipo: 'Desafío Personal',
        });
      }
    }

    // 2. Retos de Acción de Hoja 7 (filtrando reglas pasivas de solo beber)
    for (const item of hoja7Data) {
      const t = (item.titulo || '').toLowerCase();
      const d = (item.descripcion || '').toLowerCase();
      const isPassive = PASSIVE_PATTERNS.some((p) => t.includes(p) || d.startsWith(p));
      if (!isPassive && item.descripcion) {
        candidates.push({
          titulo: item.titulo || 'Reto de Fiesta',
          descripcion: resolverTexto(item.descripcion, modeId),
          castigo: item.castigo ? resolverTexto(item.castigo, modeId) : 'Bebe 3 sorbos si arrugas.',
          tipo: 'Reto Dinámico',
        });
      }
    }

    // 3. Retos de Penitencia en Vivo (Verdad o Reto)
    if (Array.isArray(RETOS_DATA)) {
      for (const item of RETOS_DATA) {
        if (item.nivel === 'clasico' || item.nivel === 'extremo') {
          const text = (item.texto || '').replace(/\{target\}/g, targetPlayerName);
          candidates.push({
            titulo: item.nivel === 'extremo' ? 'Penitencia Extrema' : 'Reto de Actuación',
            descripcion: text,
            castigo: `Bebe ${item.nivel === 'extremo' ? '4' : '2'} sorbos si te niegas a hacerlo.`,
            tipo: 'Penitencia de Mesa',
          });
        }
      }
    }

    if (candidates.length === 0) {
      return {
        titulo: 'Reto de la Casa',
        descripcion: 'Realiza 15 sentadillas mirando a la mesa sin reírte.',
        castigo: 'Bebe 3 sorbos si arrugas.',
        tipo: 'Penitencia',
      };
    }

    const randomIndex = Math.floor(Math.random() * candidates.length);
    return candidates[randomIndex];
  }

  getRandomPenitencia(modeId = 'caja', targetPlayerName = 'otro jugador') {
    return this.getRandomReto(modeId, targetPlayerName);
  }

  /**
   * Rebaraja una categoría o sub-mazo específico desde el catálogo base.
   * Retorna true si se restauraron cartas disponibles.
   */
  resetCategory(categoryOrTypeId) {
    if (!categoryOrTypeId || typeof categoryOrTypeId !== 'string') return false;
    const key = categoryOrTypeId.toLowerCase();

    if (key === 'random') {
      this.reset();
      return this.getAvailableCategories().length > 0;
    }

    const mainSources = this._getMainSources();
    if (mainSources[key]) {
      this.decks[key] = shuffle(Array.isArray(mainSources[key]) ? mainSources[key] : []);
      this.discards[key] = [];
      return this.decks[key].length > 0;
    }

    const subSources = this._getSubSources();
    if (subSources[key]) {
      this.subDecks[key] = shuffle(Array.isArray(subSources[key]) ? subSources[key] : []);
      this.subDiscards[key] = [];
      return this.subDecks[key].length > 0;
    }

    return false;
  }

  /**
   * Lista las categorías/tipos que tienen al menos 1 carta disponible (en mazo o descartes).
   */
  getAvailableCategories(excludeKey = null) {
    const exclude = excludeKey ? excludeKey.toLowerCase() : null;
    const available = [];

    for (const type of GAME_TYPES) {
      if (type.id === 'random' || type.id === exclude) continue;
      const key = type.id.toLowerCase();
      let count = 0;

      if (this.decks[key]) {
        count = (this.decks[key]?.length || 0) + (this.discards[key]?.length || 0);
      } else if (this.subDecks[key]) {
        count = (this.subDecks[key]?.length || 0) + (this.subDiscards[key]?.length || 0);
      }

      if (count > 0) {
        available.push({
          id: type.id,
          name: type.name,
          icon: type.icon,
          count,
        });
      }
    }

    return available;
  }
}

export const deckManager = new DeckManager();
