/**
 * Máquina de estados centralizada para el ciclo de partida y avance de turno (DJ-10).
 *
 * Garantiza:
 * - Transiciones explícitas entre fases (`idle`, `ready`, `spinning`, `card_open`, `penalty_open`, `paused`).
 * - Exclusión mutua estricta entre `CardModal` y `PenaltyWheelModal`.
 * - Inmunidad frente a doble toque rápido o callbacks tardíos mediante `turnId` y guardas de fase.
 */

export const GAME_PHASES = {
  IDLE: 'idle',
  READY: 'ready',
  SPINNING: 'spinning',
  CARD_OPEN: 'card_open',
  PENALTY_OPEN: 'penalty_open',
  PAUSED: 'paused',
};

export const GAME_SCREENS = new Set([
  'game',
  'freemode',
  'other_games',
  'cuarto_rey',
  'verdad_reto',
  'caballos',
  'apuestas',
  'trivia_bomba',
]);

export const PLAYABLE_GAME_SCREENS = new Set([
  'game',
  'freemode',
  'cuarto_rey',
  'verdad_reto',
  'caballos',
  'apuestas',
  'trivia_bomba',
]);

export const SAVED_GAME_LABELS = {
  game: 'Ruleta',
  freemode: 'A la Carta',
  cuarto_rey: 'Cuarto Rey',
  verdad_reto: 'Verdad o Reto',
  caballos: 'Caballos',
  apuestas: 'Apuestas',
  trivia_bomba: 'Trivia Bomba',
};

export const MIN_ROULETTE_ROUNDS = 4;
export const MAX_ROULETTE_ROUNDS = 10;
export const DEFAULT_ROULETTE_ROUNDS = 6;

export const MIN_TRIVIA_FUSE_SECONDS = 15;
export const MAX_TRIVIA_FUSE_SECONDS = 180;
export const DEFAULT_TRIVIA_FUSE_SECONDS = 60;

export const TRIVIA_FUSE_PRESETS = [
  { id: 'corta', label: 'Corta', rangeLabel: '25–45 s', minDuration: 25, maxDuration: 45 },
  { id: 'normal', label: 'Clásica', rangeLabel: '45–80 s', minDuration: 45, maxDuration: 80 },
  { id: 'larga', label: 'Larga', rangeLabel: '80–120 s', minDuration: 80, maxDuration: 120 },
  { id: 'personalizado', label: 'Tiempo fijo', rangeLabel: '15–180 s', minDuration: null, maxDuration: null },
];

export const DEFAULT_TRIVIA_FUSE_CONFIG = {
  preset: 'normal',
  seconds: DEFAULT_TRIVIA_FUSE_SECONDS,
};

export function normalizeRouletteRounds(value) {
  const parsed = typeof value === 'number' ? value : Number.parseInt(value, 10);
  if (!Number.isFinite(parsed)) return DEFAULT_ROULETTE_ROUNDS;
  return Math.max(MIN_ROULETTE_ROUNDS, Math.min(MAX_ROULETTE_ROUNDS, Math.round(parsed)));
}

export function normalizeTriviaFuseConfig(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ...DEFAULT_TRIVIA_FUSE_CONFIG };
  }
  const validPresetIds = new Set(TRIVIA_FUSE_PRESETS.map((item) => item.id));
  const preset = validPresetIds.has(raw.preset) ? raw.preset : DEFAULT_TRIVIA_FUSE_CONFIG.preset;
  const parsedSeconds = typeof raw.seconds === 'number' ? raw.seconds : Number.parseInt(raw.seconds, 10);
  const seconds = Number.isFinite(parsedSeconds)
    ? Math.max(MIN_TRIVIA_FUSE_SECONDS, Math.min(MAX_TRIVIA_FUSE_SECONDS, Math.round(parsedSeconds)))
    : DEFAULT_TRIVIA_FUSE_SECONDS;
  return { preset, seconds };
}

export function resolveTriviaFuseBounds(rawConfig) {
  const config = normalizeTriviaFuseConfig(rawConfig);
  if (config.preset === 'personalizado') {
    return {
      preset: config.preset,
      minDuration: config.seconds,
      maxDuration: config.seconds,
      isFixed: true,
      label: `${config.seconds} segundos`,
    };
  }
  const presetMeta = TRIVIA_FUSE_PRESETS.find((item) => item.id === config.preset) || TRIVIA_FUSE_PRESETS[1];
  return {
    preset: presetMeta.id,
    minDuration: presetMeta.minDuration,
    maxDuration: presetMeta.maxDuration,
    isFixed: false,
    label: `${presetMeta.minDuration} a ${presetMeta.maxDuration} segundos`,
  };
}

