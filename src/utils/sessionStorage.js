/**
 * Capa de persistencia versionada para Dando Jugo Web (DJ-12)
 *
 * Separa claramente:
 * 1. Mesa y preferencias (`dando_jugo_table_v1`): persisten entre partidas y mantienen
 *    compatibilidad hacia atrás con las claves legacy del prototipo.
 * 2. Sesión activa (`dando_jugo_session_v1`): guarda pantalla, turno, carta abierta,
 *    mazos/descartes y estado interno de los juegos secundarios. Se limpia al reiniciar
 *    o terminar partida sin afectar la mesa ni las preferencias.
 */

import { sanitizePalette } from './palette.js';
import {
  DEFAULT_ROULETTE_ROUNDS,
  DEFAULT_TRIVIA_FUSE_CONFIG,
  minimumPlayersForGame,
  normalizeRouletteRounds,
  normalizeTriviaFuseConfig,
} from './gameLifecycle.js';

export const STORAGE_VERSION = 1;
export const TABLE_STORAGE_KEY = 'dando_jugo_table_v1';
export const SESSION_STORAGE_KEY = 'dando_jugo_session_v1';

export const LEGACY_KEYS = {
  players: 'dando_jugo_players',
  mode: 'dando_jugo_mode',
  theme: 'dando_jugo_theme',
  volume: 'dando_jugo_volume',
  wheelSound: 'dando_jugo_wheelsound',
  wakeLock: 'dando_jugo_wakelock',
};

export const VALID_SCREENS = [
  'players',
  'menu',
  'game',
  'freemode',
  'other_games',
  'cuarto_rey',
  'verdad_reto',
  'caballos',
  'apuestas',
  'trivia_bomba',
];

export const VALID_MODES = ['vasito', 'caja', 'chimbombo', 'camion'];

export const VALID_FREE_PLAY_TYPES = [
  'trivia',
  'chupistica',
  'nunca',
  'probable',
  'versus',
  'reto',
  'jugo',
  'random',
];

export const THEMES = ['light', 'light-2', 'dark', 'dark-2'];

export const DEFAULT_PREFERENCES = {
  mode: 'caja',
  rouletteRounds: DEFAULT_ROULETTE_ROUNDS,
  triviaFuse: { ...DEFAULT_TRIVIA_FUSE_CONFIG },
  theme: 'dark',
  colorAssist: false,
  paletteEnabled: false,
  palette: {},
  volume: 1.0,
  wheelSound: true,
  keepScreenOn: true,
};

// --- Respaldo en memoria y diagnóstico de localStorage (DJ-13) ---

const PROBE_KEY = '__dando_jugo_storage_probe__';
const memoryStore = new Map();
const storageListeners = new Set();

let currentStorageStatus = {
  mode: 'localStorage', // 'localStorage' | 'memory'
  reason: null, // null | 'blocked' | 'quota_exceeded'
};

function isQuotaError(err) {
  if (!err) return false;
  return (
    err.name === 'QuotaExceededError' ||
    err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    err.code === 22 ||
    err.code === 1014
  );
}

function updateStorageStatus(mode, reason = null) {
  if (currentStorageStatus.mode === mode && currentStorageStatus.reason === reason) return;
  currentStorageStatus = { mode, reason };
  for (const listener of storageListeners) {
    try {
      listener(currentStorageStatus);
    } catch {
      // Ignorar errores en listeners de UI
    }
  }
}

export function getStorageStatus() {
  return { ...currentStorageStatus };
}

export function subscribeStorageStatus(listener) {
  if (typeof listener !== 'function') return () => {};
  storageListeners.add(listener);
  return () => {
    storageListeners.delete(listener);
  };
}

/**
 * Comprueba si localStorage está disponible para lectura y escritura.
 * Si está bloqueado o sin cuota, activa el modo en memoria con motivo explícito.
 */
export function probeStorageStatus() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      updateStorageStatus('memory', 'blocked');
      return getStorageStatus();
    }
    window.localStorage.setItem(PROBE_KEY, '1');
    window.localStorage.removeItem(PROBE_KEY);
    updateStorageStatus('localStorage', null);
    return getStorageStatus();
  } catch (err) {
    const reason = isQuotaError(err) ? 'quota_exceeded' : 'blocked';
    updateStorageStatus('memory', reason);
    return getStorageStatus();
  }
}

export function resetMemoryStoreForTests() {
  memoryStore.clear();
  currentStorageStatus = { mode: 'localStorage', reason: null };
}

