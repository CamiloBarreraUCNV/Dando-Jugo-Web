import { useState } from 'react';
import { normalizeColor } from '../utils/palette';

const ROLES = [
  ['primary', 'Principal', 'Botones de acción'],
  ['secondary', 'Secundario', 'Acentos y bordes'],
  ['background', 'Fondo', 'Lienzo de pantalla'],
  ['surface', 'Superficie', 'Paneles y cartas'],
  ['text', 'Texto', 'Títulos y lectura'],
];

function PaletteColor({ role, name, description, color, onChange }) {
  const [draft, setDraft] = useState(null);
  const [invalid, setInvalid] = useState(false);
  const errorId = `palette-${role}-error`;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_2.75rem_5.75rem] items-center gap-x-2 gap-y-1 py-1">
      <label htmlFor={`palette-${role}-picker`} className="min-w-0 text-sm font-bold">
        {name}
        <span className="block text-xs font-medium settings-muted">{description}</span>
      </label>
      <input
        id={`palette-${role}-picker`}
        type="color"
        value={color}
        onChange={(event) => {
          setDraft(null);
          setInvalid(false);
          onChange(event.target.value);
        }}
        className="settings-control h-11 w-11 cursor-pointer rounded-lg p-1"
      />
      <input
        type="text"
        name={`palette-${role}-hex`}
        aria-label={`Código HEX: ${name}`}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? errorId : undefined}
        value={draft ?? color.toUpperCase()}
        onChange={(event) => {
          const value = event.target.value;
          setDraft(value);
          setInvalid(false);
          const hex = normalizeColor(value);
          if (hex) onChange(hex);
        }}
        onBlur={(event) => {
          const value = event.target.value;
          const hex = normalizeColor(value);
          if (hex) {
            setDraft(null);
            onChange(hex);
          } else {
            setInvalid(true);
          }
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.currentTarget.blur();
        }}
        autoComplete="off"
        spellCheck={false}
        maxLength={7}
        className="settings-control h-11 w-full rounded-lg px-2 text-sm font-semibold select-text"
      />
      {invalid && (
        <span id={errorId} role="alert" className="col-span-full text-xs">
          Usa # y seis dígitos hexadecimales; se mantiene el último color válido.
        </span>
      )}
    </div>
  );
}

export default function PaletteSettings({
  enabled,
  onToggle,
  colors,
  onChange,
  onReset,
  hasOverrides,
  contrastAdjustment,
}) {
  return (
    <section aria-label="Paleta de colores" className="pt-2 border-t settings-divider">
      <label className="flex min-h-11 items-center justify-between gap-3 cursor-pointer">
        <span>
          <span className="block text-sm font-bold">Modo paleta</span>
          <span className="block text-xs settings-muted">Aplica tus colores sobre el tema elegido.</span>
        </span>
        <input
          type="checkbox"
          checked={enabled}
          onChange={(event) => onToggle(event.target.checked)}
          aria-label="Modo paleta"
          aria-controls="palette-colors"
          className="size-5 me-2 shrink-0 settings-range"
        />
      </label>
      <div id="palette-colors" hidden={!enabled || !colors} className="mt-2">
        {enabled && colors && (
          <>
            <p className="mb-2 text-xs settings-muted">Los cambios se aplican al instante. Se guardan en este dispositivo.</p>
            {ROLES.map(([role, name, description]) => (
              <PaletteColor key={role} role={role} name={name} description={description} color={colors[role]} onChange={(color) => onChange(role, color)} />
            ))}
            <div role="status" className="my-2 text-xs settings-muted">
              {contrastAdjustment && 'Algunos textos cambian de tono automáticamente para conservar el contraste.'}
            </div>
            <button type="button" onClick={onReset} disabled={!hasOverrides} className="settings-control min-h-11 w-full rounded-lg px-3 text-sm font-bold disabled:opacity-60">
              Restablecer colores del tema
            </button>
          </>
        )}
      </div>
    </section>
  );
}
