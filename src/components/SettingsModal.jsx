import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { soundManager } from '../utils/soundEffects';
import { ANIMAL_AVATARS, getAnimalAvatar } from '../utils/animalAvatars';
import { PALETTE_TOKENS } from '../utils/palette';
import PaletteSettings from './PaletteSettings';

const THEMES = [
  ['light', 'Brindis de día — Claro'],
  ['light-2', 'Fiesta al atardecer — Claro'],
  ['dark', 'Pista de baile — Oscuro'],
  ['dark-2', 'Fiesta de medianoche — Oscuro'],
];

const SWATCH_ROLES = [
  ['primary', 'Principal'],
  ['secondary', 'Secundario'],
  ['background', 'Fondo'],
  ['surface', 'Superficie'],
  ['text', 'Texto'],
];

function ThemeChoices({ theme, onChangeTheme }) {
  const fieldsetRef = useRef(null);
  const [colors, setColors] = useState({});

  useLayoutEffect(() => {
    const choices = fieldsetRef.current.querySelectorAll('[data-theme-preview]');
    setColors(Object.fromEntries(Array.from(choices, (choice) => {
      const styles = getComputedStyle(choice);
      return [choice.dataset.themePreview, Object.fromEntries(SWATCH_ROLES.map(([role]) => [
        role, styles.getPropertyValue(PALETTE_TOKENS[role]).trim().toUpperCase(),
      ]))];
    })));
  }, []);

  return (
    <fieldset ref={fieldsetRef} className="min-w-0 space-y-2" aria-describedby="theme-preview-help">
      <legend className="font-bold text-sm">Tema de pantalla</legend>
      <p id="theme-preview-help" className="text-xs leading-snug settings-muted">
        Muestras de las paletas base, sin los cambios del Modo paleta.
        Orden: principal, secundario, fondo, superficie y texto.
      </p>
      <div className="grid grid-cols-2 gap-2">
        {THEMES.map(([id, title]) => (
          <label key={id} className="theme-choice settings-control flex min-w-0 flex-col justify-between gap-2 rounded-xl p-2.5 cursor-pointer">
            <span className="flex items-start gap-2">
              <input
                type="radio"
                name="screen-theme"
                value={id}
                checked={theme === id}
                onChange={() => onChangeTheme(id)}
                aria-labelledby={`theme-label-${id}`}
                aria-describedby={`theme-colors-${id}`}
                className="settings-range mt-0.5 shrink-0"
              />
              <span id={`theme-label-${id}`} className="text-xs leading-snug font-bold">{title}</span>
            </span>
            <span className="theme-swatches" data-theme-preview={id}>
              {SWATCH_ROLES.map(([role, label]) => (
                <span
                  key={role}
                  className="theme-swatch"
                  data-swatch-role={role}
                  style={{ '--swatch-color': `var(${PALETTE_TOKENS[role]})` }}
                  title={`${label}: ${colors[id]?.[role] || ''}`}
                  aria-hidden="true"
                />
              ))}
            </span>
            <span id={`theme-colors-${id}`} className="sr-only">
              {SWATCH_ROLES.map(([role, label]) => `${label} ${colors[id]?.[role] || ''}`).join(', ')}.
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function SettingsModal({
  isOpen,
  onClose,
  theme,
  onChangeTheme,
  colorAssist,
  onChangeColorAssist,
  paletteSettings,
  volume,
  onChangeVolume,
  wheelSound,
  onToggleWheelSound,
  keepScreenOn,
  onToggleKeepScreenOn,
  hasActiveSession = false,
  onResetSession = null,
  players = [],
  onUpdatePlayers = null,
  allowAddPlayers = true,
  addBlockedReason = '',
  minPlayers = 1,
  allowBelowMin = false,
}) {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [managingPlayers, setManagingPlayers] = useState(false);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [playerError, setPlayerError] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setConfirmingReset(false);
      setManagingPlayers(false);
      setNewPlayerName('');
      setPlayerError('');
      return;
    }
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (confirmingReset) {
          setConfirmingReset(false);
        } else if (managingPlayers) {
          setManagingPlayers(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, confirmingReset, managingPlayers, onClose]);

  if (!isOpen) return null;

  const handleAddPlayer = (e) => {
    e.preventDefault();
    if (!onUpdatePlayers || !allowAddPlayers) return;
    const trimmed = newPlayerName.trim();
    if (!trimmed) {
      setPlayerError('Escribe un nombre para añadir al jugador.');
      return;
    }
    if (players.some((p) => p.name.toLowerCase() === trimmed.toLowerCase())) {
      setPlayerError('Ya existe un jugador con ese nombre.');
      return;
    }
    const usedAnimals = new Set(players.map((p) => p.animal));
    const nextAnimal =
      ANIMAL_AVATARS.find((a) => !usedAnimals.has(a.id))?.id ||
      ANIMAL_AVATARS[players.length % ANIMAL_AVATARS.length].id;

    const newPlayer = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: trimmed,
      animal: nextAnimal,
    };
    soundManager.playTick(750);
    onUpdatePlayers([...players, newPlayer]);
    setNewPlayerName('');
    setPlayerError('');
  };

  const handleRemovePlayer = (playerToRemove) => {
    if (!onUpdatePlayers) return;
    if (!allowBelowMin && players.length <= minPlayers) {
      setPlayerError(`Se requieren al menos ${minPlayers} ${minPlayers === 1 ? 'persona' : 'personas'} en este juego.`);
      return;
    }
    soundManager.playTick(500);
    const nextList = players.filter((p) =>
      playerToRemove.id ? p.id !== playerToRemove.id : p.name !== playerToRemove.name
    );
    onUpdatePlayers(nextList);
    setPlayerError('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200">
      <div role="dialog" aria-modal="true" aria-labelledby="settings-title" className="w-full max-w-sm settings-panel rounded-2xl p-4 sm:p-6 shadow-2xl max-h-[calc(100dvh-2rem)] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <h3 id="settings-title" className="text-xl font-display font-black settings-accent">
              Opciones
            </h3>
          </div>
          <button
            onClick={onClose}
            className="settings-control min-w-11 min-h-11 flex items-center justify-center rounded-xl text-base font-bold"
            aria-label="Cerrar opciones"
          >
            ✕
          </button>
        </div>

        <div className="space-y-3.5">
          {/* 1. Mantener Pantalla Encendida (Wake Lock) */}
          <div className="p-3.5 rounded-2xl settings-section flex items-center justify-between gap-2">
            <div>
              <span className="font-bold text-sm block">
                Pantalla Siempre On
              </span>
              <span className="text-xs settings-muted">
                Evita que el celular se apague o bloquee
              </span>
            </div>

            <button
              aria-label="Pantalla siempre encendida"
              aria-pressed={keepScreenOn}
              onClick={() => {
                const next = !keepScreenOn;
                onToggleKeepScreenOn(next);
                soundManager.playTick(next ? 800 : 500);
              }}
              className={`settings-control min-h-11 px-3 rounded-xl text-xs font-bold shrink-0 ${
                keepScreenOn
                  ? 'settings-selected'
                  : ''
              }`}
            >
              <span>{keepScreenOn ? 'Activa' : 'Normal'}</span>
            </button>
          </div>

          <div className="p-3.5 rounded-2xl settings-section space-y-3">
            <ThemeChoices theme={theme} onChangeTheme={onChangeTheme} />
            <label className="flex min-h-11 items-center justify-between gap-3 cursor-pointer">
              <span>
                <span className="font-bold text-sm block">Modo daltónico</span>
                <span className="block text-xs settings-muted">Añade formas en el catálogo, la ruleta y las cartas, y etiquetas en las respuestas de Trivia.</span>
              </span>
              <input
                type="checkbox"
                checked={colorAssist}
                onChange={(event) => onChangeColorAssist(event.target.checked)}
                className="size-5 me-2 shrink-0 settings-range"
                aria-label="Modo daltónico"
              />
            </label>
            <PaletteSettings {...paletteSettings} />
          </div>

          {/* 3. Volumen General */}
          <div className="p-3.5 rounded-2xl settings-section">
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-sm">
                Volumen de Audio
              </span>
              <span className="text-xs font-black settings-accent font-display">
                {Math.round(volume * 100)}%
              </span>
            </div>

            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                onChangeVolume(val);
                soundManager.setVolume(val);
                if (val > 0) soundManager.playTick(700);
              }}
              aria-label="Volumen de audio"
              className="w-full settings-range cursor-pointer"
            />
          </div>

          {/* 4. Sonido de la Ruleta (Tick) */}
          <div className="p-3.5 rounded-2xl settings-section flex items-center justify-between gap-2">
            <div>
              <span className="font-bold text-sm block">
                Sonido de la Ruleta
              </span>
              <span className="text-xs settings-muted">
                Efecto de clics mientras gira
              </span>
            </div>

            <button
              aria-label="Sonido de la ruleta"
              aria-pressed={wheelSound}
              onClick={() => {
                const next = !wheelSound;
                onToggleWheelSound(next);
                soundManager.setWheelSound(next);
                if (next) soundManager.playTick(600);
              }}
              className={`settings-control min-h-11 px-3 rounded-xl text-xs font-bold shrink-0 ${
                wheelSound
                  ? 'settings-selected'
                  : ''
              }`}
            >
              {wheelSound ? 'Activado' : 'Silenciado'}
            </button>
          </div>
        </div>

        {/* 5. Modificar Jugadores (Añadir y Quitar) — justo arriba de Terminar Partida */}
        {onUpdatePlayers && (
          <div className="mt-4 pt-4 border-t settings-divider">
            <div className="p-3.5 rounded-2xl settings-control flex flex-col gap-2.5">
              <button
                type="button"
                aria-expanded={managingPlayers}
                onClick={() => {
                  soundManager.playTick(650);
                  setManagingPlayers((prev) => !prev);
                }}
                className="w-full py-2.5 px-3 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 active:scale-98 border border-amber-400/50 text-amber-200 hover:text-white font-display font-black text-xs uppercase tracking-wider transition cursor-pointer flex items-center justify-between"
              >
                <span className="flex items-center gap-1.5">
                  <span>👥</span>
                  <span>Modificar Jugadores ({players.length})</span>
                </span>
                <span className="text-[10px]">{managingPlayers ? '▲' : '▼'}</span>
              </button>

              {managingPlayers && (
                <div className="space-y-2.5 pt-1">
                  {/* Lista de jugadores con opción de retirar */}
                  <div className="space-y-1.5 max-h-40 overflow-y-auto custom-scrollbar pr-0.5">
                    {players.length === 0 ? (
                      <p className="text-xs text-stone-400 text-center py-2">
                        No hay jugadores en la mesa.
                      </p>
                    ) : (
                      players.map((p, idx) => {
                        const avatar = getAnimalAvatar(p.animal);
                        return (
                          <div
                            key={p.id || `${p.name}-${idx}`}
                            className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-stone-900/90 border border-stone-800 text-xs"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <img
                                src={avatar.image}
                                alt={avatar.name}
                                className="w-5 h-5 rounded object-contain shrink-0"
                              />
                              <span className="text-stone-100 font-bold truncate">{p.name}</span>
                            </div>
                            <button
                              type="button"
                              aria-label={`Quitar a ${p.name}`}
                              disabled={!allowBelowMin && players.length <= minPlayers}
                              onClick={() => handleRemovePlayer(p)}
                              className="px-2 py-0.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 disabled:opacity-40 disabled:cursor-not-allowed border border-rose-500/40 text-rose-200 font-bold text-[10px] uppercase cursor-pointer shrink-0"
                            >
                              Quitar
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {players.length <= minPlayers && (
                    <p className="text-[10px] text-amber-300/90 leading-snug">
                      Mínimo: {minPlayers} {minPlayers === 1 ? 'persona' : 'personas'}.
                      {!allowAddPlayers
                        ? ' Si bajas del mínimo, la partida finalizará al reanudar.'
                        : allowBelowMin
                        ? ' Completa la mesa para comenzar.'
                        : ' No puedes quitar más jugadores durante esta partida.'}
                    </p>
                  )}

                  {/* Añadir jugador (bloqueado durante carrera activa para incorporación justa) */}
                  {allowAddPlayers ? (
                    <form onSubmit={handleAddPlayer} className="space-y-1.5 pt-1 border-t settings-divider">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={newPlayerName}
                          onChange={(e) => {
                            setNewPlayerName(e.target.value);
                            if (playerError) setPlayerError('');
                          }}
                          aria-label="Nombre o apodo"
                          placeholder="Nombre o apodo"
                          maxLength={20}
                          className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl settings-control text-xs"
                        />
                        <button
                          type="submit"
                          className="px-2.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-black text-xs cursor-pointer shrink-0"
                        >
                          Añadir
                        </button>
                      </div>
                      {playerError && (
                        <p className="text-[10px] text-rose-300 font-bold">{playerError}</p>
                      )}
                    </form>
                  ) : (
                    <div className="p-2 rounded-xl bg-amber-950/40 border border-amber-500/35 text-[11px] text-amber-200 leading-snug">
                      🚫 {addBlockedReason || 'No se pueden añadir jugadores con la partida en curso.'}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 5. Reiniciar / Terminar Partida (conserva mesa y preferencias) */}
        {onResetSession && (
          <div className="mt-4 pt-4 border-t settings-divider">
            <div className="p-3.5 rounded-2xl settings-danger flex flex-col gap-2.5">
              <div>
                <span className="font-bold text-sm block">
                  Reiniciar / Terminar Partida
                </span>
                <span className="text-xs settings-muted leading-snug block mt-0.5">
                  Limpia la sesión en curso y rebaraja los mazos. Conserva intactos tus jugadores y preferencias.
                </span>
              </div>
              {!confirmingReset ? (
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playTick(550);
                    setConfirmingReset(true);
                  }}
                  className="w-full py-2.5 px-3 rounded-xl settings-control min-h-11 font-display font-black text-xs uppercase tracking-wider transition cursor-pointer"
                >
                  🔄 {hasActiveSession ? 'Terminar Partida Actual' : 'Reiniciar Sesión y Mazos'}
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(false)}
                    className="py-2 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 active:scale-95 border border-stone-700 text-stone-300 font-bold text-xs uppercase tracking-wider transition cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playTick(500);
                      setConfirmingReset(false);
                      onResetSession();
                      onClose();
                    }}
                    className="py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 active:scale-95 border border-rose-400 text-white font-display font-black text-xs uppercase tracking-wider transition cursor-pointer"
                  >
                    Sí, confirmar
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        <button
          onClick={onClose}
          className="mt-5 w-full py-3 settings-primary rounded-xl font-display font-black text-sm uppercase tracking-wide"
        >
          Listo
        </button>
      </div>
    </div>
  );
}
