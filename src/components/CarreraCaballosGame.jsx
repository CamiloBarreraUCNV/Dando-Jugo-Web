import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { ModalLayer } from './BrandUI';
import {
  CaballosRaceManager,
  HORSES,
  DEFAULT_TRACK_LENGTH,
  DEFAULT_HURDLES_COUNT,
  MIN_HURDLES_COUNT,
  MAX_HURDLES_COUNT,
} from '../utils/caballosData';
import { loadGameSessionSlice, saveGameSessionSlice } from '../utils/sessionStorage';
import JokerWheelModal from './JokerWheelModal';
import { getAnimalAvatar } from '../utils/animalAvatars';
import { soundManager } from '../utils/soundEffects';

/**
 * Modal de Revelación Dramática de Valla Lateral (Turf Club)
 */
function HurdleRevealModal({ hurdle, onClose }) {
  if (!hurdle) return null;

  useEffect(() => {
    soundManager.playHurdleStumble();
  }, []);

  const horse = hurdle.penalizedHorse;
  const card = hurdle.card;
  const isRedCard = card.suit === 'corazones' || card.suit === 'diamantes';

  return (
    <ModalLayer className="brand-dialog-cover brand-legacy" label="Carta de la carrera" onCancel={onClose}>
      <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-3xl p-5 shadow-2xl relative z-10 flex flex-col items-center border-2 border-amber-500/80 bg-gradient-to-b from-[#221518] via-[#160f12] to-[#0d090b] text-stone-100 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera */}
        <div className="flex items-center gap-2 mb-2">
          <span className="text-2xl animate-bounce">🚧</span>
          <span className="text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
            ¡VALLA #{hurdle.step} ACTIVADA!
          </span>
        </div>

        <p className="text-[11px] text-stone-400 text-center mb-2">
          Todos los caballos superaron el tramo {hurdle.step}. ¡Se voltea la carta lateral!
        </p>

        {/* Carta 3D Revelada */}
        <div className="my-2 p-1 rounded-2xl bg-gradient-to-br from-amber-400 via-amber-600 to-amber-700 shadow-xl shadow-amber-500/20">
          <div className="w-24 h-36 sm:w-28 sm:h-40 rounded-xl bg-stone-50 border-2 border-white flex flex-col justify-between p-2 shadow-inner select-none">
            <div className={`text-base font-black leading-none ${isRedCard ? 'text-red-600' : 'text-stone-900'}`}>
              {card.value}
            </div>
            <div className="text-center text-4xl sm:text-5xl leading-none">
              {horse.symbol}
            </div>
            <div className={`text-base font-black leading-none self-end rotate-180 ${isRedCard ? 'text-red-600' : 'text-stone-900'}`}>
              {card.value}
            </div>
          </div>
        </div>

        <span className="text-xs font-black text-amber-300 mt-1 text-center">
          {card.name}
        </span>

        {/* Mensaje de Tropiezo */}
        <div className="w-full my-2.5 p-2.5 rounded-2xl bg-rose-950/50 border border-rose-500/50 text-center flex flex-col items-center gap-1 animate-shake">
          <div className="flex items-center gap-1.5 text-rose-300 font-black text-sm">
            <span>{hurdle.sabotaged ? '💣' : '💥'}</span>
            <span>
              {hurdle.sabotaged
                ? `¡SABOTAJE! Castiga al puntero ${horse.name}`
                : `¡${horse.name} tropieza y retrocede!`}
            </span>
          </div>
          <span className="text-xs text-stone-300">
            Cae de casilla <strong className="text-white">{hurdle.previousPos}</strong> a <strong className="text-rose-400 text-sm font-black">{hurdle.newPos}</strong> (-1 paso).
          </span>
        </div>

        {/* Notificación de Aumento de Sorbos */}
        <div className="w-full mb-3 p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-center">
          <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 block">
            🔥 ¡LA TENSIÓN ESCALA EN LA PISTA!
          </span>
          <span className="text-xs text-stone-200 mt-0.5 block">
            A partir de ahora, cada avance regala <strong className="text-amber-300 font-black text-sm">{hurdle.newSipsValue} sorbos</strong> a la mesa.
          </span>
        </div>

        {/* Botón de Continuar */}
        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:brightness-110 active:scale-95 text-stone-950 font-black text-xs sm:text-sm border border-amber-300 shadow-md shadow-amber-500/25 transition cursor-pointer flex items-center justify-center gap-1.5"
        >
          <span>¡Continuar Carrera!</span>
          <span>➔</span>
        </button>
      </div>
    </div>
    </ModalLayer>
  );
}

/**
 * Modal de Gran Podio y Celebración de Ganador (Paso 3)
 */
function WinnerCelebrationModal({ winner, results, onClose, onReset, onFinish }) {
  useEffect(() => {
    if (!winner || !results) return;
    soundManager.playRaceVictory();
  }, [winner, results]);

  if (!winner || !results) return null;

  return (
    <ModalLayer className="brand-dialog-cover brand-legacy" label="Resultado de la carrera" onCancel={onClose}>
      <div
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl p-5 shadow-2xl relative z-10 flex flex-col border-2 border-amber-400/80 bg-gradient-to-b from-[#1f1719] via-[#140e10] to-[#0a0708] text-stone-100 max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera con Trofeo */}
        <div className="text-center mb-3">
          <span className="text-5xl sm:text-6xl drop-shadow-lg inline-block animate-bounce mb-1">
            🏆
          </span>
          <div className="flex items-center justify-center gap-2">
            <span className="text-2xl">{winner.symbol}</span>
            <h2 className="font-display font-black text-xl sm:text-2xl text-amber-400 tracking-wide">
              ¡{winner.name.toUpperCase()} GANA!
            </h2>
          </div>
          <span className={`text-xs font-bold uppercase tracking-wider ${winner.textClass}`}>
            Seda #{winner.silkNumber} • {winner.colorKey}
          </span>
        </div>

        {/* Lista de Ganadores (Reparten el doble / al seco) */}
        <div className="mb-3">
          <div className="flex items-center gap-1.5 text-xs font-black uppercase text-emerald-400 mb-1.5">
            <span>🎉</span>
            <span>Apostadores Ganadores (¡Reparten el Doble!):</span>
          </div>
          {results.winners.length > 0 ? (
            <div className="flex flex-col gap-1.5">
              {results.winners.map((w) => (
                <div
                  key={w.playerId}
                  className="p-2.5 rounded-xl bg-emerald-950/50 border border-emerald-500/40 flex items-center justify-between"
                >
                  <span className="font-bold text-xs text-stone-200">
                    {w.playerName}
                  </span>
                  <span className="text-xs font-black text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-md border border-emerald-500/30">
                    {w.isAlSeco ? '¡Manda 2 Vasos al Seco! 🔥' : `Regala ${w.sipsToGive} sorbos 🥂`}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-2.5 rounded-xl bg-stone-900/60 border border-stone-800 text-xs text-stone-400 text-center italic">
              Nadie apostó por {winner.name}. ¡La casa se salva!
            </div>
          )}
        </div>

        {/* Lista de Perdedores (Beben lo apostado / al seco) */}
        <div className="mb-4">
          <div className="flex items-center gap-1.5 text-xs font-black uppercase text-rose-400 mb-1.5">
            <span>🍺</span>
            <span>Apostadores Perdedores (¡Beben su Apuesta!):</span>
          </div>
          {results.losers.length > 0 ? (
            <div className="flex flex-col gap-1.5">
              {results.losers.map((l) => (
                <div
                  key={l.playerId}
                  className="p-2.5 rounded-xl bg-rose-950/50 border border-rose-500/40 flex items-center justify-between"
                >
                  <div className="text-xs">
                    <span className="font-bold text-stone-200">{l.playerName}</span>
                    <span className="text-[10px] text-stone-400 block">
                      Apostó por {l.horse.name}
                    </span>
                  </div>
                  <span className="text-xs font-black text-rose-300 bg-rose-500/20 px-2 py-0.5 rounded-md border border-rose-500/30">
                    {l.isAlSeco ? '¡Vaso al Seco! 💀' : `Toma ${l.sipsToDrink} sorbos 🍺`}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-2.5 rounded-xl bg-stone-900/60 border border-stone-800 text-xs text-stone-400 text-center italic">
              ¡Todos apostaron por el ganador!
            </div>
          )}
        </div>

        <button className="brand-button" onClick={onFinish}>Elegir otro juego</button>

        {/* Botonera de Salida y Reinicio */}
        <div className="flex items-center gap-2 pt-2 border-t border-stone-800">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-bold transition active:scale-95 cursor-pointer"
          >
            Ver Pista Final 🏁
          </button>
          <button
            onClick={onReset}
            className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:brightness-110 text-stone-950 text-xs font-black border border-amber-300 shadow-md transition active:scale-95 cursor-pointer"
          >
            Nueva Carrera ↺
          </button>
        </div>
      </div>
    </div>
    </ModalLayer>
  );
}

/**
 * Componente Principal Oficial: Carrera de Caballos (Turf Club)
 * 4 Caballos de Colores Distintos, Casa de Apuestas, Vallas 3D, Efectos de Tropiezo y Podio
 */
export default function CarreraCaballosGame({
  players = [],
  onBack,
  onFinish,
  onOpenSettings,
  onRacePhaseChange = null,
  isPaused = false,
}) {
  const effectivePlayers = players;

  const [savedSlice] = useState(() => loadGameSessionSlice('caballos'));

  // Instancia del motor de carrera (hidratada si existía sesión)
  const [manager] = useState(() => {
    const mgr = new CaballosRaceManager({
      trackLength: DEFAULT_TRACK_LENGTH,
      hurdlesCount: DEFAULT_HURDLES_COUNT,
    });
    if (savedSlice) {
      mgr.restore(savedSlice);
    }
    return mgr;
  });

  // Estados del juego
  const [phase, setPhase] = useState(() => manager.phase); // 'betting' | 'racing' | 'finished'
  const [hurdlesCount, setHurdlesCount] = useState(() => manager.hurdlesCount);
  const trackLength = hurdlesCount + 1;
  const [positions, setPositions] = useState(() => ({ ...manager.positions }));
  const [hurdles, setHurdles] = useState(() => manager.hurdles.map((h) => ({ ...h })));
  const [activeJokers, setActiveJokers] = useState(() => [...(manager.activeJokers || [])]);
  const [pendingJokerChoices, setPendingJokerChoices] = useState(() => [
    ...(manager.pendingJokerChoices || []),
  ]);
  const [pendingJokerTarget, setPendingJokerTarget] = useState(
    () => manager.pendingJokerTarget || null
  );
  const [pendingJokerMilestone, setPendingJokerMilestone] = useState(
    () => manager.pendingJokerMilestone ?? null
  );
  const [showActiveJokersModal, setShowActiveJokersModal] = useState(false);
  const [endedByLowPlayers, setEndedByLowPlayers] = useState(() =>
    Boolean(manager.endedByLowPlayers)
  );
  const [betsRevision, setBetsRevision] = useState(0);

  // Notificar a App.jsx la fase actual para bloquear incorporación durante 'racing' en SettingsModal
  useEffect(() => {
    if (onRacePhaseChange) onRacePhaseChange(phase);
  }, [phase, onRacePhaseChange]);

  const handleChangeHurdlesCount = (nextCount) => {
    const updated = manager.setHurdlesCount(nextCount);
    soundManager.playTick(650);
    setHurdlesCount(updated);
    setHurdles(manager.hurdles.map((h) => ({ ...h })));
  };
  const [lastEvent, setLastEvent] = useState(() => savedSlice?.lastEvent || null);
  const drawInProgress = useRef(false);
  useLayoutEffect(() => {
    drawInProgress.current = false;
  }, [lastEvent]);
  // autoRun es efímero: siempre inicia en false al recargar
  const [autoRun, setAutoRun] = useState(false);
  const [autoRunSpeed] = useState(1300); // ms entre cartas
  const autoRunTimerRef = useRef(null);

  // Estados interactivos para Paso 3 (Modales y animaciones)
  const [activeHurdleModal, setActiveHurdleModal] = useState(() => savedSlice?.activeHurdleModal || null);
  const [showWinnerModal, setShowWinnerModal] = useState(() => Boolean(savedSlice?.showWinnerModal));
  const [stumbledHorseId, setStumbledHorseId] = useState(null);
  const [advancingHorseId, setAdvancingHorseId] = useState(null);
  const resumeAutoRunAfterModal = useRef(false);
  const advanceFxTimerRef = useRef(null);
  const stumbleFxTimerRef = useRef(null);
  const resumeAutoTimerRef = useRef(null);

  const clearRaceFxTimers = () => {
    if (advanceFxTimerRef.current) {
      clearTimeout(advanceFxTimerRef.current);
      advanceFxTimerRef.current = null;
    }
    if (stumbleFxTimerRef.current) {
      clearTimeout(stumbleFxTimerRef.current);
      stumbleFxTimerRef.current = null;
    }
    if (resumeAutoTimerRef.current) {
      clearTimeout(resumeAutoTimerRef.current);
      resumeAutoTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearRaceFxTimers();
    };
  }, []);

  // Apuestas en borrador durante la fase de apuestas
  const [draftBets, setDraftBets] = useState(() => {
    const initial = {};
    effectivePlayers.forEach((p, idx) => {
      const savedDraft = savedSlice?.draftBets?.[p.id];
      const defaultHorse = HORSES[idx % HORSES.length].id;
      initial[p.id] = savedDraft
        ? {
            horseId: savedDraft.horseId || defaultHorse,
            sips: Number.isFinite(savedDraft.sips) ? savedDraft.sips : 2,
            isAlSeco: Boolean(savedDraft.isAlSeco),
          }
        : {
            horseId: defaultHorse,
            sips: 2,
            isAlSeco: false,
          };
    });
    return initial;
  });

  const [activeBetPlayerId, setActiveBetPlayerId] = useState(() => {
    if (savedSlice?.activeBetPlayerId && effectivePlayers.some((p) => p.id === savedSlice.activeBetPlayerId)) {
      return savedSlice.activeBetPlayerId;
    }
    return effectivePlayers[0]?.id || '1';
  });

  // Sincronizar cambios de jugadores hechos desde Opciones (Añadir en apuestas / Retirar en cualquier momento)
  useEffect(() => {
    if (phase === 'betting') {
      setDraftBets((prev) => {
        const next = {};
        effectivePlayers.forEach((p, idx) => {
          const existing = prev[p.id];
          next[p.id] = existing || {
            horseId: HORSES[idx % HORSES.length].id,
            sips: 2,
            isAlSeco: false,
          };
        });
        return next;
      });
      if (effectivePlayers.length > 0 && !effectivePlayers.some((p) => p.id === activeBetPlayerId)) {
        setActiveBetPlayerId(effectivePlayers[0].id);
      }
      return;
    }

    if (phase === 'racing') {
      const currentIds = new Set(effectivePlayers.map((p) => p.id));
      const currentNames = new Set(effectivePlayers.map((p) => p.name));
      const activeBets = manager.getBetsList();
      let changed = false;
      let endedLow = false;

      for (const bet of activeBets) {
        if (!currentIds.has(bet.playerId) && !currentNames.has(bet.playerName)) {
          const res = manager.withdrawPlayer(bet.playerId);
          changed = true;
          if (res.endedByLowPlayers) endedLow = true;
        }
      }

      if (changed) {
        setBetsRevision((r) => r + 1);
      }
      if (endedLow) {
        clearRaceFxTimers();
        setAutoRun(false);
        setPendingJokerChoices([]);
        setPendingJokerTarget(null);
        setPendingJokerMilestone(null);
        setActiveHurdleModal(null);
        setEndedByLowPlayers(true);
        setPhase('finished');
      }
    }
  }, [effectivePlayers, phase, manager]);

  // Persistir estado de Carrera de Caballos ante cada cambio relevante
  useEffect(() => {
    saveGameSessionSlice('caballos', {
      ...manager.serialize(),
      draftBets,
      activeBetPlayerId,
      lastEvent,
      activeHurdleModal,
      showWinnerModal,
    });
  }, [
    manager,
    phase,
    hurdlesCount,
    positions,
    hurdles,
    activeJokers,
    pendingJokerChoices,
    draftBets,
    activeBetPlayerId,
    lastEvent,
    activeHurdleModal,
    showWinnerModal,
  ]);

  // Manejador del Auto-Run
  useEffect(() => {
    if (
      autoRun &&
      !isPaused &&
      phase === 'racing' &&
      !activeHurdleModal &&
      !showWinnerModal &&
      !pendingJokerTarget &&
      pendingJokerChoices.length === 0
    ) {
      autoRunTimerRef.current = setInterval(() => {
        handleDrawCard();
      }, autoRunSpeed);
    } else {
      if (autoRunTimerRef.current) {
        clearInterval(autoRunTimerRef.current);
        autoRunTimerRef.current = null;
      }
    }

    return () => {
      if (autoRunTimerRef.current) {
        clearInterval(autoRunTimerRef.current);
      }
    };
  }, [autoRun, isPaused, phase, autoRunSpeed, activeHurdleModal, showWinnerModal, pendingJokerTarget, pendingJokerChoices.length]);

  // Detener autorun si la carrera termina
  useEffect(() => {
    if (phase === 'finished' && autoRun) {
      setAutoRun(false);
    }
  }, [phase, autoRun]);

  // Actualizar selección de caballo para un jugador
  const handleSelectHorse = (playerId, horseId) => {
    soundManager.playTick(600);
    setDraftBets((prev) => ({
      ...prev,
      [playerId]: {
        ...(prev[playerId] || { sips: 2, isAlSeco: false }),
        horseId,
      },
    }));
  };

  // Modificar sorbos apostados
  const handleSetSips = (playerId, sips) => {
    soundManager.playTick(700);
    const clean = Math.max(1, Math.min(20, sips));
    setDraftBets((prev) => ({
      ...prev,
      [playerId]: {
        ...(prev[playerId] || { horseId: 'corazones', isAlSeco: false }),
        sips: clean,
        isAlSeco: false,
      },
    }));
  };

  // Alternar apuesta "Al Seco"
  const handleToggleAlSeco = (playerId) => {
    soundManager.playTick(900);
    setDraftBets((prev) => {
      const current = prev[playerId] || { horseId: 'corazones', sips: 2, isAlSeco: false };
      return {
        ...prev,
        [playerId]: {
          ...current,
          isAlSeco: !current.isAlSeco,
        },
      };
    });
  };

  // Confirmar todas las apuestas y largar la carrera (requiere mínimo 1 jugador)
  const handleStartRace = () => {
    if (effectivePlayers.length < 1 || manager.phase !== 'betting') return;
    soundManager.playRaceBell(); // 🔔 Campana de largada de hipódromo ("¡Ding-ding-ding!")
    effectivePlayers.forEach((p) => {
      const b = draftBets[p.id] || { horseId: 'corazones', sips: 2, isAlSeco: false };
      manager.setBet(p.id, p.name, b.horseId, b.isAlSeco ? 'al_seco' : b.sips, b.isAlSeco);
    });

    manager.startRace();
    const snap = manager.getSnapshot();
    setEndedByLowPlayers(false);
    setPhase('racing');
    setPositions(snap.positions);
    setHurdles(snap.hurdles);
  };

  // Destapar la siguiente carta
  const handleDrawCard = () => {
    if (phase !== 'racing' || activeHurdleModal || manager.pendingJokerTarget || drawInProgress.current) return;
    drawInProgress.current = true;

    soundManager.playHorseGallop(); // 🏇 Cascos de galope al avanzar
    const event = manager.drawNextCard();
    setLastEvent(event);

    const snap = manager.getSnapshot();
    setPositions({ ...snap.positions });
    setHurdles([...snap.hurdles]);

    // Resaltar caballo que avanza (o tropiezo si se activó C01 Caballo Confundido)
    if (event.advancingHorse) {
      if (event.isConfusedBacktrack) {
        soundManager.playHurdleStumble();
        setStumbledHorseId(event.advancingHorse.id);
        if (stumbleFxTimerRef.current) clearTimeout(stumbleFxTimerRef.current);
        stumbleFxTimerRef.current = setTimeout(() => {
          stumbleFxTimerRef.current = null;
          setStumbledHorseId(null);
        }, 1200);
      } else {
        setAdvancingHorseId(event.advancingHorse.id);
        if (advanceFxTimerRef.current) clearTimeout(advanceFxTimerRef.current);
        advanceFxTimerRef.current = setTimeout(() => {
          advanceFxTimerRef.current = null;
          setAdvancingHorseId(null);
        }, 800);
      }
    }

    // Comprobar si se disparó un hito de Joker (x/3) -> abre Ruleta de Jokers
    if (event.jokerMilestoneTriggered) {
      if (autoRun) {
        resumeAutoRunAfterModal.current = true;
        setAutoRun(false);
      }
      setPendingJokerChoices([...event.jokerMilestoneTriggered.pool]);
      setPendingJokerTarget(event.jokerMilestoneTriggered.targetJoker);
      setPendingJokerMilestone(event.jokerMilestoneTriggered.milestone);
    }

    // Comprobar si se activó alguna valla (Paso 3 y 4: Revelación y Tropezón)
    if (event.hurdlesTriggered && event.hurdlesTriggered.length > 0) {
      const hurdleInfo = event.hurdlesTriggered[0];
      setStumbledHorseId(hurdleInfo.penalizedHorse.id);
      if (stumbleFxTimerRef.current) clearTimeout(stumbleFxTimerRef.current);
      stumbleFxTimerRef.current = setTimeout(() => {
        stumbleFxTimerRef.current = null;
        setStumbledHorseId(null);
      }, 1500);

      if (autoRun) {
        resumeAutoRunAfterModal.current = true;
        setAutoRun(false);
      }
      setActiveHurdleModal(hurdleInfo);
    }

    // Comprobar si cruzó la meta
    if (event.isFinished) {
      soundManager.playRaceVictory(); // 🎺 Clarín de victoria de hipódromo
      setPhase('finished');
      setAutoRun(false);
      setShowWinnerModal(true);
    }
  };

  // Cerrar modal de valla y retomar carrera si venía en autorun (y no hay Joker pendiente)
  const handleCloseHurdleModal = () => {
    setActiveHurdleModal(null);
    if (resumeAutoRunAfterModal.current && pendingJokerChoices.length === 0) {
      resumeAutoRunAfterModal.current = false;
      if (resumeAutoTimerRef.current) clearTimeout(resumeAutoTimerRef.current);
      resumeAutoTimerRef.current = setTimeout(() => {
        resumeAutoTimerRef.current = null;
        setAutoRun(true);
      }, 400);
    }
  };

  // Confirmar Joker sorteado por la Ruleta al cruzar un hito x/3
  const handleSelectJoker = (jokerId) => {
    const chosen = manager.selectJoker(jokerId);
    if (!chosen) return;
    soundManager.playSuccess();
    setActiveJokers([...manager.activeJokers]);
    setPendingJokerChoices([]);
    setPendingJokerTarget(null);
    setPendingJokerMilestone(null);

    if (resumeAutoRunAfterModal.current && !activeHurdleModal) {
      resumeAutoRunAfterModal.current = false;
      if (resumeAutoTimerRef.current) clearTimeout(resumeAutoTimerRef.current);
      resumeAutoTimerRef.current = setTimeout(() => {
        resumeAutoTimerRef.current = null;
        setAutoRun(true);
      }, 400);
    }
  };

  // Reiniciar carrera completa
  const handleResetRace = () => {
    clearRaceFxTimers();
    resumeAutoRunAfterModal.current = false;
    setAdvancingHorseId(null);
    setStumbledHorseId(null);
    soundManager.playTick(500);
    setAutoRun(false);
    setShowWinnerModal(false);
    setActiveHurdleModal(null);
    setShowActiveJokersModal(false);
    manager.reset();
    const snap = manager.getSnapshot();
    setPhase('betting');
    setEndedByLowPlayers(false);
    setHurdlesCount(snap.hurdlesCount);
    setPositions(snap.positions);
    setHurdles(snap.hurdles);
    setActiveJokers([]);
    setPendingJokerChoices([]);
    setPendingJokerTarget(null);
    setPendingJokerMilestone(null);
    setLastEvent(null);
  };

  const sipsPerAdvance = manager.getSipsPerAdvance();
  const activeBetPlayer = effectivePlayers.find((p) => p.id === activeBetPlayerId) || effectivePlayers[0];

  return (
    <div className="h-dvh max-h-dvh flex flex-col justify-between items-center px-3 sm:px-4 pt-safe pb-safe max-w-md md:max-w-4xl lg:max-w-5xl mx-auto relative overflow-hidden w-full animate-in fade-in duration-200 text-stone-100">
      {/* 1. Header Superior del Hipódromo */}
      <header className="w-full flex items-center justify-between py-2 border-b border-stone-800/80 shrink-0 gap-2">
        <button
          onClick={onBack}
          className="flex items-center gap-1 text-xs bg-stone-900/90 hover:bg-stone-800 active:scale-95 text-stone-200 font-bold px-3 py-1.5 rounded-xl border border-stone-700/80 transition shadow cursor-pointer"
          title="Volver"
        >
          <span>←</span>
          <span>Volver</span>
        </button>

        <div className="text-center min-w-0">
          <div className="flex items-center justify-center gap-1.5">
            <span className="text-lg">🏇</span>
            <h2 className="font-display font-black text-sm sm:text-base text-amber-400 tracking-wide truncate">
              Carrera de Caballos
            </h2>
          </div>
          <span className="text-[10px] text-stone-400 block truncate">
            Turf Club Speakeasy • {phase === 'betting' ? 'Ronda de Apuestas' : phase === 'racing' ? '¡En Carrera!' : '¡Meta Final!'}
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

      {/* ========================================================= */}
      {/* 2. FASE 1: RONDA DE APUESTAS PREVIA                       */}
      {/* ========================================================= */}
      {phase === 'betting' && (
        <main className="w-full flex-1 flex flex-col justify-between py-2 overflow-y-auto min-h-0">
          <div className="text-center mb-2">
            <span className="text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30 inline-block">
              💰 Fase 1: Casa de Apuestas
            </span>
            <p className="text-xs text-stone-300 mt-1">
              Elige la cantidad de vallas y define el caballo y sorbos de cada jugador (o arriesga el <strong>Vaso al Seco</strong>).
            </p>
          </div>

          {/* Selector de Cantidad de Vallas (Predeterminado: 7, Mínimo: 4, Máximo: 12) */}
          <div className="bg-[#191416] border border-amber-500/30 rounded-2xl px-3.5 py-2.5 mb-2.5 shadow-md">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-1.5">
                <span className="text-sm">🚧</span>
                <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                  Cantidad de Vallas
                </span>
              </div>
              <span className="text-[11px] font-bold text-stone-300 bg-black/50 px-2.5 py-0.5 rounded-full border border-stone-700">
                <strong className="text-amber-300">{hurdlesCount}</strong> vallas • Meta en paso{' '}
                <strong className="text-white">{trackLength}</strong>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleChangeHurdlesCount(hurdlesCount - 1)}
                disabled={hurdlesCount <= MIN_HURDLES_COUNT}
                className="w-8 h-8 rounded-xl bg-stone-900 hover:bg-stone-800 disabled:opacity-40 disabled:cursor-not-allowed text-amber-300 font-black text-base border border-stone-700 transition cursor-pointer shrink-0"
                aria-label="Disminuir vallas"
              >
                −
              </button>

              <input
                type="range"
                min={MIN_HURDLES_COUNT}
                max={MAX_HURDLES_COUNT}
                value={hurdlesCount}
                onChange={(e) => handleChangeHurdlesCount(Number(e.target.value))}
                className="flex-1 accent-amber-400 cursor-pointer"
                aria-label="Cantidad de vallas"
              />

              <button
                type="button"
                onClick={() => handleChangeHurdlesCount(hurdlesCount + 1)}
                disabled={hurdlesCount >= MAX_HURDLES_COUNT}
                className="w-8 h-8 rounded-xl bg-stone-900 hover:bg-stone-800 disabled:opacity-40 disabled:cursor-not-allowed text-amber-300 font-black text-base border border-stone-700 transition cursor-pointer shrink-0"
                aria-label="Aumentar vallas"
              >
                +
              </button>
            </div>

            <div className="flex items-center justify-between text-[10px] text-stone-400 mt-1 px-0.5">
              <span>Mín: {MIN_HURDLES_COUNT}</span>
              <div className="flex items-center gap-1">
                {[4, 7, 10, 12].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleChangeHurdlesCount(preset)}
                    className={`px-2 py-0.5 rounded-md font-bold border transition cursor-pointer ${
                      hurdlesCount === preset
                        ? 'bg-amber-500/25 text-amber-200 border-amber-400/60'
                        : 'bg-stone-900/80 text-stone-400 border-stone-800 hover:text-stone-200'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
              <span>Máx: {MAX_HURDLES_COUNT}</span>
            </div>
          </div>

          {/* Selector de Jugador para apostar (en móviles/tabs) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 mb-2 scrollbar-none justify-start sm:justify-center">
            {effectivePlayers.map((player) => {
              const isSelected = player.id === activeBetPlayerId;
              const playerAvatar = getAnimalAvatar(player.animal);
              const playerBet = draftBets[player.id];
              const betHorse = HORSES.find((h) => h.id === playerBet?.horseId) || HORSES[0];

              return (
                <button
                  key={player.id}
                  onClick={() => {
                    soundManager.playTick(600);
                    setActiveBetPlayerId(player.id);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition border shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-md ring-1 ring-amber-400/40'
                      : 'bg-stone-900/80 text-stone-400 border-stone-800 hover:border-stone-700'
                  }`}
                >
                  <img src={playerAvatar.image} alt={player.name} className="w-4 h-4 rounded-sm object-contain" />
                  <span className="truncate max-w-[80px]">{player.name}</span>
                  <span className="text-[11px]">{betHorse.symbol}</span>
                </button>
              );
            })}
          </div>

          {/* Ficha de Apuesta del Jugador Activo */}
          {activeBetPlayer && (
            <div className="bg-[#191416] border border-amber-500/30 rounded-2xl p-4 shadow-xl mb-3 flex flex-col gap-3">
              <div className="flex items-center justify-between border-b border-stone-800 pb-2">
                <div className="flex items-center gap-2">
                  <img
                    src={getAnimalAvatar(activeBetPlayer.animal).image}
                    alt={activeBetPlayer.name}
                    className="w-8 h-8 rounded-lg object-contain border border-amber-400/50"
                  />
                  <div>
                    <h3 className="font-bold text-sm text-stone-100">{activeBetPlayer.name}</h3>
                    <span className="text-[10px] text-stone-400">Elige tu caballo y tus sorbos</span>
                  </div>
                </div>

                {draftBets[activeBetPlayer.id]?.isAlSeco ? (
                  <span className="text-xs font-black px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/50 animate-pulse">
                    🔥 ¡AL SECO!
                  </span>
                ) : (
                  <span className="text-xs font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/20">
                    {draftBets[activeBetPlayer.id]?.sips || 2} Sorbos
                  </span>
                )}
              </div>

              {/* Selector de los 4 Caballos (4 Colores Distintos) */}
              <div>
                <label className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block mb-1.5">
                  1. Selecciona tu Caballo:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {HORSES.map((horse) => {
                    const isSelected = draftBets[activeBetPlayer.id]?.horseId === horse.id;
                    return (
                      <button
                        key={horse.id}
                        onClick={() => handleSelectHorse(activeBetPlayer.id, horse.id)}
                        className={`flex items-center gap-2 p-2 rounded-xl border text-left transition-all active:scale-95 cursor-pointer ${
                          isSelected
                            ? `${horse.badgeClass} ring-2 ring-white/30 shadow-lg scale-[1.02]`
                            : 'bg-stone-900/60 border-stone-800 hover:border-stone-700 text-stone-300'
                        }`}
                      >
                        <span className="text-2xl">{horse.symbol}</span>
                        <div className="min-w-0">
                          <span className="text-xs font-black block truncate leading-tight text-stone-100">
                            {horse.name}
                          </span>
                          <span className={`text-[10px] font-bold uppercase tracking-wider ${horse.textClass}`}>
                            Seda #{horse.silkNumber} • {horse.colorKey}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selector de Sorbos y Botón Al Seco */}
              <div>
                <label className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block mb-1.5">
                  2. Define tu Apuesta:
                </label>

                <div className="flex items-center gap-2">
                  {/* Stepper numérico de sorbos */}
                  <div
                    className={`flex items-center gap-1 bg-stone-900 border border-stone-700/80 rounded-xl p-1 flex-1 ${
                      draftBets[activeBetPlayer.id]?.isAlSeco ? 'opacity-40 pointer-events-none' : ''
                    }`}
                  >
                    <button
                      onClick={() =>
                        handleSetSips(
                          activeBetPlayer.id,
                          (draftBets[activeBetPlayer.id]?.sips || 2) - 1
                        )
                      }
                      className="w-8 h-8 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 font-black text-sm flex items-center justify-center cursor-pointer active:scale-95"
                    >
                      -
                    </button>
                    <span className="flex-1 text-center font-black text-amber-400 text-sm">
                      {draftBets[activeBetPlayer.id]?.sips || 2} sorbos
                    </span>
                    <button
                      onClick={() =>
                        handleSetSips(
                          activeBetPlayer.id,
                          (draftBets[activeBetPlayer.id]?.sips || 2) + 1
                        )
                      }
                      className="w-8 h-8 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 font-black text-sm flex items-center justify-center cursor-pointer active:scale-95"
                    >
                      +
                    </button>
                  </div>

                  {/* Botón Legendario ¡AL SECO! */}
                  <button
                    onClick={() => handleToggleAlSeco(activeBetPlayer.id)}
                    className={`px-3 py-2 rounded-xl font-black text-xs border transition-all cursor-pointer active:scale-95 flex items-center gap-1 shrink-0 ${
                      draftBets[activeBetPlayer.id]?.isAlSeco
                        ? 'bg-gradient-to-r from-rose-600 to-red-600 text-white border-rose-400 shadow-md shadow-rose-600/30 ring-2 ring-white/30'
                        : 'bg-stone-900 hover:bg-stone-800 text-rose-400 border-rose-500/30'
                    }`}
                  >
                    <span>🍺</span>
                    <span>¡Al Seco!</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Resumen de la Mesa de Apuestas */}
          <div className="bg-stone-950/60 rounded-xl p-2.5 border border-stone-800/80 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block mb-1">
              📋 Resumen de Apuestas de la Mesa:
            </span>
            <div className="flex flex-wrap gap-1.5 text-xs">
              {effectivePlayers.map((p) => {
                const b = draftBets[p.id];
                const h = HORSES.find((item) => item.id === b?.horseId) || HORSES[0];
                return (
                  <span
                    key={p.id}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-stone-900 border border-stone-700/60 text-stone-300"
                  >
                    <strong>{p.name}:</strong>
                    <span>{h.symbol}</span>
                    <span className={b?.isAlSeco ? 'text-rose-400 font-black' : 'text-amber-400 font-bold'}>
                      {b?.isAlSeco ? 'Al Seco 🍺' : `${b?.sips || 2}s`}
                    </span>
                  </span>
                );
              })}
            </div>
          </div>

          {/* Botón de Largada de la Carrera */}
          <button
            onClick={handleStartRace}
            disabled={effectivePlayers.length < 1}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-amber-500 hover:brightness-110 disabled:opacity-45 disabled:cursor-not-allowed active:scale-98 text-stone-950 font-black text-sm sm:text-base border border-emerald-300 shadow-lg shadow-emerald-500/25 transition cursor-pointer flex items-center justify-center gap-2"
          >
            <span>🏁</span>
            <span>
              {effectivePlayers.length < 1
                ? 'Añade al menos 1 jugador en ⚙️ Opciones'
                : '¡CERRAR APUESTAS Y LARGAR CARRERA!'}
            </span>
          </button>
        </main>
      )}

      {/* ========================================================= */}
      {/* 3. FASE 2 & 3: PISTA DE CARRERAS (HIPÓDROMO EN VIVO)      */}
      {/* ========================================================= */}
      {(phase === 'racing' || phase === 'finished') && (
        <main className="w-full flex-1 flex flex-col justify-between py-1.5 min-h-0 overflow-y-auto">
          {/* Barra de Información de Carrera */}
          <div className="flex items-center justify-between bg-stone-900/90 border border-stone-800 px-3 py-1.5 rounded-xl mb-1.5 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="text-amber-400 font-bold">Avance actual:</span>
              <span className="font-black px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Regala {sipsPerAdvance} {sipsPerAdvance === 1 ? 'sorbo' : 'sorbos'} 🥂
              </span>
            </div>

            <div className="flex items-center gap-1">
              <span className="text-stone-400 text-[11px]">Cartas mazo:</span>
              <span className="font-bold text-stone-200">{manager.raceDeck?.length || 0}</span>
            </div>
          </div>

          {/* MINI-PISTA DE VALLAS LATERALES (dinámica según cantidad elegida: 4 a 12) */}
          <div className="w-full bg-[#161214] border border-amber-500/30 rounded-xl px-2.5 py-1.5 mb-2 flex items-center justify-between gap-2 text-xs">
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider shrink-0">
              🚧 Vallas ({hurdles.length}):
            </span>
            <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar">
              {hurdles.map((hurdle) => {
                const isRevealed = hurdle.revealed;
                const isJokerMilestone = (manager.jokerMilestones || []).includes(hurdle.step);
                const jokerTriggered = (manager.triggeredJokerMilestones || []).includes(hurdle.step);
                const hurdleHorse = isRevealed ? HORSES.find((h) => h.id === hurdle.card.suit) : null;
                return (
                  <div
                    key={hurdle.step}
                    className={`px-1.5 py-0.5 rounded-md border text-[10px] font-mono flex items-center gap-1 transition-all duration-300 select-none shrink-0 ${
                      isRevealed
                        ? 'bg-rose-500/20 border-rose-500/50 text-rose-300 font-black scale-105 shadow-sm shadow-rose-500/20'
                        : isJokerMilestone
                        ? 'bg-purple-950/60 border-purple-400/60 text-purple-200 font-bold'
                        : 'bg-stone-900/80 border-stone-700/60 text-stone-400 font-bold'
                    }`}
                    title={
                      isRevealed
                        ? `${hurdle.card.name} (Paso ${hurdle.step})${isJokerMilestone ? ' • Hito Ruleta Joker' : ''}`
                        : `Valla ${hurdle.step} Oculta${isJokerMilestone ? ' • 🎡 Hito Ruleta de Jokers' : ''}`
                    }
                  >
                    {isRevealed ? (
                      <>
                        <span>{hurdleHorse?.symbol}</span>
                        <span>{hurdle.card.value}</span>
                      </>
                    ) : (
                      <>
                        <span className="text-[9px]">{isJokerMilestone ? '🎡' : '🂠'}</span>
                        <span>V{hurdle.step}</span>
                      </>
                    )}
                    {isJokerMilestone && jokerTriggered && (
                      <span className="text-[8px] text-purple-300">✓</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Tira de Efectos activos (Jokers de mesa D-05) */}
          {activeJokers.length > 0 && (
            <div className="w-full flex items-center gap-1.5 overflow-x-auto pb-1 mb-1 no-scrollbar">
              <span className="text-[10px] font-black uppercase tracking-wider text-stone-400 shrink-0">
                Efectos activos:
              </span>
              {activeJokers.map((joker, idx) => (
                <React.Fragment key={joker.id}>
                  {idx > 0 && <span className="text-stone-600 font-bold text-xs shrink-0">|</span>}
                  <button
                    type="button"
                    onClick={() => setShowActiveJokersModal(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/40 text-[11px] font-bold text-purple-200 shrink-0 transition cursor-pointer"
                    title={joker.description}
                  >
                    <span>{joker.icon}</span>
                    <span>{joker.title}</span>
                  </button>
                </React.Fragment>
              ))}
            </div>
          )}

          {/* LA PISTA: 4 CARRILES DE COLORES DISTINTOS */}
          <div className="w-full bg-[#120e10] border-2 border-amber-500/30 rounded-2xl p-2 sm:p-3 shadow-2xl flex flex-col gap-2 my-auto">
            {/* Cabecera de Casillas / Marcador de Pista */}
            <div className="flex items-center justify-between text-[10px] font-bold text-stone-400 uppercase px-2 border-b border-stone-800 pb-1">
              <span>🚩 Partida (0)</span>
              <div className="flex gap-4 sm:gap-6">
                <span>Vallas (1-{hurdlesCount})</span>
                <span className="text-amber-400 font-black">🏆 Meta ({trackLength})</span>
              </div>
            </div>

            {/* Los 4 Carriles */}
            {HORSES.map((horse) => {
              const currentPos = positions[horse.id] || 0;
              const isWinner = manager.winner?.id === horse.id;
              const backers = manager.getBetsList().filter((b) => b.horseId === horse.id);
              const isStumbling = stumbledHorseId === horse.id;
              const isAdvancing = advancingHorseId === horse.id;

              return (
                <div
                  key={horse.id}
                  className={`rounded-xl p-2 border transition-all duration-300 ${horse.laneBg} ${
                    isWinner
                      ? 'ring-2 ring-amber-400 shadow-lg shadow-amber-500/20'
                      : isStumbling
                      ? 'animate-shake ring-2 ring-rose-500 bg-rose-950/40'
                      : isAdvancing
                      ? 'ring-1 ring-amber-400/50'
                      : ''
                  }`}
                >
                  {/* Encabezado del carril con nombre, seda y apostadores */}
                  <div className="flex items-center justify-between text-xs mb-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-base">{horse.symbol}</span>
                      <span className={`font-black ${horse.textClass}`}>{horse.name}</span>
                      <span className="text-[10px] text-stone-400 font-bold">#{horse.silkNumber}</span>

                      {/* Notificación de tropiezo en el carril */}
                      {isStumbling && (
                        <span className="text-[10px] font-black px-1.5 py-0.2 rounded bg-rose-500 text-white animate-pulse">
                          💥 ¡Tropezó! -1
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 text-[11px] text-stone-300">
                      {backers.length > 0 ? (
                        backers.map((b) => (
                          <span
                            key={b.playerId}
                            className="px-1.5 py-0.2 rounded bg-black/40 border border-white/10 text-[10px]"
                          >
                            {b.playerName} ({b.isAlSeco ? '🍺' : `${b.sipsBet}s`})
                          </span>
                        ))
                      ) : (
                        <span className="text-[10px] text-stone-500 italic">Sin apuestas</span>
                      )}
                    </div>
                  </div>

                  {/* Pista física con casillas y caballo avanzando */}
                  <div className="relative h-8 sm:h-9 bg-black/60 rounded-lg border border-white/10 overflow-hidden flex items-center px-1">
                    {/* Líneas divisorias de casillas (0 a trackLength) */}
                    <div
                      className="absolute inset-0 grid divide-x divide-white/5 pointer-events-none"
                      style={{ gridTemplateColumns: `repeat(${trackLength + 1}, minmax(0, 1fr))` }}
                    >
                      {Array.from({ length: trackLength + 1 }).map((_, idx) => (
                        <div
                          key={idx}
                          className={
                            idx === trackLength
                              ? 'h-full bg-amber-500/15 border-l-2 border-amber-400/80'
                              : idx % 2 === 1
                              ? 'h-full bg-stone-900/30'
                              : 'h-full'
                          }
                        />
                      ))}
                    </div>

                    {/* Vallas laterales colocadas en la pista */}
                    {hurdles.map((hurdle) => {
                      const hurdleLeftPercent = (hurdle.step / (trackLength + 1)) * 100;
                      return (
                        <div
                          key={hurdle.step}
                          style={{ left: `${hurdleLeftPercent}%` }}
                          className={`absolute top-0 bottom-0 w-1 pointer-events-none z-10 flex flex-col justify-between items-center ${
                            hurdle.revealed ? 'bg-rose-500/80 shadow-rose-500' : 'bg-amber-400/30'
                          }`}
                          title={`Valla ${hurdle.step}: ${hurdle.revealed ? hurdle.card.name : 'Oculta'}`}
                        >
                          <span className="text-[7px] text-stone-400 font-mono">🚧</span>
                        </div>
                      );
                    })}

                    {/* Ficha / Caballo con animación de avance */}
                    <div
                      style={{
                        left: `${Math.min(92, (currentPos / (trackLength + 1)) * 100)}%`,
                        transition: 'left 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
                      }}
                      className="absolute z-20 flex items-center gap-1 select-none pointer-events-none"
                    >
                      <div
                        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center shadow-lg border-2 text-base transition-transform ${horse.borderClass} ${horse.bgGradient} ${
                          isWinner
                            ? 'scale-125 animate-bounce ring-2 ring-amber-300'
                            : isStumbling
                            ? 'scale-90 rotate-12'
                            : isAdvancing
                            ? 'scale-110'
                            : ''
                        }`}
                      >
                        {horse.avatar}
                      </div>
                      <span className="text-[10px] font-black text-amber-300 bg-black/80 px-1 rounded border border-white/20">
                        {currentPos}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Banner de Comentarios en Vivo y Última Carta */}
          <div className="w-full bg-stone-950/80 border border-stone-800 rounded-xl p-2.5 my-1.5 flex items-center gap-3">
            {lastEvent?.card ? (
              <div className="flex items-center gap-2 shrink-0">
                <div className="w-10 h-14 rounded-lg bg-stone-100 text-stone-950 border-2 border-stone-300 flex flex-col justify-between p-1 text-center shadow-md font-bold">
                  <span className="text-xs leading-none">
                    {lastEvent.card.suit === 'corazones' || lastEvent.card.suit === 'diamantes' ? (
                      <span className="text-red-600">{lastEvent.card.value}</span>
                    ) : (
                      <span className="text-black">{lastEvent.card.value}</span>
                    )}
                  </span>
                  <span className="text-base leading-none">
                    {HORSES.find((h) => h.id === lastEvent.card.suit)?.symbol}
                  </span>
                </div>
              </div>
            ) : (
              <div className="w-10 h-14 rounded-lg bg-stone-900 border border-dashed border-stone-700 flex items-center justify-center text-xs text-stone-500 shrink-0">
                🂠
              </div>
            )}

            <div className="flex-1 min-w-0">
              <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">
                🎙️ Relator del Hipódromo:
              </span>
              <p className="text-xs text-stone-200 truncate">
                {endedByLowPlayers
                  ? '⚠️ Carrera finalizada: todos los jugadores se retiraron (mínimo 1 jugador activo).'
                  : lastEvent?.isFinished
                  ? `🏆 ¡${lastEvent.winner.name} cruzó la meta y es el GANADOR!`
                  : lastEvent?.isConfusedBacktrack && lastEvent?.advancingHorse
                  ? `😵 ¡Caballo Confundido! ${lastEvent.advancingHorse.name} retrocede a casilla ${lastEvent.newPosition}.`
                  : lastEvent?.advancingHorse
                  ? `${lastEvent.advancingHorse.name} avanza a casilla ${lastEvent.newPosition}.`
                  : '¡Partieron! Presiona "Destapar Carta" o activa Auto-Run.'}
              </p>

              {/* Mensaje de regalo o castigo de sorbos (con Jokers aplicados) */}
              {lastEvent?.advanceGiftInfo?.backers?.length > 0 && !lastEvent?.isFinished && (
                <span
                  className={`text-[11px] font-bold block truncate ${
                    lastEvent.advanceGiftInfo.isConfusedBacktrack
                      ? 'text-rose-400'
                      : 'text-emerald-400'
                  }`}
                >
                  {lastEvent.advanceGiftInfo.isConfusedBacktrack ? (
                    <>
                      😵🍻 {lastEvent.advanceGiftInfo.backers.map((b) => b.playerName).join(', ')}{' '}
                      debe beber {lastEvent.advanceGiftInfo.sipsPerBacker}{' '}
                      {lastEvent.advanceGiftInfo.sipsPerBacker === 1 ? 'sorbo' : 'sorbos'} (en vez de regalar)!
                    </>
                  ) : (
                    <>
                      🥂 {lastEvent.advanceGiftInfo.backers.map((b) => b.playerName).join(', ')}{' '}
                      regala {lastEvent.advanceGiftInfo.sipsPerBacker}{' '}
                      {lastEvent.advanceGiftInfo.sipsPerBacker === 1 ? 'sorbo' : 'sorbos'} a la mesa!
                    </>
                  )}
                </span>
              )}

              {/* Aviso de Jokers activados / Bolsa de hielo / Reposición de mazo */}
              {lastEvent?.advanceGiftInfo?.activatedJokers?.length > 0 && (
                <span className="text-[10px] text-purple-300 font-bold block truncate">
                  ✨ Efectos activos:{' '}
                  {lastEvent.advanceGiftInfo.activatedJokers.map((j) => j.title).join(' | ')}
                  {lastEvent.advanceGiftInfo.iceMouthActive
                    ? ' • 🧊 Con hielo o comida en la boca'
                    : ''}
                </span>
              )}

              {lastEvent?.deckReshuffled && (
                <span className="text-[10px] text-amber-300 font-bold block truncate">
                  🔄 Mazo agotado: se repuso y rebarajó automáticamente sin reiniciar la carrera.
                </span>
              )}

              {/* Notificación de valla activada */}
              {lastEvent?.hurdlesTriggered?.length > 0 && (
                <span className="text-[11px] text-rose-400 font-bold block truncate">
                  🚧 ¡Valla {lastEvent.hurdlesTriggered[0].step} activada!{' '}
                  {lastEvent.hurdlesTriggered[0].penalizedHorse.name} retrocede a{' '}
                  {lastEvent.hurdlesTriggered[0].newPos}.
                </span>
              )}
            </div>
          </div>

          {/* Botonera de Control de Carrera */}
          <div className="w-full flex items-center gap-2">
            {phase === 'racing' ? (
              <>
                <button
                  onClick={(event) => {
                    if (event.detail <= 1) handleDrawCard();
                  }}
                  className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:brightness-110 active:scale-95 text-stone-950 font-black text-sm border border-amber-300 shadow-md shadow-amber-500/20 transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span>🃏</span>
                  <span>Destapar Carta</span>
                </button>

                <button
                  onClick={() => setAutoRun((prev) => !prev)}
                  className={`px-4 py-3 rounded-2xl font-black text-xs border transition cursor-pointer active:scale-95 flex items-center gap-1.5 shrink-0 ${
                    autoRun
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/50 shadow-md animate-pulse'
                      : 'bg-stone-900 hover:bg-stone-800 text-stone-300 border-stone-700'
                  }`}
                >
                  <span>{autoRun ? '⏸️ Pausar' : '⚡ Auto-Run'}</span>
                </button>
              </>
            ) : (
              <div className="w-full flex items-center gap-2">
                {!endedByLowPlayers && manager.winner && (
                  <button
                    onClick={() => setShowWinnerModal(true)}
                    className="flex-1 py-2.5 rounded-2xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold text-xs border border-amber-500/40 transition active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span>🏆</span>
                    <span>Ver Podio y Cobros</span>
                  </button>
                )}
                <button
                  onClick={handleResetRace}
                  className="flex-1 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:brightness-110 active:scale-95 text-stone-950 font-black text-xs border border-amber-300 shadow-md shadow-amber-500/20 transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span>↺</span>
                  <span>Nueva Carrera</span>
                </button>
              </div>
            )}
          </div>
        </main>
      )}

      {/* ========================================================= */}
      {/* 4. MODALES DE PASO 3: VALLA ACTIVADA & GRAN PODIO META    */}
      {/* ========================================================= */}
      {activeHurdleModal && (
        <HurdleRevealModal
          hurdle={activeHurdleModal}
          onClose={handleCloseHurdleModal}
        />
      )}

      {/* Modal de Ruleta de Jokers al alcanzar columna x/3 (todos los Jokers girando) */}
      <JokerWheelModal
        isOpen={!activeHurdleModal && Boolean(pendingJokerTarget) && phase === 'racing'}
        milestone={pendingJokerMilestone}
        jokersPool={pendingJokerChoices}
        targetJoker={pendingJokerTarget}
        onConfirmJoker={handleSelectJoker}
      />

      {/* Modal de Consulta de Jokers Activos en Carrera */}
      {showActiveJokersModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setShowActiveJokersModal(false)}
        >
          <div
            className="w-full max-w-md bg-[#161218] border-2 border-purple-500/60 rounded-3xl p-5 shadow-2xl max-h-[85vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-800 pb-3 mb-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">🃏</span>
                <h3 className="font-display font-black text-base text-purple-300">
                  Jokers Activos en la Pista ({activeJokers.length}/3)
                </h3>
              </div>
              <button
                onClick={() => setShowActiveJokersModal(false)}
                className="text-stone-400 hover:text-white font-bold p-1 rounded-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2.5 pr-1">
              {activeJokers.map((joker) => (
                <div
                  key={joker.id}
                  className="bg-black/45 border border-purple-500/30 rounded-2xl p-3 flex items-start gap-3 text-xs"
                >
                  <span className="text-2xl p-1.5 bg-purple-950/70 rounded-xl shrink-0">
                    {joker.icon}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <strong className="text-purple-200 font-black text-sm">{joker.title}</strong>
                      {joker.milestone && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">
                          Columna {joker.milestone}
                        </span>
                      )}
                    </div>
                    <p className="text-stone-300 mt-0.5 leading-snug">{joker.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => setShowActiveJokersModal(false)}
              className="mt-4 w-full py-2.5 bg-purple-500 hover:bg-purple-400 text-stone-950 font-black rounded-xl text-xs uppercase tracking-wider transition cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

      {showWinnerModal && manager.winner && (
        <WinnerCelebrationModal
          winner={manager.winner}
          results={manager.results}
          onClose={() => setShowWinnerModal(false)}
          onReset={handleResetRace}
          onFinish={onFinish}
        />
      )}
    </div>
  );
}
