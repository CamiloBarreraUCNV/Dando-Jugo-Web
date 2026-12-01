import React, { useEffect } from 'react';

/**
 * Modal recuperable cuando una categoría o mazo queda vacío (DJ-13).
 * Reemplaza los alert() nativos ofreciendo rebarajar, elegir otra categoría disponible o volver al menú.
 */
export default function EmptyDeckModal({
  info,
  onReshuffle,
  onSelectAlternative,
  onGoToMenu,
  onClose,
}) {
  useEffect(() => {
    if (!info) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [info, onClose]);

  if (!info) return null;

  const alternatives = Array.isArray(info.alternatives) ? info.alternatives : [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="empty-deck-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#161214] border-2 border-amber-500/60 rounded-3xl p-6 shadow-2xl text-stone-100 animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 mb-2">
          <span className="text-3xl">🃏</span>
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 block">
              Mazo agotado
            </span>
            <h3
              id="empty-deck-title"
              className="text-lg sm:text-xl font-display font-black text-white leading-tight"
            >
              No quedan tarjetas en {info.categoryName}
            </h3>
          </div>
        </div>

        <p className="text-sm text-stone-300 leading-relaxed mb-4">
          El turno sigue activo sin perderse. Puedes rebarajar esta categoría, sacar una tarjeta de otra categoría disponible o volver al menú principal.
        </p>

        {/* Botón principal: rebarajar esta categoría */}
        <button
          type="button"
          onClick={() => onReshuffle?.(info.categoryId, info.source)}
          className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:brightness-110 active:scale-98 text-stone-950 font-display font-black text-sm uppercase tracking-wide shadow-lg border border-amber-300 transition cursor-pointer mb-3"
        >
          🔄 Rebarajar {info.categoryName} y sacar carta
        </button>

        {/* Categorías alternativas disponibles */}
        {alternatives.length > 0 && (
          <div className="mb-4">
            <span className="text-[11px] font-black uppercase tracking-wider text-stone-400 block mb-2">
              O elige otra categoría disponible:
            </span>
            <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto custom-scrollbar pr-1">
              {alternatives.slice(0, 6).map((alt) => (
                <button
                  key={alt.id}
                  type="button"
                  onClick={() => onSelectAlternative?.(alt.id)}
                  className="p-2.5 rounded-xl bg-stone-900/90 hover:bg-stone-800 border border-stone-700 hover:border-amber-400/60 text-left flex items-center gap-2 transition active:scale-95 cursor-pointer"
                >
                  <span className="text-lg shrink-0">{alt.icon}</span>
                  <span className="text-xs font-bold text-stone-200 truncate">
                    {alt.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Acciones secundarias de salida clara */}
        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-stone-800">
          <button
            type="button"
            onClick={onClose}
            className="py-2.5 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white border border-stone-700 font-bold text-xs uppercase tracking-wider transition cursor-pointer"
          >
            Seguir aquí
          </button>
          <button
            type="button"
            onClick={onGoToMenu}
            className="py-2.5 px-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-amber-300 border border-amber-500/40 font-bold text-xs uppercase tracking-wider transition cursor-pointer"
          >
            🏠 Ir al Menú
          </button>
        </div>
      </div>
    </div>
  );
}
