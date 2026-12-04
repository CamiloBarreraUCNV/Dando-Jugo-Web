import React, { useState, useEffect } from 'react';
import { getAnimalAvatar } from '../utils/animalAvatars';
import { RARITY_META, MAX_PLAYER_ABILITIES } from '../utils/jokersAbilitiesEngine';

/**
 * Modal de Oferta de Habilidad Personal (D-06)
 * Se abre al destapar una Carta Extra de Habilidad (⚡) en el mazo de Cuarto Rey.
 * Permite elegir 1 de 3 opciones (o 4 si el jugador usa P08 Ron) y reemplazar si ya tiene 3.
 */
export function AbilityOfferModal({
  offer,
  activePlayer,
  currentInventory = [],
  onSelectAbility,
  onSkip,
}) {
  const [selectedForReplace, setSelectedForReplace] = useState(null);
  const avatar = getAnimalAvatar(activePlayer?.animal);
  const isFull = currentInventory.length >= MAX_PLAYER_ABILITIES;

  if (!offer) return null;

  const handlePick = (ability) => {
    if (!isFull) {
      onSelectAbility(ability.id, null);
    } else {
      setSelectedForReplace(ability);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
    >
      <div className="w-full max-w-md bg-[#13121b] border-2 border-cyan-500/70 rounded-3xl p-4 sm:p-5 shadow-2xl shadow-cyan-950/60 flex flex-col">
        <div className="text-center mb-2.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-200 border border-cyan-400/40 text-[11px] font-black uppercase tracking-wider mb-1.5">
            <span>⚡</span>
            <span>Carta de Habilidad • 1 Solo Uso</span>
          </div>
          <h3 className="font-display font-black text-lg sm:text-xl text-white tracking-wide uppercase">
            {selectedForReplace
              ? 'Inventario Lleno (3/3): Elige cuál reemplazar'
              : `Elige 1 de ${offer.choices.length} Habilidades`}
          </h3>
          <p className="text-[11px] sm:text-xs text-stone-300 mt-0.5">
            {selectedForReplace
              ? `Vas a equipar ${selectedForReplace.icon} ${selectedForReplace.title}. Toca la habilidad que deseas reemplazar.`
              : 'Solo tú podrás usarla (máx. 3 equipadas). Cada habilidad tiene 1 solo uso y aplica después de los Jokers.'}
          </p>
        </div>

        <div className="flex items-center justify-center gap-2 text-xs text-stone-300 bg-black/40 px-3 py-1.5 rounded-full border border-stone-800 mb-2.5 self-center">
          <img
            src={avatar.image}
            alt={avatar.name}
            className="w-4 h-4 rounded object-contain border border-cyan-400/60 shrink-0"
          />
          <span className="truncate">
            Para <strong className="text-cyan-300">{activePlayer?.name}</strong> ({currentInventory.length}/3)
          </span>
        </div>

        {selectedForReplace ? (
          <div className="space-y-2">
            {currentInventory.map((slot) => (
              <button
                key={slot.id}
                type="button"
                onClick={() => onSelectAbility(selectedForReplace.id, slot.id)}
                className="w-full text-left bg-red-950/30 hover:bg-red-950/55 border border-red-500/40 hover:border-red-400 rounded-2xl p-3 transition flex items-center justify-between gap-2 cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-2xl shrink-0">{slot.icon}</span>
                  <div className="min-w-0">
                    <strong className="text-sm text-white block truncate">{slot.title}</strong>
                    <span className="text-[11px] text-stone-400">1 uso disponible</span>
                  </div>
                </div>
                <span className="text-[10px] font-black uppercase px-2 py-1 rounded-lg bg-red-500/25 text-red-200 border border-red-400/40 shrink-0">
                  Reemplazar
                </span>
              </button>
            ))}

            <button
              type="button"
              onClick={() => setSelectedForReplace(null)}
              className="w-full mt-1 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 font-bold text-xs border border-stone-700 cursor-pointer"
            >
              ← Volver a las opciones
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {offer.choices.map((ability) => {
              const rarity = RARITY_META[ability.rarity] || RARITY_META.comun;
              return (
                <button
                  key={ability.id}
                  type="button"
                  onClick={() => handlePick(ability)}
                  className="w-full text-left bg-[#1a1a28] hover:bg-[#232338] active:scale-[0.98] border border-cyan-500/35 hover:border-cyan-400 rounded-2xl p-3 transition-all flex items-start gap-2.5 shadow-lg cursor-pointer group"
                >
                  <span className="text-xl sm:text-2xl p-1.5 rounded-xl bg-cyan-950/80 border border-cyan-500/30 shrink-0 group-hover:scale-110 transition-transform">
                    {ability.icon}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <strong className="font-display font-black text-sm text-white group-hover:text-cyan-200 transition">
                        {ability.title}
                      </strong>
                      <div className="flex items-center gap-1 shrink-0">
                        <span
                          className={`text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-full border ${rarity.bg} ${rarity.color}`}
                        >
                          {rarity.label}
                        </span>
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-white/10 text-stone-300">
                          1 uso
                        </span>
                      </div>
                    </div>
                    <p className="text-[11px] sm:text-xs text-stone-300 mt-0.5 leading-snug">
                      {ability.description}
                    </p>
                  </div>
                </button>
              );
            })}

            <button
              type="button"
              onClick={onSkip}
              className="w-full mt-1 py-2 rounded-xl bg-stone-900/90 hover:bg-stone-800 text-stone-400 hover:text-stone-200 font-bold text-xs border border-stone-800 transition cursor-pointer"
            >
              No equipar ninguna (continuar)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Modal de Inventario y Uso de Habilidades Personales (D-06)
 * Permite consultar cargas/recargas y activar habilidades compatibles sobre el evento actual.
 */
export function PlayerAbilitiesModal({
  playerName,
  inventory = [],
  players = [],
  virtualEvent = null,
  onUseAbility,
  onClose,
}) {
  const [selectedAbilityId, setSelectedAbilityId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const otherPlayers = players.filter((p) => p.name !== playerName);
  const selectedSlot = inventory.find((s) => s.id === selectedAbilityId);

  const handleActivate = (slot, targetPlayerId = null, ownAbilityTargetId = null) => {
    if (!onUseAbility) return;
    const res = onUseAbility({
      playerId: playerName,
      abilityId: slot.id,
      targetPlayerId,
      ownAbilityTargetId,
    });
    if (res?.ok) {
      setSelectedAbilityId(null);
      setFeedback(`✅ ${slot.title} activada correctamente.`);
    } else {
      const reasonMessages = {
        no_penalty_to_modify: 'No hay sorbos pendientes que modificar en este turno.',
        no_effect: 'Esta habilidad no modificaría los sorbos actuales (no se consumió uso).',
        on_cooldown: 'Esta habilidad está en recarga.',
        depleted: 'Esta habilidad ya agotó sus usos de la partida.',
        max_event_activations_reached: 'Se alcanzó el límite de 3 activaciones en este evento.',
        reserved_for_defense: 'La 3.ª activación está reservada para defensa del objetivo.',
        no_reflectable_transfer: 'Solo puedes usar Espejo como reacción a un traspaso recibido.',
        no_cancellable_action: 'No hay un efecto personal pendiente dirigido a ti para cancelar.',
        target_not_rechargeable: 'Elige otra habilidad propia en recarga con usos disponibles.',
        no_copyable_ability: 'No hay una habilidad compatible reciente para copiar con Fotocopia.',
      };
      setFeedback(`⚠️ ${reasonMessages[res?.reason] || 'No se puede activar en este momento.'}`);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#13121b] border-2 border-cyan-500/60 rounded-3xl p-5 shadow-2xl max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-stone-800 pb-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">⚡</span>
            <div>
              <h3 className="font-display font-black text-base text-cyan-300 leading-tight">
                Habilidades de {playerName}
              </h3>
              <span className="text-[10px] text-stone-400">
                {inventory.length} / {MAX_PLAYER_ABILITIES} equipadas
                {virtualEvent ? ` • Tus sorbos: ${virtualEvent.penalties?.[playerName] ?? 0}` : ''}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-stone-400 hover:text-white font-bold p-1 rounded-lg cursor-pointer"
          >
            ✕
          </button>
        </div>

        {feedback && (
          <div className="mb-3 px-3 py-2 rounded-xl bg-black/50 border border-cyan-500/35 text-xs text-cyan-100">
            {feedback}
          </div>
        )}

        {inventory.length === 0 ? (
          <p className="text-xs text-stone-400 text-center py-6 leading-relaxed">
            Aún no tienes habilidades equipadas. Cuando destapes una{' '}
            <strong className="text-cyan-300">⚡ Carta de Habilidad</strong> del mazo, podrás elegir 1 de 3 habilidades personales.
          </p>
        ) : (
          <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2.5 pr-1">
            {inventory.map((slot) => {
              const rarity = RARITY_META[slot.rarity] || RARITY_META.comun;
              const isSelectingTarget = selectedAbilityId === slot.id;
              const canClickUse = Boolean(onUseAbility) && slot.isReady;

              return (
                <div
                  key={slot.id}
                  className="rounded-2xl p-3 border text-xs transition bg-[#1a1a28] border-cyan-500/35"
                >
                  <div className="flex items-start gap-2.5">
                    <span className="text-2xl p-1.5 bg-cyan-950/70 rounded-xl shrink-0">
                      {slot.icon}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1.5 flex-wrap">
                        <strong className="text-white font-black text-sm">{slot.title}</strong>
                        <span
                          className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded-full border ${rarity.bg} ${rarity.color}`}
                        >
                          {rarity.label}
                        </span>
                      </div>
                      <p className="text-stone-300 mt-0.5 leading-snug">{slot.description}</p>
                      <div className="flex items-center justify-between gap-2 mt-2 flex-wrap">
                        <span className="text-[10px] font-bold text-emerald-300">
                          ✅ 1 solo uso (sin recarga)
                        </span>

                        {canClickUse && (
                          <button
                            type="button"
                            onClick={() => {
                              if (slot.requiresTarget) {
                                setSelectedAbilityId(isSelectingTarget ? null : slot.id);
                              } else {
                                handleActivate(slot);
                              }
                            }}
                            className="px-2.5 py-1 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-stone-950 font-black text-[10px] uppercase tracking-wider transition cursor-pointer"
                          >
                            {isSelectingTarget ? 'Cancelar' : 'Activar'}
                          </button>
                        )}
                      </div>

                      {/* Selector de objetivo (otro jugador) para Regalito / Cuerda / Espejo / Odio puro */}
                      {isSelectingTarget && slot.requiresTarget && (
                        <div className="mt-2 pt-2 border-t border-stone-800 flex flex-wrap gap-1.5">
                          <span className="w-full text-[10px] text-cyan-300 font-bold">
                            Elige jugador objetivo:
                          </span>
                          {otherPlayers.map((p) => (
                            <button
                              key={p.name}
                              type="button"
                              onClick={() => handleActivate(slot, p.name, null)}
                              className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 text-cyan-100 border border-cyan-400/40 font-bold text-[11px] cursor-pointer"
                            >
                              {p.name}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <button
          onClick={onClose}
          className="mt-4 w-full py-2.5 bg-cyan-500 hover:bg-cyan-400 text-stone-950 font-black rounded-xl text-xs uppercase tracking-wider transition cursor-pointer"
        >
          Cerrar
        </button>
      </div>
    </div>
  );
}