function safeGetItem(key) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const val = window.localStorage.getItem(key);
      if (val !== null) return val;
    } else {
      updateStorageStatus('memory', 'blocked');
    }
  } catch (err) {
    console.warn(`[sessionStorage] No se pudo leer "${key}", usando memoria:`, err);
    updateStorageStatus('memory', isQuotaError(err) ? 'quota_exceeded' : 'blocked');
  }
  return memoryStore.has(key) ? memoryStore.get(key) : null;
}

function safeSetItem(key, value) {
  const serialized = String(value);
  memoryStore.set(key, serialized);
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      updateStorageStatus('memory', 'blocked');
      return false;
    }
    window.localStorage.setItem(key, serialized);
    return true;
  } catch (err) {
    console.warn(`[sessionStorage] No se pudo guardar "${key}", continuando en memoria:`, err);
    updateStorageStatus('memory', isQuotaError(err) ? 'quota_exceeded' : 'blocked');
    return false;
  }
}

function safeRemoveItem(key) {
  memoryStore.delete(key);
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      updateStorageStatus('memory', 'blocked');
      return false;
    }
    window.localStorage.removeItem(key);
    return true;
  } catch (err) {
    console.warn(`[sessionStorage] No se pudo eliminar "${key}" de localStorage:`, err);
    updateStorageStatus('memory', isQuotaError(err) ? 'quota_exceeded' : 'blocked');
    return false;
  }
}

// --- Normalización y validación de Mesa y Preferencias ---

function sanitizePlayers(rawPlayers) {
  if (!Array.isArray(rawPlayers)) return [];
  return rawPlayers
    .filter((p) => p && typeof p === 'object' && typeof p.name === 'string' && p.name.trim().length > 0)
    .map((p, idx) => ({
      id: typeof p.id === 'string' || typeof p.id === 'number' ? String(p.id) : `player_${idx + 1}`,
      name: p.name.trim(),
      animal: typeof p.animal === 'string' && p.animal.trim() ? p.animal : 'perro',
    }));
}

function sanitizePreferences(rawPrefs = {}) {
  const mode = VALID_MODES.includes(rawPrefs.mode) ? rawPrefs.mode : DEFAULT_PREFERENCES.mode;
  const rouletteRounds = normalizeRouletteRounds(rawPrefs.rouletteRounds);
  const triviaFuse = normalizeTriviaFuseConfig(rawPrefs.triviaFuse);
  const theme = THEMES.includes(rawPrefs.theme) ? rawPrefs.theme : DEFAULT_PREFERENCES.theme;
  const colorAssist = rawPrefs.colorAssist === true;
  const parsedVol = typeof rawPrefs.volume === 'number' ? rawPrefs.volume : parseFloat(rawPrefs.volume);
  const volume = Number.isFinite(parsedVol) ? Math.max(0, Math.min(1, parsedVol)) : DEFAULT_PREFERENCES.volume;
  const wheelSound = typeof rawPrefs.wheelSound === 'boolean' ? rawPrefs.wheelSound : DEFAULT_PREFERENCES.wheelSound;
  const keepScreenOn = typeof rawPrefs.keepScreenOn === 'boolean' ? rawPrefs.keepScreenOn : DEFAULT_PREFERENCES.keepScreenOn;

  return {
    mode, rouletteRounds, triviaFuse, theme, colorAssist, volume, wheelSound, keepScreenOn,
    paletteEnabled: rawPrefs.paletteEnabled === true,
    palette: sanitizePalette(rawPrefs.palette),
  };
}

function readLegacyTableState() {
  let players = [];
  let hasAnyLegacy = false;

  const rawPlayers = safeGetItem(LEGACY_KEYS.players);
  if (rawPlayers !== null) {
    hasAnyLegacy = true;
    try {
      players = sanitizePlayers(JSON.parse(rawPlayers));
    } catch {
      players = [];
    }
  }

  const rawMode = safeGetItem(LEGACY_KEYS.mode);
  const rawTheme = safeGetItem(LEGACY_KEYS.theme);
  const rawVolume = safeGetItem(LEGACY_KEYS.volume);
  const rawWheelSound = safeGetItem(LEGACY_KEYS.wheelSound);
  const rawWakeLock = safeGetItem(LEGACY_KEYS.wakeLock);

  if (
    rawMode !== null ||
    rawTheme !== null ||
    rawVolume !== null ||
    rawWheelSound !== null ||
    rawWakeLock !== null
  ) {
    hasAnyLegacy = true;
  }

  const preferences = sanitizePreferences({
    mode: rawMode || DEFAULT_PREFERENCES.mode,
    theme: rawTheme === 'light' ? 'light' : 'dark',
    volume: rawVolume !== null ? parseFloat(rawVolume) : DEFAULT_PREFERENCES.volume,
    wheelSound: rawWheelSound !== 'false',
    keepScreenOn: rawWakeLock !== 'false',
  });

  return { players, preferences, hasAnyLegacy };
}

