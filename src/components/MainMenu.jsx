import React, { useState, useEffect } from 'react';
import { BottleWine, Box, CupSoda, Gamepad2, Info, Layers, Settings, Target, Truck, Users } from 'lucide-react';
import { GAME_MODES } from '../utils/deckManager';
import { getAnimalAvatar } from '../utils/animalAvatars';
import logoImg from '../assets/Logos/DandoJugoLogotransp2 4.png';

const MODE_ICONS = { vasito: CupSoda, caja: Box, chimbombo: BottleWine, camion: Truck };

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
  const activeMode = GAME_MODES.find((mode) => mode.id === currentMode) || GAME_MODES[1];
  const ModeIcon = MODE_ICONS[activeMode.id];

  useEffect(() => {
    if (!showNewGameConfirm) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setShowNewGameConfirm(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showNewGameConfirm]);

  return (
    <div className="main-menu w-full max-w-md md:max-w-2xl lg:max-w-3xl mx-auto px-4 pt-safe pb-safe flex flex-col justify-between min-h-dvh">
      <div className="text-center pt-1">
        <h1 className="main-menu-brand relative inline-flex items-center justify-center my-2">
          <img
            src={logoImg}
            alt="Dando Jugo"
            width="173"
            height="178"
            className="w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 object-contain relative"
          />
        </h1>

        <div className="mt-2 flex justify-center">
          <button
            type="button"
            onClick={onOpenModeSelector}
            className="main-menu-control main-menu-mode min-h-11 text-xs md:text-sm px-4 py-2 rounded-full flex flex-wrap items-center justify-center gap-1.5"
          >
            <ModeIcon size={16} aria-hidden="true" />
            <span className="font-bold">{activeMode.name}</span>
            <span className="main-menu-mode-change text-xs underline ml-1">cambiar</span>
          </button>
        </div>
      </div>

      <section className="main-menu-table my-4 p-4 md:p-5 rounded-3xl" aria-labelledby="main-menu-players">
        <div className="flex items-center justify-between gap-3 mb-2.5">
          <h2 id="main-menu-players" className="flex items-center gap-2 text-xs md:text-sm font-black uppercase tracking-wider">
            <Users size={16} aria-hidden="true" className="shrink-0" />
            Jugadores en mesa ({players.length})
          </h2>
          <button
            type="button"
            onClick={onChangePlayers}
            className="main-menu-edit min-h-11 px-2 rounded-lg text-xs md:text-sm font-bold underline"
          >
            Editar
          </button>
        </div>

        <ul className="main-menu-players flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
          {players.map((player) => {
            const avatar = getAnimalAvatar(player.animal);
            return (
              <li
                key={player.id}
                className="main-menu-player inline-flex max-w-full items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs md:text-sm font-bold"
              >
                <img src={avatar.image} alt="" width="24" height="24" className="w-5 h-5 md:w-6 md:h-6 rounded-md shrink-0" />
                <span className="min-w-0 break-words">{player.name}</span>
              </li>
            );
          })}
        </ul>
      </section>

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

        <button
          type="button"
          onClick={onOtherGames}
          className="main-menu-game main-menu-discovery w-full py-3 px-3 rounded-2xl font-display font-black text-base sm:text-lg uppercase tracking-wider flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1"
        >
          <Gamepad2 size={22} aria-hidden="true" />
          <span>Otros Juegos</span>
          <span className="main-menu-badge text-[10px] font-sans font-bold px-2 py-0.5 rounded-full tracking-normal">
            Nuevos Modos
          </span>
        </button>

        <div className="grid grid-cols-2 gap-2 mt-0.5">
          <button
            type="button"
            onClick={onOptions}
            className="main-menu-utility w-full py-3 px-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-1.5"
          >
            <Settings size={16} aria-hidden="true" />
            <span>Opciones</span>
          </button>

          <button
            type="button"
            onClick={onChangePlayers}
            className="main-menu-utility w-full py-3 px-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-1.5"
          >
            <Users size={16} aria-hidden="true" />
            <span>Jugadores</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenRules}
          className="main-menu-rules w-full min-h-11 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5"
        >
          <Info size={15} aria-hidden="true" />
          Ver Reglas de la Casa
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
