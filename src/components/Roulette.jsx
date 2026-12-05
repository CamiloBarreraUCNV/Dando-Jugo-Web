import React, { useRef, useState, useEffect } from 'react';
import { soundManager } from '../utils/soundEffects';
import logoImg from '../../assets/frontend-references/logo horizontal.png';

export const CATEGORIES = [
  { id: 'trivia', name: 'Trivia', word: 'Trivia', icon: '🧠', color: '#1d4ed8', textColor: '#ffffff' },
  { id: 'reto', name: 'Reto', word: 'Reto', icon: '🔥', color: '#b91c1c', textColor: '#ffffff' },
  { id: 'jugo', name: 'Jugo', word: 'Jugo', icon: '🧃', color: '#9333ea', textColor: '#ffffff' },
  { id: 'minijuego', name: 'Minijuego', word: 'Minijuego', icon: '🎮', color: '#d97706', textColor: '#ffffff' },
];

export default function Roulette({
  onSpinEnd,
  onPassTurn = null,
  isSpinning,
  setIsSpinning,
  sessionId = 1,
  turnId = 1,
}) {
  const frameRef = useRef(null);
  const stripRef = useRef(null);
  const cell0Ref = useRef(null);
  const cell1Ref = useRef(null);
  const isMountedRef = useRef(true);
  const spinRunIdRef = useRef(0);
  const spinInFlightRef = useRef(false);
  const stepTimerRef = useRef(null);
  const endTimerRef = useRef(null);
  const sessionIdRef = useRef(sessionId);
  const onSpinEndRef = useRef(onSpinEnd);
  onSpinEndRef.current = onSpinEnd;

  const [position, setPosition] = useState(0);
  const [resultText, setResultText] = useState('');
  const [isStopped, setIsStopped] = useState(false);

  const cancelPendingSpin = () => {
    spinRunIdRef.current += 1;
    spinInFlightRef.current = false;
    if (stepTimerRef.current) {
      clearTimeout(stepTimerRef.current);
      stepTimerRef.current = null;
    }
    if (endTimerRef.current) {
      clearTimeout(endTimerRef.current);
      endTimerRef.current = null;
    }
  };

  // Inicializar celda 0 y limpiar cualquier giro/timer pendiente al desmontar
  useEffect(() => {
    isMountedRef.current = true;
    if (cell0Ref.current) {
      paintCell(cell0Ref.current, CATEGORIES[0]);
    }
    return () => {
      isMountedRef.current = false;
      cancelPendingSpin();
      setIsSpinning(false);
    };
  }, [setIsSpinning]);

  // Si cambia el sessionId (Nueva Partida), invalidar y cancelar inmediatamente cualquier giro en curso
  useEffect(() => {
    if (sessionIdRef.current !== sessionId) {
      sessionIdRef.current = sessionId;
      cancelPendingSpin();
      setIsStopped(false);
      setResultText('');
    }
  }, [sessionId]);

  // Limpiar el mensaje del resultado anterior al cambiar de turno
  useEffect(() => {
    if (!isSpinning && !spinInFlightRef.current) {
      setIsStopped(false);
      setResultText('');
      frameRef.current?.classList.remove('stopped');
    }
  }, [turnId]);

  const paintCell = (cell, cat) => {
    if (!cell || !cat) return;
    const iconEl = cell.querySelector('.reel-icon');
    const wordEl = cell.querySelector('.reel-word');
    const markEl = cell.querySelector('.round-category-mark');
    if (iconEl) iconEl.textContent = cat.icon;
    if (wordEl) wordEl.textContent = cat.name;
    if (markEl) markEl.dataset.mark = cat.id;
  };

  const wait = (ms) =>
    new Promise((resolve) => {
      if (stepTimerRef.current) clearTimeout(stepTimerRef.current);
      stepTimerRef.current = setTimeout(() => {
        stepTimerRef.current = null;
        resolve();
      }, ms);
    });

  const handleSpin = async () => {
    if (isSpinning || spinInFlightRef.current) return;
    spinInFlightRef.current = true;
    const runId = ++spinRunIdRef.current;
    const spinSessionId = sessionIdRef.current;

    setIsSpinning(true);
    setIsStopped(false);
    setResultText('');

    const frame = frameRef.current;
    const strip = stripRef.current;
    const cell0 = cell0Ref.current;
    const cell1 = cell1Ref.current;

    if (!frame || !strip || !cell0 || !cell1) {
      spinInFlightRef.current = false;
      setIsSpinning(false);
      return;
    }

    const isStale = () =>
      !isMountedRef.current ||
      spinRunIdRef.current !== runId ||
      sessionIdRef.current !== spinSessionId;

    try {
      soundManager.init();
      frame.classList.remove('stopped');

      const targetIndex = Math.floor(Math.random() * CATEGORIES.length);
      const targetCategory = CATEGORIES[targetIndex];
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const totalSteps = reduceMotion ? 0 : 18;
      if (reduceMotion) paintCell(cell0, targetCategory);
      let currentPos = position;

      for (let step = 0; step < totalSteps; step++) {
        if (isStale()) return;

        const isLast = step === totalSteps - 1;
        const nextIndex = isLast ? targetIndex : (currentPos + 1 + Math.floor(Math.random() * 2)) % CATEGORIES.length;
        const nextCat = CATEGORIES[nextIndex];

        paintCell(cell1, nextCat);

        // Reproducir sonido mecánico en cada paso con tono variable
        soundManager.playTick(550 + Math.random() * 120);

        strip.style.transition = 'transform 85ms linear';
        strip.style.transform = 'translateY(-50%)';

        await wait(90);
        if (isStale()) return;

        paintCell(cell0, nextCat);
        strip.style.transition = 'none';
        strip.style.transform = 'translateY(0)';
        currentPos = nextIndex;

        // Lectura de layout para reiniciar ciclo de CSS
        void strip.offsetHeight;

        // Desaceleración progresiva al final del giro
        const extraDelay = Math.floor((step / totalSteps) * 22);
        await wait(14 + extraDelay);
        if (isStale()) return;
      }

      if (isStale()) return;

      setPosition(targetIndex);
      setIsStopped(true);
      frame.classList.add('stopped');

      soundManager.playFanfare();
      setResultText(targetCategory.name);

      // Esperar brevemente para que los jugadores vean el resultado y lanzar la carta
      endTimerRef.current = setTimeout(() => {
        endTimerRef.current = null;
        if (isStale()) return;
        spinInFlightRef.current = false;
        if (onSpinEndRef.current) {
          onSpinEndRef.current(targetCategory, spinSessionId);
        } else {
          setIsSpinning(false);
        }
      }, reduceMotion ? 0 : 650);
    } catch (err) {
      console.error('Error durante el giro:', err);
      if (!isStale()) {
        spinInFlightRef.current = false;
        setIsSpinning(false);
      }
    }
  };

  return (
    <div className="round-roulette w-full max-w-lg mx-auto flex flex-col items-center select-none px-2 sm:px-4">
      {/* Header con Logo y Textos de Estilo Tragamonedas */}
      <div className="text-center mb-3 sm:mb-6">
        <img
          src={logoImg}
          alt="Dando Jugo Logo"
          className="round-logo w-20 sm:w-28 h-16 sm:h-20 p-1.5 rounded-xl object-contain mx-auto mb-2"
        />
        <h2 className="headline text-2xl sm:text-3xl font-black tracking-tight">
          Que corra la suerte.
        </h2>
        <p className="round-muted text-sm max-w-md mx-auto mt-1 leading-snug">
          Gira para descubrir qué categoría le toca a quien juega.
        </p>
      </div>

      {/* Panel Tragamonedas */}
      <section
        className="game-panel round-surface w-full border rounded-3xl p-4 sm:p-6 shadow-2xl relative"
        aria-label="Máquina tragamonedas de Dando Jugo"
      >
        <div className="machine-top flex items-center justify-center gap-3 mb-4" aria-hidden="true">
          <span className="machine-tag round-accent font-mono text-xs font-bold tracking-widest">
            DANDO JUGO · 777
          </span>
        </div>

        <div className="reels flex justify-center">
          <div
            ref={frameRef}
            className={`reel-frame w-full max-w-sm p-2 round-inset border rounded-2xl shadow-inner ${
              isStopped ? 'stopped' : ''
            }`}
          >
            <div className="reel-window relative h-36 sm:h-44 overflow-hidden rounded-xl round-surface">
              <div ref={stripRef} className="reel-strip h-[200%]">
                {/* Celda 0 (Visible actualmente) */}
                <div ref={cell0Ref} className="reel-cell h-1/2 flex flex-col items-center justify-center gap-2 p-2">
                  <span className="reel-icon text-4xl sm:text-5xl">🧠</span>
                  <span className="inline-flex items-center gap-2">
                    <span aria-hidden="true" className="round-category-mark" data-mark="trivia" />
                    <span className="reel-word font-extrabold text-lg sm:text-2xl tracking-wide">Trivia</span>
                  </span>
                </div>

                {/* Celda 1 (Siguiente que entra desde abajo) */}
                <div ref={cell1Ref} className="reel-cell h-1/2 flex flex-col items-center justify-center gap-2 p-2">
                  <span className="reel-icon text-4xl sm:text-5xl"></span>
                  <span className="inline-flex items-center gap-2">
                    <span aria-hidden="true" className="round-category-mark" />
                    <span className="reel-word font-extrabold text-lg sm:text-2xl tracking-wide"></span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mensaje de Resultado de la Máquina */}
        <p className="machine-result min-h-[36px] mt-3 sm:mt-4 text-center font-extrabold text-base sm:text-xl" role="status">
          {resultText ? (
            <span className="inline-flex flex-wrap items-center justify-center gap-1.5">
              <span aria-hidden="true" className="round-category-mark" data-mark={CATEGORIES[position].id} />
              <span className="result-prefix round-accent">¡TOCÓ: </span>
              {resultText.toUpperCase()}!
            </span>
          ) : (
            <span className="round-muted text-sm font-semibold">
              Listo para girar
            </span>
          )}
        </p>
      </section>

      {/* Botones de Tirar / Girar y Pasar antes de girar */}
      <div className="mt-5 sm:mt-6 flex flex-col items-center gap-2.5 w-full">
        <div className="w-full max-w-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={handleSpin}
            disabled={isSpinning}
            className="spin-button round-action flex-1 py-3.5 sm:py-4 px-7 rounded-full font-black text-base sm:text-lg tracking-wider uppercase shadow-xl transition-colors duration-200 motion-reduce:transition-none active:scale-95 motion-reduce:active:scale-100 cursor-pointer disabled:opacity-75 disabled:cursor-wait"
          >
            {isSpinning ? (
              <span className="flex items-center justify-center gap-2">
                <span className="motion-safe:animate-spin inline-block">🎰</span>
                <span>GIRANDO…</span>
              </span>
            ) : (
              <span>¡GIRAR!</span>
            )}
          </button>

          {onPassTurn && (
            <button
              type="button"
              onClick={() => {
                if (isSpinning || spinInFlightRef.current) return;
                soundManager.playTick(500);
                onPassTurn();
              }}
              disabled={isSpinning}
              className="brand-button py-3 sm:py-4 px-6 text-base shrink-0 disabled:opacity-50"
              title="Ceder tu turno sin girar la ruleta ni sacar carta"
            >
              Pasar
            </button>
          )}
        </div>

        <p className="round-muted text-xs sm:text-sm text-center max-w-xs leading-relaxed">
          Puedes pasar antes de girar. Si giras y no quieres hacer el reto, pasa por la Ruleta del Jugoso.
        </p>
      </div>
    </div>
  );
}