/**
 * Carga la mesa (jugadores) y preferencias.
 * Si no existe `dando_jugo_table_v1`, migra automáticamente desde las claves legacy.
 */
export function loadTableState() {
  probeStorageStatus();
  const raw = safeGetItem(TABLE_STORAGE_KEY);

  if (raw === null) {
    const legacy = readLegacyTableState();
    const state = {
      version: STORAGE_VERSION,
      updatedAt: Date.now(),
      players: legacy.players,
      preferences: legacy.preferences,
    };
    if (legacy.hasAnyLegacy) {
      safeSetItem(TABLE_STORAGE_KEY, JSON.stringify(state));
    }
    return {
      players: state.players,
      preferences: state.preferences,
      migratedFromLegacy: legacy.hasAnyLegacy,
      tableWarning: null,
    };
  }

  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const players = sanitizePlayers(parsed.players);
      const preferences = sanitizePreferences(parsed.preferences || {});
      return {
        players,
        preferences,
        migratedFromLegacy: false,
        tableWarning: null,
      };
    }
  } catch (err) {
    console.warn('[sessionStorage] Error leyendo tabla v1, recurriendo a respaldo legacy:', err);
  }

  // Fallback seguro a claves legacy si tabla v1 estuviera dañada (con aviso explicativo)
  const legacy = readLegacyTableState();
  return {
    players: legacy.players,
    preferences: legacy.preferences,
    migratedFromLegacy: false,
    tableWarning: legacy.hasAnyLegacy
      ? 'Se detectaron datos dañados en la mesa guardada; se recuperaron tus jugadores y preferencias desde el respaldo anterior.'
      : 'Se detectaron datos dañados en la mesa guardada; se inició con valores limpios para que puedas jugar sin errores.',
  };
}

/**
 * Guarda mesa y preferencias en `dando_jugo_table_v1` y mantiene espejo en claves legacy
 * para conservar retrocompatibilidad con datos previos del prototipo.
 */
export function saveTableState({ players, preferences }) {
  const cleanPlayers = sanitizePlayers(players);
  const cleanPrefs = sanitizePreferences(preferences);

  const payload = {
    version: STORAGE_VERSION,
    updatedAt: Date.now(),
    players: cleanPlayers,
    preferences: cleanPrefs,
  };

  safeSetItem(TABLE_STORAGE_KEY, JSON.stringify(payload));

  // Escritura espejo en claves legacy
  safeSetItem(LEGACY_KEYS.players, JSON.stringify(cleanPlayers));
  safeSetItem(LEGACY_KEYS.mode, cleanPrefs.mode);
  safeSetItem(LEGACY_KEYS.theme, cleanPrefs.theme.startsWith('light') ? 'light' : 'dark');
  safeSetItem(LEGACY_KEYS.volume, String(cleanPrefs.volume));
  safeSetItem(LEGACY_KEYS.wheelSound, cleanPrefs.wheelSound ? 'true' : 'false');
  safeSetItem(LEGACY_KEYS.wakeLock, cleanPrefs.keepScreenOn ? 'true' : 'false');

  return payload;
}

// --- Validación y normalización de Sesión Activa ---

export const PLAYABLE_SCREENS = [
  'game',
  'freemode',
  'cuarto_rey',
  'verdad_reto',
  'caballos',
  'apuestas',
  'trivia_bomba',
];

function sanitizeRouletteProgress(rawProgress) {
  if (!rawProgress || typeof rawProgress !== 'object' || Array.isArray(rawProgress)) {
    return null;
  }
  const totalRounds = normalizeRouletteRounds(rawProgress.totalRounds);
  const currentRound =
    Number.isInteger(rawProgress.currentRound) && rawProgress.currentRound >= 1
      ? Math.min(totalRounds, rawProgress.currentRound)
      : 1;
  const turnsInRound =
    Number.isInteger(rawProgress.turnsInRound) && rawProgress.turnsInRound >= 0
      ? rawProgress.turnsInRound
      : 0;
  const totalTurnsCompleted =
    Number.isInteger(rawProgress.totalTurnsCompleted) && rawProgress.totalTurnsCompleted >= 0
      ? rawProgress.totalTurnsCompleted
      : 0;

  return { totalRounds, currentRound, turnsInRound, totalTurnsCompleted };
}

