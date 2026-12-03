import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { soundManager } from '../utils/soundEffects';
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
}) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setConfirmingReset(false);
      return;
    }
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (confirmingReset) {
          setConfirmingReset(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, confirmingReset, onClose]);

  if (!isOpen) return null;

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
          Guardar y Volver
        </button>
      </div>
    </div>
  );
}
