import React from 'react';
import { BottleWine, Box, CupSoda, Gamepad2, Info, Layers, Settings, Target, Truck, Users } from 'lucide-react';
import { GAME_MODES } from '../utils/deckManager';
import { getAnimalAvatar } from '../utils/animalAvatars';
import logoImg from '../assets/Logos/DandoJugoLogotransp2 4.png';

const MODE_ICONS = { vasito: CupSoda, caja: Box, chimbombo: BottleWine, camion: Truck };

export default function MainMenu({
  players,
  currentMode,
  onPlay,
  onFreePlay,
  onOtherGames,
  onOptions,
  onChangePlayers,
  onOpenRules,
  onOpenModeSelector,
}) {
  const activeMode = GAME_MODES.find((mode) => mode.id === currentMode) || GAME_MODES[1];
  const ModeIcon = MODE_ICONS[activeMode.id];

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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onPlay}
            className="main-menu-primary w-full py-3.5 px-5 rounded-2xl font-display font-black text-lg sm:text-xl uppercase tracking-wider flex items-center justify-center gap-2"
          >
            <Target size={21} aria-hidden="true" className="shrink-0" />
            <span>¡Girar Ruleta!</span>
          </button>

          <button
            type="button"
            onClick={onFreePlay}
            className="main-menu-game main-menu-free w-full py-3.5 px-5 rounded-2xl font-display font-black text-base sm:text-lg uppercase tracking-wider flex items-center justify-center gap-2"
          >
            <Layers size={21} aria-hidden="true" className="shrink-0" />
            <span>A la Carta</span>
          </button>
        </div>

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
    </div>
  );
}
