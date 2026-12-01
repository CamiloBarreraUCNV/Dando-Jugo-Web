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
} = {}) {
  // Exclusión mutua garantizada al hidratar: si ambos vinieran activos, priorizar penaltyModal
  const safeShowPenalty = Boolean(showPenaltyModal);
  const safeCurrentCard = safeShowPenalty ? null : currentCard || null;
  const safeCardModalState = safeCurrentCard ? cardModalState || null : null;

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
      const nextHasActiveSession = state.hasActiveSession || GAME_SCREENS.has(nextScreen);

      return {
        ...state,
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
      if (state.screen !== 'game' || state.phase !== GAME_PHASES.READY) {
        return state;
      }
      return {
        ...state,
        phase: GAME_PHASES.SPINNING,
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
      if (state.phase !== GAME_PHASES.READY || state.currentCard || state.showPenaltyModal) {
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

      return {
        ...state,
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

      return {
        ...state,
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
        }),
        deckRevision: state.deckRevision + 1,
      };
    }

    case 'RESET_SESSION': {
      const playersCount = Number.isInteger(action.playersCount) ? action.playersCount : 0;
      return {
        ...createInitialLifecycleState({
          screen: playersCount >= 2 ? 'menu' : 'players',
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
