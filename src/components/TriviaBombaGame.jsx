import React, { useState, useEffect, useRef } from 'react';
import { ModalLayer } from './BrandUI';
import {
  TriviaBombaManager,
  getCategoryStyle,
} from '../utils/triviaBombaData';
import { DEFAULT_TRIVIA_FUSE_CONFIG, resolveTriviaFuseBounds } from '../utils/gameLifecycle';
import { loadGameSessionSlice, saveGameSessionSlice } from '../utils/sessionStorage';
import { getAnimalAvatar } from '../utils/animalAvatars';
import { soundManager } from '../utils/soundEffects';

/**
 * Componente Visual de la Mecha que se quema según el tiempo restante y Bomba 3D
 */
function BombVisual({ tensionLevel, tensionRatio = 0, isExploded, isRunning = false, isPaused = false }) {
  // Configuración de colores y animaciones según la tensión invisible
  const tensionGlow = {
    calm: 'shadow-amber-500/20 border-stone-700',
    medium: 'shadow-orange-500/30 border-orange-500/40 animate-pulse',
    high: 'shadow-rose-600/40 border-rose-500/60 animate-bounce',
    critical: 'shadow-[0_0_45px_rgba(220,20,60,0.6)] border-[#DC143C] animate-shake',
  }[tensionLevel] || 'shadow-amber-500/20 border-stone-700';

  const sparkColor = {
    calm: 'bg-amber-400 text-amber-300 shadow-amber-400',
    medium: 'bg-orange-500 text-orange-300 shadow-orange-500',
    high: 'bg-rose-500 text-rose-300 shadow-rose-500',
    critical: 'bg-red-600 text-white shadow-red-600 animate-ping',
  }[tensionLevel] || 'bg-amber-400';

  const fuseGradient = {
    calm: 'from-amber-700 via-amber-500 to-yellow-300',
    medium: 'from-orange-700 via-orange-500 to-amber-300',
    high: 'from-rose-700 via-orange-500 to-amber-300',
    critical: 'from-red-700 via-rose-500 to-yellow-300',
  }[tensionLevel] || 'from-amber-700 via-amber-500 to-yellow-300';

  // Porcentaje visual de mecha restante (sin revelar segundos)
  const remainingPercent = isRunning
    ? Math.max(4, Math.min(100, (1 - Math.max(0, Math.min(1, tensionRatio))) * 100))
    : 100;

  if (isExploded) {
    return (
      <div className="relative flex flex-col items-center justify-center my-2 select-none">
        {/* Onda expansiva de fuego y humo */}
        <div className="absolute w-28 h-28 rounded-full bg-red-600/20 blur-xl animate-ping" />
        <div className="relative flex items-center justify-center gap-1.5">
          <span className="text-5xl sm:text-6xl animate-bounce drop-shadow-[0_0_35px_rgba(225,29,72,0.9)]">
            💥
          </span>
          <span className="text-3xl animate-pulse">🔥</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full flex flex-col items-center justify-center my-1 select-none gap-2">
      <div className="flex items-center justify-center gap-3 w-full max-w-xs">
        {/* Cuerpo esférico 3D de la Bomba Speakeasy */}
        <div className="relative flex items-center shrink-0">
          <div
            className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-stone-800 via-[#181215] to-black border-2 ${tensionGlow} shadow-2xl flex items-center justify-center relative overflow-hidden transition-all duration-300`}
          >
            {/* Brillo especular superior */}
            <div className="absolute top-1.5 left-2 w-3.5 h-2 bg-white/20 rounded-full -rotate-45 blur-[0.5px]" />

            {/* Ícono central de calavera / bomba según tensión */}
            <span className={`text-2xl sm:text-3xl ${tensionLevel === 'critical' ? 'animate-bounce text-rose-500' : 'text-stone-300'}`}>
              {tensionLevel === 'critical' ? '☠️' : '💣'}
            </span>
          </div>
          {/* Boquilla metálica de donde sale la mecha */}
          <div className="w-2 h-4 bg-stone-600 border border-stone-500 rounded-r-sm -ml-0.5 z-10" />
        </div>

        {/* Mecha horizontal que se va quemando hacia la bomba */}
        <div className="flex-1 flex flex-col gap-1 min-w-0">
          <div className="relative w-full h-3.5 bg-stone-900/90 border border-stone-800 rounded-full overflow-visible flex items-center px-0.5 shadow-inner">
            {/* Rastro quemado / ceniza */}
            <div className="absolute inset-x-1 h-1 border-t border-dashed border-stone-700/70 pointer-events-none" />

            {/* Cuerda restante quemándose desde la derecha hacia la bomba (izquierda) */}
            <div
              className={`relative h-2 rounded-full bg-gradient-to-r ${fuseGradient} transition-all duration-700 ease-linear shadow-sm`}
              style={{ width: `${remainingPercent}%` }}
            >
              {/* Chispa viva en la punta de la mecha */}
              {!isPaused && (
                <div className="absolute -right-2.5 top-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none">
                  <span className={`w-4 h-4 rounded-full ${sparkColor} opacity-80 blur-[2px] animate-ping`} />
                  <span className="absolute text-sm leading-none drop-shadow">
                    {tensionLevel === 'critical' ? '🔥' : '✨'}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between text-[9px] font-bold uppercase tracking-wider px-0.5">
            <span className={tensionLevel === 'critical' ? 'text-rose-400 animate-pulse' : 'text-stone-400'}>
              {isPaused ? '⏸ Mecha en pausa' : isRunning ? '🔥 Mecha ardiendo...' : 'Mecha lista'}
            </span>
            <span className="text-stone-500">
              {tensionLevel === 'critical'
                ? '¡Peligro!'
                : tensionLevel === 'high'
                ? 'Alta tensión'
                : tensionLevel === 'medium'
                ? 'Calentando'
                : 'En curso'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Componente Principal: Trivia Bomba (La Papa Caliente Contrarreloj)
 * Modo Virtual Oficial: 100 Preguntas, Temporizador Invisible, Pase Rápido y Clímax de Detonación
 */
export default function TriviaBombaGame({
  players = [],
  fuseConfig = DEFAULT_TRIVIA_FUSE_CONFIG,
  onBack,
  onFinish,
  onOpenSettings,
  isPaused = false,
}) {
  const resolvedFuse = resolveTriviaFuseBounds(fuseConfig);
  const effectivePlayers =
    players && players.length >= 2
      ? players
      : [
          { id: '1', name: 'Jugador 1', animal: 'perro' },
          { id: '2', name: 'Jugador 2', animal: 'gato' },
        ];

  const [savedSlice] = useState(() => loadGameSessionSlice('trivia_bomba'));

  // Instancia única del motor de juego (hidratada si existía sesión)
  const [manager] = useState(() => {
    const mgr = new TriviaBombaManager({
      players: effectivePlayers,
      minDuration: resolvedFuse.minDuration,
      maxDuration: resolvedFuse.maxDuration,
    });
    if (savedSlice) {
      mgr.restore(savedSlice);
    }
    return mgr;
  });

  // Estado sincronizado desde el motor
  const [gameState, setGameState] = useState(() => manager.getSnapshot());

  // Estado de ventana de pase de teléfono ("¿Estás listo?") con reloj en pausa
  const [awaitingHandoff, setAwaitingHandoff] = useState(
    () => Boolean(savedSlice && savedSlice.status === 'running' && savedSlice.awaitingHandoff)
  );
  const [handoffInfo, setHandoffInfo] = useState(() =>
    savedSlice && savedSlice.status === 'running' && savedSlice.awaitingHandoff
      ? {
          fromPlayer: savedSlice.handoffFromPlayer || null,
          toPlayer: manager.getActivePlayer(),
          pot: manager.pot,
        }
      : null
  );

  // Si se recargó con la bomba activa (y no estaba en ventana de pase), entra en pausa segura sin revelar el tiempo secreto
  const [isPausedByReload, setIsPausedByReload] = useState(
    () => Boolean(savedSlice && savedSlice.status === 'running' && !savedSlice.awaitingHandoff)
  );

  // Estado de feedback visual de respuesta (efímero, no se persiste)
  const [feedback, setFeedback] = useState(null);
  const [selectedKey, setSelectedKey] = useState(null);
  const [isAnswering, setIsAnswering] = useState(false);
  const [showBlastFlash, setShowBlastFlash] = useState(false);

  // Referencia al intervalo del temporizador invisible y timeouts de UI
  const timerRef = useRef(null);
  const feedbackTimerRef = useRef(null);
  const flashTimerRef = useRef(null);
  const answeringRef = useRef(false);
  const wasRunningBeforePauseRef = useRef(false);

  const clearAllTimers = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = null;
    }
    if (flashTimerRef.current) {
      clearTimeout(flashTimerRef.current);
      flashTimerRef.current = null;
    }
  };

  const persistSlice = (overrides = {}) => {
    saveGameSessionSlice('trivia_bomba', {
      ...manager.serialize(),
      awaitingHandoff,
      handoffFromPlayer: handoffInfo?.fromPlayer || null,
      ...overrides,
    });
  };

  // Sincronizar jugadores si cambian
  useEffect(() => {
    manager.setPlayers(effectivePlayers);
    setGameState(manager.getSnapshot());
  }, [effectivePlayers]);

  // Actualizar duración configurada de la mecha cuando la ronda aún no está corriendo
  useEffect(() => {
    if (manager.status === 'running') return;
    manager.setFuseBounds(resolvedFuse.minDuration, resolvedFuse.maxDuration);
    setGameState(manager.getSnapshot());
  }, [manager, resolvedFuse.minDuration, resolvedFuse.maxDuration]);

  // Pausar y reanudar la mecha cuando el menú de pausa/configuración está abierto
  useEffect(() => {
    if (isPaused) {
      if (timerRef.current !== null) {
        wasRunningBeforePauseRef.current = true;
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    } else if (
      wasRunningBeforePauseRef.current &&
      manager.status === 'running' &&
      !awaitingHandoff &&
      !isPausedByReload &&
      timerRef.current === null
    ) {
      wasRunningBeforePauseRef.current = false;
      startInvisibleTimer();
    }
  }, [isPaused, awaitingHandoff, isPausedByReload]);

  // Limpiar temporizadores al desmontar
  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, []);

  const syncState = (persistOverrides = {}) => {
    setGameState(manager.getSnapshot());
    persistSlice(persistOverrides);
  };

  // Arrancar el intervalo del reloj invisible (usado al iniciar o al reanudar tras recarga/pase)
  const startInvisibleTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      const tickResult = manager.tick(1);
      syncState({ awaitingHandoff: false, handoffFromPlayer: null });

      if (tickResult.isExploded) {
        clearAllTimers();
        setAwaitingHandoff(false);
        setHandoffInfo(null);
        setFeedback(null);
        setSelectedKey(null);
        setIsAnswering(false);
        soundManager.playBombBlast(); // 💥 Gran detonación sub-bass con ruido blanco y metralla

        // Disparar flash visual (Paso 3 y 4)
        setShowBlastFlash(true);
        flashTimerRef.current = setTimeout(() => {
          flashTimerRef.current = null;
          setShowBlastFlash(false);
        }, 500);
      } else {
        // Tic-Tac progresivo sintetizado según el nivel de tensión (Paso 4)
        soundManager.playBombTensionTick(tickResult.tensionLevel);
      }
    }, 1000);
  };

  // Reanudar la mecha tras una recarga sin revelar el tiempo secreto
  const handleResumeRound = () => {
    if (timerRef.current !== null) return;
    soundManager.playFuseSizzle();
    soundManager.playTimerStart();
    setIsPausedByReload(false);
    startInvisibleTimer();
  };

  // Confirmar que el siguiente jugador está listo y reanudar el reloj
  const handleConfirmReady = () => {
    if (timerRef.current !== null) return;
    soundManager.playFuseSizzle();
    soundManager.playTimerStart();
    setAwaitingHandoff(false);
    setHandoffInfo(null);
    setFeedback(null);
    setSelectedKey(null);
    setIsAnswering(false);
    answeringRef.current = false;
    syncState({ awaitingHandoff: false, handoffFromPlayer: null });
    startInvisibleTimer();
  };

  // Iniciar la ronda
  const handleStartRound = () => {
    if (manager.status === 'running') return;
    clearAllTimers();
    answeringRef.current = false;
    wasRunningBeforePauseRef.current = false;
    soundManager.playFuseSizzle();
    soundManager.playTimerStart();
    manager.startRound();
    setIsPausedByReload(false);
    setAwaitingHandoff(false);
    setHandoffInfo(null);
    setFeedback(null);
    setSelectedKey(null);
    setIsAnswering(false);
    setShowBlastFlash(false);
    syncState({ awaitingHandoff: false, handoffFromPlayer: null });
    startInvisibleTimer();
  };

  // Detener y reiniciar
  const handleResetGame = () => {
    clearAllTimers();
    answeringRef.current = false;
    wasRunningBeforePauseRef.current = false;
    soundManager.playTick(500);
    manager.reset();
    setIsPausedByReload(false);
    setAwaitingHandoff(false);
    setHandoffInfo(null);
    setFeedback(null);
    setSelectedKey(null);
    setIsAnswering(false);
    setShowBlastFlash(false);
    syncState({ awaitingHandoff: false, handoffFromPlayer: null });
  };

  // Procesar respuesta a una alternativa
  const handleSelectOption = (key) => {
    if (gameState.status !== 'running' || isAnswering || answeringRef.current || isPausedByReload || awaitingHandoff) return;

    answeringRef.current = true;
    setIsAnswering(true);
    setSelectedKey(key);

    const result = manager.submitAnswer(key);

    if (result.isCorrect) {
      // Pausar inmediatamente el reloj mientras pasan el teléfono
      clearAllTimers();
      soundManager.playBombPass(); // 🔔 Campanilla alegre de pase de teléfono
      setFeedback(null);
      setSelectedKey(null);
      setIsAnswering(false);
      setAwaitingHandoff(true);
      setHandoffInfo({
        fromPlayer: result.fromPlayer,
        toPlayer: result.toPlayer,
        pot: result.pot,
      });
      syncState({ awaitingHandoff: true, handoffFromPlayer: result.fromPlayer });
    } else {
      soundManager.playChickenPenalty();
      // REGLA CLAVE: NO MOSTRAR LA RESPUESTA CORRECTA.
      // Borde rojo durante 1 segundo y nueva pregunta inmediata (con mínimo 2s garantizados).
      setFeedback({
        type: 'wrong',
        player: result.player,
      });

      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = setTimeout(() => {
        feedbackTimerRef.current = null;
        answeringRef.current = false;
        setFeedback(null);
        setSelectedKey(null);
        setIsAnswering(false);
        syncState({ awaitingHandoff: false, handoffFromPlayer: null });
      }, 1000);
    }
  };

  const activeAvatar = getAnimalAvatar(gameState.activePlayer?.animal);
  const nextAvatar = getAnimalAvatar(gameState.nextPlayer?.animal);
  const currentQ = gameState.currentQuestion;
  const categoryStyle = currentQ ? getCategoryStyle(currentQ.categoria) : getCategoryStyle('General');

  const isWrongFeedback = feedback && feedback.type === 'wrong';
  const isCorrectFeedback = feedback && feedback.type === 'correct';

  return (
    <div className="h-dvh max-h-dvh flex flex-col justify-between items-center px-3 sm:px-4 pt-safe pb-safe max-w-md md:max-w-4xl lg:max-w-5xl mx-auto relative overflow-hidden overflow-x-hidden w-full animate-in fade-in duration-200 text-stone-100 select-none">
      {/* 1. Header Superior */}
      <header className="w-full flex items-center justify-between py-1.5 sm:py-2 border-b border-stone-800/80 shrink-0 gap-2">
        <button
          onClick={() => {
            clearAllTimers();
            onBack();
          }}
          className="flex items-center gap-1 text-xs bg-stone-900/90 hover:bg-stone-800 active:scale-95 text-stone-200 font-bold px-3 py-1.5 rounded-xl border border-stone-700/80 transition shadow cursor-pointer"
          title="Volver a Otros Juegos"
        >
          <span>←</span>
          <span>Volver</span>
        </button>

        <div className="text-center min-w-0">
          <div className="flex items-center justify-center gap-1.5">
            <span className="text-base sm:text-lg">💣</span>
            <h2 className="font-display font-black text-sm sm:text-base text-red-400 tracking-wide truncate">
              Trivia Bomba
            </h2>
          </div>
          <span className="text-[9px] sm:text-[10px] text-stone-400 block truncate">
            Papa Caliente • Contrarreloj
          </span>
        </div>

        {onOpenSettings && (
          <button
            onClick={onOpenSettings}
            className="text-sm bg-stone-900/90 hover:bg-stone-800 active:scale-95 text-stone-300 font-bold p-1.5 rounded-xl border border-stone-700/80 transition cursor-pointer"
            title="Ajustes"
          >
            ⚙️
          </button>
        )}
      </header>

      {/* 2. Cuerpo Central del Juego */}
      <main className="w-full flex-1 min-h-0 flex flex-col justify-between py-1 overflow-x-hidden overflow-y-auto no-scrollbar">
        {/* Barra Superior: Turno del Jugador, Pase y Pozo de la Bomba */}
        <div className="w-full flex items-center justify-between gap-1.5 mb-1 shrink-0">
          {/* Jugador con el teléfono en la mano */}
          <div className="flex items-center gap-1.5 bg-[#191416] border border-stone-800 px-2.5 py-1 rounded-2xl min-w-0">
            <img
              src={activeAvatar.image}
              alt={gameState.activePlayer?.name}
              className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg object-contain border border-amber-400/50 shrink-0"
            />
            <div className="min-w-0">
              <span className="text-[8px] sm:text-[9px] text-stone-400 block uppercase tracking-wider font-bold">
                Tiene el teléfono:
              </span>
              <span className="text-xs font-black text-amber-300 truncate block">
                {gameState.activePlayer?.name}
              </span>
            </div>
          </div>

          {/* Pozo Acumulado de la Bomba */}
          <div className={`flex items-center gap-1.5 px-3 py-1 rounded-2xl border transition-all duration-300 shadow-md ${
            gameState.status === 'running'
              ? 'bg-gradient-to-r from-red-950/80 via-rose-900/60 to-red-950/80 border-red-500/70 shadow-red-950/50'
              : 'bg-[#191416] border-stone-800'
          }`}>
            <span className="text-base sm:text-lg animate-pulse">🍺</span>
            <div>
              <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-wider text-red-300 block leading-tight">
                Pozo Bomba:
              </span>
              <span className="text-xs sm:text-sm font-black text-white leading-tight">
                {gameState.pot} {gameState.pot === 1 ? 'Sorbo' : 'Sorbos'}
              </span>
            </div>
          </div>

          {/* Siguiente Jugador (A quién le toca recibirla) */}
          <div className="hidden sm:flex items-center gap-1.5 bg-black/40 border border-white/10 px-2.5 py-1 rounded-2xl shrink-0">
            <span className="text-[9px] text-stone-400 font-bold">Pasa a:</span>
            <img
              src={nextAvatar.image}
              alt={gameState.nextPlayer?.name}
              className="w-4 h-4 rounded-sm object-contain"
            />
            <span className="text-xs font-bold text-stone-300 truncate max-w-[80px]">
              {gameState.nextPlayer?.name}
            </span>
          </div>
        </div>

        {/* ------------------------------------------------------------- */}
        {/* PANTALLA A: ESTADO IDLE (Antes de Iniciar la Mecha)           */}
        {/* ------------------------------------------------------------- */}
        {gameState.status === 'idle' && (
          <div className="w-full border-2 border-stone-800 bg-[#120e10] rounded-2xl p-4 shadow-2xl flex flex-col items-center justify-center relative my-auto text-center gap-3">
            <BombVisual tensionLevel="calm" isExploded={false} />

            <div>
              <h3 className="font-display font-black text-lg sm:text-xl text-red-400 mb-1">
                ¿Listos para encender la mecha?
              </h3>
              <p className="text-xs text-stone-300 max-w-sm mx-auto leading-relaxed">
                La bomba tiene un <strong>tiempo secreto aleatorio</strong>. Responde la pregunta en voz alta. Si aciertas, <strong>¡pásale el teléfono volando al siguiente!</strong> Si te explota en la mano, ¡te bebes todo el pozo!
              </p>
            </div>

            <div className="p-2.5 rounded-xl bg-black/50 border border-stone-800 text-[11px] text-stone-400 max-w-xs space-y-1 text-left">
              <div className="flex items-center gap-1.5 text-stone-300 font-bold">
                <span>⏱️</span>
                <span>
                  {gameState.minDuration === gameState.maxDuration
                    ? `Reloj invisible de ${gameState.minDuration} segundos`
                    : `Reloj invisible de ${gameState.minDuration} a ${gameState.maxDuration} segundos`}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-stone-300 font-bold">
                <span>⚡</span>
                <span>Si fallas, nueva pregunta sin spoilers</span>
              </div>
              <div className="flex items-center gap-1.5 text-stone-300 font-bold">
                <span>🍻</span>
                <span>Cada acierto suma +1 sorbo al pozo</span>
              </div>
            </div>

            <button
              onClick={handleStartRound}
              className="w-full max-w-xs py-3 px-6 rounded-2xl bg-gradient-to-r from-red-600 via-rose-600 to-amber-500 hover:brightness-110 active:scale-95 text-white font-display font-black text-sm uppercase tracking-wider border border-red-300 shadow-xl shadow-red-600/30 transition cursor-pointer flex items-center justify-center gap-2 mt-1"
            >
              <span>🔥</span>
              <span>¡Encender Mecha e Iniciar!</span>
            </button>
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* PANTALLA B: ESTADO RUNNING (Ronda Activa / Bomba Tic-Tac)     */}
        {/* ------------------------------------------------------------- */}
        {gameState.status === 'running' && currentQ && (
          <div className={`w-full border-2 rounded-2xl p-2.5 sm:p-3 shadow-2xl flex flex-col items-center justify-between relative my-auto transition-all duration-300 ${
            isWrongFeedback
              ? 'bg-gradient-to-b from-[#2e0911] via-[#1a060b] to-[#0f0407] border-[#DC143C] shadow-[0_0_30px_rgba(220,20,60,0.45)] animate-shake'
              : isCorrectFeedback
              ? 'bg-gradient-to-b from-[#0c2417] via-[#081810] to-[#040c08] border-emerald-500 shadow-[0_0_30px_rgba(16,185,129,0.35)]'
              : 'bg-[#120e10] border-red-500/30 shadow-red-950/20'
          }`}>
            {/* Cabecera de la Tarjeta de Pregunta (oculta mientras está en pausa para evitar ventajas) */}
            {!isPausedByReload && !awaitingHandoff ? (
              <div className="w-full flex items-center justify-between gap-2 border-b border-white/10 pb-1.5">
                <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border flex items-center gap-1 ${categoryStyle.badge}`}>
                  <span>{categoryStyle.icon}</span>
                  <span>{currentQ.categoria || 'Trivia'}</span>
                </span>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-stone-400 bg-black/40 px-2 py-0.5 rounded-md border border-white/10">
                    Dificultad {currentQ.dificultad || 5}/10
                  </span>
                  <span className="text-[10px] font-black text-amber-400">
                    #{currentQ.id}
                  </span>
                </div>
              </div>
            ) : (
              <div className="w-full flex items-center justify-center border-b border-white/10 pb-1.5">
                <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  🔒 Pregunta oculta hasta reanudar
                </span>
              </div>
            )}

            {/* Bomba animada con mecha que se quema según el tiempo restante */}
            <BombVisual
              tensionLevel={gameState.tensionLevel}
              tensionRatio={gameState.tensionRatio}
              isExploded={false}
              isRunning={true}
              isPaused={isPausedByReload || awaitingHandoff}
            />

            {/* Estado Pausado: solo muestra "Reanudar Mecha" sin revelar la pregunta ni alternativas */}
            {isPausedByReload ? (
              <div className="w-full p-4 rounded-2xl bg-amber-950/80 border-2 border-amber-400/70 text-center my-2 flex flex-col items-center gap-3 shadow-lg">
                <div className="text-sm sm:text-base font-display font-black text-amber-300">
                  ⏸ Mecha pausada
                </div>
                <p className="text-xs text-stone-200 leading-snug max-w-xs">
                  La pregunta permanecerá oculta hasta que reanudes la mecha para evitar ventajas.
                </p>
                <div className="w-full flex items-center gap-2 mt-1">
                  <button
                    type="button"
                    onClick={handleResumeRound}
                    className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-amber-500 hover:brightness-110 active:scale-95 text-stone-950 font-display font-black text-xs sm:text-sm uppercase tracking-wider shadow cursor-pointer"
                  >
                    ▶ Reanudar Mecha
                  </button>
                  <button
                    type="button"
                    onClick={handleResetGame}
                    className="py-3 px-3.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 border border-stone-700 font-bold text-xs cursor-pointer"
                  >
                    ↺ Reiniciar
                  </button>
                </div>
              </div>
            ) : !awaitingHandoff ? (
              <>
                {/* Texto de la Pregunta */}
                <div className="my-2 text-center px-1">
                  <h3 className="font-display font-black text-sm sm:text-base md:text-lg text-white leading-snug drop-shadow-sm">
                    {currentQ.pregunta}
                  </h3>
                </div>

                {/* Banner de Feedback (Acierto o Fallo sin spoiler) */}
                {feedback && (
                  <div className={`w-full p-2 rounded-xl text-center text-xs font-bold border transition animate-in fade-in duration-150 my-1 ${
                    feedback.type === 'correct'
                      ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200'
                      : 'bg-rose-950/90 border-[#DC143C] text-rose-200 animate-shake'
                  }`}>
                    {feedback.type === 'correct' ? (
                      <div className="flex flex-col items-center">
                        <span className="text-emerald-300 font-black text-xs sm:text-sm">
                          🎉 ¡CORRECTO! (+1 Sorbo al Pozo)
                        </span>
                        <span className="text-white text-xs font-black mt-0.5 animate-pulse">
                          👉 ¡PÁSALE EL TELÉFONO RÁPIDO A {feedback.toPlayer?.name}!
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center gap-1.5 text-rose-300 font-bold">
                        <span>❌</span>
                        <span>¡Respuesta incorrecta! Responde la siguiente de inmediato:</span>
                      </div>
                    )}
                  </div>
                )}

                {/* 4 Alternativas de Respuesta (A, B, C, D) */}
                <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2 mt-1">
                  {['A', 'B', 'C', 'D'].map((key) => {
                    const optionText = currentQ.opciones?.[key] || '';
                    const isSelected = selectedKey === key;

                    return (
                      <button
                        key={key}
                        onClick={() => handleSelectOption(key)}
                        disabled={isAnswering || isPausedByReload || awaitingHandoff}
                        className={`p-2 sm:p-2.5 rounded-xl border text-left flex items-center gap-2 transition-all cursor-pointer disabled:opacity-60 ${
                          isSelected && isWrongFeedback
                            ? 'bg-red-950/90 border-[#DC143C] text-red-200'
                            : isSelected && isCorrectFeedback
                            ? 'bg-emerald-950/90 border-emerald-500 text-emerald-200'
                            : 'bg-black/50 border-stone-800 hover:border-amber-400/70 hover:brightness-110 active:scale-95 text-stone-200'
                        }`}
                      >
                        <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${
                          isSelected && isWrongFeedback
                            ? 'bg-red-600 text-white'
                            : isSelected && isCorrectFeedback
                            ? 'bg-emerald-500 text-stone-950'
                            : 'bg-stone-800 text-amber-400 border border-stone-700'
                        }`}>
                          {key}
                        </span>
                        <span className="text-xs font-semibold leading-tight flex-1">
                          {optionText}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            ) : null}
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* PANTALLA C: ESTADO EXPLODED (¡BOOM! Castigo del Pozo)          */}
        {/* ------------------------------------------------------------- */}
        {gameState.status === 'exploded' && (
          <div className="w-full border-2 border-[#DC143C] bg-gradient-to-b from-[#2e0911] via-[#1a060b] to-[#0f0407] rounded-2xl p-3.5 sm:p-4 shadow-2xl shadow-rose-950/80 flex flex-col items-center justify-center relative my-auto text-center gap-2.5 animate-shake">
            <BombVisual tensionLevel="critical" isExploded={true} />

            <div>
              <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider px-3 py-0.5 rounded-full bg-red-600/30 text-red-300 border border-red-500/50 inline-block mb-1 animate-pulse">
                ¡TIEMPO AGOTADO!
              </span>
              <h3 className="font-display font-black text-xl sm:text-2xl text-white drop-shadow-md">
                💥 ¡BOOOOOOM! LA BOMBA EXPLOTÓ
              </h3>
            </div>

            {/* Ficha de la Víctima que tenía el teléfono en la mano */}
            <div className="p-3 rounded-2xl bg-black/60 border border-rose-500/40 w-full max-w-sm flex flex-col items-center gap-1.5 shadow-inner">
              <span className="text-[10px] font-black uppercase text-stone-400">
                Le explotó en las manos a:
              </span>

              <div className="flex items-center gap-2.5 my-0.5">
                <div className="relative">
                  <img
                    src={getAnimalAvatar(gameState.victimPlayer?.animal).image}
                    alt={gameState.victimPlayer?.name}
                    className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl object-contain border-2 border-amber-400 shadow-lg shadow-orange-500/30"
                  />
                  <span className="absolute -top-1.5 -right-1.5 text-xs animate-bounce">🔥</span>
                </div>
                <div className="text-left">
                  <span className="text-base sm:text-lg font-black text-amber-300 block leading-tight">
                    {gameState.victimPlayer?.name}
                  </span>
                  <span className="text-[10px] text-stone-400 font-medium">
                    👤 Jugador
                  </span>
                </div>
              </div>

              {/* Sorbos que debe beber */}
              <div className="w-full border-t border-white/10 mt-1 pt-2 flex flex-col items-center gap-1">
                <div className="flex items-center justify-center gap-1.5 text-stone-100 font-bold text-xs sm:text-sm">
                  <span>Debe beberse</span>
                  <span className="text-base sm:text-lg font-black px-3 py-0.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 text-white border border-rose-400 shadow-md">
                    {gameState.pot} {gameState.pot === 1 ? 'Sorbo' : 'Sorbos'}
                  </span>
                  <span>del pozo 🍺</span>
                </div>

                {gameState.pot >= 6 && (
                  <span className="text-[10px] text-amber-300 font-black animate-pulse">
                    ⚠️ ¡Pozo de alto calibre! ¡Se recomienda al seco! 💀
                  </span>
                )}
              </div>

              {/* Estadísticas de la ronda */}
              <div className="w-full bg-black/40 rounded-xl p-1.5 mt-1 border border-white/5 flex items-center justify-around text-[10px] text-stone-400">
                <span>🎯 <strong>{gameState.correctCount}</strong> aciertos</span>
                <span>•</span>
                <span>⏱️ <strong>{gameState.elapsedTime}s</strong> de pura tensión</span>
              </div>
            </div>

            {/* Botones de Acción tras Explosión */}
            <div className="w-full max-w-xs flex flex-col gap-1.5 mt-1">
              <button
                onClick={handleStartRound}
                className="w-full py-2.5 sm:py-3 px-4 rounded-2xl bg-gradient-to-r from-red-600 via-rose-600 to-amber-500 hover:brightness-110 active:scale-95 text-white font-black text-xs sm:text-sm uppercase tracking-wider border border-red-300 shadow-lg shadow-red-600/30 transition cursor-pointer flex items-center justify-center gap-2"
              >
                <span>🔥</span>
                <span>Jugar Otra Ronda (Nueva Mecha)</span>
              </button>

              <button
                onClick={onFinish}
                className="w-full py-2 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-400 hover:text-stone-200 border border-stone-800 text-xs font-bold transition active:scale-95 cursor-pointer"
              >
                <span>↺</span>
                <span className="ml-1">Elegir otro juego</span>
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Ventana de Pase de Teléfono ("¿Estás listo?") con reloj en pausa */}
      {gameState.status === 'running' && awaitingHandoff && (
        <ModalLayer className="brand-dialog-cover brand-legacy" labelledBy="trivia-handoff-title"><div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div className="w-full max-w-sm bg-[#161214] border-2 border-amber-500/70 rounded-3xl p-6 shadow-2xl shadow-amber-950/60 text-center flex flex-col items-center gap-3 animate-in zoom-in-95 duration-150">
            <span className="text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
              🎉 ¡Correcto! Pozo: {handoffInfo?.pot ?? gameState.pot}{' '}
              {(handoffInfo?.pot ?? gameState.pot) === 1 ? 'Sorbo' : 'Sorbos'}
            </span>

            <div className="flex flex-col items-center gap-2 mt-1">
              <img
                src={getAnimalAvatar((handoffInfo?.toPlayer || gameState.activePlayer)?.animal).image}
                alt={(handoffInfo?.toPlayer || gameState.activePlayer)?.name}
                className="w-16 h-16 rounded-2xl object-contain bg-black/60 p-1 border-2 border-amber-400 shadow-lg"
              />
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-stone-400 block">
                  Pásale el teléfono a
                </span>
                <h3
                  id="trivia-handoff-title"
                  className="font-display font-black text-2xl text-amber-400 tracking-wide"
                >
                  {(handoffInfo?.toPlayer || gameState.activePlayer)?.name}
                </h3>
              </div>
            </div>

            <div className="w-full p-3 rounded-2xl bg-black/50 border border-stone-800">
              <p className="font-display font-black text-lg text-white">
                ¿Estás listo?
              </p>
              <p className="text-xs text-stone-400 mt-1 leading-snug">
                ⏸ La mecha está en pausa para que alcancen a pasar el teléfono sin perder tiempo.
              </p>
            </div>

            <button
              type="button"
              onClick={handleConfirmReady}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-red-600 hover:brightness-110 active:scale-95 text-white font-display font-black text-sm sm:text-base uppercase tracking-wider border border-amber-300 shadow-xl shadow-orange-600/30 transition cursor-pointer flex items-center justify-center gap-2 mt-1"
            >
              <span>🔥</span>
              <span>¡Sí, Estoy Listo!</span>
            </button>
          </div>
        </div></ModalLayer>
      )}

      {/* Flash Visual de Explosión (Paso 3) */}
      {showBlastFlash && (
        <div className="fixed inset-0 bg-red-600/60 backdrop-blur-xs z-50 pointer-events-none animate-in fade-in duration-75" />
      )}
    </div>
  );
}
