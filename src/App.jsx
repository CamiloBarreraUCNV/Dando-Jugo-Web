import React, { useState, useEffect, useCallback, useRef, useReducer } from 'react';
import Roulette from './components/Roulette';
import CardModal from './components/CardModal';
import ModeSelectorModal from './components/ModeSelectorModal';
import PenaltyWheelModal from './components/PenaltyWheelModal';
import MainMenu from './components/MainMenu';
import PlayerSetup from './components/PlayerSetup';
import SettingsModal from './components/SettingsModal';
import SessionRecoveryModal from './components/SessionRecoveryModal';
import EmptyDeckModal from './components/EmptyDeckModal';
import FreePlaySelector from './components/FreePlaySelector';
import CategoryDeckView from './components/CategoryDeckView';
import OtherGamesScreen from './components/OtherGamesScreen';
import CuartoReyGame from './components/CuartoReyGame';
import VerdadRetoGame from './components/VerdadRetoGame';
import CarreraCaballosGame from './components/CarreraCaballosGame';
import JuegoApuestasGame from './components/JuegoApuestasGame';
import TriviaBombaGame from './components/TriviaBombaGame';
import { deckManager, GAME_MODES, GAME_TYPES } from './utils/deckManager';
import { verdadRetoManager } from './utils/verdadRetoData';
import {
  GAME_PHASES,
  GAME_SCREENS,
  PLAYABLE_GAME_SCREENS,
  SAVED_GAME_LABELS,
  createInitialLifecycleState,
  gameLifecycleReducer,
} from './utils/gameLifecycle';
import {
  loadTableState,
  saveTableState,
  loadSessionState,
  saveSessionState,
  clearSessionState,
  getStorageStatus,
  subscribeStorageStatus,
} from './utils/sessionStorage';
import { soundManager } from './utils/soundEffects';
import { getAnimalAvatar } from './utils/animalAvatars';
import { wakeLockManager } from './utils/wakeLockManager';

function bootstrapInitialState() {
  const table = loadTableState();
  const sessionResult = loadSessionState(table.players);

  const defaultScreen = table.players.length >= 2 ? 'menu' : 'players';

  if (sessionResult.status === 'ok' && sessionResult.session) {
    const s = sessionResult.session;
    if (s.decks) {
      deckManager.restore(s.decks);
    }
    const restoredScreen = s.screen || defaultScreen;
    const restoredLastGame =
      s.lastGameScreen && PLAYABLE_GAME_SCREENS.has(s.lastGameScreen)
        ? s.lastGameScreen
        : PLAYABLE_GAME_SCREENS.has(restoredScreen)
        ? restoredScreen
        : null;
    return {
      players: table.players,
      preferences: table.preferences,
      lifecycle: createInitialLifecycleState({
        screen: restoredScreen,
        lastGameScreen: restoredLastGame,
        currentPlayerIndex: s.currentPlayerIndex || 0,
        selectedFreePlayType: s.selectedFreePlayType ?? null,
        currentCard: s.currentCard?.card || null,
        cardModalState: s.currentCard?.modalState || null,
        showPenaltyModal: Boolean(s.penaltyModal?.isOpen),
        penaltyModalState: {
          result: s.penaltyModal?.result || null,
          retoDetalle: s.penaltyModal?.retoDetalle || null,
        },
        hasActiveSession: true,
      }),
      sessionIssue: null,
      tableWarning: table.tableWarning || null,
    };
  }

  return {
    players: table.players,
    preferences: table.preferences,
    lifecycle: createInitialLifecycleState({
      screen: defaultScreen,
      lastGameScreen: null,
      currentPlayerIndex: 0,
      selectedFreePlayType: null,
      currentCard: null,
      cardModalState: null,
      showPenaltyModal: false,
      penaltyModalState: { result: null, retoDetalle: null },
      hasActiveSession: false,
    }),
    sessionIssue: sessionResult.status === 'incompatible' ? sessionResult.issue : null,
    tableWarning: table.tableWarning || null,
  };
}