function createEmptySession(defaultScreen = 'menu') {
  return {
    version: STORAGE_VERSION,
    updatedAt: Date.now(),
    screen: defaultScreen,
    lastGameScreen: PLAYABLE_SCREENS.includes(defaultScreen) ? defaultScreen : null,
    currentPlayerIndex: 0,
    selectedFreePlayType: null,
    currentCard: null,
    penaltyModal: {
      isOpen: false,
      result: null,
      retoDetalle: null,
    },
    rouletteProgress: null,
    decks: null,
    games: {},
  };
}

function validateCardPayload(rawCurrentCard) {
  if (rawCurrentCard === null || rawCurrentCard === undefined) {
    return { valid: true, value: null };
  }
  if (typeof rawCurrentCard !== 'object') {
    return { valid: false, reason: 'El formato de la carta abierta es inválido.' };
  }

  const cardObj = rawCurrentCard.card && typeof rawCurrentCard.card === 'object'
    ? rawCurrentCard.card
    : rawCurrentCard;

  if (!cardObj.categoriaJuego || typeof cardObj.categoriaJuego !== 'string') {
    return { valid: false, reason: 'La carta abierta no tiene una categoría válida.' };
  }

  const rawModal = rawCurrentCard.modalState && typeof rawCurrentCard.modalState === 'object'
    ? rawCurrentCard.modalState
    : {};

  const rawTimer = rawModal.timer && typeof rawModal.timer === 'object' ? rawModal.timer : null;
  const sanitizedTimer = rawTimer
    ? {
        showTimer: Boolean(rawTimer.showTimer),
        timerSeconds: Number.isFinite(rawTimer.timerSeconds) ? Math.max(0, Math.floor(rawTimer.timerSeconds)) : 30,
        totalDuration: Number.isFinite(rawTimer.totalDuration) ? Math.max(1, Math.floor(rawTimer.totalDuration)) : 30,
        isTimerFinished: Boolean(rawTimer.isTimerFinished),
        // Al recargar siempre se restaura en pausa
        pausedByReload: Boolean(rawTimer.wasRunning || rawTimer.pausedByReload),
      }
    : null;

  return {
    valid: true,
    value: {
      card: cardObj,
      modalState: {
        revealedTrivia: Boolean(rawModal.revealedTrivia),
        selectedOption: typeof rawModal.selectedOption === 'string' ? rawModal.selectedOption : null,
        triviaStatus: ['correct', 'wrong'].includes(rawModal.triviaStatus) ? rawModal.triviaStatus : null,
        timer: sanitizedTimer,
      },
    },
  };
}

function validatePenaltyModal(rawPenalty) {
  if (!rawPenalty || typeof rawPenalty !== 'object') {
    return { isOpen: false, result: null, retoDetalle: null };
  }
  const isOpen = Boolean(rawPenalty.isOpen);
  const result =
    rawPenalty.result && typeof rawPenalty.result === 'object' && typeof rawPenalty.result.id === 'string'
      ? rawPenalty.result
      : null;
  const retoDetalle =
    rawPenalty.retoDetalle && typeof rawPenalty.retoDetalle === 'object'
      ? rawPenalty.retoDetalle
      : null;

  return { isOpen, result, retoDetalle };
}

/**
 * Carga y valida `dando_jugo_session_v1`.
 * IMPORTANTE: Si encuentra una versión incompatible o datos corruptos/inválidos,
 * NO los borra en silencio ni lanza excepción; retorna `status: 'incompatible'`
 * con el detalle y una propuesta de recuperación parcial para mostrar al usuario.
 */