export function minimumPlayersForGame(screen) {
  return screen === 'caballos' ? 1 : 2;
}

export function derivePhaseFromState({
  screen,
  lastGameScreen,
  hasActiveSession,
  currentCard,
  showPenaltyModal,
}) {
  const isMainPlayable = screen === 'game' || screen === 'freemode';
  if (isMainPlayable && showPenaltyModal) return GAME_PHASES.PENALTY_OPEN;
  if (isMainPlayable && currentCard) return GAME_PHASES.CARD_OPEN;
  if (PLAYABLE_GAME_SCREENS.has(screen)) return GAME_PHASES.READY;
  if (hasActiveSession && lastGameScreen) return GAME_PHASES.PAUSED;
  return GAME_PHASES.IDLE;
}

export function createInitialLifecycleState({
  screen = 'menu',
  lastGameScreen = null,
  currentPlayerIndex = 0,
  selectedFreePlayType = null,
  currentCard = null,
  cardModalState = null,
  showPenaltyModal = false,
  penaltyModalState = { result: null, retoDetalle: null },
  hasActiveSession = false,
  rouletteTotalRounds = DEFAULT_ROULETTE_ROUNDS,
  rouletteCurrentRound = 1,
  rouletteTurnsInRound = 0,
  rouletteTotalTurnsCompleted = 0,
  rouletteCompleted = false,
} = {}) {
  // Exclusión mutua garantizada al hidratar: si ambos vinieran activos, priorizar penaltyModal
  const safeShowPenalty = Boolean(showPenaltyModal);
  const safeCurrentCard = safeShowPenalty ? null : currentCard || null;
  const safeCardModalState = safeCurrentCard ? cardModalState || null : null;
  const safeTotalRounds = normalizeRouletteRounds(rouletteTotalRounds);
  const safeCurrentRound =
    Number.isInteger(rouletteCurrentRound) && rouletteCurrentRound >= 1
      ? Math.min(safeTotalRounds, rouletteCurrentRound)
      : 1;
  const safeTurnsInRound =
    Number.isInteger(rouletteTurnsInRound) && rouletteTurnsInRound >= 0 ? rouletteTurnsInRound : 0;
  const safeTotalTurnsCompleted =
    Number.isInteger(rouletteTotalTurnsCompleted) && rouletteTotalTurnsCompleted >= 0
      ? rouletteTotalTurnsCompleted
      : 0;

  const phase = derivePhaseFromState({
    screen,
    lastGameScreen,
    hasActiveSession,
    currentCard: safeCurrentCard,
    showPenaltyModal: safeShowPenalty,
  });

  return {
    phase,
    screen,
    lastGameScreen,
    currentPlayerIndex: Number.isInteger(currentPlayerIndex) && currentPlayerIndex >= 0 ? currentPlayerIndex : 0,
    sessionId: 1,
    turnId: 1,
    selectedFreePlayType: selectedFreePlayType ?? null,
    currentCard: safeCurrentCard,
    cardModalState: safeCardModalState,
    showPenaltyModal: safeShowPenalty,
    penaltyModalState: safeShowPenalty
      ? {
          result: penaltyModalState?.result || null,
          retoDetalle: penaltyModalState?.retoDetalle || null,
        }
      : { result: null, retoDetalle: null },
    hasActiveSession: Boolean(hasActiveSession),
    deckRevision: 0,
    rouletteTotalRounds: safeTotalRounds,
    rouletteCurrentRound: safeCurrentRound,
    rouletteTurnsInRound: safeTurnsInRound,
    rouletteTotalTurnsCompleted: safeTotalTurnsCompleted,
    rouletteCompleted: Boolean(rouletteCompleted),
  };
}