export default function App() {
  const [initial] = useState(() => bootstrapInitialState());

  // 1. Estado de Jugadores y Preferencias (persistido en dando_jugo_table_v1 + claves legacy)
  const [players, setPlayers] = useState(initial.players);
  const [isDarkMode, setIsDarkMode] = useState(initial.preferences.theme !== 'light');
  const [volume, setVolume] = useState(initial.preferences.volume);
  const [wheelSound, setWheelSound] = useState(initial.preferences.wheelSound);
  const [keepScreenOn, setKeepScreenOn] = useState(initial.preferences.keepScreenOn);
  const [currentMode, setCurrentMode] = useState(initial.preferences.mode);

  // 2. Ciclo de partida y turno centralizado (DJ-10)
  const [lifecycle, dispatch] = useReducer(gameLifecycleReducer, initial.lifecycle);
  const {
    phase,
    screen,
    lastGameScreen,
    currentPlayerIndex,
    sessionId,
    turnId,
    selectedFreePlayType,
    currentCard,
    cardModalState,
    showPenaltyModal,
    penaltyModalState,
    hasActiveSession,
    deckRevision,
  } = lifecycle;

  const isSpinning = phase === GAME_PHASES.SPINNING;

  const [sessionIssue, setSessionIssue] = useState(initial.sessionIssue);
  const [storageStatus, setStorageStatus] = useState(() => getStorageStatus());
  const [dismissedStorageBanner, setDismissedStorageBanner] = useState(false);
  const [tableWarning, setTableWarning] = useState(initial.tableWarning);
  const [emptyDeckInfo, setEmptyDeckInfo] = useState(null);

  // 3. Estados efímeros de UI (NO se persisten)
  const [showRules, setShowRules] = useState(false);
  const [showModeModal, setShowModeModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [caballosPhase, setCaballosPhase] = useState('betting');

  const skipNextSessionSaveRef = useRef(false);
  const isFirstTableEffectRef = useRef(true);
  const lifecycleRef = useRef(lifecycle);
  lifecycleRef.current = lifecycle;

  // Suscribirse a cambios de disponibilidad de localStorage (modo en memoria / cuota excedida)
  useEffect(() => {
    return subscribeStorageStatus((nextStatus) => {
      setStorageStatus(nextStatus);
      if (nextStatus.mode === 'memory') {
        setDismissedStorageBanner(false);
      }
    });
  }, []);

  const setScreen = useCallback((nextScreen, options = {}) => {
    dispatch({
      type: 'NAVIGATE_SCREEN',
      screen: nextScreen,
      clearFreePlayType: Boolean(options.clearFreePlayType),
    });
  }, []);

  const handleSetSpinning = useCallback((spinning) => {
    dispatch({ type: spinning ? 'START_SPIN' : 'CANCEL_SPIN' });
  }, []);

  // Persistir Mesa y Preferencias cada vez que cambian
  useEffect(() => {
    if (isFirstTableEffectRef.current) {
      isFirstTableEffectRef.current = false;
      return;
    }
    saveTableState({
      players,
      preferences: {
        mode: currentMode,
        theme: isDarkMode ? 'dark' : 'light',
        volume,
        wheelSound,
        keepScreenOn,
      },
    });
  }, [players, currentMode, isDarkMode, volume, wheelSound, keepScreenOn]);

  // Persistir Sesión Activa automáticamente (nunca sobrescribe si hay conflicto pendiente de resolver)
  useEffect(() => {
    if (sessionIssue) return;
    if (skipNextSessionSaveRef.current) {
      skipNextSessionSaveRef.current = false;
      return;
    }

    const shouldPersist =
      hasActiveSession ||
      GAME_SCREENS.has(screen) ||
      Boolean(currentCard) ||
      showPenaltyModal;

    if (!shouldPersist) return;

    const effectiveLastGameScreen = PLAYABLE_GAME_SCREENS.has(screen) ? screen : lastGameScreen;

    saveSessionState({
      screen,
      lastGameScreen: effectiveLastGameScreen,
      currentPlayerIndex,
      selectedFreePlayType,
      currentCard: currentCard
        ? {
            card: currentCard,
            modalState: cardModalState,
          }
        : null,
      penaltyModal: {
        isOpen: showPenaltyModal,
        result: penaltyModalState.result,
        retoDetalle: penaltyModalState.retoDetalle,
      },
      decks: deckManager.serialize(),
    });
  }, [
    sessionIssue,
    hasActiveSession,
    screen,
    lastGameScreen,
    currentPlayerIndex,
    selectedFreePlayType,
    currentCard,
    cardModalState,
    showPenaltyModal,
    penaltyModalState,
    deckRevision,
  ]);

  // Sincronizar audio con soundManager y desbloquear AudioContext en el primer toque de usuario (Requisito iOS Safari / Chrome Mobile)
  useEffect(() => {
    soundManager.setVolume(volume);
    soundManager.setWheelSound(wheelSound);

    const unlockAudio = () => {
      soundManager.init();
    };

    window.addEventListener('pointerdown', unlockAudio, { once: true });
    window.addEventListener('touchstart', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });

    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('touchstart', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, []);

  // Sincronizar Wake Lock (Mantener pantalla encendida durante el juego)
  useEffect(() => {
    wakeLockManager.setEnabled(keepScreenOn);
  }, [keepScreenOn]);

  // Soporte de tecla Escape para cerrar modal de Reglas
  useEffect(() => {
    if (!showRules) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setShowRules(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showRules]);

  const activeModeObj = GAME_MODES.find((m) => m.id === currentMode) || GAME_MODES[1];
  const activePlayer = players[currentPlayerIndex % (players.length || 1)] || { name: 'Jugador 1', gender: 'hombre' };
  const nextPlayer = players.length > 1 ? players[(currentPlayerIndex + 1) % players.length] : null;
  const selectedGameTypeObj = GAME_TYPES.find((g) => g.id === selectedFreePlayType) || (selectedFreePlayType === 'random' ? { name: 'Al Azar' } : null);

  // Guardar jugadores (mesa) conservando preferencias
  const handleSavePlayers = (newPlayers) => {
    setPlayers(newPlayers);
    dispatch({ type: 'PLAYERS_SAVED', playersCount: newPlayers.length });
  };

  // Cambiar modo de juego
  const handleSelectMode = (modeId) => {
    setCurrentMode(modeId);
    soundManager.playTick(750);
  };

  // Ajustes de opciones
  const handleToggleTheme = () => {
    setIsDarkMode((prev) => !prev);
  };

  const handleChangeVolume = (val) => {
    setVolume(val);
  };

  const handleToggleWheelSound = (val) => {
    setWheelSound(val);
  };

  const handleToggleKeepScreenOn = (val) => {
    setKeepScreenOn(val);
  };

  // Reiniciar / terminar partida: limpia la sesión activa pero conserva mesa y preferencias
  const handleResetSession = useCallback(() => {
    skipNextSessionSaveRef.current = true;
    clearSessionState();
    deckManager.reset();
    verdadRetoManager.resetAll();
    setSessionIssue(null);
    dispatch({ type: 'RESET_SESSION', playersCount: players.length });
  }, [players.length]);

  // Recuperar lo compatible desde una sesión con advertencia de versión/referencias
  const handleRecoverCompatible = useCallback(() => {
    const recovered = sessionIssue?.recoverableSession;
    if (!recovered) {
      handleResetSession();
      return;
    }

    if (recovered.decks) {
      deckManager.restore(recovered.decks);
    }

    setSessionIssue(null);
    dispatch({ type: 'RECOVER_SESSION', recovered, playersCount: players.length });
  }, [sessionIssue, players.length, handleResetSession]);

  const handleCardModalStateChange = useCallback((nextState) => {
    dispatch({ type: 'UPDATE_CARD_MODAL_STATE', modalState: nextState });
  }, []);

  const handlePenaltyStateChange = useCallback((nextState) => {
    dispatch({ type: 'UPDATE_PENALTY_STATE', penaltyModalState: nextState });
  }, []);

  // Detección automática si la tarjeta requiere otro jugador objetivo / víctima
  const detectTargetPlayer = (card, playerInTurn) => {
    if (!players || players.length < 2) return null;
    const fullText = `${card.titulo || ''} ${card.descripcion || ''} ${card.pregunta || ''} ${card.instruccionMinijuego || ''}`.toLowerCase();

    const triggers = [
      'otro jugador',
      'un jugador',
      'elige a un jugador',
      'elige un jugador',
      'sexo contrario',
      'votar por un jugador',
      'succiona el dedo',
      'pellizquen',
      'lame la oreja',
      'sientate en las piernas',
      'sentadillas en la cara'
    ];

    const needsTarget = triggers.some((t) => fullText.includes(t));
    if (!needsTarget) return null;

    const otherPlayers = players.filter((p) => p.id !== playerInTurn.id);
    if (otherPlayers.length === 0) return null;

    if (fullText.includes('sexo contrario')) {
      const opposites = otherPlayers.filter((p) => p.gender !== playerInTurn.gender);
      if (opposites.length > 0) {
        return opposites[Math.floor(Math.random() * opposites.length)];
      }
    }

    return otherPlayers[Math.floor(Math.random() * otherPlayers.length)];
  };

  // Manejo de giro de ruleta (Modo Clásico) — protegido contra callbacks tardíos y sesiones terminadas (DJ-11)
  const handleSpinEnd = (selectedCategory, spinSessionId) => {
    const live = lifecycleRef.current;
    if (spinSessionId !== undefined && spinSessionId !== live.sessionId) return;
    if (live.screen !== 'game' || live.phase !== GAME_PHASES.SPINNING || live.showPenaltyModal || live.currentCard) return;

    const card = deckManager.drawCard(selectedCategory.id, currentMode);
    if (card) {
      const target = detectTargetPlayer(card, activePlayer);
      dispatch({
        type: 'COMPLETE_SPIN_OPEN_CARD',
        sessionId: live.sessionId,
        card: {
          ...card,
          targetPlayer: target,
        },
      });
    } else {
      dispatch({ type: 'COMPLETE_SPIN_OPEN_CARD', sessionId: live.sessionId, card: null });
      setEmptyDeckInfo({
        categoryId: selectedCategory.id,
        categoryName: selectedCategory.name,
        source: 'roulette',
        alternatives: deckManager.getAvailableCategories(selectedCategory.id),
      });
    }
  };

  // Manejo de selección directa (Modo a la Carta / Sin Ruleta)
  const handleSelectSpecificGame = (gameTypeId) => {
    if (screen !== 'freemode' || phase !== GAME_PHASES.READY || currentCard || showPenaltyModal) return;
    const card = deckManager.drawSpecificCard(gameTypeId, currentMode);
    if (card) {
      const target = detectTargetPlayer(card, activePlayer);
      dispatch({
        type: 'OPEN_FREE_PLAY_CARD',
        sessionId,
        gameTypeId,
        card: {
          ...card,
          targetPlayer: target,
        },
      });
    } else {
      const typeObj = GAME_TYPES.find((g) => g.id === gameTypeId);
      dispatch({ type: 'OPEN_FREE_PLAY_CARD', sessionId, gameTypeId, card: null });
      setEmptyDeckInfo({
        categoryId: gameTypeId,
        categoryName: typeObj ? typeObj.name : gameTypeId,
        source: 'freemode',
        alternatives: deckManager.getAvailableCategories(gameTypeId),
      });
    }
  };

  const handleReshuffleEmptyCategory = (categoryId, source) => {
    const ok = deckManager.resetCategory(categoryId);
    setEmptyDeckInfo(null);
    if (!ok) return;

    const card = source === 'roulette'
      ? deckManager.drawCard(categoryId, currentMode)
      : deckManager.drawSpecificCard(categoryId, currentMode);

    if (card) {
      const target = detectTargetPlayer(card, activePlayer);
      if (source === 'roulette' && screen === 'game') {
        dispatch({ type: 'START_SPIN' });
        dispatch({
          type: 'COMPLETE_SPIN_OPEN_CARD',
          sessionId: lifecycleRef.current.sessionId,
          card: { ...card, targetPlayer: target },
        });
      } else {
        dispatch({
          type: 'OPEN_FREE_PLAY_CARD',
          sessionId: lifecycleRef.current.sessionId,
          gameTypeId: categoryId,
          card: { ...card, targetPlayer: target },
        });
      }
    }
  };

  const handleSelectAlternativeCategory = (altCategoryId) => {
    setEmptyDeckInfo(null);
    const card = deckManager.drawSpecificCard(altCategoryId, currentMode);
    if (!card) return;
    const target = detectTargetPlayer(card, activePlayer);

    if (screen === 'game') {
      dispatch({ type: 'START_SPIN' });
      dispatch({
        type: 'COMPLETE_SPIN_OPEN_CARD',
        sessionId: lifecycleRef.current.sessionId,
        card: { ...card, targetPlayer: target },
      });
    } else {
      dispatch({
        type: 'OPEN_FREE_PLAY_CARD',
        sessionId: lifecycleRef.current.sessionId,
        gameTypeId: altCategoryId,
        card: { ...card, targetPlayer: target },
      });
    }
  };

  const handleCloseCard = useCallback(() => {
    dispatch({ type: 'RESOLVE_CARD_AND_ADVANCE', sessionId, turnId, playersCount: players.length });
  }, [sessionId, turnId, players.length]);

  const handleTriggerPenalty = useCallback(() => {
    dispatch({ type: 'TRIGGER_PENALTY_FROM_CARD', sessionId, turnId });
  }, [sessionId, turnId]);

  const handleClosePenalty = useCallback(() => {
    dispatch({ type: 'RESOLVE_PENALTY_AND_ADVANCE', sessionId, turnId, playersCount: players.length });
  }, [sessionId, turnId, players.length]);

  // Estilos según el modo oscuro/claro (Fondo ahumado cálido para contrastar con el logo)
  const themeContainerClass = isDarkMode
    ? 'bg-gradient-to-b from-[#140f12] via-[#0b080a] to-[#040304] text-stone-100'
    : 'bg-gradient-to-b from-amber-50 via-stone-100 to-amber-50 text-stone-900';

  // Determinación de modo A la Carta
  const isFreeMode = screen === 'freemode';

  return (
    <div className={`min-h-dvh ${themeContainerClass} transition-colors duration-200 relative w-full overflow-x-hidden`}>
      {/* Aviso contextual de almacenamiento en memoria / recuperación de mesa (DJ-13) */}
      {((storageStatus.mode === 'memory' && !dismissedStorageBanner) || tableWarning) && (
        <div
          role="status"
          className="fixed top-2 inset-x-3 z-40 max-w-md md:max-w-xl mx-auto bg-amber-950/95 border border-amber-500/60 text-amber-100 px-3.5 py-2 rounded-2xl shadow-xl backdrop-blur-md flex items-center justify-between gap-2.5 text-xs animate-in fade-in duration-150"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-base shrink-0">💾</span>
            <span className="leading-snug">
              {storageStatus.mode === 'memory' && !dismissedStorageBanner
                ? storageStatus.reason === 'quota_exceeded'
                  ? 'Almacenamiento lleno: jugando en memoria (el progreso no se guardará al cerrar).'
                  : 'Almacenamiento bloqueado: jugando en memoria (el progreso no se guardará al cerrar).'
                : tableWarning}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              if (storageStatus.mode === 'memory' && !dismissedStorageBanner) {
                setDismissedStorageBanner(true);
              } else {
                setTableWarning(null);
              }
            }}
            className="shrink-0 px-2 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 font-bold transition cursor-pointer"
            aria-label="Cerrar aviso"
          >
            ✕
          </button>
        </div>
      )}

      {/* 1. Pantalla de Configuración de Jugadores */}
      {screen === 'players' && (
        <PlayerSetup
          players={players}
          onSavePlayers={handleSavePlayers}
          onCancel={players.length >= 2 ? () => setScreen('menu') : null}
          isFirstTime={players.length < 2}
        />
      )}

      {/* 2. Menú Principal */}
      {screen === 'menu' && (
        <MainMenu
          players={players}
          currentMode={currentMode}
          hasSavedGame={Boolean(hasActiveSession && lastGameScreen)}
          savedGameLabel={lastGameScreen ? SAVED_GAME_LABELS[lastGameScreen] : null}
          onContinue={() => dispatch({ type: 'RESUME_GAME' })}
          onNewGame={handleResetSession}
          onPlay={() => setScreen('game', { clearFreePlayType: true })}
          onFreePlay={() => setScreen('freemode', { clearFreePlayType: true })}
          onOtherGames={() => setScreen('other_games')}
          onOptions={() => setShowSettingsModal(true)}
          onChangePlayers={() => setScreen('players')}
          onOpenRules={() => setShowRules(true)}
          onOpenModeSelector={() => setShowModeModal(true)}
        />
      )}

      {/* 2.5 Pantalla de Otros Juegos */}
      {screen === 'other_games' && (
        <OtherGamesScreen
          onBack={() => setScreen('menu')}
          onOpenSettings={() => setShowSettingsModal(true)}
          onPlayCuartoRey={() => setScreen('cuarto_rey')}
          onPlayVerdadReto={() => setScreen('verdad_reto')}
          onPlayCaballos={() => setScreen('caballos')}
          onPlayApuestas={() => setScreen('apuestas')}
          onPlayBomba={() => setScreen('trivia_bomba')}
        />
      )}

      {/* 2.6 Pantalla Oficial de Cuarto Rey */}
      {screen === 'cuarto_rey' && (
        <CuartoReyGame
          players={players}
          onBack={() => setScreen('other_games')}
          onOpenSettings={() => setShowSettingsModal(true)}
        />
      )}

      {/* 2.7 Pantalla Oficial de Verdad o Reto (La Mesa Caliente) */}
      {screen === 'verdad_reto' && (
        <VerdadRetoGame
          players={players}
          onBack={() => setScreen('other_games')}
          onOpenSettings={() => setShowSettingsModal(true)}
        />
      )}

      {/* 2.8 Pantalla Oficial de Carrera de Caballos (Turf Club) */}
      {screen === 'caballos' && (
        <CarreraCaballosGame
          players={players}
          onBack={() => setScreen('other_games')}
          onOpenSettings={() => setShowSettingsModal(true)}
          onRacePhaseChange={setCaballosPhase}
        />
      )}

      {/* 2.9 Pantalla Oficial de Juego de las Apuestas (Mayor o Menor) */}
      {screen === 'apuestas' && (
        <JuegoApuestasGame
          players={players}
          onBack={() => setScreen('other_games')}
          onOpenSettings={() => setShowSettingsModal(true)}
        />
      )}

      {/* 2.10 Pantalla Oficial de Trivia Bomba (Papa Caliente Contrarreloj) */}
      {screen === 'trivia_bomba' && (
        <TriviaBombaGame
          players={players}
          onBack={() => setScreen('other_games')}
          onOpenSettings={() => setShowSettingsModal(true)}
        />
      )}

      {/* 3 & 4. Pantalla de Juego Activa (Ruleta o Modo a la Carta) */}
      {(screen === 'game' || screen === 'freemode') && (
        <div className="h-dvh max-h-dvh flex flex-col justify-between items-center px-4 pt-safe pb-safe max-w-md md:max-w-4xl lg:max-w-5xl mx-auto relative overflow-hidden w-full">
      {/* Barra superior del Juego (3 zonas equilibradas) */}
      <header className="w-full flex items-center justify-between py-2 border-b border-stone-800/80 shrink-0 gap-2">
        {/* Zona Izquierda: Navegación y Switch de Modo */}
        <div className="flex items-center gap-1.5">
          <button
            disabled={isSpinning}
            onClick={() => {
              if (isSpinning) return;
              setScreen('menu');
            }}
            className="flex items-center gap-1 text-xs bg-stone-900/90 hover:bg-stone-800 active:scale-95 text-stone-200 font-bold px-2.5 py-1.5 rounded-xl border border-stone-700/80 transition shadow disabled:opacity-45 disabled:pointer-events-none disabled:cursor-not-allowed"
            title={isSpinning ? 'Espera a que termine el giro' : 'Volver al Menú Principal'}
          >
            <span>🏠</span>
            <span className="hidden sm:inline">Menú</span>
          </button>

          <button
            disabled={isSpinning}
            onClick={() => {
              if (isSpinning) return;
              setScreen(isFreeMode ? 'game' : 'freemode');
            }}
            className="flex items-center gap-1 text-xs bg-stone-900/90 hover:bg-stone-800 active:scale-95 text-amber-300 font-black px-2.5 py-1.5 rounded-xl border border-amber-500/40 transition shadow-sm disabled:opacity-45 disabled:pointer-events-none disabled:cursor-not-allowed"
            title={isSpinning ? 'Espera a que termine el giro' : isFreeMode ? 'Cambiar a modo Ruleta' : 'Cambiar a modo A la Carta'}
          >
            <span>{isFreeMode ? '🎯 Ruleta' : '🎴 A la Carta'}</span>
          </button>
        </div>

        {/* Zona Central: Modo de Intensidad / Dificultad */}
        <div className="flex items-center justify-center">
          <button
            disabled={isSpinning}
            onClick={() => {
              if (isSpinning) return;
              setShowModeModal(true);
            }}
            className={`text-xs px-2.5 py-1 rounded-full border flex items-center gap-1.5 shadow-sm active:scale-95 transition disabled:opacity-45 disabled:pointer-events-none disabled:cursor-not-allowed ${activeModeObj.badgeColor}`}
            title={isSpinning ? 'Espera a que termine el giro' : 'Cambiar nivel de consumo / dificultad'}
          >
            <span>{activeModeObj.icon}</span>
            <span className="font-bold hidden md:inline">{activeModeObj.name}</span>
            <span className="font-bold md:hidden">{activeModeObj.tag}</span>
          </button>
        </div>

        {/* Zona Derecha: Acciones del Sistema (Wake Lock & Ajustes) */}
        <div className="flex items-center gap-1.5">
          {keepScreenOn && (
            <button
              disabled={isSpinning}
              onClick={() => {
                if (isSpinning) return;
                setShowSettingsModal(true);
              }}
              className="text-xs bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 font-bold px-2 py-1 rounded-xl border border-amber-500/30 transition flex items-center gap-1 active:scale-95 disabled:opacity-45 disabled:pointer-events-none disabled:cursor-not-allowed"
              title={isSpinning ? 'Espera a que termine el giro' : 'Pantalla siempre encendida: Activa'}
            >
              <span>🔆</span>
              <span className="hidden sm:inline text-[10px]">On</span>
            </button>
          )}

          <button
            disabled={isSpinning}
            onClick={() => {
              if (isSpinning) return;
              setShowSettingsModal(true);
            }}
            className="text-sm bg-stone-900/90 hover:bg-stone-800 active:scale-95 text-stone-300 font-bold p-1.5 rounded-xl border border-stone-700/80 transition disabled:opacity-45 disabled:pointer-events-none disabled:cursor-not-allowed"
            title={isSpinning ? 'Espera a que termine el giro' : 'Opciones y Ajustes'}
          >
            ⚙️
          </button>
        </div>
      </header>

      {/* Indicador destacado del Turno del Jugador (Visible solo en Ruleta móvil; en A la Carta se integra en el selector) */}
      {!isFreeMode && (
        <div className="w-full my-2 flex flex-col items-center animate-in fade-in zoom-in-95 duration-200 shrink-0 md:hidden">
          <span className="text-[11px] font-black uppercase tracking-widest text-slate-400">
            ES EL TURNO DE
          </span>
          <div className="flex items-center gap-3 mt-1 px-4 py-2 rounded-2xl bg-amber-500/10 border-2 border-amber-400/60 shadow-lg shadow-amber-500/10">
            <img
              src={getAnimalAvatar(activePlayer?.animal).image}
              alt={getAnimalAvatar(activePlayer?.animal).name}
              className="w-11 h-11 object-contain rounded-xl bg-slate-950 p-0.5 border border-amber-400 drop-shadow"
            />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-display font-black text-amber-400 tracking-wide">
                  {activePlayer.name}
                </span>
                <span className="text-xs">
                  {activePlayer.gender === 'mujer' ? '👩' : activePlayer.gender === 'hombre' ? '👨' : '🧑'}
                </span>
              </div>
              <span className="text-[10px] text-amber-300 font-semibold block">
                {getAnimalAvatar(activePlayer?.animal).name} • {getAnimalAvatar(activePlayer?.animal).phrase}
              </span>
            </div>
          </div>
          <span className="text-[11px] text-slate-400 mt-1 italic">
            👉 ¡Pásale el teléfono a {activePlayer.name}!
          </span>
        </div>
      )}

      {/* Centro: Ruleta interactiva O Selector A la Carta */}
      <main className={`w-full flex-1 min-h-0 flex flex-col ${isFreeMode ? 'justify-start' : 'justify-center'} my-1 overflow-hidden`}>
        {isFreeMode ? (
          selectedFreePlayType ? (
            <CategoryDeckView
              gameTypeId={selectedFreePlayType}
              activePlayer={activePlayer}
              nextPlayer={nextPlayer}
              onDrawCard={() => handleSelectSpecificGame(selectedFreePlayType)}
              onChangeCategory={() => dispatch({ type: 'SET_FREE_PLAY_TYPE', gameTypeId: null })}
            />
          ) : (
            <FreePlaySelector
              onSelectGameType={handleSelectSpecificGame}
              activePlayer={activePlayer}
            />
          )
        ) : (
          <div className="w-full h-full flex flex-col md:grid md:grid-cols-12 md:gap-8 items-center justify-center">
            
            {/* Columna Izquierda (7 cols en Tablet/Desktop): Ruleta */}
            <div className="w-full flex flex-col items-center justify-center md:col-span-7">
              <Roulette
                onSpinEnd={handleSpinEnd}
                isSpinning={isSpinning}
                setIsSpinning={handleSetSpinning}
                sessionId={sessionId}
              />
            </div>

            {/* Columna Derecha (5 cols en Tablet/Desktop): Tablero de la Mesa & Jugador Activo */}
            <div className="hidden md:flex flex-col gap-4 md:col-span-5 w-full bg-[#161214]/95 p-5 sm:p-6 rounded-3xl border border-amber-900/50 shadow-2xl">
              
              {/* Turno Actual */}
              <div className="border-b border-stone-800/80 pb-3.5">
                <span className="text-xs font-black uppercase tracking-wider text-amber-400/90 block mb-1.5">
                  🏆 ES EL TURNO DE
                </span>
                <div className="flex items-center gap-3.5">
                  <img
                    src={getAnimalAvatar(activePlayer?.animal).image}
                    alt={getAnimalAvatar(activePlayer?.animal).name}
                    className="w-14 h-14 object-contain rounded-2xl bg-[#0c0a0b] p-1 border-2 border-amber-400 drop-shadow-md"
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-2xl font-display font-black text-amber-400 tracking-wide">
                        {activePlayer.name}
                      </span>
                      <span className="text-sm">
                        {activePlayer.gender === 'mujer' ? '👩' : activePlayer.gender === 'hombre' ? '👨' : '🧑'}
                      </span>
                    </div>
                    <span className="text-xs text-amber-300 font-bold block">
                      {getAnimalAvatar(activePlayer?.animal).name}
                    </span>
                    <span className="text-[11px] text-stone-400 italic block">
                      "{getAnimalAvatar(activePlayer?.animal).phrase}"
                    </span>
                  </div>
                </div>
              </div>

              {/* Mesa y Ronda de Jugadores */}
              <div className="bg-[#0c0a0b] p-3.5 rounded-2xl border border-stone-800">
                <div className="flex items-center justify-between text-xs text-stone-400 font-bold mb-2.5">
                  <span>👥 MESA ({players.length} JUGADORES)</span>
                  {nextPlayer && (
                    <span className="text-amber-400">👉 Siguiente: <strong>{nextPlayer.name}</strong></span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 max-h-28 overflow-y-auto custom-scrollbar pr-1">
                  {players.map((p, idx) => {
                    const isCurrent = idx === currentPlayerIndex % (players.length || 1);
                    const isNext = nextPlayer && p.id === nextPlayer.id;
                    const pAnimal = getAnimalAvatar(p.animal);
                    return (
                      <span
                        key={p.id}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                          isCurrent
                            ? 'bg-amber-500/20 border-2 border-amber-400 text-amber-300 shadow-md ring-1 ring-amber-400/40'
                            : isNext
                            ? 'bg-stone-800/90 border border-amber-500/30 text-stone-200'
                            : 'bg-[#161214] border border-stone-800 text-stone-500'
                        }`}
                      >
                        <img src={pAnimal.image} alt={pAnimal.name} className="w-4 h-4 object-contain rounded" />
                        <span>{p.name}</span>
                        {isCurrent && <span className="text-[10px]">🎯</span>}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Acceso Rápido Ruleta de Castigo (Estilizado Speakeasy / Spicy) */}
              <button
                disabled={isSpinning}
                onClick={() => {
                  if (isSpinning) return;
                  dispatch({ type: 'OPEN_PENALTY_DIRECT' });
                }}
                className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-red-950 via-rose-900/80 to-red-950 hover:from-red-900 hover:via-rose-800 hover:to-red-900 border-2 border-red-500/60 hover:border-red-400 text-white font-display font-black text-xs sm:text-sm uppercase tracking-wider transition-all duration-200 active:scale-98 flex items-center justify-center gap-2.5 shadow-lg shadow-red-950/60 group disabled:opacity-45 disabled:pointer-events-none disabled:cursor-not-allowed"
                title={isSpinning ? 'Espera a que termine el giro' : 'Abrir Ruleta del Jugoso (Castigo)'}
              >
                <span className="text-base group-hover:rotate-12 transition-transform">🎲</span>
                <span className="drop-shadow-sm">Ruleta del Jugoso (Castigo)</span>
                <span className="text-[10px] bg-red-500/30 text-red-200 border border-red-400/40 px-2 py-0.5 rounded-full font-sans font-bold">
                  Spicy 🔥
                </span>
              </button>
            </div>
          </div>
        )}
      </main>



      {/* Footer informativo */}
      <footer className="w-full py-1.5 flex items-center justify-center shrink-0">
        <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-stone-900/70 border border-stone-800/80 text-[11px] text-stone-400 shadow-sm">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>Jugador <strong>{currentPlayerIndex + 1}</strong> de <strong>{players.length}</strong></span>
          <span className="text-stone-600">•</span>
          <span className="text-amber-400/90 font-semibold">
            {isFreeMode
              ? selectedGameTypeObj
                ? `A la Carta • ${selectedGameTypeObj.name}`
                : 'Modo A la Carta'
              : 'Modo Ruleta'}
          </span>
        </div>
      </footer>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODALES GLOBALES UNIFICADOS (Renderizados una sola vez)   */}
      {/* ========================================================= */}

      {/* Modal de Tarjeta del Reto (solo visible en pantallas de juego principal; en pausa/menú se conserva para reanudar) */}
      {currentCard && (screen === 'game' || screen === 'freemode') && (
        <CardModal
          card={currentCard}
          activePlayer={activePlayer}
          currentMode={currentMode}
          onClose={handleCloseCard}
          onTriggerPenalty={handleTriggerPenalty}
          initialModalState={cardModalState}
          onModalStateChange={handleCardModalStateChange}
        />
      )}

      {/* Modal de Ruleta de Castigo adaptativa */}
      <PenaltyWheelModal
        isOpen={showPenaltyModal && (screen === 'game' || screen === 'freemode')}
        onClose={handleClosePenalty}
        currentMode={currentMode}
        initialResult={penaltyModalState.result}
        initialRetoDetalle={penaltyModalState.retoDetalle}
        onPenaltyStateChange={handlePenaltyStateChange}
      />

      {/* Modal de Selección de Modos de Juego */}
      <ModeSelectorModal
        isOpen={showModeModal}
        onClose={() => setShowModeModal(false)}
        currentMode={currentMode}
        onSelectMode={handleSelectMode}
      />

      {/* Modal de Opciones y Configuración */}
      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        isDarkMode={isDarkMode}
        onToggleTheme={handleToggleTheme}
        volume={volume}
        onChangeVolume={handleChangeVolume}
        wheelSound={wheelSound}
        onToggleWheelSound={handleToggleWheelSound}
        keepScreenOn={keepScreenOn}
        onToggleKeepScreenOn={handleToggleKeepScreenOn}
        hasActiveSession={hasActiveSession}
        onResetSession={handleResetSession}
        players={players}
        onUpdatePlayers={setPlayers}
        allowAddPlayers={!(screen === 'caballos' && caballosPhase === 'racing')}
        addBlockedReason="No se pueden añadir jugadores mientras la carrera está en curso (incorporación justa). Podrás sumarlos al iniciar una nueva carrera."
        minPlayers={screen === 'caballos' || screen === 'trivia_bomba' ? 1 : 2}
      />

      {/* Modal de Recuperación / Reinicio Explicado por Sesión Incompatible */}
      <SessionRecoveryModal
        issue={sessionIssue}
        playersCount={players.length}
        onRecoverCompatible={handleRecoverCompatible}
        onResetSession={handleResetSession}
      />

      {/* Modal Recuperable de Mazo Vacío (DJ-13) */}
      <EmptyDeckModal
        info={emptyDeckInfo}
        onReshuffle={handleReshuffleEmptyCategory}
        onSelectAlternative={handleSelectAlternativeCategory}
        onGoToMenu={() => {
          setEmptyDeckInfo(null);
          setScreen('menu');
        }}
        onClose={() => setEmptyDeckInfo(null)}
      />

      {/* Modal de Reglas de la Casa */}
      {showRules && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-sm sm:max-w-md bg-[#161214] border border-amber-900/40 rounded-3xl p-6 shadow-2xl text-stone-100">
            <h3 className="text-xl font-display font-black text-amber-400 mb-3">
              🍹 Reglas de la Casa
            </h3>
            <ul className="text-sm text-stone-300 space-y-2 mb-6">
              <li>✨ <strong>Un solo celular:</strong> Se van pasando el teléfono en cada turno.</li>
              <li>🎯 <strong>Modo Ruleta:</strong> El azar decide qué categoría juegas.</li>
              <li>🎴 <strong>Modo a la Carta:</strong> El jugador en turno elige libremente qué dinámica jugar.</li>
              <li>🎲 <strong>¿No quieres hacerlo?:</strong> Si te rehúsas a responder o hacer el reto, gira la <em>Ruleta del Jugoso</em> para probar tu suerte.</li>
              <li>🧃 <strong>Modos de juego:</strong> Cambia la intensidad arriba (desde *Vasito 250ml* hasta *Camión 3 Ton*).</li>
              <li>💧 <strong>Toma con cabeza:</strong> Puedes jugar con cerveza, tragos, agua o jugo. ¡No hay obligación de beber alcohol!</li>
            </ul>
            <button
              onClick={() => setShowRules(false)}
              className="w-full py-3 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:brightness-110 active:scale-98 text-stone-950 rounded-xl font-display font-black text-sm uppercase tracking-wide transition border border-amber-300 shadow-lg"
            >
              ¡Entendido, a Jugar!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