export function loadSessionState(players = []) {
  const raw = safeGetItem(SESSION_STORAGE_KEY);
  if (raw === null) {
    return { status: 'empty', session: null, issue: null };
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return {
      status: 'incompatible',
      session: null,
      issue: {
        code: 'CORRUPTED_JSON',
        foundVersion: null,
        expectedVersion: STORAGE_VERSION,
        title: 'Sesión guardada dañada',
        message: 'Se encontró una sesión anterior, pero sus datos están incompletos o dañados y no se pudieron leer.',
        details: [
          'El JSON de la sesión guardada no es válido.',
          'Tu mesa de jugadores y tus preferencias se conservan intactas.',
        ],
        canRecoverPartial: false,
        recoverableSession: null,
      },
    };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      status: 'incompatible',
      session: null,
      issue: {
        code: 'INVALID_STRUCTURE',
        foundVersion: null,
        expectedVersion: STORAGE_VERSION,
        title: 'Formato de sesión no reconocido',
        message: 'La sesión guardada no tiene una estructura válida para esta versión de Dando Jugo.',
        details: [
          'Se esperaba un objeto de sesión con esquema versionado.',
          'Tu mesa de jugadores y preferencias siguen disponibles.',
        ],
        canRecoverPartial: false,
        recoverableSession: null,
      },
    };
  }

  const defaultScreen = players.length > 0 ? 'menu' : 'players';
  const savedGame = PLAYABLE_SCREENS.includes(parsed.screen) ? parsed.screen : parsed.lastGameScreen;
  const minimumPlayers = PLAYABLE_SCREENS.includes(savedGame) ? minimumPlayersForGame(savedGame) : 1;
  const details = [];
  let issueCode = null;

  // 1. Validar versión
  if (parsed.version !== STORAGE_VERSION) {
    issueCode = 'UNSUPPORTED_VERSION';
    details.push(
      `Versión encontrada: ${parsed.version ?? 'sin versión'} (esta app usa versión ${STORAGE_VERSION}).`
    );
  }

  // 2. Validar pantalla
  let safeScreen = defaultScreen;
  if (typeof parsed.screen === 'string' && VALID_SCREENS.includes(parsed.screen)) {
    if (players.length < minimumPlayers && parsed.screen !== 'players') {
      details.push('La sesión apuntaba a una partida activa, pero no hay suficientes jugadores en la mesa.');
      safeScreen = 'players';
      if (!issueCode) issueCode = 'INVALID_REFERENCES';
    } else {
      safeScreen = parsed.screen;
    }
  } else if (parsed.screen !== undefined) {
    details.push(`La pantalla guardada ("${String(parsed.screen)}") ya no existe en esta versión.`);
    if (!issueCode) issueCode = 'INVALID_REFERENCES';
  }

  // 3. Validar turno / currentPlayerIndex
  let safePlayerIndex = 0;
  if (typeof parsed.currentPlayerIndex === 'number' && Number.isInteger(parsed.currentPlayerIndex) && parsed.currentPlayerIndex >= 0) {
    if (players.length > 0 && parsed.currentPlayerIndex >= players.length) {
      details.push('El turno guardado apunta a un jugador que ya no está en la mesa; se ajustará al primer jugador.');
      safePlayerIndex = 0;
      if (!issueCode) issueCode = 'INVALID_REFERENCES';
    } else {
      safePlayerIndex = parsed.currentPlayerIndex;
    }
  } else if (parsed.currentPlayerIndex !== undefined) {
    details.push('El índice de turno guardado no es válido; se ajustará al primer jugador.');
    if (!issueCode) issueCode = 'INVALID_REFERENCES';
  }

  // 4. Validar categoría A la Carta
  let safeFreePlayType = null;
  if (parsed.selectedFreePlayType === null || parsed.selectedFreePlayType === undefined) {
    safeFreePlayType = null;
  } else if (VALID_FREE_PLAY_TYPES.includes(parsed.selectedFreePlayType)) {
    safeFreePlayType = parsed.selectedFreePlayType;
  } else {
    details.push(`La categoría guardada ("${String(parsed.selectedFreePlayType)}") ya no existe.`);
    if (!issueCode) issueCode = 'INVALID_REFERENCES';
  }

  // 5. Validar carta abierta
  const cardValidation = validateCardPayload(parsed.currentCard);
  let safeCurrentCard = null;
  if (cardValidation.valid) {
    safeCurrentCard = cardValidation.value;
  } else {
    details.push(cardValidation.reason);
    if (!issueCode) issueCode = 'INVALID_REFERENCES';
  }

  // 6. Validar modal de castigo, progreso de rondas, mazos y sub-juegos
  const safePenaltyModal = validatePenaltyModal(parsed.penaltyModal);
  const safeRouletteProgress = sanitizeRouletteProgress(parsed.rouletteProgress);
  const safeDecks = parsed.decks && typeof parsed.decks === 'object' ? parsed.decks : null;
  const safeGames = parsed.games && typeof parsed.games === 'object' && !Array.isArray(parsed.games)
    ? parsed.games
    : {};

  const safeLastGameScreen = PLAYABLE_SCREENS.includes(parsed.lastGameScreen)
    ? parsed.lastGameScreen
    : PLAYABLE_SCREENS.includes(safeScreen)
    ? safeScreen
    : null;

  const normalizedSession = {
    version: STORAGE_VERSION,
    updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
    screen: safeScreen,
    lastGameScreen: safeLastGameScreen,
    currentPlayerIndex: safePlayerIndex,
    selectedFreePlayType: safeFreePlayType,
    currentCard: safeCurrentCard,
    penaltyModal: safePenaltyModal,
    rouletteProgress: safeRouletteProgress,
    decks: safeDecks,
    games: safeGames,
  };

  if (issueCode) {
    const canRecoverPartial =
      issueCode === 'INVALID_REFERENCES' ||
      (issueCode === 'UNSUPPORTED_VERSION' &&
        (VALID_SCREENS.includes(parsed.screen) || safeDecks !== null || Object.keys(safeGames).length > 0));

    return {
      status: 'incompatible',
      session: null,
      issue: {
        code: issueCode,
        foundVersion: parsed.version ?? null,
        expectedVersion: STORAGE_VERSION,
        title:
          issueCode === 'UNSUPPORTED_VERSION'
            ? 'Sesión de una versión incompatible'
            : 'Referencias desactualizadas en la sesión',
        message:
          issueCode === 'UNSUPPORTED_VERSION'
            ? 'Encontramos una partida guardada con una versión diferente del formato de sesión. No la borramos automáticamente para que decidas cómo continuar.'
            : 'Algunos datos de la sesión guardada ya no coinciden con el estado actual de la mesa o el catálogo.',
        details,
        canRecoverPartial,
        recoverableSession: canRecoverPartial ? normalizedSession : null,
      },
    };
  }

  return {
    status: 'ok',
    session: normalizedSession,
    issue: null,
  };
}

