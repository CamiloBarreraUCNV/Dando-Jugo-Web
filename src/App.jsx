import { normalizeColor, PALETTE_TOKENS, PALETTE_OVERRIDE_TOKENS, resolvePalette } from './utils/palette';
import React, { useState, useEffect, useLayoutEffect, useCallback, useRef, useReducer } from 'react';
import Roulette from './components/Roulette';
import CardModal from './components/CardModal';
import PenaltyWheelModal from './components/PenaltyWheelModal';
import MainMenu from './components/MainMenu';
import PlayerSetup from './components/PlayerSetup';
import SettingsModal from './components/SettingsModal';
import SessionRecoveryModal from './components/SessionRecoveryModal';
import EmptyDeckModal from './components/EmptyDeckModal';
import FreePlaySelector from './components/FreePlaySelector';
import CategoryDeckView from './components/CategoryDeckView';
import { AgeWarning, BrandFrame, ModalLayer, ModalSuppressProvider, useAgeDeclaration } from './components/BrandUI';
import { GameBrief, GameConfiguration, GamePicker, GameRules, games } from './components/GamePreparation';
import { INTENSITY_LEVELS } from './utils/verdadRetoData';
import './brand.css';
import CuartoReyGame from './components/CuartoReyGame';
import VerdadRetoGame from './components/VerdadRetoGame';
import CarreraCaballosGame from './components/CarreraCaballosGame';
import JuegoApuestasGame from './components/JuegoApuestasGame';
import TriviaBombaGame from './components/TriviaBombaGame';
import { deckManager, GAME_TYPES } from './utils/deckManager';
import { verdadRetoManager } from './utils/verdadRetoData';
import {
  GAME_PHASES,
  PLAYABLE_GAME_SCREENS,
  SAVED_GAME_LABELS,
  createInitialLifecycleState,
  gameLifecycleReducer,
  minimumPlayersForGame,
  normalizeRouletteRounds,
  normalizeTriviaFuseConfig,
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

  const defaultScreen = 'menu';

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
        screen: defaultScreen,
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
        hasActiveSession: Boolean(restoredLastGame),
        rouletteTotalRounds: s.rouletteProgress?.totalRounds ?? table.preferences.rouletteRounds,
        rouletteCurrentRound: s.rouletteProgress?.currentRound ?? 1,
        rouletteTurnsInRound: s.rouletteProgress?.turnsInRound ?? 0,
        rouletteTotalTurnsCompleted: s.rouletteProgress?.totalTurnsCompleted ?? 0,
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
  const [ageAccepted, acceptAge] = useAgeDeclaration();
  const [initial] = useState(() => bootstrapInitialState());

  // 1. Estado de Jugadores y Preferencias (persistido en dando_jugo_table_v1 + claves legacy)
  const [players, setPlayers] = useState(initial.players);
  const [theme, setTheme] = useState(initial.preferences.theme);
  const [colorAssist, setColorAssist] = useState(initial.preferences.colorAssist);
  const [paletteEnabled, setPaletteEnabled] = useState(initial.preferences.paletteEnabled);
  const [palette, setPalette] = useState(initial.preferences.palette);
  const [basePalette, setBasePalette] = useState(null);
  const [volume, setVolume] = useState(initial.preferences.volume);
  const [wheelSound, setWheelSound] = useState(initial.preferences.wheelSound);
  const [keepScreenOn, setKeepScreenOn] = useState(initial.preferences.keepScreenOn);
  const [currentMode, setCurrentMode] = useState(initial.preferences.mode);
  const [rouletteRounds, setRouletteRounds] = useState(initial.preferences.rouletteRounds);
  const [triviaFuse, setTriviaFuse] = useState(initial.preferences.triviaFuse);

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
    rouletteTotalRounds,
    rouletteCurrentRound,
    rouletteTurnsInRound,
    rouletteTotalTurnsCompleted,
    rouletteCompleted,
  } = lifecycle;

  const [selectedGame, setSelectedGame] = useState(null);
  const startRequest = useRef(null);
  const level = INTENSITY_LEVELS[0].id;
  const [draft, setDraft] = useState(null);
  const [overlay, setOverlay] = useState(null);
  const [paused, setPaused] = useState(false);
  const [finishedGame, setFinishedGame] = useState(null);
  const [finishedSummary, setFinishedSummary] = useState(null);
  const isPlaying = PLAYABLE_GAME_SCREENS.has(screen);
  const activeGame = games.find((game) => game.screen === screen);
  const isSpinning = phase === GAME_PHASES.SPINNING;

  const [sessionIssue, setSessionIssue] = useState(initial.sessionIssue);
  const [storageStatus, setStorageStatus] = useState(() => getStorageStatus());
  const [dismissedStorageBanner, setDismissedStorageBanner] = useState(false);
  const [tableWarning, setTableWarning] = useState(initial.tableWarning);
  const [emptyDeckInfo, setEmptyDeckInfo] = useState(null);

  // 3. Estados efímeros de UI (NO se persisten)
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [caballosPhase, setCaballosPhase] = useState('betting');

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
      rouletteTotalRounds: options.rouletteTotalRounds,
    });
  }, []);

  const handleSetSpinning = useCallback((spinning) => {
    dispatch({ type: spinning ? 'START_SPIN' : 'CANCEL_SPIN' });
  }, []);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.toggleAttribute('data-color-assist', colorAssist);
    for (const token of PALETTE_OVERRIDE_TOKENS) root.style.removeProperty(token);
    const computed = getComputedStyle(root);
    const base = Object.fromEntries(Object.entries(PALETTE_TOKENS).map(([role, token]) => [
      role, normalizeColor(computed.getPropertyValue(token).trim()),
    ]));
    const ready = Object.values(base).every(Boolean);
    setBasePalette((previous) => ready && Object.keys(base).some((role) => previous?.[role] !== base[role]) ? base : previous);
    const custom = ready && paletteEnabled && Object.keys(palette).length > 0;
    root.toggleAttribute('data-custom-palette', custom);
    if (custom) {
      const { tokens } = resolvePalette({ ...base, ...palette });
      for (const [token, value] of Object.entries(tokens)) root.style.setProperty(token, value);
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = getComputedStyle(root).getPropertyValue('--surface-canvas').trim();
  }, [theme, colorAssist, paletteEnabled, palette]);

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
        rouletteRounds,
        triviaFuse,
        theme,
        colorAssist,
        paletteEnabled,
        palette,
        volume,
        wheelSound,
        keepScreenOn,
      },
    });
  }, [players, currentMode, rouletteRounds, triviaFuse, theme, colorAssist, paletteEnabled, palette, volume, wheelSound, keepScreenOn]);

  // Persistir Sesión Activa automáticamente (nunca sobrescribe si hay conflicto pendiente de resolver)
  useEffect(() => {
    if (!ageAccepted || sessionIssue) return;
    const shouldPersist =
      (hasActiveSession && lastGameScreen) ||
      Boolean(currentCard) ||
      showPenaltyModal;

    if (!shouldPersist) return;

    const effectiveLastGameScreen = PLAYABLE_GAME_SCREENS.has(screen) ? screen : lastGameScreen;

    saveSessionState({
      screen: PLAYABLE_GAME_SCREENS.has(screen) ? screen : 'menu',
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
      rouletteProgress:
        effectiveLastGameScreen === 'game'
          ? {
              totalRounds: rouletteTotalRounds,
              currentRound: rouletteCurrentRound,
              turnsInRound: rouletteTurnsInRound,
              totalTurnsCompleted: rouletteTotalTurnsCompleted,
            }
          : null,
      decks: deckManager.serialize(),
    });
  }, [
    ageAccepted,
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
    rouletteTotalRounds,
    rouletteCurrentRound,
    rouletteTurnsInRound,
    rouletteTotalTurnsCompleted,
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

  const activePlayer = players[currentPlayerIndex % (players.length || 1)] || { name: 'Jugador 1' };
  const nextPlayer = players.length > 1 ? players[(currentPlayerIndex + 1) % players.length] : null;
  const selectedGameTypeObj = GAME_TYPES.find((g) => g.id === selectedFreePlayType) || (selectedFreePlayType === 'random' ? { name: 'Al Azar' } : null);

  // Guardar jugadores (mesa) conservando preferencias
  const handleSavePlayers = (newPlayers) => {
    setPlayers(newPlayers);
    setDraft(null);
    setScreen('select_game');
  };

  // Cambiar modo de juego
  const handleSelectMode = (modeId) => {
    setCurrentMode(modeId);
    soundManager.playTick(750);
  };

  // Cambiar cantidad de rondas de Ruleta (4 a 10, predeterminado 6)
  const handleSelectRouletteRounds = (rounds) => {
    setRouletteRounds(normalizeRouletteRounds(rounds));
    soundManager.playTick(750);
  };

  // Cambiar configuración del tiempo de la mecha de Trivia Bomba
  const handleSelectTriviaFuse = (nextFuse) => {
    setTriviaFuse(normalizeTriviaFuseConfig(nextFuse));
    soundManager.playTick(750);
  };

  // Ajustes de opciones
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
    clearSessionState();
    setCaballosPhase('betting');
    deckManager.reset();
    verdadRetoManager.resetAll();
    setSessionIssue(null);
    setEmptyDeckInfo(null);
    dispatch({ type: 'RESET_SESSION' });
  }, []);

  // Recuperar lo compatible desde una sesión con advertencia de versión/referencias
  const handleRecoverCompatible = useCallback(() => {
    const recovered = sessionIssue?.recoverableSession;
    if (!recovered) {
      handleResetSession();
      return;
    }

    if (!recovered.lastGameScreen && !PLAYABLE_GAME_SCREENS.has(recovered.screen)) {
      handleResetSession();
      return;
    }

    if (recovered.decks) {
      deckManager.restore(recovered.decks);
    }

    setSessionIssue(null);
    dispatch({ type: 'RECOVER_SESSION', recovered: { ...recovered, screen: 'menu', lastGameScreen: recovered.lastGameScreen || recovered.screen }, playersCount: players.length });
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

  const handlePassBeforeSpin = useCallback(() => {
    dispatch({ type: 'PASS_TURN_BEFORE_SPIN', sessionId, turnId, playersCount: players.length });
  }, [sessionId, turnId, players.length]);

  const handleToggleTheme = () => {
    setTheme((current) => ({
      dark: 'light', light: 'dark', 'dark-2': 'light-2', 'light-2': 'dark-2',
    })[current]);
  };

  const paletteColors = basePalette ? { ...basePalette, ...palette } : null;
  const hasPaletteOverrides = Object.keys(palette).length > 0;
  const paletteContrast = paletteEnabled && paletteColors && hasPaletteOverrides ? resolvePalette(paletteColors) : null;

  const isFreeMode = screen === 'freemode';

  const openPause = () => {
    if (isSpinning) dispatch({ type: 'CANCEL_SPIN' });
    setEmptyDeckInfo(null);
    setPaused(true);
    setOverlay('pause');
  };

  const openGameSettings = () => {
    openPause();
    setShowSettingsModal(true);
  };

  const closePause = () => {
    setOverlay(null);
    setPaused(false);
  };

  const startNewPreparation = () => {
    if (hasActiveSession) handleResetSession();
    setSelectedGame(null);
    setFinishedGame(null);
    setFinishedSummary(null);
    setOverlay(null);
    setScreen('players');
  };

  const startGame = (game) => {
    if (players.length < game.minimum || startRequest.current === lifecycle) return;
    startRequest.current = lifecycle;
    handleResetSession();
    setPaused(false);
    setOverlay(null);
    setFinishedGame(null);
    setFinishedSummary(null);
    setScreen(game.screen, game.screen === 'game' ? { rouletteTotalRounds: rouletteRounds } : {});
  };

  const finishGame = () => {
    setFinishedGame(activeGame);
    setFinishedSummary(null);
    handleResetSession();
    closePause();
    setScreen('finished');
  };

  useEffect(() => {
    if (screen !== 'game' || !rouletteCompleted) return;
    soundManager.playFanfare();
    const rouletteGame = games.find((game) => game.screen === 'game') || activeGame;
    setFinishedGame(rouletteGame);
    setFinishedSummary({
      roundsCompleted: rouletteTotalRounds,
      turnsCompleted: rouletteTotalTurnsCompleted,
    });
    handleResetSession();
    setOverlay(null);
    setPaused(false);
    setScreen('finished');
  }, [
    screen,
    rouletteCompleted,
    rouletteTotalRounds,
    rouletteTotalTurnsCompleted,
    activeGame,
    handleResetSession,
    setScreen,
  ]);

  const backAction = useRef(null);
  backAction.current = () => {
    if (showSettingsModal) setShowSettingsModal(false);
    else if (overlay === 'pause') closePause();
    else if (overlay) setOverlay(paused ? 'pause' : null);
    else if (isPlaying) openPause();
    else if (screen === 'configuration') setScreen('brief');
    else if (screen === 'brief') setScreen('select_game');
    else if (screen === 'select_game') setScreen('players');
    else if (screen !== 'menu') setScreen('menu');
    else return false;
    return true;
  };

  useEffect(() => {
    if (!ageAccepted) return;
    if (!history.state?.dandoJugo) history.pushState({ dandoJugo: true }, '');
    const onBack = (event) => {
      if (event.state?.dandoJugo) return;
      if (backAction.current()) history.pushState({ dandoJugo: true }, '');
      else history.back();
    };
    window.addEventListener('popstate', onBack);
    return () => window.removeEventListener('popstate', onBack);
  }, [ageAccepted]);

  const title = !ageAccepted ? 'Consentimiento informado' : activeGame?.name || ({
    menu: 'Menú principal', players: 'Jugadores', select_game: 'Selección de juegos',
    brief: 'Instrucciones', configuration: 'Configuración', finished: 'Fin de partida',
  })[screen] || 'Menú principal';

  const settingsDialog = showSettingsModal && (
    <ModalLayer className="brand-dialog-cover brand-legacy" label="Configuración" onCancel={() => setShowSettingsModal(false)}>
      <SettingsModal isOpen onClose={() => setShowSettingsModal(false)}
        theme={theme} onChangeTheme={setTheme}
        colorAssist={colorAssist} onChangeColorAssist={setColorAssist}
        paletteSettings={{
          enabled: paletteEnabled,
          onToggle: setPaletteEnabled,
          colors: paletteColors,
          onChange: (role, color) => setPalette((previous) => previous[role] === color ? previous : { ...previous, [role]: color }),
          onReset: () => setPalette({}),
          hasOverrides: hasPaletteOverrides,
          contrastAdjustment: paletteContrast?.textAdjusted || paletteContrast?.accentAdjusted,
        }}
        volume={volume} onChangeVolume={handleChangeVolume}
        wheelSound={wheelSound} onToggleWheelSound={handleToggleWheelSound}
        keepScreenOn={keepScreenOn} onToggleKeepScreenOn={handleToggleKeepScreenOn}
        hasActiveSession={hasActiveSession}
        onResetSession={isPlaying ? finishGame : hasActiveSession ? handleResetSession : null}
        players={players}
        onUpdatePlayers={setPlayers}
        allowAddPlayers={!(screen === 'caballos' && caballosPhase === 'racing')}
        addBlockedReason="La carrera está en curso. Puedes añadir jugadores al preparar la próxima."
        minPlayers={isPlaying ? minimumPlayersForGame(screen) : 1}
        allowBelowMin={screen === 'caballos' || !isPlaying} />
    </ModalLayer>
  );

  if (!ageAccepted) {
    return <BrandFrame title={title} theme={theme} menuView={!isPlaying} onToggleTheme={handleToggleTheme} onOpenSettings={isPlaying ? openGameSettings : () => setShowSettingsModal(true)}>
      <AgeWarning onAccept={acceptAge} />
      {settingsDialog}
    </BrandFrame>;
  }

  return (
    <BrandFrame title={title} theme={theme} menuView={!isPlaying} onToggleTheme={handleToggleTheme} onOpenSettings={isPlaying ? openGameSettings : () => setShowSettingsModal(true)}
      onHome={isPlaying ? openPause : () => setScreen('menu')}>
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

      {screen === 'players' && (
        <PlayerSetup
          players={players}
          draft={draft}
          onDraftChange={setDraft}
          onSavePlayers={handleSavePlayers}
          onCancel={() => setScreen('menu')}
        />
      )}
      {screen === 'menu' && (
        <MainMenu
          players={players}
          savedGameLabel={hasActiveSession && lastGameScreen ? SAVED_GAME_LABELS[lastGameScreen] : null}
          onContinue={() => dispatch({ type: 'RESUME_GAME' })}
          onNewGame={() => hasActiveSession ? setOverlay('replace') : startNewPreparation()}
          onOptions={() => setShowSettingsModal(true)}
        />
      )}
      {screen === 'select_game' && (
        <GamePicker
          focusGame={selectedGame?.screen}
          onSelect={(game) => { setSelectedGame(game); setScreen('brief'); }}
          onBack={() => setScreen('players')}
        />
      )}
      {screen === 'brief' && selectedGame && (
        <GameBrief game={selectedGame} onConfigure={() => setScreen('configuration')} onBack={() => setScreen('select_game')} />
      )}
      {screen === 'configuration' && selectedGame && (
        <GameConfiguration
          game={selectedGame}
          mode={currentMode}
          onModeChange={handleSelectMode}
          rouletteRounds={rouletteRounds}
          onRouletteRoundsChange={handleSelectRouletteRounds}
          triviaFuse={triviaFuse}
          onTriviaFuseChange={handleSelectTriviaFuse}
          players={players}
          onStart={() => startGame(selectedGame)}
          onBack={() => setScreen('brief')}
        />
      )}
      {screen === 'finished' && finishedGame && (
        <main className="brand-panel">
          <h2>Partida terminada</h2>
          <p>
            {finishedSummary
              ? `Completaron las ${finishedSummary.roundsCompleted} rondas de ${finishedGame.name} (${finishedSummary.turnsCompleted} turnos). Tu mesa sigue lista para jugar.`
              : 'Tu mesa sigue lista para jugar.'}
          </p>
          <div className="brand-button-row">
            <button className="brand-button brand-button-primary" onClick={() => startGame(finishedGame)}>Jugar otra vez</button>
            {(finishedGame.screen === 'game' || finishedGame.screen === 'trivia_bomba') && (
              <button className="brand-button" onClick={() => { setSelectedGame(finishedGame); setScreen('configuration'); }}>
                Configurar partida
              </button>
            )}
            <button className="brand-button" onClick={() => setScreen('select_game')}>Elegir otro juego</button>
          </div>
        </main>
      )}
      {isPlaying && (
        <div className="brand-game-controls">
          <button className="brand-button" onClick={openPause}>Menú de partida</button>
          <span className="brand-muted">
            {screen === 'game' ? `Ronda ${rouletteCurrentRound} de ${rouletteTotalRounds} · ` : ''}
            Mesa · {players.length} jugadores
          </span>
        </div>
      )}
      {isPlaying && (
        <ModalSuppressProvider suppressed={paused}>
          <section className="brand-legacy brand-live-game" key={sessionId} hidden={paused} aria-hidden={paused || undefined}>
      {/* 2.6 Pantalla Oficial de Cuarto Rey */}
      {screen === 'cuarto_rey' && (
        <CuartoReyGame
          players={players}
          onFinish={finishGame}
          onBack={openPause}
          onOpenSettings={openGameSettings}
        />
      )}

      {/* 2.7 Pantalla Oficial de Verdad o Reto (La Mesa Caliente) */}
      {screen === 'verdad_reto' && (
        <VerdadRetoGame
          players={players}
          initialLevel={level}
          onBack={openPause}
          onOpenSettings={openGameSettings}
        />
      )}

      {/* 2.8 Pantalla Oficial de Carrera de Caballos (Turf Club) */}
      {screen === 'caballos' && (
        <CarreraCaballosGame
          players={players}
          onFinish={finishGame}
          onBack={openPause}
          onOpenSettings={openGameSettings}
          onRacePhaseChange={setCaballosPhase}
          isPaused={paused}
        />
      )}

      {/* 2.9 Pantalla Oficial de Juego de las Apuestas (Mayor o Menor) */}
      {screen === 'apuestas' && (
        <JuegoApuestasGame
          players={players}
          onBack={openPause}
          onOpenSettings={openGameSettings}
        />
      )}

      {/* 2.10 Pantalla Oficial de Trivia Bomba (Papa Caliente Contrarreloj) */}
      {screen === 'trivia_bomba' && (
        <TriviaBombaGame
          players={players}
          fuseConfig={triviaFuse}
          onFinish={finishGame}
          onBack={openPause}
          onOpenSettings={openGameSettings}
          isPaused={paused}
        />
      )}

      {/* 3 & 4. Pantalla de Juego Activa (Ruleta o Modo a la Carta) */}
      {(screen === 'game' || screen === 'freemode') && (
        <div className="h-dvh max-h-dvh flex flex-col justify-between items-center px-4 pt-safe pb-safe max-w-md md:max-w-4xl lg:max-w-5xl mx-auto relative overflow-hidden w-full">
      {/* Indicador destacado del Turno del Jugador (Visible solo en Ruleta móvil; en A la Carta se integra en el selector) */}
      {!isFreeMode && (
        <div className="w-full my-2 flex flex-col items-center animate-in fade-in zoom-in-95 duration-200 shrink-0 md:hidden">
          <span className="round-turn-label round-muted text-xs font-black uppercase tracking-widest">
            RONDA {rouletteCurrentRound} DE {rouletteTotalRounds} · ES EL TURNO DE
          </span>
          <div className="flex items-center gap-3 mt-1 px-4 py-2 rounded-2xl round-surface border max-w-full">
            <img
              src={getAnimalAvatar(activePlayer?.animal).image}
              alt={getAnimalAvatar(activePlayer?.animal).name}
              className="w-11 h-11 object-contain rounded-xl bg-slate-950 p-0.5 border border-amber-400 drop-shadow"
            />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-display font-black tracking-wide break-words min-w-0">
                  {activePlayer.name}
                </span>
              </div>
              <span className="round-muted text-xs font-semibold block">
                {getAnimalAvatar(activePlayer?.animal).name} • {getAnimalAvatar(activePlayer?.animal).phrase}
              </span>
            </div>
          </div>
          <span className="round-handoff round-cue rounded-xl px-3 py-1.5 text-sm mt-2 font-semibold text-center break-words">
            👉 ¡Pásale el teléfono a {activePlayer.name}!
          </span>
        </div>
      )}

      {/* Centro: Ruleta interactiva O Selector A la Carta */}
      <main className={`w-full flex-1 flex flex-col ${isFreeMode ? 'min-h-0 justify-start overflow-hidden' : 'justify-center'} my-1`}>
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
              onSelectGameType={(gameTypeId) => dispatch({ type: 'SET_FREE_PLAY_TYPE', gameTypeId })}
              activePlayer={activePlayer}
            />
          )
        ) : (
          <div className="w-full h-full flex flex-col md:grid md:grid-cols-12 md:gap-8 items-center justify-center">
            
            {/* Columna Izquierda (7 cols en Tablet/Desktop): Ruleta */}
            <div className="w-full flex flex-col items-center justify-center md:col-span-7">
              <Roulette
                onSpinEnd={handleSpinEnd}
                onPassTurn={handlePassBeforeSpin}
                isSpinning={isSpinning}
                setIsSpinning={handleSetSpinning}
                sessionId={sessionId}
                turnId={turnId}
              />
            </div>

            {/* Columna Derecha (5 cols en Tablet/Desktop): Tablero de la Mesa & Jugador Activo */}
            <div className="hidden md:flex flex-col gap-4 md:col-span-5 w-full round-surface p-5 sm:p-6 rounded-3xl border shadow-sm">
              
              {/* Turno Actual */}
              <div className="border-b round-divider pb-3.5">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-black uppercase tracking-wider round-muted">
                    🏆 ES EL TURNO DE
                  </span>
                  <span className="round-cue rounded-full px-2.5 py-0.5 text-xs font-bold">
                    Ronda {rouletteCurrentRound}/{rouletteTotalRounds}
                  </span>
                </div>
                <div className="flex items-center gap-3.5">
                  <img
                    src={getAnimalAvatar(activePlayer?.animal).image}
                    alt={getAnimalAvatar(activePlayer?.animal).name}
                    className="w-14 h-14 object-contain rounded-2xl bg-[#0c0a0b] p-1 border-2 border-amber-400 drop-shadow-md"
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-2xl font-display font-black tracking-wide break-words min-w-0">
                        {activePlayer.name}
                      </span>
                    </div>
                    <span className="round-accent text-xs font-bold block">
                      {getAnimalAvatar(activePlayer?.animal).name}
                    </span>
                    <span className="round-muted text-xs italic block">
                      "{getAnimalAvatar(activePlayer?.animal).phrase}"
                    </span>
                  </div>
                </div>
              </div>

              {/* Mesa y Ronda de Jugadores */}
              <div className="round-inset p-3.5 rounded-2xl border">
                <div className="flex items-center justify-between round-muted text-xs font-bold mb-2.5">
                  <span>👥 MESA ({players.length} JUGADORES)</span>
                  {nextPlayer && (
                    <span className="round-accent">👉 Siguiente: <strong>{nextPlayer.name}</strong></span>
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
                            ? 'round-surface border-2'
                            : isNext
                            ? 'round-cue'
                            : 'round-surface border'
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
          <span>
            {!isFreeMode && (
              <>
                Ronda <strong>{rouletteCurrentRound}</strong> de <strong>{rouletteTotalRounds}</strong>
                <span className="text-stone-600 mx-1.5">•</span>
              </>
            )}
            Jugador <strong>{(currentPlayerIndex % (players.length || 1)) + 1}</strong> de <strong>{players.length}</strong>
          </span>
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

      </section>
        </ModalSuppressProvider>
      )}

      {currentCard && isPlaying && !paused && (
        <ModalLayer className="brand-dialog-cover brand-legacy" label="Carta del turno" onCancel={openPause}>
          <CardModal card={currentCard} activePlayer={activePlayer} currentMode={currentMode}
            allowPass={isFreeMode}
            onClose={handleCloseCard} onTriggerPenalty={handleTriggerPenalty}
            onOpenMenu={openPause} initialModalState={cardModalState}
            onModalStateChange={handleCardModalStateChange} />
        </ModalLayer>
      )}

      {showPenaltyModal && isPlaying && !paused && (
        <ModalLayer className="brand-dialog-cover brand-legacy" label="Ruleta del Jugoso" onCancel={openPause}>
          <PenaltyWheelModal isOpen onClose={handleClosePenalty} currentMode={currentMode}
            initialResult={penaltyModalState.result} initialRetoDetalle={penaltyModalState.retoDetalle}
            onPenaltyStateChange={handlePenaltyStateChange} onOpenMenu={openPause} />
        </ModalLayer>
      )}

      {overlay && !showSettingsModal && (
        <ModalLayer label={overlay === 'rules' ? 'Reglas' : overlay === 'pause' ? 'Menú de partida' : 'Confirmar acción'}
          onCancel={() => overlay === 'pause' ? closePause() : setOverlay(paused ? 'pause' : null)}>
          {overlay === 'pause' && <>
            <h2>Menú de partida</h2>
            <div className="brand-action-stack">
              <button className="brand-button brand-button-primary" onClick={closePause}>Reanudar</button>
              <button className="brand-button" onClick={() => setOverlay('rules')}>Ver reglas</button>
              <button className="brand-button" onClick={() => setShowSettingsModal(true)}>Configuraciones</button>
              <button className="brand-button" onClick={() => setOverlay('finish')}>Terminar partida</button>
              <button className="brand-button" onClick={() => { closePause(); setScreen('menu'); }}>Volver al menú con la partida guardada</button>
            </div>
          </>}
          {overlay === 'rules' && activeGame && <>
            <h2>Reglas de {activeGame.name}</h2>
            <GameRules game={activeGame} />
            <button className="brand-button" onClick={() => setOverlay('pause')}>Volver</button>
          </>}
          {(overlay === 'replace' || overlay === 'finish') && <>
            <h2>{overlay === 'replace' ? '¿Iniciar una partida nueva?' : '¿Terminar la partida?'}</h2>
            <p>Se perderán el turno y el progreso de la partida actual. La mesa de jugadores quedará guardada.</p>
            <div className="brand-button-row">
              <button className="brand-button" onClick={() => setOverlay(paused ? 'pause' : null)}>Cancelar</button>
              <button className="brand-button brand-button-primary" onClick={overlay === 'replace' ? startNewPreparation : finishGame}>
                {overlay === 'replace' ? 'Iniciar nueva partida' : 'Confirmar y terminar'}
              </button>
            </div>
          </>}
        </ModalLayer>
      )}

      {settingsDialog}

      {sessionIssue && (
        <ModalLayer className="brand-dialog-cover brand-legacy" label="Recuperación de partida">
          <SessionRecoveryModal issue={sessionIssue} playersCount={players.length}
            onRecoverCompatible={handleRecoverCompatible} onResetSession={handleResetSession} />
        </ModalLayer>
      )}

      {emptyDeckInfo && !paused && (
        <ModalLayer className="brand-dialog-cover brand-legacy" label="Mazo vacío" onCancel={() => setEmptyDeckInfo(null)}>
          <EmptyDeckModal info={emptyDeckInfo} onReshuffle={handleReshuffleEmptyCategory}
            onSelectAlternative={handleSelectAlternativeCategory}
            onGoToMenu={() => { setEmptyDeckInfo(null); openPause(); }}
            onClose={() => setEmptyDeckInfo(null)} />
        </ModalLayer>
      )}
    </BrandFrame>
  );
}
