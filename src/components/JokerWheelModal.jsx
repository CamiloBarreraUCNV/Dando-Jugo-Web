import React, { useRef, useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { soundManager } from '../utils/soundEffects';
import { RARITY_META } from '../utils/jokersAbilitiesEngine';

const RARITY_COLORS = {
  comun: '#78716c',
  poco_comun: '#059669',
  raro: '#9333ea',
  legendario: '#d97706',
};

/**
 * Modal de Ruleta de Jokers (usa la misma física visual de carretes que Roulette / PenaltyWheelModal).
 * Muestra todos los Jokers disponibles girando y aterriza en el Joker sorteado del hito.
 */
export default function JokerWheelModal({
  isOpen,
  milestone,
  jokersPool = [],
  targetJoker = null,
  onConfirmJoker,
}) {
  const frameRef = useRef(null);
  const stripRef = useRef(null);
  const cell0Ref = useRef(null);
  const cell1Ref = useRef(null);
  const isOpenRef = useRef(isOpen);
  const spinRunIdRef = useRef(0);
  const spinInFlightRef = useRef(false);
  const stepTimerRef = useRef(null);

  const [isSpinning, setIsSpinning] = useState(false);
  const [landedJoker, setLandedJoker] = useState(null);

  const paintCell = (cell, item) => {
    if (!cell || !item) return;
    const iconEl = cell.querySelector('.reel-icon');
    const wordEl = cell.querySelector('.reel-word');
    const badgeEl = cell.querySelector('.reel-badge');
    const rarity = RARITY_META[item.rarity] || RARITY_META.comun;

    if (iconEl) iconEl.textContent = item.icon || '🃏';
    if (wordEl) wordEl.textContent = item.title || item.word || 'Joker';
    if (badgeEl) {
      badgeEl.textContent = item.badgeLabel || rarity.label;
      badgeEl.style.backgroundColor = RARITY_COLORS[item.rarity] || '#9333ea';
    }
  };

  const cancelPendingSpin = () => {
    spinRunIdRef.current += 1;
    spinInFlightRef.current = false;
    if (stepTimerRef.current) {
      clearTimeout(stepTimerRef.current);
      stepTimerRef.current = null;
    }
  };

  useEffect(() => {
    isOpenRef.current = isOpen;
    cancelPendingSpin();
    setIsSpinning(false);
    setLandedJoker(null);

    if (stripRef.current) {
      stripRef.current.style.transition = 'none';
      stripRef.current.style.transform = 'translateY(0)';
    }
    if (frameRef.current) {
      frameRef.current.classList.remove('stopped');
    }

    if (isOpen && cell0Ref.current) {
      paintCell(cell0Ref.current, {
        icon: '🃏',
        title: '¿Qué Joker saldrá?',
        badgeLabel: 'RULETA JOKER',
        rarity: 'raro',
      });
    }

    return () => {
      cancelPendingSpin();
    };
  }, [isOpen, milestone, targetJoker?.id]);

  if (!isOpen || !targetJoker || jokersPool.length === 0) return null;

  const wait = (ms) =>
    new Promise((resolve) => {
      stepTimerRef.current = setTimeout(() => {
        stepTimerRef.current = null;
        resolve();
      }, ms);
    });

  const handleSpin = async () => {
    if (isSpinning || spinInFlightRef.current || !isOpenRef.current) return;
    spinInFlightRef.current = true;
    const runId = ++spinRunIdRef.current;

    setIsSpinning(true);
    setLandedJoker(null);

    const frame = frameRef.current;
    const strip = stripRef.current;
    const cell0 = cell0Ref.current;
    const cell1 = cell1Ref.current;

    if (!frame || !strip || !cell0 || !cell1) {
      spinInFlightRef.current = false;
      setIsSpinning(false);
      return;
    }

    const isStale = () => !isOpenRef.current || spinRunIdRef.current !== runId;

    try {
      soundManager.init();
      frame.classList.remove('stopped');

      const targetIndex = Math.max(
        0,
        jokersPool.findIndex((j) => j.id === targetJoker.id)
      );
      const totalSteps = 18;
      let currentPos = Math.floor(Math.random() * jokersPool.length);

      for (let step = 0; step < totalSteps; step++) {
        if (isStale()) return;

        const isLast = step === totalSteps - 1;
        const nextIndex = isLast
          ? targetIndex
          : (currentPos + 1 + Math.floor(Math.random() * 2)) % jokersPool.length;
        const nextItem = jokersPool[nextIndex];

        paintCell(cell1, nextItem);
        soundManager.playTick(480 + (step / totalSteps) * 260);

        const stepDuration = 75 + Math.floor((step / totalSteps) * 45);
        strip.style.transition = `transform ${stepDuration}ms linear`;
        strip.style.transform = 'translateY(-50%)';

        await wait(stepDuration + 5);
        if (isStale()) return;

        paintCell(cell0, nextItem);
        strip.style.transition = 'none';
        strip.style.transform = 'translateY(0)';
        currentPos = nextIndex;

        void strip.offsetHeight;

        const extraPause = Math.floor((step / totalSteps) * 24);
        await wait(10 + extraPause);
        if (isStale()) return;
      }

      if (isStale()) return;

      frame.classList.add('stopped');
      soundManager.playSuccess();
      setLandedJoker(targetJoker);

      try {
        confetti({
          particleCount: 55,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#a855f7', '#f59e0b', '#38bdf8', '#ec4899'],
        });
      } catch {
        // Ignorar si confetti no está disponible en entorno de test
      }
    } finally {
      if (spinRunIdRef.current === runId) {
        spinInFlightRef.current = false;
        setIsSpinning(false);
      }
    }
  };

  const landedRarity = landedJoker
    ? RARITY_META[landedJoker.rarity] || RARITY_META.comun
    : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
    >
      <div className="w-full max-w-md bg-[#161218] border-2 border-purple-500/75 rounded-3xl p-5 shadow-2xl shadow-purple-950/70 flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/20 text-purple-200 border border-purple-400/40 text-[11px] font-black uppercase tracking-wider mb-2">
          <span>🏇</span>
          <span>Hito Columna {milestone} • Ruleta de Jokers</span>
        </div>

        <h3 className="font-display font-black text-xl text-white tracking-wide uppercase">
          ¡Los 4 Caballos Cruzaron el Hito!
        </h3>
        <p className="text-xs text-stone-300 mt-1 mb-4">
          Gira la ruleta con los <strong>{jokersPool.length} Jokers</strong> disponibles para activar uno en la pista.
        </p>

        {/* Carrete visual (misma ruleta implementada en PenaltyWheelModal / Roulette) */}
        <div className="w-full max-w-[300px] mb-4">
          <div
            ref={frameRef}
            className="reel-frame relative w-full h-28 rounded-2xl border-2 border-purple-400/70 bg-gradient-to-b from-[#0e0a12] via-[#1c1324] to-[#0e0a12] shadow-inner overflow-hidden"
          >
            <div className="absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-black/70 to-transparent pointer-events-none z-10" />
            <div className="absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-black/70 to-transparent pointer-events-none z-10" />
            <div
              ref={stripRef}
              className="reel-strip w-full"
              style={{ height: '200%' }}
            >
              <div
                ref={cell0Ref}
                className="reel-cell w-full h-1/2 flex flex-col items-center justify-center px-3 gap-1"
              >
                <span className="reel-icon text-3xl leading-none">🃏</span>
                <span className="reel-word font-display font-black text-sm sm:text-base text-white tracking-wide truncate max-w-full">
                  ¿Qué Joker saldrá?
                </span>
                <span className="reel-badge text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full text-white bg-purple-600">
                  RULETA JOKER
                </span>
              </div>
              <div
                ref={cell1Ref}
                className="reel-cell w-full h-1/2 flex flex-col items-center justify-center px-3 gap-1"
              >
                <span className="reel-icon text-3xl leading-none">🃏</span>
                <span className="reel-word font-display font-black text-sm sm:text-base text-white tracking-wide truncate max-w-full">
                  Joker
                </span>
                <span className="reel-badge text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full text-white bg-purple-600">
                  JOKER
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Detalle del Joker sorteado al detenerse */}
        {landedJoker && (
          <div className="w-full bg-purple-950/40 border border-purple-400/50 rounded-2xl p-3.5 mb-4 text-left animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between gap-2 mb-1">
              <strong className="font-display font-black text-sm sm:text-base text-purple-100">
                {landedJoker.icon} {landedJoker.title}
              </strong>
              <span
                className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border shrink-0 ${landedRarity.bg} ${landedRarity.color}`}
              >
                {landedRarity.label}
              </span>
            </div>
            <p className="text-xs text-stone-200 leading-snug">{landedJoker.description}</p>
          </div>
        )}

        {/* Botón de acción: Girar o Confirmar */}
        {!landedJoker ? (
          <button
            type="button"
            onClick={handleSpin}
            disabled={isSpinning}
            className="w-full py-3 px-6 rounded-2xl bg-gradient-to-r from-purple-600 via-fuchsia-500 to-amber-500 hover:brightness-110 disabled:opacity-60 active:scale-95 text-white font-display font-black text-sm sm:text-base uppercase tracking-wider shadow-xl shadow-purple-500/30 border border-purple-300 transition cursor-pointer flex items-center justify-center gap-2"
          >
            <span>{isSpinning ? '🎰' : '🎡'}</span>
            <span>{isSpinning ? 'Girando Ruleta...' : '¡Girar Ruleta de Jokers!'}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onConfirmJoker(landedJoker.id)}
            className="w-full py-3 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:brightness-110 active:scale-95 text-stone-950 font-display font-black text-sm sm:text-base uppercase tracking-wider shadow-xl shadow-amber-500/25 border border-amber-300 transition cursor-pointer flex items-center justify-center gap-2"
          >
            <span>✨</span>
            <span>Activar Joker y Seguir Carrera →</span>
          </button>
        )}
      </div>
    </div>
  );
}