function advanceRouletteRoundProgress(state, playersCount) {
  if (state.screen !== 'game') {
    return {
      rouletteCurrentRound: state.rouletteCurrentRound,
      rouletteTurnsInRound: state.rouletteTurnsInRound,
      rouletteTotalTurnsCompleted: state.rouletteTotalTurnsCompleted,
      rouletteCompleted: state.rouletteCompleted,
    };
  }

  const turnTarget = Math.max(1, Number.isInteger(playersCount) && playersCount > 0 ? playersCount : 1);
  const nextTurnsInRound = state.rouletteTurnsInRound + 1;
  const nextTotalTurnsCompleted = state.rouletteTotalTurnsCompleted + 1;

  if (nextTurnsInRound >= turnTarget) {
    if (state.rouletteCurrentRound >= state.rouletteTotalRounds) {
      return {
        rouletteCurrentRound: state.rouletteCurrentRound,
        rouletteTurnsInRound: turnTarget,
        rouletteTotalTurnsCompleted: nextTotalTurnsCompleted,
        rouletteCompleted: true,
      };
    }

    return {
      rouletteCurrentRound: state.rouletteCurrentRound + 1,
      rouletteTurnsInRound: 0,
      rouletteTotalTurnsCompleted: nextTotalTurnsCompleted,
      rouletteCompleted: false,
    };
  }

  return {
    rouletteCurrentRound: state.rouletteCurrentRound,
    rouletteTurnsInRound: nextTurnsInRound,
    rouletteTotalTurnsCompleted: nextTotalTurnsCompleted,
    rouletteCompleted: false,
  };
}

