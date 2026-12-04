import React, { createContext, useContext, useLayoutEffect, useRef, useState } from 'react';
import { Moon, Music2, Settings } from 'lucide-react';
import horizontalLogo from '../../assets/frontend-references/logo horizontal.png';
import warningIcon from '../../assets/frontend-references/precaucion.png';
import { version } from '../../package.json';

const AGE_KEY = 'dando_jugo_adult_declaration';

export function useAgeDeclaration() {
  const [accepted, setAccepted] = useState(() => {
    try {
      return sessionStorage.getItem(AGE_KEY) === 'yes';
    } catch {
      return false;
    }
  });
  return [accepted, () => {
    try {
      sessionStorage.setItem(AGE_KEY, 'yes');
    } catch {
      // The declaration remains valid for the current page if storage is blocked.
    }
    setAccepted(true);
  }];
}

const themeNames = {
  dark: 'Oscuro', 'dark-2': 'Oscuro, medianoche', light: 'Claro', 'light-2': 'Claro, atardecer',
};

export function BrandFrame({ title, theme, menuView, onToggleTheme, onOpenSettings, onHome, children }) {
  const themeLabel = `Tema: ${themeNames[theme]}. Alternar entre claro y oscuro`;
  const musicLabel = 'Música desactivada: no hay pista de fondo disponible';
  return (
    <div className={`brand-frame${menuView ? ' brand-menu-view' : ''}`} data-theme={theme}>
      <header className="brand-header">
        {onHome ? (
          <button type="button" className="brand-home" onClick={onHome} aria-label="Dando Jugo, menú principal">
            <img src={horizontalLogo} alt="" />
          </button>
        ) : <img src={horizontalLogo} alt="Dando Jugo" />}
        <h1>{title}</h1>
        <div className="brand-header-controls" role="group" aria-label="Preferencias">
          <button type="button" onClick={onToggleTheme} aria-label={themeLabel} title={themeLabel} aria-pressed={theme.startsWith('dark')}>
            <Moon size={21} aria-hidden="true" />
          </button>
          <button type="button" onClick={onOpenSettings} aria-label="Configuración" title="Configuración">
            <Settings size={21} aria-hidden="true" />
          </button>
          <button type="button" className="brand-music-unavailable" aria-disabled="true" aria-label={musicLabel} title={musicLabel}>
            <Music2 size={21} aria-hidden="true" />
          </button>
        </div>
      </header>
      <div className="brand-content">{children}</div>
      <footer className="brand-footer">
        <span>Dando Jugo – {title}.</span><span>Solo +18. Juega con responsabilidad.</span><span>v{version}</span>
      </footer>
    </div>
  );
}

export function AgeWarning({ onAccept }) {
  const [checked, setChecked] = useState(false);
  const [exited, setExited] = useState(false);

  if (exited) {
    return (
      <main className="brand-warning brand-consent-exit" aria-labelledby="warning-title">
        <h2 id="warning-title" tabIndex={-1} ref={(heading) => heading?.focus()}>Saliste antes de comenzar</h2>
        <p>Puedes cerrar esta pestaña o volver a leer el consentimiento.</p>
        <button type="button" className="brand-button" onClick={() => setExited(false)}>Volver al consentimiento</button>
      </main>
    );
  }

  return (
    <main className="brand-warning" aria-labelledby="warning-title">
      <img className="brand-consent-art" src={warningIcon} alt="" aria-hidden="true" />
      <div className="brand-consent-copy">
        <h2 id="warning-title" tabIndex={-1}>Antes de empezar</h2>
        <p>Dando Jugo es una actividad recreativa y voluntaria, dirigida exclusivamente a personas de 18 años o más. Participa en un espacio seguro y respeta los límites de las demás personas.</p>
        <p>Puedes rechazar cualquier desafío, dejar de participar en cualquier momento y jugar con agua u otra bebida sin alcohol.</p>
        <p>El consumo de alcohol puede causar daños a la salud. Evita beber en exceso, consumir rápidamente o conducir si has bebido. Durante el embarazo, evita el alcohol.</p>
        <p>El juego no autoriza, promueve ni exige acciones ilícitas o peligrosas. Cada participante es responsable de sus propias decisiones y conductas. Esto no limita las obligaciones o responsabilidades que puedan corresponder al equipo.</p>
      </div>
      <form onSubmit={(event) => { event.preventDefault(); if (checked) onAccept(); }}>
        <label className="brand-check">
          <input type="checkbox" checked={checked} onChange={(event) => setChecked(event.target.checked)} />
          <span>Declaro que tengo 18 años o más y que he leído y acepto este consentimiento informado.</span>
        </label>
        <div className="brand-consent-actions">
          <button className="brand-button brand-button-primary" type="submit" disabled={!checked}>Comenzar</button>
          <button className="brand-button" type="button" onClick={() => { setChecked(false); setExited(true); }}>Salir sin aceptar</button>
        </div>
      </form>
    </main>
  );
}

const ModalSuppressContext = createContext(false);

export function ModalSuppressProvider({ suppressed = false, children }) {
  return (
    <ModalSuppressContext.Provider value={suppressed}>
      {children}
    </ModalSuppressContext.Provider>
  );
}

export function ModalLayer({ label, labelledBy, onCancel, className = '', children }) {
  const ref = useRef(null);
  const suppressed = useContext(ModalSuppressContext);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (suppressed) {
      if (dialog.open) dialog.close();
      return;
    }
    const previousFocus = document.activeElement;
    if (!dialog.open) dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    };
  }, [suppressed]);

  return (
    <dialog ref={ref} className={`brand-dialog ${className}`} aria-label={label} aria-labelledby={labelledBy}
      onCancel={(event) => { event.preventDefault(); onCancel?.(); }}>
      {children}
    </dialog>
  );
}
