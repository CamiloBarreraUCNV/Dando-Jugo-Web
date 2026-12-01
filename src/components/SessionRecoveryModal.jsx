import React from 'react';

/**
 * Diálogo de recuperación o reinicio explicado cuando se detecta una sesión guardada
 * con versión incompatible, datos dañados o referencias que ya no existen.
 */
export default function SessionRecoveryModal({
  issue,
  playersCount = 0,
  onRecoverCompatible,
  onResetSession,
}) {
  if (!issue) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="session-recovery-title"
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div className="w-full max-w-md bg-[#161214] border-2 border-amber-500/60 rounded-3xl p-6 shadow-2xl text-stone-100">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-3xl">⚠️</span>
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 block">
              Recuperación de Sesión
            </span>
            <h3
              id="session-recovery-title"
              className="text-lg sm:text-xl font-display font-black text-white leading-tight"
            >
              {issue.title || 'Sesión anterior incompatible'}
            </h3>
          </div>
        </div>

        <p className="text-sm text-stone-300 leading-relaxed mb-3">
          {issue.message}
        </p>

        {Array.isArray(issue.details) && issue.details.length > 0 && (
          <ul className="text-xs text-amber-200/90 bg-amber-950/30 border border-amber-500/30 rounded-2xl p-3 space-y-1.5 mb-4">
            {issue.details.map((detail, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-amber-400 font-black">•</span>
                <span>{detail}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="p-3 rounded-2xl bg-emerald-950/35 border border-emerald-500/30 text-xs text-emerald-200 mb-5 flex items-center gap-2">
          <span>✅</span>
          <span>
            Tu mesa ({playersCount} {playersCount === 1 ? 'jugador' : 'jugadores'}) y tus preferencias están a salvo.
          </span>
        </div>

        <div className="flex flex-col gap-2.5">
          {issue.canRecoverPartial && (
            <button
              type="button"
              onClick={onRecoverCompatible}
              className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:brightness-110 active:scale-98 text-stone-950 font-display font-black text-sm uppercase tracking-wide shadow-lg border border-amber-300 transition cursor-pointer"
            >
              ♻️ Recuperar lo compatible
            </button>
          )}

          <button
            type="button"
            onClick={onResetSession}
            className={`w-full py-3 px-4 rounded-2xl font-display font-black text-sm uppercase tracking-wide transition cursor-pointer active:scale-98 ${
              issue.canRecoverPartial
                ? 'bg-stone-900 hover:bg-stone-800 text-stone-200 border border-stone-700'
                : 'bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:brightness-110 text-stone-950 border border-amber-300 shadow-lg'
            }`}
          >
            🔄 Reiniciar sesión (conservar mesa)
          </button>
        </div>
      </div>
    </div>
  );
}