/**
 * Guarda la sesión activa en `dando_jugo_session_v1`, haciendo merge no destructivo
 * con los datos de sub-juegos (`games`) ya guardados si no se pasan explícitamente.
 */
export function saveSessionState(partialSession) {
  let existingGames = {};
  let existingDecks = null;

  const raw = safeGetItem(SESSION_STORAGE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.version === STORAGE_VERSION) {
        if (parsed.games && typeof parsed.games === 'object') {
          existingGames = parsed.games;
        }
        if (parsed.decks && typeof parsed.decks === 'object') {
          existingDecks = parsed.decks;
        }
      }
    } catch {
      // Ignorar si no era parseable; se sobrescribe explícitamente al guardar sesión nueva
    }
  }

  const base = createEmptySession(partialSession.screen || 'menu');
  const nextSession = {
    ...base,
    ...partialSession,
    version: STORAGE_VERSION,
    updatedAt: Date.now(),
    decks: partialSession.decks !== undefined ? partialSession.decks : existingDecks,
    games: partialSession.games !== undefined ? partialSession.games : existingGames,
  };

  safeSetItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession));
  return nextSession;
}

/**
 * Lee el estado guardado de un sub-juego específico (ej. 'cuarto_rey', 'trivia_bomba').
 */
export function loadGameSessionSlice(gameKey) {
  const raw = safeGetItem(SESSION_STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === 'object' &&
      parsed.version === STORAGE_VERSION &&
      parsed.games &&
      typeof parsed.games === 'object'
    ) {
      return parsed.games[gameKey] || null;
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Guarda únicamente el estado de un sub-juego específico dentro de `dando_jugo_session_v1`.
 */
export function saveGameSessionSlice(gameKey, gameState) {
  let current = createEmptySession(gameKey);
  const raw = safeGetItem(SESSION_STORAGE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.version === STORAGE_VERSION) {
        current = parsed;
      }
    } catch {
      // Usar base limpia
    }
  }

  const next = {
    ...current,
    version: STORAGE_VERSION,
    updatedAt: Date.now(),
    games: {
      ...(current.games || {}),
      [gameKey]: gameState,
    },
  };

  safeSetItem(SESSION_STORAGE_KEY, JSON.stringify(next));
  return next;
}

/**
 * Limpia únicamente la sesión activa (`dando_jugo_session_v1`).
 * Conserva intactos la mesa (`players`) y las preferencias (`dando_jugo_table_v1`).
 */
export function clearSessionState() {
  return safeRemoveItem(SESSION_STORAGE_KEY);
}