export function gameLifecycleReducer(state, action) {
  switch (action.type) {
    case 'NAVIGATE_SCREEN': {
      // No se permite navegar a otra pantalla mientras la ruleta está girando
      if (state.phase === GAME_PHASES.SPINNING) return state;

      const nextScreen = action.screen;
      const nextFreePlayType = action.clearFreePlayType ? null : state.selectedFreePlayType;
      const isPlayable = PLAYABLE_GAME_SCREENS.has(nextScreen);
      const nextLastGameScreen = isPlayable ? nextScreen : state.lastGameScreen;
      const nextHasActiveSession = state.hasActiveSession || isPlayable;
      const configureRouletteRounds =
        nextScreen === 'game' && action.rouletteTotalRounds !== undefined
          ? {
              rouletteTotalRounds: normalizeRouletteRounds(action.rouletteTotalRounds),
              rouletteCurrentRound: 1,
              rouletteTurnsInRound: 0,
              rouletteTotalTurnsCompleted: 0,
              rouletteCompleted: false,
            }
          : {};

      return {
        ...state,
        ...configureRouletteRounds,
        screen: nextScreen,
        lastGameScreen: nextLastGameScreen,
        selectedFreePlayType: nextFreePlayType,
        hasActiveSession: nextHasActiveSession,
        phase: derivePhaseFromState({
          screen: nextScreen,
          lastGameScreen: nextLastGameScreen,
          hasActiveSession: nextHasActiveSession,
          currentCard: state.currentCard,
          showPenaltyModal: state.showPenaltyModal,
        }),
      };
    }

    case 'RESUME_GAME': {
      if (state.phase === GAME_PHASES.SPINNING) return state;
      const targetScreen = state.lastGameScreen || 'game';
      return {
        ...state,
        screen: targetScreen,
        hasActiveSession: true,
        phase: derivePhaseFromState({
          screen: targetScreen,
          lastGameScreen: targetScreen,
          hasActiveSession: true,
          currentCard: state.currentCard,
          showPenaltyModal: state.showPenaltyModal,
        }),
      };
    }

    case 'START_SPIN': {
      if (state.screen !== 'game' || state.phase !== GAME_PHASES.READY || state.rouletteCompleted) {
        return state;
      }
      return {
        ...state,
        phase: GAME_PHASES.SPINNING,
      };
    }

    case 'PASS_TURN_BEFORE_SPIN': {
      if (
        state.screen !== 'game' ||
        state.phase !== GAME_PHASES.READY ||
        state.currentCard ||
        state.showPenaltyModal ||
        state.rouletteCompleted
      ) {
        return state;
      }
      if (action.sessionId !== undefined && action.sessionId !== state.sessionId) return state;
      if (action.turnId !== undefined && action.turnId !== state.turnId) return state;

      const count = Number.isInteger(action.playersCount) ? action.playersCount : 0;
      const nextIndex = count > 0 ? (state.currentPlayerIndex + 1) % count : 0;
      const roundProgress = advanceRouletteRoundProgress(state, count);

      return {
        ...state,
        ...roundProgress,
        currentPlayerIndex: nextIndex,
        turnId: state.turnId + 1,
      };
    }

    case 'CANCEL_SPIN': {
      if (state.phase !== GAME_PHASES.SPINNING) return state;
      return {
        ...state,
        phase: derivePhaseFromState({
          screen: state.screen,
          lastGameScreen: state.lastGameScreen,
          hasActiveSession: state.hasActiveSession,
          currentCard: state.currentCard,
          showPenaltyModal: state.showPenaltyModal,
        }),
      };
    }

    case 'COMPLETE_SPIN_OPEN_CARD': {
      // Guarda estricta contra callbacks tardíos o de sesiones anteriores (DJ-11)
      if (action.sessionId !== undefined && action.sessionId !== state.sessionId) {
        return state;
      }
      if (state.screen !== 'game' || state.phase !== GAME_PHASES.SPINNING || state.showPenaltyModal || state.currentCard) {
        return state;
      }
      if (!action.card) {
        return {
          ...state,
          phase: GAME_PHASES.READY,
          deckRevision: state.deckRevision + 1,
        };
      }
      return {
        ...state,
        phase: GAME_PHASES.CARD_OPEN,
        currentCard: action.card,
        cardModalState: null,
        showPenaltyModal: false,
        penaltyModalState: { result: null, retoDetalle: null },
        hasActiveSession: true,
        deckRevision: state.deckRevision + 1,
      };
    }

    case 'OPEN_FREE_PLAY_CARD': {
      if (action.sessionId !== undefined && action.sessionId !== state.sessionId) {
        return state;
      }
      if (state.screen !== 'freemode' || state.phase !== GAME_PHASES.READY || state.currentCard || state.showPenaltyModal) {
        return state;
      }
      if (!action.card) {
        return {
          ...state,
          selectedFreePlayType: action.gameTypeId ?? state.selectedFreePlayType,
          deckRevision: state.deckRevision + 1,
        };
      }
      return {
        ...state,
        phase: GAME_PHASES.CARD_OPEN,
        selectedFreePlayType: action.gameTypeId ?? state.selectedFreePlayType,
        currentCard: action.card,
        cardModalState: null,
        showPenaltyModal: false,
        penaltyModalState: { result: null, retoDetalle: null },
        hasActiveSession: true,
        deckRevision: state.deckRevision + 1,
      };
    }

    case 'SET_FREE_PLAY_TYPE': {
      if (state.phase === GAME_PHASES.SPINNING) return state;
      return {
        ...state,
        selectedFreePlayType: action.gameTypeId ?? null,
      };
    }

    case 'UPDATE_CARD_MODAL_STATE': {
      if (state.phase !== GAME_PHASES.CARD_OPEN || !state.currentCard) return state;
      return {
        ...state,
        cardModalState: action.modalState,
      };
    }

    case 'TRIGGER_PENALTY_FROM_CARD': {
      if (state.phase !== GAME_PHASES.CARD_OPEN) return state;
      if (action.sessionId !== undefined && action.sessionId !== state.sessionId) return state;
      if (action.turnId !== undefined && action.turnId !== state.turnId) return state;

      return {
        ...state,
        phase: GAME_PHASES.PENALTY_OPEN,
        currentCard: null,
        cardModalState: null,
        showPenaltyModal: true,
        penaltyModalState: { result: null, retoDetalle: null },
      };
    }

    case 'OPEN_PENALTY_DIRECT': {
      if (
        state.phase !== GAME_PHASES.READY ||
        state.currentCard ||
        state.showPenaltyModal ||
        (state.screen === 'game' && state.rouletteCompleted)
      ) {
        return state;
      }
      return {
        ...state,
        phase: GAME_PHASES.PENALTY_OPEN,
        showPenaltyModal: true,
        penaltyModalState: { result: null, retoDetalle: null },
        hasActiveSession: true,
      };
    }

    case 'UPDATE_PENALTY_STATE': {
      if (state.phase !== GAME_PHASES.PENALTY_OPEN || !state.showPenaltyModal) return state;
      return {
        ...state,
        penaltyModalState: {
          result: action.penaltyModalState?.result || null,
          retoDetalle: action.penaltyModalState?.retoDetalle || null,
        },
      };
    }

    case 'RESOLVE_CARD_AND_ADVANCE': {
      // Guarda contra doble toque o sesión terminada: solo avanza si la carta sigue abierta y coinciden sessionId y turnId
      if (state.phase !== GAME_PHASES.CARD_OPEN) return state;
      if (action.sessionId !== undefined && action.sessionId !== state.sessionId) return state;
      if (action.turnId !== undefined && action.turnId !== state.turnId) return state;

      const count = Number.isInteger(action.playersCount) ? action.playersCount : 0;
      const nextIndex = count > 0 ? (state.currentPlayerIndex + 1) % count : 0;
      const roundProgress = advanceRouletteRoundProgress(state, count);

      return {
        ...state,
        ...roundProgress,
        phase: derivePhaseFromState({
          screen: state.screen,
          lastGameScreen: state.lastGameScreen,
          hasActiveSession: state.hasActiveSession,
          currentCard: null,
          showPenaltyModal: false,
        }),
        currentCard: null,
        cardModalState: null,
        currentPlayerIndex: nextIndex,
        turnId: state.turnId + 1,
      };
    }

    case 'RESOLVE_PENALTY_AND_ADVANCE': {
      // Guarda contra doble toque o sesión terminada: solo avanza si el castigo sigue abierto y coinciden sessionId y turnId
      if (state.phase !== GAME_PHASES.PENALTY_OPEN) return state;
      if (action.sessionId !== undefined && action.sessionId !== state.sessionId) return state;
      if (action.turnId !== undefined && action.turnId !== state.turnId) return state;

      const count = Number.isInteger(action.playersCount) ? action.playersCount : 0;
      const nextIndex = count > 0 ? (state.currentPlayerIndex + 1) % count : 0;
      const roundProgress = advanceRouletteRoundProgress(state, count);

      return {
        ...state,
        ...roundProgress,
        phase: derivePhaseFromState({
          screen: state.screen,
          lastGameScreen: state.lastGameScreen,
          hasActiveSession: state.hasActiveSession,
          currentCard: null,
          showPenaltyModal: false,
        }),
        showPenaltyModal: false,
        penaltyModalState: { result: null, retoDetalle: null },
        currentPlayerIndex: nextIndex,
        turnId: state.turnId + 1,
      };
    }

    case 'PLAYERS_SAVED': {
      const nextScreen = 'menu';
      return {
        ...state,
        screen: nextScreen,
        currentPlayerIndex: 0,
        phase: derivePhaseFromState({
          screen: nextScreen,
          lastGameScreen: state.lastGameScreen,
          hasActiveSession: state.hasActiveSession,
          currentCard: state.currentCard,
          showPenaltyModal: state.showPenaltyModal,
        }),
      };
    }

    case 'RECOVER_SESSION': {
      const r = action.recovered;
      const playersCount = Number.isInteger(action.playersCount) ? action.playersCount : 0;
      const nextScreen = r.screen || (playersCount >= 2 ? 'menu' : 'players');
      const nextLastGame =
        r.lastGameScreen && PLAYABLE_GAME_SCREENS.has(r.lastGameScreen)
          ? r.lastGameScreen
          : PLAYABLE_GAME_SCREENS.has(nextScreen)
          ? nextScreen
          : null;

      return {
        ...createInitialLifecycleState({
          screen: nextScreen,
          lastGameScreen: nextLastGame,
          currentPlayerIndex: r.currentPlayerIndex || 0,
          selectedFreePlayType: r.selectedFreePlayType ?? null,
          currentCard: r.currentCard?.card || null,
          cardModalState: r.currentCard?.modalState || null,
          showPenaltyModal: Boolean(r.penaltyModal?.isOpen),
          penaltyModalState: {
            result: r.penaltyModal?.result || null,
            retoDetalle: r.penaltyModal?.retoDetalle || null,
          },
          hasActiveSession: true,
          rouletteTotalRounds: r.rouletteProgress?.totalRounds,
          rouletteCurrentRound: r.rouletteProgress?.currentRound,
          rouletteTurnsInRound: r.rouletteProgress?.turnsInRound,
          rouletteTotalTurnsCompleted: r.rouletteProgress?.totalTurnsCompleted,
        }),
        deckRevision: state.deckRevision + 1,
      };
    }

    case 'RESET_SESSION': {
      return {
        ...createInitialLifecycleState({
          screen: 'menu',
          lastGameScreen: null,
          currentPlayerIndex: 0,
          selectedFreePlayType: null,
          currentCard: null,
          cardModalState: null,
          showPenaltyModal: false,
          penaltyModalState: { result: null, retoDetalle: null },
          hasActiveSession: false,
        }),
        sessionId: state.sessionId + 1,
        deckRevision: state.deckRevision + 1,
      };
    }

    default:
      return state;
  }
}
