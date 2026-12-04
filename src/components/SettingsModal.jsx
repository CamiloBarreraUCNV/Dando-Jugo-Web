import React, { useState, useEffect } from 'react';
import { soundManager } from '../utils/soundEffects';
import { ANIMAL_AVATARS, getAnimalAvatar } from '../utils/animalAvatars';

export default function SettingsModal({
  isOpen,
  onClose,
  isDarkMode,
  onToggleTheme,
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
}) {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [managingPlayers, setManagingPlayers] = useState(false);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [newPlayerGender, setNewPlayerGender] = useState('hombre');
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
      gender: newPlayerGender,
      animal: nextAnimal,
    };
    soundManager.playTick(750);
    onUpdatePlayers([...players, newPlayer]);
    setNewPlayerName('');
    setPlayerError('');
  };

  const handleRemovePlayer = (playerToRemove) => {
    if (!onUpdatePlayers) return;
    soundManager.playTick(500);
    const nextList = players.filter((p) =>
      playerToRemove.id ? p.id !== playerToRemove.id : p.name !== playerToRemove.name
    );
    onUpdatePlayers(nextList);
    setPlayerError('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        className="w-full max-w-sm bg-[#161214] border border-amber-900/40 rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto custom-scrollbar"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="text-xl">⚙️</span>
            <h3 id="settings-title" className="text-xl font-display font-black text-amber-400">
              Opciones
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-stone-800/60 hover:bg-stone-700 active:scale-95 text-stone-300 hover:text-white text-base font-bold transition"
            aria-label="Cerrar opciones"
          >
            ✕
          </button>
        </div>

        <div className="space-y-3.5">
          {/* 1. Mantener Pantalla Encendida (Wake Lock) */}
          <div className="p-3.5 rounded-2xl bg-[#0c0a0b] border border-stone-800 flex items-center justify-between">
            <div>
              <span className="font-bold text-sm text-amber-50 block">
                Pantalla Siempre On
              </span>
              <span className="text-xs text-stone-400">
                Evita que el celular se apague o bloquee
              </span>
            </div>

            <button
              onClick={() => {
                const next = !keepScreenOn;
                onToggleKeepScreenOn(next);
                soundManager.playTick(next ? 800 : 500);
              }}
              className={`py-1.5 px-3 rounded-xl border text-xs font-bold transition flex items-center gap-1.5 active:scale-95 ${
                keepScreenOn
                  ? 'bg-amber-500/20 border-amber-400 text-amber-300 ring-1 ring-amber-400/40'
                  : 'bg-stone-800 border-stone-700 text-stone-400'
              }`}
            >
              <span>{keepScreenOn ? '🔆 Activa' : '💤 Normal'}</span>
            </button>
          </div>

          {/* 2. Tema Visual (Modo Oscuro / Claro) */}
          <div className="p-3.5 rounded-2xl bg-[#0c0a0b] border border-stone-800 flex items-center justify-between">
            <div>
              <span className="font-bold text-sm text-amber-50 block">
                Tema de Pantalla
              </span>
              <span className="text-xs text-stone-400">
                {isDarkMode ? 'Modo Oscuro (Speakeasy)' : 'Modo Claro'}
              </span>
            </div>

            <button
              onClick={onToggleTheme}
              className="py-1.5 px-3.5 rounded-xl border border-stone-700 bg-[#1c171a] hover:bg-[#251e22] active:scale-95 text-xs font-bold text-amber-200 flex items-center gap-1.5 transition"
            >
              <span>{isDarkMode ? '🌙 Oscuro' : '☀️ Claro'}</span>
            </button>
          </div>

          {/* 3. Volumen General */}
          <div className="p-3.5 rounded-2xl bg-[#0c0a0b] border border-stone-800">
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-sm text-amber-50">
                Volumen de Audio
              </span>
              <span className="text-xs font-black text-amber-400 font-display">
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
              className="w-full accent-amber-400 cursor-pointer"
            />
          </div>

          {/* 4. Sonido de la Ruleta (Tick) */}
          <div className="p-3.5 rounded-2xl bg-[#0c0a0b] border border-stone-800 flex items-center justify-between">
            <div>
              <span className="font-bold text-sm text-amber-50 block">
                Sonido de la Ruleta
              </span>
              <span className="text-xs text-stone-400">
                Efecto de clics mientras gira
              </span>
            </div>

            <button
              onClick={() => {
                const next = !wheelSound;
                onToggleWheelSound(next);
                soundManager.setWheelSound(next);
                if (next) soundManager.playTick(600);
              }}
              className={`py-1.5 px-3.5 rounded-xl border text-xs font-bold transition ${
                wheelSound
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                  : 'bg-stone-800 border-stone-700 text-stone-400'
              }`}
            >
              {wheelSound ? '✅ Activado' : '❌ Silenciado'}
            </button>
          </div>
        </div>

        {/* 5. Modificar Jugadores (Añadir y Quitar) — justo arriba de Terminar Partida */}
        {onUpdatePlayers && (
          <div className="mt-4 pt-4 border-t border-stone-800/80">
            <div className="p-3.5 rounded-2xl bg-[#0c0a0b] border border-amber-500/30 flex flex-col gap-2.5">
              <button
                type="button"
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
                              onClick={() => handleRemovePlayer(p)}
                              className="px-2 py-0.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-500/40 text-rose-200 font-bold text-[10px] uppercase cursor-pointer shrink-0"
                            >
                              Quitar
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {players.length <= minPlayers && players.length > 0 && (
                    <p className="text-[10px] text-amber-300/90 leading-snug">
                      ⚠️ Mínimo recomendado: {minPlayers}{' '}
                      {minPlayers === 1 ? 'jugador' : 'jugadores'}. Si bajas del mínimo, la partida en curso finalizará.
                    </p>
                  )}

                  {/* Añadir jugador (bloqueado durante carrera activa para incorporación justa) */}
                  {allowAddPlayers ? (
                    <form onSubmit={handleAddPlayer} className="space-y-1.5 pt-1 border-t border-stone-800/80">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={newPlayerName}
                          onChange={(e) => {
                            setNewPlayerName(e.target.value);
                            if (playerError) setPlayerError('');
                          }}
                          placeholder="Nombre del nuevo jugador..."
                          maxLength={24}
                          className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-stone-900 border border-stone-700 focus:border-amber-400 text-xs text-white outline-none"
                        />
                        <select
                          value={newPlayerGender}
                          onChange={(e) => setNewPlayerGender(e.target.value)}
                          aria-label="Género"
                          className="px-2 py-1.5 rounded-xl bg-stone-900 border border-stone-700 text-xs text-stone-200 outline-none cursor-pointer"
                        >
                          <option value="hombre">👨</option>
                          <option value="mujer">👩</option>
                          <option value="otro">🧑</option>
                        </select>
                        <button
                          type="submit"
                          className="px-2.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-black text-xs cursor-pointer shrink-0"
                        >
                          +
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

        {/* 6. Reiniciar / Terminar Partida (conserva mesa y preferencias) */}
        {onResetSession && (
          <div className="mt-3 pt-3 border-t border-stone-800/80">
            <div className="p-3.5 rounded-2xl bg-rose-950/25 border border-rose-500/30 flex flex-col gap-2.5">
              <div>
                <span className="font-bold text-sm text-rose-200 block">
                  Reiniciar / Terminar Partida
                </span>
                <span className="text-xs text-stone-400 leading-snug block mt-0.5">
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
                  className="w-full py-2.5 px-3 rounded-xl bg-rose-600/25 hover:bg-rose-600/40 active:scale-98 border border-rose-500/50 text-rose-200 hover:text-white font-display font-black text-xs uppercase tracking-wider transition cursor-pointer"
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
          className="mt-5 w-full py-3 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:brightness-110 active:scale-98 text-stone-950 rounded-xl font-display font-black text-sm uppercase tracking-wide transition shadow-lg border border-amber-300"
        >
          Guardar y Volver
        </button>
      </div>
    </div>
  );
}
