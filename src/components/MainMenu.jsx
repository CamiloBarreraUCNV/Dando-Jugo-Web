import React, { useState, useEffect } from 'react';
import { GAME_MODES } from '../utils/deckManager';
import { getAnimalAvatar } from '../utils/animalAvatars';
import logoImg from '../assets/Logos/DandoJugoLogotransp2 4.png';

export default function MainMenu({
  players,
  currentMode,
  hasSavedGame = false,
  savedGameLabel = null,
  onContinue,
  onNewGame,
  onPlay,
  onFreePlay,
  onOtherGames,
  onOptions,
  onChangePlayers,
  onOpenRules,
  onOpenModeSelector,
}) {
  const [showNewGameConfirm, setShowNewGameConfirm] = useState(false);
  const activeModeObj = GAME_MODES.find((m) => m.id === currentMode) || GAME_MODES[1];

  useEffect(() => {
    if (!showNewGameConfirm) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setShowNewGameConfirm(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showNewGameConfirm]);

  return (
    <div className="w-full max-w-md md:max-w-2xl lg:max-w-3xl mx-auto px-4 pt-safe pb-safe flex flex-col justify-between min-h-dvh animate-in fade-in duration-200">
      {/* Sección Superior: Branding Hero */}
      <div className="text-center pt-1">
        <div className="relative inline-flex items-center justify-center my-2">
          {/* Capas de Iluminación Destacada (Glow cálido y vibrante) */}
          <div className="absolute -inset-6 bg-gradient-to-tr from-amber-600/45 via-orange-500/40 to-yellow-500/25 rounded-full blur-3xl animate-pulse" />
          <div className="absolute -inset-2 bg-gradient-to-b from-amber-500/35 to-orange-600/30 rounded-full blur-xl" />
          <div className="absolute inset-2 bg-amber-400/25 rounded-full blur-md" />
          
          <img
            src={logoImg}
            alt="Dando Jugo Logo"
            className="w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 mx-auto object-contain drop-shadow-[0_12px_28px_rgba(245,158,11,0.45)] relative z-10 transform hover:scale-105 transition-transform"
          />
        </div>

        {/* Pill del Modo de Juego */}
        <div className="mt-2 flex justify-center">
          <button
            onClick={onOpenModeSelector}
            className={`text-xs md:text-sm px-4 py-1.5 rounded-full border flex items-center gap-1.5 shadow-md active:scale-95 transition ${activeModeObj.badgeColor}`}
          >
            <span>{activeModeObj.icon}</span>
            <span className="font-bold">{activeModeObj.name}</span>
            <span className="text-[10px] md:text-xs underline ml-1 text-slate-400">cambiar</span>
          </button>
        </div>
      </div>

      {/* Sección Central: Resumen de Jugadores Listos */}
      <div className="my-4 p-4 md:p-5 rounded-3xl bg-[#161214]/90 border border-amber-900/40 shadow-xl">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-xs md:text-sm font-black uppercase tracking-wider text-amber-200/70">
            👥 Jugadores en Mesa ({players.length})
          </span>
          <button
            onClick={onChangePlayers}
            className="text-xs md:text-sm text-amber-400 hover:text-amber-300 font-bold underline"
          >
            Editar
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto custom-scrollbar pr-1">
          {players.map((p) => {
            const animalObj = getAnimalAvatar(p.animal);
            return (
              <span
                key={p.id}
                className="inline-flex items-center gap-1.5 bg-[#0f0c0e] border border-stone-800 px-2.5 py-1.5 rounded-xl text-xs md:text-sm font-bold text-stone-200 shadow-sm"
              >
                <img
                  src={animalObj.image}
                  alt={animalObj.name}
                  className="w-5 h-5 md:w-6 md:h-6 object-contain rounded-md drop-shadow"
                />
                <span>{p.name}</span>
              </span>
            );
          })}
        </div>
      </div>

      {/* Sección Inferior: Botones Principales del Menú */}
      <div className="flex flex-col gap-2.5 max-w-md md:max-w-xl mx-auto w-full">
        {/* En móvil: 1 columna, en tablet/desktop: 2 columnas */}
        {hasSavedGame ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {/* 1. Continuar partida guardada */}
            <button
              onClick={onContinue}
              className="w-full py-3 px-5 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:brightness-110 active:scale-98 text-stone-950 rounded-2xl shadow-xl shadow-amber-500/25 border border-amber-300 transition-all flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <span className="text-xl shrink-0">▶️</span>
              <span className="flex flex-col items-start text-left leading-tight">
                <span className="font-display font-black text-base sm:text-lg uppercase tracking-wider leading-none">
                  Continuar
                </span>
                {savedGameLabel && (
                  <span className="text-[11px] font-sans font-bold text-stone-950/80 leading-tight mt-0.5 whitespace-nowrap">
                    {savedGameLabel}
                  </span>
                )}
              </span>
            </button>

            {/* 2. Nueva Partida (popup propio de la app) */}
            <button
              onClick={() => setShowNewGameConfirm(true)}
              className="w-full py-3 px-5 bg-gradient-to-r from-purple-700 via-indigo-600 to-purple-800 hover:brightness-110 active:scale-98 text-white rounded-2xl font-display font-black text-base sm:text-lg shadow-xl shadow-purple-900/30 border border-purple-400/40 uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>🆕</span>
              <span>Nueva Partida</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {/* 1. Jugar con Ruleta */}
            <button
              onClick={onPlay}
              className="w-full py-3.5 px-6 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:brightness-110 active:scale-98 text-stone-950 rounded-2xl font-display font-black text-lg sm:text-xl shadow-xl shadow-amber-500/25 border border-amber-300 uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>🎯</span>
              <span>¡Girar Ruleta!</span>
            </button>

            {/* 2. Modo a la Carta */}
            <button
              onClick={onFreePlay}
              className="w-full py-3.5 px-6 bg-gradient-to-r from-purple-700 via-indigo-600 to-purple-800 hover:brightness-110 active:scale-98 text-white rounded-2xl font-display font-black text-base sm:text-lg shadow-xl shadow-purple-900/30 border border-purple-400/40 uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>🎴</span>
              <span>A la Carta</span>
            </button>
          </div>
        )}

        {/* 3. Botón Destacado: Otros Juegos */}
        <button
          onClick={onOtherGames}
          className="w-full py-3 px-6 bg-gradient-to-r from-emerald-950 via-teal-900/85 to-emerald-950 hover:from-emerald-900 hover:via-teal-800 hover:to-emerald-900 active:scale-98 text-white rounded-2xl font-display font-black text-base sm:text-lg shadow-xl shadow-emerald-950/40 border-2 border-emerald-500/50 hover:border-emerald-400 uppercase tracking-wider transition-all flex items-center justify-center gap-2.5 group cursor-pointer"
        >
          <span className="text-xl group-hover:scale-125 transition-transform">🎮</span>
          <span className="drop-shadow">Otros Juegos</span>
          <span className="text-[10px] font-sans font-bold px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 border border-emerald-400/30 uppercase tracking-normal">
            Nuevos Modos
          </span>
        </button>

        <div className="grid grid-cols-2 gap-2 mt-0.5">
          {/* 3. Opciones */}
          <button
            onClick={onOptions}
            className="w-full py-3 px-4 bg-[#1a1417] hover:bg-[#251d21] active:scale-98 text-amber-100 border border-amber-900/40 rounded-2xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-1.5"
          >
            <span>⚙️</span>
            <span>Opciones</span>
          </button>

          {/* 4. Cambiar Jugadores */}
          <button
            onClick={onChangePlayers}
            className="w-full py-3 px-4 bg-[#1a1417] hover:bg-[#251d21] active:scale-98 text-amber-100 border border-amber-900/40 rounded-2xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-1.5"
          >
            <span>👥</span>
            <span>Jugadores</span>
          </button>
        </div>

        {/* Botón sutil de reglas */}
        <button
          onClick={onOpenRules}
          className="w-full py-1.5 text-xs text-stone-500 hover:text-amber-300/80 font-semibold transition"
        >
          ℹ️ Ver Reglas de la Casa
        </button>
      </div>

      {/* Popup de confirmación de Nueva Partida (nativo de la app) */}
      {showNewGameConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-game-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={() => setShowNewGameConfirm(false)}
        >
          <div
            className="w-full max-w-sm bg-[#161214] border-2 border-amber-500/50 rounded-3xl p-6 shadow-2xl text-stone-100 animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 mb-2">
              <span className="text-2xl">🆕</span>
              <h3
                id="new-game-confirm-title"
                className="text-lg font-display font-black text-amber-400"
              >
                ¿Iniciar Nueva Partida?
              </h3>
            </div>

            <p className="text-sm text-stone-300 leading-relaxed mb-3">
              Se limpiará la sesión guardada
              {savedGameLabel ? (
                <>
                  {' '}
                  (<strong className="text-amber-300">{savedGameLabel}</strong>)
                </>
              ) : null}{' '}
              y se rebarajarán todos los mazos.
            </p>

            <div className="p-3 rounded-2xl bg-emerald-950/35 border border-emerald-500/30 text-xs text-emerald-200 mb-5 flex items-center gap-2">
              <span>✅</span>
              <span>Tus jugadores y preferencias se conservarán intactos.</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setShowNewGameConfirm(false)}
                className="py-2.5 px-4 rounded-xl bg-stone-900 hover:bg-stone-800 active:scale-95 text-stone-300 hover:text-white border border-stone-700 font-bold text-xs uppercase tracking-wider transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowNewGameConfirm(false);
                  onNewGame?.();
                }}
                className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:brightness-110 active:scale-95 text-stone-950 font-display font-black text-xs uppercase tracking-wider border border-amber-300 shadow-lg transition cursor-pointer"
              >
                Sí, reiniciar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
