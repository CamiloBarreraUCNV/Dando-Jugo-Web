import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { ModalLayer } from './BrandUI';
import {
  CuartoReyDeckManager,
  CARD_RULES,
  JOKER_RULE,
  ABILITY_CARD_RULE,
  MINIGAME_CARD_MAP,
} from '../utils/cuartoReyDeck';
import { RARITY_META } from '../utils/jokersAbilitiesEngine';
import { AbilityOfferModal, PlayerAbilitiesModal } from './CuartoReyAbilitiesModals';
import { loadGameSessionSlice, saveGameSessionSlice } from '../utils/sessionStorage';
import { getAnimalAvatar } from '../utils/animalAvatars';
import { soundManager } from '../utils/soundEffects';
import logoImg from '../assets/Logos/DandoJugoLogotransp2 4.png';

/**
 * Componente Visual de la Copa del Káiser con nivel de líquido progresivo y burbujas
 */
function KingCupVisual({ kingsDrawn, cupLevel, isGameOver }) {
  const liquidGradient =
    kingsDrawn === 0
      ? 'from-transparent via-amber-500/10 to-transparent'
      : kingsDrawn === 1
      ? 'from-amber-600 via-yellow-500 to-amber-700'
      : kingsDrawn === 2
      ? 'from-amber-700 via-orange-600 to-amber-800'
      : kingsDrawn === 3
      ? 'from-red-800 via-rose-700 to-amber-800'
      : 'from-red-600 via-rose-600 to-purple-800';

  return (
    <div className="relative flex flex-col items-center justify-center py-1">
      {/* Resplandor ambiental de la copa */}
      <div
        className={`absolute -inset-4 rounded-full blur-2xl transition-all duration-700 ${
          isGameOver
            ? 'bg-red-600/40 animate-pulse'
            : kingsDrawn === 3
            ? 'bg-amber-600/30 animate-pulse'
            : kingsDrawn > 0
            ? 'bg-amber-500/20'
            : 'bg-transparent'
        }`}
      />

      {/* Estructura del Vaso de Cristal Speakeasy */}
      <div className="relative w-28 sm:w-32 h-36 sm:h-40 bg-white/5 border-2 border-stone-500/40 rounded-b-3xl rounded-t-lg backdrop-blur-sm shadow-2xl overflow-hidden flex flex-col justify-end p-1">
        {/* Borde del vaso con brillo metálico */}
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-white/40 to-transparent" />

        {/* Marcadores de Reyes en el cristal (25%, 50%, 75%, 100%) */}
        <div className="absolute inset-y-0 right-1.5 flex flex-col justify-between py-2 text-[9px] font-black text-stone-500/60 select-none pointer-events-none z-10">
          <span className="text-red-400/80">K4 • 100%</span>
          <span className="text-amber-400/80">K3 • 75%</span>
          <span className="text-amber-300/70">K2 • 50%</span>
          <span className="text-yellow-300/60">K1 • 25%</span>
        </div>

        {/* Líquido animado con altura según cupLevel */}
        <div
          className={`w-full rounded-b-2xl transition-all duration-700 ease-out relative overflow-hidden bg-gradient-to-t ${liquidGradient} ${
            isGameOver ? 'animate-pulse' : ''
          }`}
          style={{ height: `${Math.max(6, cupLevel)}%` }}
        >
          {/* Espuma / Burbujas en la superficie */}
          {cupLevel > 0 && (
            <div className="absolute top-0 inset-x-0 h-2 bg-white/40 backdrop-blur-xs flex items-center justify-around overflow-hidden">
              <span className="w-1.5 h-1.5 rounded-full bg-white/70 animate-ping" />
              <span className="w-1 h-1 rounded-full bg-white/80 animate-bounce" />
              <span className="w-2 h-1 rounded-full bg-white/60 animate-pulse" />
            </div>
          )}

          {/* Burbujas flotando dentro del líquido */}
          {cupLevel > 15 && (
            <div className="absolute inset-0 opacity-40 pointer-events-none">
              <div className="w-1.5 h-1.5 rounded-full bg-white absolute bottom-1 left-3 animate-bounce" />
              <div className="w-2 h-2 rounded-full bg-white absolute bottom-2 right-4 animate-pulse" />
              <div className="w-1 h-1 rounded-full bg-white absolute top-2 left-6 animate-ping" />
            </div>
          )}
        </div>

        {/* Reflejo de cristal frontal */}
        <div className="absolute inset-y-0 left-2 w-1.5 bg-gradient-to-b from-white/30 via-white/10 to-transparent rounded-full pointer-events-none" />
      </div>

      {/* Base sólida del vaso */}
      <div className="w-20 sm:w-24 h-2.5 bg-stone-700/80 rounded-full border border-stone-500/50 shadow-md mt-1" />

      {/* Estado y etiqueta de la Copa */}
      <div className="mt-2 text-center">
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border transition-all ${
            isGameOver
              ? 'bg-red-500/20 text-red-300 border-red-500/50 shadow-lg shadow-red-500/20 animate-pulse'
              : kingsDrawn === 3
              ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-md shadow-amber-500/10'
              : kingsDrawn > 0
              ? 'bg-stone-900/90 text-amber-400 border-amber-500/30'
              : 'bg-stone-900/80 text-stone-400 border-stone-800'
          }`}
        >
          <span>👑</span>
          <span>
            {kingsDrawn === 0
              ? 'Copa Vacía (0/4 Reyes)'
              : kingsDrawn === 4
              ? '¡Copa Llena! Fondo Blanco'
              : `Copa al ${cupLevel}% (${kingsDrawn}/4 Reyes)`}
          </span>
        </span>
      </div>
    </div>
  );
}

/**
 * Vista de la Baraja de Cartas Apilada en 3D
 */
function CardDeckStack({ cardsRemaining, onDraw, isDrawing, disabled }) {
  return (
    <div className="relative flex flex-col items-center justify-center my-2">
      <button
        className="relative group cursor-pointer rounded-2xl"
        type="button"
        disabled={disabled || isDrawing}
        aria-label="Destapar carta"
        onClick={onDraw}
      >
        {cardsRemaining > 3 && (
          <span className="absolute -inset-1 translate-x-2 translate-y-2 bg-[#120e10] border border-amber-900/40 rounded-2xl shadow-md rotate-3" />
        )}
        {cardsRemaining > 2 && (
          <span className="absolute -inset-1 -translate-x-1.5 translate-y-1.5 bg-[#171214] border border-amber-900/50 rounded-2xl shadow-lg -rotate-2" />
        )}
        {cardsRemaining > 1 && (
          <span className="absolute -inset-0.5 translate-x-1 translate-y-1 bg-[#1e171b] border border-amber-800/60 rounded-2xl shadow-lg rotate-1" />
        )}

        {/* Carta Superior del Mazo */}
        <span
          className={`relative w-40 sm:w-48 h-56 sm:h-64 rounded-2xl p-3 border-2 border-amber-500/70 bg-gradient-to-br from-amber-950 via-[#1b1418] to-stone-950 shadow-2xl flex flex-col items-center justify-between transition-all duration-200 ${
            disabled
              ? 'opacity-60 cursor-not-allowed'
              : 'hover:scale-105 active:scale-95 hover:border-amber-400 shadow-amber-500/15'
          }`}
        >
          <span className="w-full flex items-center justify-between text-amber-500/60 text-xs font-serif font-black">
            <span>♠ ♥</span>
            <span>♦ ♣</span>
          </span>

          <span className="flex flex-col items-center justify-center text-center">
            <img
              src={logoImg}
              alt="Dando Jugo"
              className="w-16 h-16 sm:w-20 sm:h-20 object-contain drop-shadow-md mb-1 opacity-90 group-hover:scale-110 transition-transform"
            />
            <span className="font-display font-black text-xs sm:text-sm text-amber-400 tracking-wider uppercase">
              Cuarto Rey
            </span>
            <span className="text-[10px] text-amber-200/60 font-sans mt-0.5">
              {disabled ? 'Partida Finalizada' : '¡Toca para destapar!'}
            </span>
          </span>

          <span className="w-full text-center border-t border-amber-900/50 pt-1.5">
            <span className="text-[11px] font-bold text-amber-300/80">
              🃏 {cardsRemaining} cartas restantes
            </span>
          </span>
        </span>
      </button>
    </div>
  );
}

/**
 * Modal de Revelación con Animación de Volteo 3D (Pasos 3 y 4)
 */
function CardRevealModal({
  card,
  activePlayer,
  otherPlayerNames = [],
  lastConfirmedAbility = null,
  onClose,
  onRerollMinigame,
  activePlayerInventory = [],
  onOpenAbilitiesForPlayer,
}) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [armedAbilityId, setArmedAbilityId] = useState(null);
  const [armedPreview, setArmedPreview] = useState(null);
  const [pinnedTooltipId, setPinnedTooltipId] = useState(null);
  const tooltipTimerRef = useRef(null);

  useEffect(() => {
    setArmedAbilityId(null);
    setArmedPreview(null);
    setPinnedTooltipId(null);
    if (tooltipTimerRef.current) {
      clearTimeout(tooltipTimerRef.current);
      tooltipTimerRef.current = null;
    }

    // Inicia el giro 3D apenas monta el modal
    const flipTimer = setTimeout(() => {
      setIsFlipped(true);
    }, 50);

    // Audio: Si es el 4to Rey, clímax dramático; si es rey 1 al 3, vertido de líquido
    if (card?.isFourthKing) {
      const climaxTimer = setTimeout(() => {
        soundManager.playFourthKingClimax();
      }, 300);
      return () => {
        clearTimeout(flipTimer);
        clearTimeout(climaxTimer);
        if (tooltipTimerRef.current) clearTimeout(tooltipTimerRef.current);
      };
    } else if (card?.isKing) {
      const pourTimer = setTimeout(() => {
        soundManager.playPourDrink();
      }, 350);
      return () => {
        clearTimeout(flipTimer);
        clearTimeout(pourTimer);
        if (tooltipTimerRef.current) clearTimeout(tooltipTimerRef.current);
      };
    }

    return () => {
      clearTimeout(flipTimer);
      if (tooltipTimerRef.current) clearTimeout(tooltipTimerRef.current);
    };
  }, [card]);

  const handleConfirmClose = () => {
    if (tooltipTimerRef.current) {
      clearTimeout(tooltipTimerRef.current);
      tooltipTimerRef.current = null;
    }
    onClose(armedAbilityId, armedPreview);
  };

  const handleAbilityIconClick = (slot) => {
    if (tooltipTimerRef.current) {
      clearTimeout(tooltipTimerRef.current);
      tooltipTimerRef.current = null;
    }

    // Si ya estaba activada, al volver a tocar se desactiva sin perder uso
    if (armedAbilityId === slot.id) {
      soundManager.playTick(500);
      setArmedAbilityId(null);
      setArmedPreview(null);
      setPinnedTooltipId(null);
      return;
    }

    // Mostrar tooltip/hover por 5 segundos (tanto en móvil como en PC)
    setPinnedTooltipId(slot.id);
    tooltipTimerRef.current = setTimeout(() => {
      setPinnedTooltipId(null);
      tooltipTimerRef.current = null;
    }, 5000);

    // Armar habilidad (1 solo uso; si continúa sin desactivar, se consume el uso)
    if (slot.isReady) {
      soundManager.playTick(750);
      const effectiveId = slot.id === 'P13' ? lastConfirmedAbility?.id || null : slot.id;
      let targetPlayerId = otherPlayerNames[0] || null;
      let preRolledExtra = null;

      if (effectiveId === 'P07' || effectiveId === 'P11') {
        targetPlayerId =
          otherPlayerNames.length > 0
            ? otherPlayerNames[Math.floor(Math.random() * otherPlayerNames.length)]
            : null;
        if (effectiveId === 'P07') {
          preRolledExtra = Math.floor(Math.random() * 6) + 1;
        }
      }

      setArmedAbilityId(slot.id);
      setArmedPreview({ targetPlayerId, preRolledExtra });
    } else {
      soundManager.playTick(450);
    }
  };

  const handleCycleArmedTarget = () => {
    if (otherPlayerNames.length < 2 || !armedPreview) return;
    const currentIdx = otherPlayerNames.indexOf(armedPreview.targetPlayerId);
    const nextTarget = otherPlayerNames[(currentIdx + 1) % otherPlayerNames.length];
    soundManager.playTick(650);
    setArmedPreview((prev) => (prev ? { ...prev, targetPlayerId: nextTarget } : prev));
  };

  // Cerrar con Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') handleConfirmClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, armedAbilityId, armedPreview]);

  if (!card) return null;

  const armedSlot = activePlayerInventory.find((s) => s.id === armedAbilityId) || null;
  const effectiveArmedId =
    armedAbilityId === 'P13' ? lastConfirmedAbility?.id || null : armedAbilityId;

  const isRed = card.suit.color === 'red';
  const suitSymbol = card.suit.symbol;
  const avatar = getAnimalAvatar(activePlayer?.animal);

  const activatedJokers = (card.virtualEvent?.modifierBreakdown?.trace || []).filter(
    (t) => t.activated
  );
  const activeAbilityEffects = card.virtualEvent?.activeAbilityEffects || [];
  const baseEffectiveShots = card.virtualEvent?.modifierBreakdown?.shots || 0;
  const baseEffectiveSorbos =
    card.virtualEvent?.penalties?.[activePlayer?.name] ??
    card.virtualEvent?.modifierBreakdown?.holderTotal ??
    card.rule?.virtualBase ??
    null;

  // Preview en vivo en la carta propia para P01, P02, P03 y P13 (P07 y P11 son secretos hasta el turno afectado)
  let previewShots = baseEffectiveShots;
  let previewSorbos = baseEffectiveSorbos;
  let abilityModifiedCard = false;

  if (baseEffectiveSorbos !== null && effectiveArmedId) {
    if (effectiveArmedId === 'P01') {
      previewSorbos = 0;
      previewShots = 0;
      abilityModifiedCard = true;
    } else if (effectiveArmedId === 'P02') {
      previewSorbos = Math.floor(baseEffectiveSorbos / 2);
      abilityModifiedCard = true;
    } else if (effectiveArmedId === 'P03') {
      previewSorbos = Math.max(0, baseEffectiveSorbos - 2);
      abilityModifiedCard = true;
    }
  }

  // Notificación inferior para habilidades de objetivo manual (P07 y P11 no revelan nada al activador)
  const OTHER_PLAYER_EFFECT_IDS = new Set(['P05', 'P06', 'P09', 'P14']);
  const armedTargetNotice = (() => {
    if (!armedSlot || !effectiveArmedId || !OTHER_PLAYER_EFFECT_IDS.has(effectiveArmedId)) {
      return null;
    }
    const target = armedPreview?.targetPlayerId || 'otro jugador';
    const prefix =
      armedSlot.id === 'P13' && lastConfirmedAbility
        ? `📄 Fotocopia (${lastConfirmedAbility.icon} ${lastConfirmedAbility.title})`
        : `${armedSlot.icon} ${armedSlot.title}`;
    const canChangeTarget = otherPlayerNames.length > 1;

    if (effectiveArmedId === 'P05') {
      return {
        label: `${prefix} → ${target} recibe tus ${baseEffectiveSorbos ?? 0} sorbos`,
        canChangeTarget,
      };
    }
    if (effectiveArmedId === 'P06') {
      return {
        label: `${prefix} → vinculado con ${target}`,
        canChangeTarget,
      };
    }
    if (effectiveArmedId === 'P09') {
      return {
        label: `${prefix} → ${target} toma tus sorbos por 1 ronda`,
        canChangeTarget,
      };
    }
    if (effectiveArmedId === 'P14') {
      return {
        label: `${prefix} → ${target} rebaja su vaso a la mitad`,
        canChangeTarget,
      };
    }
    return null;
  })();

  const sorbosModified =
    Boolean(card.virtualEvent) &&
    (abilityModifiedCard ||
      previewShots > 0 ||
      activatedJokers.some((t) => t.id !== 'M07') ||
      activeAbilityEffects.some((e) => e.id === 'P07' || e.id === 'P11') ||
      (card.virtualEvent?.log?.length || 0) > 0);

  const renderCardDescription = () => {
    const raw = card.rule?.description || '';
    if (!sorbosModified || previewSorbos === null) return raw;

    const replacementLabel =
      previewShots > 0
        ? `${previewShots} ${previewShots === 1 ? 'shot' : 'shots'}`
        : `${previewSorbos} ${previewSorbos === 1 ? 'sorbo' : 'sorbos'}`;

    const parts = raw.split(/(\b\d+\s+sorbos?\b)/gi);
    if (parts.length === 1) return raw;

    return parts.map((part, idx) =>
      /^\d+\s+sorbos?$/i.test(part) ? (
        <strong
          key={idx}
          className={abilityModifiedCard ? 'text-emerald-300 font-black' : 'text-amber-300 font-black'}
        >
          {replacementLabel}
        </strong>
      ) : (
        <React.Fragment key={idx}>{part}</React.Fragment>
      )
    );
  };

  return (
    <ModalLayer className="brand-dialog-cover brand-legacy" label="Carta de Cuarto Rey">
      <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={handleConfirmClose}
    >
      <div
        className="w-full max-w-sm flex flex-col items-center gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Fila Carta 3D + Rail compacto de Habilidades al costado derecho */}
        <div className="relative flex items-center justify-center gap-2.5">
          {/* Contenedor con Perspectiva 3D (sin scroll vertical interno en ninguna carta) */}
          <div
            className={`relative w-72 sm:w-80 shrink-0 ${
              card.minigamePrompt ? 'h-[320px] sm:h-[350px]' : 'h-[390px] sm:h-[420px]'
            }`}
            style={{ perspective: '1200px' }}
          >
          {/* Tarjeta con transformación 3D */}
          <div
            className="w-full h-full relative transition-transform duration-700 ease-out"
            style={{
              transformStyle: 'preserve-3d',
              transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
            }}
          >
            {/* CARA TRASERA (Dando Jugo Logo Speakeasy) */}
            <div
              className="absolute inset-0 w-full h-full rounded-3xl p-4 border-2 border-amber-500/70 bg-gradient-to-br from-amber-950 via-[#191216] to-stone-950 shadow-2xl flex flex-col items-center justify-between overflow-hidden"
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
            >
              <div className="w-full flex justify-between text-amber-500/60 text-xs font-serif font-black">
                <span>♠ ♥</span>
                <span>♦ ♣</span>
              </div>
              <div className="flex flex-col items-center text-center">
                <img
                  src={logoImg}
                  alt="Dando Jugo"
                  className="w-20 h-20 object-contain drop-shadow-lg mb-2"
                />
                <span className="font-display font-black text-sm text-amber-400 tracking-widest uppercase">
                  Cuarto Rey
                </span>
                <span className="text-xs text-amber-200/60 mt-1">¡Revelando carta...!</span>
              </div>
              <div className="w-full text-center border-t border-amber-900/50 pt-2 text-[10px] text-amber-300/70 font-bold uppercase tracking-wider">
                Dando Jugo Oficial
              </div>
            </div>

            {/* CARA DELANTERA (Naipe Revelado rotado 180deg) */}
            <div
              className={`absolute inset-0 w-full h-full rounded-3xl p-4 sm:p-5 border-2 overflow-hidden ${
                card.isFourthKing
                  ? 'border-red-500 shadow-2xl shadow-red-600/50 bg-gradient-to-b from-[#240e13] via-[#150a0d] to-[#0a0507]'
                  : 'border-amber-400/80 shadow-2xl shadow-amber-500/20 bg-gradient-to-b from-[#1b1518] via-[#120d10] to-[#0a0709]'
              } flex flex-col justify-between text-stone-100`}
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
              }}
            >
              {/* Esquina Superior Izquierda: Valor y Palo */}
              <div className="w-full flex items-center justify-between shrink-0">
                <div
                  className={`flex flex-col items-center leading-none ${
                    card.isFourthKing
                      ? 'text-red-400 animate-pulse'
                      : isRed
                      ? 'text-red-500'
                      : 'text-amber-400'
                  }`}
                >
                  <span className="font-display font-black text-2xl sm:text-3xl tracking-tight">
                    {card.value}
                  </span>
                  <span className="text-xl sm:text-2xl mt-0.5">{suitSymbol}</span>
                </div>

                <span
                  className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                    card.isFourthKing
                      ? 'bg-red-500/25 text-red-200 border-red-500/50 animate-bounce'
                      : 'bg-amber-400/15 text-amber-300 border-amber-400/40'
                  }`}
                >
                  {card.isFourthKing ? '💀 FONDO BLANCO' : card.rule.badge}
                </span>
              </div>

              {/* Centro de la Carta: Icono, Título y Dinámica (sin scroll vertical) */}
              <div className="flex flex-col items-center text-center my-auto py-1 w-full">
                <span className="text-3xl sm:text-4xl mb-1.5 drop-shadow-md">
                  {card.isFourthKing ? '👑💀' : card.rule.icon}
                </span>
                <h3
                  className={`font-display font-black text-base sm:text-lg tracking-wide uppercase drop-shadow mb-1 ${
                    card.isFourthKing ? 'text-red-400 animate-pulse' : 'text-white'
                  }`}
                >
                  {card.rule.title}
                </h3>
                <p className="text-xs sm:text-[13px] text-stone-300 leading-snug max-w-[260px]">
                  {renderCardDescription()}
                </p>

                {/* Si es un Rey (1 al 3): Banner especial de advertencia */}
                {card.isKing && !card.isFourthKing && (
                  <div className="mt-2.5 px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400/50 text-[11px] font-bold text-amber-300 animate-pulse flex items-center gap-1.5">
                    <span>👑</span>
                    <span>¡Rey #{card.kingNumber} de 4 en la copa! + Eliges 1 Joker</span>
                  </div>
                )}

                {/* Si es el 4.º Rey */}
                {card.isFourthKing && (
                  <div className="mt-2.5 px-3 py-1.5 rounded-xl bg-red-500/30 border border-red-400 text-xs font-black text-red-200 animate-pulse flex items-center gap-1.5">
                    <span>💀</span>
                    <span>¡EL VASO ES TODO TUYO!</span>
                  </div>
                )}
              </div>

              {/* Esquina Inferior Derecha: Valor y Palo invertidos */}
              <div className="w-full flex items-end justify-between border-t border-stone-800/80 pt-2 shrink-0">
                <div className="flex items-center gap-1.5 text-stone-400 text-[10px]">
                  <span>Palo:</span>
                  <strong className={isRed ? 'text-red-400' : 'text-amber-300'}>
                    {card.suit.name} {suitSymbol}
                  </strong>
                </div>

                <div
                  className={`flex flex-col items-center leading-none rotate-180 ${
                    card.isFourthKing
                      ? 'text-red-400'
                      : isRed
                      ? 'text-red-500'
                      : 'text-amber-400'
                  }`}
                >
                  <span className="font-display font-black text-xl tracking-tight">
                    {card.value}
                  </span>
                  <span className="text-lg mt-0.5">{suitSymbol}</span>
                </div>
              </div>
            </div>
          </div>
          </div>

          {/* Rail compacto de Habilidades al costado derecho de la carta (solo ícono + hover / clic 5s) */}
          {card.virtualEvent && activePlayerInventory.length > 0 && (
            <div className="flex flex-col items-center gap-2 shrink-0">
              {activePlayerInventory.map((slot) => {
                const isArmed = armedAbilityId === slot.id;
                const isTooltipPinned = pinnedTooltipId === slot.id;
                return (
                  <div key={slot.id} className="relative group">
                    <button
                      type="button"
                      onClick={() => handleAbilityIconClick(slot)}
                      aria-label={`${slot.title}: ${slot.description}`}
                      aria-pressed={isArmed}
                      className={`w-11 h-11 rounded-2xl border flex items-center justify-center text-xl shadow-lg transition-all cursor-pointer active:scale-95 ${
                        isArmed
                          ? 'bg-emerald-950/90 border-emerald-400 ring-2 ring-emerald-400/80 scale-110 shadow-emerald-500/35'
                          : slot.isDepleted
                          ? 'bg-stone-900/70 border-stone-800 opacity-45'
                          : slot.isOnCooldown
                          ? 'bg-amber-950/60 border-amber-500/45 hover:border-amber-400'
                          : 'bg-cyan-950/75 border-cyan-400/60 hover:border-cyan-300 hover:scale-110 shadow-cyan-500/20'
                      }`}
                    >
                      <span>{slot.icon}</span>
                      <span
                        className={`absolute -bottom-1 -right-1 text-[9px] font-black px-1.5 py-0.2 rounded-full border leading-tight ${
                          isArmed
                            ? 'bg-emerald-400 text-stone-950 border-emerald-200'
                            : slot.isDepleted
                            ? 'bg-stone-900 text-stone-500 border-stone-700'
                            : slot.isOnCooldown
                            ? 'bg-amber-500 text-stone-950 border-amber-300'
                            : 'bg-cyan-400 text-stone-950 border-cyan-200'
                        }`}
                      >
                        {isArmed ? '✓' : slot.isOnCooldown ? `${slot.cooldownRemaining}t` : slot.usesLeft}
                      </span>
                    </button>

                    {/* Tooltip en hover (PC) o durante 5s al hacer clic/tap (móvil y PC) */}
                    <div
                      className={`pointer-events-none transition-opacity duration-150 absolute right-full mr-2 top-1/2 -translate-y-1/2 z-30 w-56 bg-[#12111a]/95 border rounded-xl p-2.5 shadow-2xl text-left ${
                        isArmed ? 'border-emerald-400/70' : 'border-cyan-400/50'
                      } ${isTooltipPinned ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
                    >
                      <div className="flex items-center justify-between gap-1.5 mb-0.5">
                        <strong className="text-xs font-black text-cyan-200 truncate">
                          {slot.icon} {slot.title}
                        </strong>
                        <span className="text-[9px] font-bold text-stone-400 shrink-0">
                          1 uso
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-300 leading-snug">{slot.description}</p>
                      {isArmed && (
                        <p className="text-[10px] font-bold text-emerald-300 mt-1.5 leading-tight">
                          ✓ Activada: vuelve a tocar para cancelar antes de seguir (si pasas, se consume el uso).
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Tarjeta de Minijuego fuera del naipe 3D (Cartas 5, 6 y 9) para evitar scroll en el naipe */}
        {card.minigamePrompt && (
          <div className="w-full bg-[#1a1518] border border-amber-400/45 rounded-2xl p-3 text-left shadow-xl">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                🎲 Carta de {card.minigamePrompt.categoryLabel}
              </span>
              {onRerollMinigame && (
                <button
                  type="button"
                  onClick={onRerollMinigame}
                  className="text-[11px] font-bold text-amber-200 hover:text-white bg-amber-500/20 hover:bg-amber-500/35 px-2.5 py-0.5 rounded-lg border border-amber-400/40 transition cursor-pointer shrink-0"
                >
                  🔄 Otra
                </button>
              )}
            </div>
            <p className="text-xs sm:text-sm font-semibold text-white leading-snug">
              {card.minigamePrompt.descripcion}
            </p>
          </div>
        )}

        {/* Notificación unificada de Efectos activos (Jokers + Habilidades que afectan este turno) */}
        {card.virtualEvent &&
          (activatedJokers.length > 0 ||
            activeAbilityEffects.length > 0 ||
            Boolean(armedTargetNotice) ||
            card.virtualEvent.log?.length > 0 ||
            card.virtualEvent.modifierBreakdown?.iceMouthActive) && (
            <div className="w-full bg-[#15141f] border border-purple-500/40 rounded-2xl p-2.5 text-left shadow-lg space-y-1.5">
              {(activatedJokers.length > 0 || activeAbilityEffects.length > 0) && (
                <div className="text-[11px] text-stone-200 flex items-center gap-1.5 flex-wrap">
                  <span className="font-black text-purple-300 uppercase text-[10px]">
                    ✨ Efectos activos:
                  </span>
                  {activatedJokers.map((j, idx) => (
                    <React.Fragment key={`j-${j.id}`}>
                      {idx > 0 && <span className="text-stone-600 font-bold">|</span>}
                      <span className="px-2 py-0.5 rounded-full bg-purple-500/20 border border-purple-400/40 text-[11px] font-bold text-purple-100">
                        {j.title}
                      </span>
                    </React.Fragment>
                  ))}
                  {activatedJokers.length > 0 && activeAbilityEffects.length > 0 && (
                    <span className="text-stone-500 font-black">|</span>
                  )}
                  {activeAbilityEffects.map((eff, idx) => (
                    <React.Fragment key={`e-${eff.id}-${idx}`}>
                      {idx > 0 && <span className="text-stone-600 font-bold">|</span>}
                      <span
                        className="px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/45 text-[11px] font-bold text-cyan-100"
                        title={eff.detail}
                      >
                        {eff.icon} {eff.title}
                        {eff.detail ? ` (${eff.detail})` : ''}
                      </span>
                    </React.Fragment>
                  ))}
                </div>
              )}

              {armedTargetNotice && (
                <div className="flex items-center justify-between gap-2 bg-emerald-950/45 border border-emerald-400/50 rounded-xl px-2.5 py-1.5 text-[11px]">
                  <span className="font-bold text-emerald-200 leading-snug">
                    ⚡ {armedTargetNotice.label}
                  </span>
                  {armedTargetNotice.canChangeTarget && (
                    <button
                      type="button"
                      onClick={handleCycleArmedTarget}
                      className="px-2 py-0.5 rounded-lg bg-emerald-500/25 hover:bg-emerald-500/40 text-emerald-100 border border-emerald-400/40 font-black text-[10px] uppercase cursor-pointer shrink-0"
                    >
                      Cambiar
                    </button>
                  )}
                </div>
              )}

              {card.virtualEvent.modifierBreakdown?.iceMouthActive && (
                <div className="px-2.5 py-1 rounded-xl bg-sky-500/20 border border-sky-400/45 text-[11px] font-bold text-sky-200">
                  🧊 Debes tomar teniendo un hielo o comida en la boca.
                </div>
              )}

              {card.virtualEvent.pendingAction?.to && onOpenAbilitiesForPlayer && (
                <div className="mt-1.5 flex items-center justify-between gap-2 bg-purple-950/50 border border-purple-400/40 rounded-xl px-2.5 py-1.5 text-[11px]">
                  <span className="text-purple-200">
                    Reacción disponible para <strong>{card.virtualEvent.pendingAction.to}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenAbilitiesForPlayer(card.virtualEvent.pendingAction.to)}
                    className="px-2 py-0.5 rounded-lg bg-purple-500 hover:bg-purple-400 text-stone-950 font-black text-[10px] uppercase cursor-pointer shrink-0"
                  >
                    🛡️ Reaccionar
                  </button>
                </div>
              )}

              {card.virtualEvent.log?.length > 0 && (
                <p className="text-[10px] text-cyan-200/80 mt-1.5 leading-snug">
                  {card.virtualEvent.log.join(' • ')}
                </p>
              )}
            </div>
          )}

        {/* Ficha del Jugador que sacó la carta y Botón de Acción */}
        <div className="w-full flex flex-col items-center gap-2">
          <div className="flex items-center gap-2 text-xs text-stone-300 bg-stone-900/80 px-3 py-1 rounded-full border border-stone-800">
            <img
              src={avatar.image}
              alt={avatar.name}
              className="w-4 h-4 rounded object-contain border border-amber-400/60"
            />
            <span>
              Carta sacada por <strong className="text-amber-300">{activePlayer.name}</strong>
            </span>
          </div>

          <button
            onClick={handleConfirmClose}
            className={`w-full py-3 px-6 rounded-2xl font-display font-black text-sm sm:text-base uppercase tracking-wider shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 ${
              card.isFourthKing
                ? 'bg-gradient-to-r from-red-600 via-rose-600 to-red-700 hover:brightness-110 text-white shadow-red-600/30 border border-red-400'
                : card.isAbilityCard
                ? 'bg-gradient-to-r from-cyan-500 via-sky-400 to-purple-500 hover:brightness-110 text-stone-950 shadow-cyan-500/30 border border-cyan-300'
                : card.isKing
                ? 'bg-gradient-to-r from-purple-600 via-fuchsia-500 to-amber-500 hover:brightness-110 text-white shadow-purple-500/30 border border-purple-300'
                : armedSlot
                ? 'bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500 hover:brightness-110 text-stone-950 shadow-emerald-500/30 border border-emerald-300'
                : 'bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:brightness-110 text-stone-950 shadow-amber-500/25 border border-amber-300'
            }`}
          >
            <span>
              {card.isFourthKing
                ? '☠️ Ver Castigo del Fondo Blanco'
                : card.isAbilityCard
                ? '⚡ Elegir 1 de 3 Habilidades'
                : card.isKing
                ? `🃏 Elegir Joker del Rey #${card.kingNumber}`
                : armedSlot
                ? `${armedSlot.icon} Usar ${armedSlot.title} y Siguiente`
                : 'Siguiente Jugador'}
            </span>
            <span>→</span>
          </button>
        </div>
      </div>
    </div>
    </ModalLayer>
  );
}

/**
 * Modal de Selección de Joker (1 entre 3 Jokers D-05) al destapar Reyes 1 al 3
 */
function JokerChoiceModal({ choices = [], kingNumber, activePlayer, onSelect }) {
  const avatar = getAnimalAvatar(activePlayer?.animal);

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
    >
      <div className="w-full max-w-md bg-[#161218] border-2 border-purple-500/70 rounded-3xl p-4 sm:p-5 shadow-2xl shadow-purple-950/60 flex flex-col">
        <div className="text-center mb-2.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/20 text-purple-200 border border-purple-400/40 text-[11px] font-black uppercase tracking-wider mb-1.5">
            <span>👑</span>
            <span>Rey #{kingNumber} de 4 • Joker de Mesa (D-05)</span>
          </div>
          <h3 className="font-display font-black text-lg sm:text-xl text-white tracking-wide uppercase">
            Elige 1 de 3 Jokers
          </h3>
          <p className="text-[11px] sm:text-xs text-stone-300 mt-0.5">
            Quedará activo en mesa (máx. 3) sin alterar el conteo de naipes ni Reyes.
          </p>
        </div>

        <div className="flex items-center justify-center gap-2 text-xs text-stone-300 bg-black/40 px-3 py-1 rounded-full border border-stone-800 self-center mb-2.5">
          <img
            src={avatar.image}
            alt={avatar.name}
            className="w-4 h-4 rounded object-contain border border-purple-400/60"
          />
          <span>
            Elige <strong className="text-purple-300">{activePlayer?.name}</strong>
          </span>
        </div>

        <div className="space-y-2">
          {choices.map((joker) => {
            const rarity = RARITY_META[joker.rarity] || RARITY_META.comun;
            return (
              <button
                key={joker.id}
                type="button"
                onClick={() => onSelect(joker.id)}
                className="w-full text-left bg-[#1f1824] hover:bg-[#2a1f32] active:scale-[0.98] border border-purple-500/40 hover:border-purple-400 rounded-2xl p-3 transition-all flex items-start gap-2.5 shadow-lg cursor-pointer group"
              >
                <span className="text-xl sm:text-2xl p-1.5 rounded-xl bg-purple-950/80 border border-purple-500/30 shrink-0 group-hover:scale-110 transition-transform">
                  {joker.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5 flex-wrap">
                    <strong className="font-display font-black text-sm text-white group-hover:text-purple-200 transition">
                      {joker.title}
                    </strong>
                    <div className="flex items-center gap-1 shrink-0">
                      <span
                        className={`text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-full border ${rarity.bg} ${rarity.color}`}
                      >
                        {rarity.label}
                      </span>
                      <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-purple-500/20 text-purple-200 border border-purple-400/30">
                        {joker.badge}
                      </span>
                    </div>
                  </div>
                  <p className="text-[11px] sm:text-xs text-stone-300 mt-0.5 leading-snug">
                    {joker.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/**
 * Modal de Consulta de Jokers Activos en la Mesa
 */
function ActiveJokersModal({ activeJokers = [], onClose }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#161218] border-2 border-purple-500/60 rounded-3xl p-5 shadow-2xl max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-stone-800 pb-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">🃏</span>
            <h3 className="font-display font-black text-base text-purple-300">
              Jokers Activos en Mesa ({activeJokers.length})
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-stone-400 hover:text-white font-bold p-1 rounded-lg cursor-pointer"
          >
            ✕
          </button>
        </div>

        {activeJokers.length === 0 ? (
          <p className="text-xs text-stone-400 text-center py-6">
            Aún no hay Jokers activos. Cada vez que salga un Rey (1.° al 3.°), se elegirá 1 de 3 habilidades para toda la mesa.
          </p>
        ) : (
          <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2.5 pr-1">
            {activeJokers.map((joker) => (
              <div
                key={joker.id}
                className="bg-black/45 border border-purple-500/30 rounded-2xl p-3 flex items-start gap-3 text-xs"
              >
                <span className="text-2xl p-1.5 bg-purple-950/70 rounded-xl shrink-0">
                  {joker.icon}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <strong className="text-purple-200 font-black text-sm">{joker.title}</strong>
                    {joker.kingNumber && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">
                        Rey #{joker.kingNumber}
                      </span>
                    )}
                  </div>
                  <p className="text-stone-300 mt-0.5 leading-snug">{joker.description}</p>
                  {joker.chosenBy && (
                    <span className="text-[10px] text-stone-500 mt-1 block">
                      Activado por {joker.chosenBy}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <button
          onClick={onClose}
          className="mt-4 w-full py-2.5 bg-purple-500 hover:bg-purple-400 text-stone-950 font-black rounded-xl text-xs uppercase tracking-wider transition cursor-pointer"
        >
          Cerrar
        </button>
      </div>
    </div>
  );
}

/**
 * Modal de Clímax Épico del 4.º Rey (Paso 4)
 * Muestra la copa al 100%, la víctima señalada y opciones de reinicio
 */
function FourthKingClimaxModal({
  victimPlayer,
  stats,
  onResetGame,
  onExit,
}) {
  const avatar = getAnimalAvatar(victimPlayer?.animal);

  return (
    <ModalLayer className="brand-dialog-cover brand-legacy" label="Resultado de Cuarto Rey">
      <div
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-lg flex items-center justify-center p-4 animate-in fade-in duration-300"
    >
      {/* Resplandor ominoso de fondo */}
      <div className="absolute inset-0 bg-radial from-red-600/25 via-rose-950/20 to-transparent pointer-events-none animate-pulse" />

      <div className="w-full max-w-md bg-[#161214] border-2 border-red-500/80 rounded-3xl p-6 shadow-2xl shadow-red-950/80 relative z-10 flex flex-col items-center text-center">
        {/* Cabecera dramática */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/20 text-red-300 border border-red-500/40 text-xs font-black uppercase tracking-wider mb-2 animate-bounce">
          <span>👑💀</span>
          <span>EL 4.° REY HA CAÍDO</span>
          <span>💀👑</span>
        </div>

        <h2 className="font-display font-black text-2xl sm:text-3xl text-white tracking-wide uppercase drop-shadow mb-1">
          ¡FONDO BLANCO!
        </h2>
        <p className="text-xs sm:text-sm text-stone-300 mb-4">
          La Copa del Káiser está al 100% y ya tiene dueño en la mesa
        </p>

        {/* Copa del Káiser en su estado final desbordante */}
        <div className="my-2">
          <KingCupVisual kingsDrawn={4} cupLevel={100} isGameOver={true} />
        </div>

        {/* La Víctima Spotlight */}
        <div className="w-full bg-[#1e1418] border-2 border-red-500/60 rounded-2xl p-4 my-3 flex items-center gap-3.5 shadow-lg">
          <img
            src={avatar.image}
            alt={avatar.name}
            className="w-14 h-14 object-contain rounded-xl bg-black/70 p-1 border-2 border-red-400 drop-shadow shrink-0"
          />
          <div className="text-left min-w-0">
            <span className="text-[10px] font-black uppercase tracking-wider text-red-400 block">
              ¡LA COPA ES PARA TI!
            </span>
            <div className="flex items-center gap-1.5">
              <span className="font-display font-black text-lg sm:text-xl text-white truncate">
                {victimPlayer?.name}
              </span>
              <span className="text-sm">
                {victimPlayer?.gender === 'mujer' ? '👩' : victimPlayer?.gender === 'hombre' ? '👨' : '🧑'}
              </span>
            </div>
            <p className="text-xs text-stone-300 mt-0.5 leading-tight">
              Debes tomarte la copa central <strong>completa al seco</strong> sin parar.
            </p>
          </div>
        </div>

        {/* Resumen de la Partida */}
        <div className="w-full grid grid-cols-3 gap-2 my-2 text-stone-400 text-xs">
          <div className="bg-black/50 border border-stone-800 rounded-xl p-2 flex flex-col items-center">
            <span className="text-[10px] text-stone-500">Cartas jugadas</span>
            <strong className="text-stone-200 text-sm font-black">{stats.discards}</strong>
          </div>
          <div className="bg-black/50 border border-stone-800 rounded-xl p-2 flex flex-col items-center">
            <span className="text-[10px] text-stone-500">Reyes totales</span>
            <strong className="text-amber-400 text-sm font-black">4 / 4</strong>
          </div>
          <div className="bg-black/50 border border-stone-800 rounded-xl p-2 flex flex-col items-center">
            <span className="text-[10px] text-stone-500">Jokers activos</span>
            <strong className="text-purple-300 text-sm font-black">
              {stats.activeJokersCount ?? 0}
            </strong>
          </div>
        </div>

        {/* Botones de Acción */}
        <div className="w-full flex flex-col gap-2 mt-3">
          <button
            onClick={onResetGame}
            className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:brightness-110 active:scale-95 text-stone-950 font-display font-black text-sm sm:text-base uppercase tracking-wider shadow-xl shadow-amber-500/25 border border-amber-300 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>🔄</span>
            <span>Jugar Otra Partida (Vaciar Copa)</span>
          </button>

          <button
            onClick={onExit}
            className="w-full py-2.5 px-4 rounded-xl bg-stone-900/90 hover:bg-stone-800 active:scale-95 text-stone-300 hover:text-white font-bold text-xs border border-stone-700/80 transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>←</span>
            <span>Elegir otro juego</span>
          </button>
        </div>
      </div>
    </div>
    </ModalLayer>
  );
}

/**
 * Componente Principal del Juego Cuarto Rey
 */
export default function CuartoReyGame({
  players = [],
  onBack,
  onFinish,
  onOpenSettings,
}) {
  const [savedSlice] = useState(() => loadGameSessionSlice('cuarto_rey'));
  const [deckManager] = useState(() => {
    const mgr = new CuartoReyDeckManager();
    if (savedSlice) {
      mgr.restore(savedSlice);
    }
    return mgr;
  });
  const [stats, setStats] = useState(() => deckManager.getStats());
  const [activeJokers, setActiveJokers] = useState(() => [...deckManager.activeJokers]);
  const [pendingJokerChoices, setPendingJokerChoices] = useState(() => [
    ...deckManager.pendingJokerChoices,
  ]);
  const [pendingAbilityOffer, setPendingAbilityOffer] = useState(() =>
    deckManager.pendingAbilityOffer ? { ...deckManager.pendingAbilityOffer } : null
  );
  const [abilitiesModalPlayer, setAbilitiesModalPlayer] = useState(null);
  const [abilitiesRevision, setAbilitiesRevision] = useState(0);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(() =>
    Number.isInteger(savedSlice?.currentPlayerIndex) && savedSlice.currentPlayerIndex >= 0
      ? savedSlice.currentPlayerIndex
      : 0
  );
  const [showCheatSheet, setShowCheatSheet] = useState(false);
  const [showActiveJokersModal, setShowActiveJokersModal] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [revealedCard, setRevealedCard] = useState(() => savedSlice?.revealedCard || null);
  const [victimPlayer, setVictimPlayer] = useState(() => savedSlice?.victimPlayer || null);
  const [showClimaxModal, setShowClimaxModal] = useState(() => Boolean(savedSlice?.showClimaxModal));

  // Persistir estado de Cuarto Rey ante cada cambio relevante
  useEffect(() => {
    saveGameSessionSlice('cuarto_rey', {
      ...deckManager.serialize(),
      currentPlayerIndex,
      revealedCard,
      victimPlayer,
      showClimaxModal,
    });
  }, [
    deckManager,
    stats,
    activeJokers,
    pendingJokerChoices,
    pendingAbilityOffer,
    abilitiesRevision,
    currentPlayerIndex,
    revealedCard,
    victimPlayer,
    showClimaxModal,
  ]);

  // Jugador activo
  const activePlayer =
    players.length > 0
      ? players[currentPlayerIndex % players.length]
      : { name: 'Jugador 1', gender: 'hombre', animal: 'perro' };
  const nextPlayer =
    players.length > 1
      ? players[(currentPlayerIndex + 1) % players.length]
      : null;
  const avatar = getAnimalAvatar(activePlayer.animal);
  const activePlayerInventory = deckManager.abilitiesEngine.getInventory(activePlayer.name);
  const activePlayerEffects = deckManager.abilitiesEngine.getActiveEffectsForPlayer(activePlayer.name);

  const actionLockRef = useRef(false);
  useLayoutEffect(() => {
    actionLockRef.current = false;
  }, [revealedCard, pendingJokerChoices, pendingAbilityOffer]);

  // Avanza exactamente 1 turno, entrega habilidades pendientes de Comodín (P04) y actualiza efectos de ronda
  const advanceTurn = () => {
    if (players.length > 0) {
      const nextIdx = (currentPlayerIndex + 1) % players.length;
      const isNewRound = nextIdx === 0;
      deckManager.onTurnCompleted(activePlayer.name, isNewRound, players.length);
      const upcomingPlayer = players[nextIdx];
      if (upcomingPlayer) {
        deckManager.abilitiesEngine.deliverPendingGrants(upcomingPlayer.name);
      }
      setCurrentPlayerIndex(nextIdx);
    } else {
      deckManager.onTurnCompleted(activePlayer.name, true, 1);
      deckManager.abilitiesEngine.deliverPendingGrants(activePlayer.name);
    }
    setAbilitiesRevision((r) => r + 1);
  };

  // Extraer carta y activar animación 3D de volteo (protegido contra doble toque)
  const handleDrawCard = () => {
    if (
      isDrawing ||
      actionLockRef.current ||
      stats.isGameOver ||
      revealedCard ||
      pendingJokerChoices.length > 0 ||
      pendingAbilityOffer
    ) {
      return;
    }
    actionLockRef.current = true;
    setIsDrawing(true);
    soundManager.playCardFlip();

    const card = deckManager.drawCard({
      activePlayerId: activePlayer.name,
      nextPlayerId: nextPlayer?.name || null,
      currentTurnIndex: players.length > 0 ? currentPlayerIndex % players.length : 0,
      hasOtherEligiblePlayer: players.length > 1,
    });
    if (card) {
      if (card.isFourthKing) {
        setVictimPlayer(activePlayer);
      }
      setRevealedCard(card);
      setStats(deckManager.getStats());
    } else {
      actionLockRef.current = false;
    }
    setIsDrawing(false);
  };

  // Pedir otra sugerencia de minijuegos.json para cartas 5, 6 o 9 sin alterar mazo ni Reyes
  const handleRerollMinigame = () => {
    if (!revealedCard) return;
    const nextPrompt = deckManager.drawMinigamePrompt(revealedCard.value);
    if (!nextPrompt) return;
    soundManager.playTick(700);
    setRevealedCard((prev) => (prev ? { ...prev, minigamePrompt: nextPrompt } : null));
  };

  // Cerrar la carta revelada: si dejó una habilidad activada sin cancelar, consume su uso antes de avanzar
  const handleCloseCard = (armedAbilityId = null, armedPreview = null) => {
    if (!revealedCard || actionLockRef.current) return;
    actionLockRef.current = true;
    soundManager.playTick(600);

    if (armedAbilityId && revealedCard.virtualEvent) {
      const otherPlayerNames = players
        .map((p) => p.name)
        .filter((name) => name && name !== activePlayer.name);
      const res = deckManager.abilitiesEngine.useAbility({
        playerId: activePlayer.name,
        abilityId: armedAbilityId,
        event: revealedCard.virtualEvent,
        targetPlayerId: armedPreview?.targetPlayerId || nextPlayer?.name || null,
        otherPlayers: otherPlayerNames,
        preRolledExtra: armedPreview?.preRolledExtra ?? null,
      });
      // Si el jugador pasa al siguiente turno sin desactivar la habilidad, se consume el uso de todas formas
      if (!res.ok) {
        deckManager.abilitiesEngine._consumeSlot(activePlayer.name, armedAbilityId);
      }
      setAbilitiesRevision((r) => r + 1);
    }

    const wasFourth = revealedCard.isFourthKing;
    const wasKing = revealedCard.isKing && !wasFourth;
    const wasAbility = Boolean(revealedCard.isAbilityCard);
    setRevealedCard(null);
    setAbilitiesModalPlayer(null);

    if (wasFourth) {
      setShowClimaxModal(true);
    } else if (wasKing && deckManager.pendingJokerChoices.length > 0) {
      setPendingJokerChoices([...deckManager.pendingJokerChoices]);
    } else if (wasAbility && deckManager.pendingAbilityOffer) {
      setPendingAbilityOffer({ ...deckManager.pendingAbilityOffer });
    } else {
      advanceTurn();
    }
  };

  // Resolver la elección de 1 entre 3 Jokers y volver al flujo normal sin alterar conteos
  const handleSelectJoker = (jokerId) => {
    if (actionLockRef.current) return;
    actionLockRef.current = true;
    const chosen = deckManager.selectJoker(jokerId, activePlayer.name);
    if (chosen) {
      soundManager.playSuccess();
      setActiveJokers([...deckManager.activeJokers]);
      setPendingJokerChoices([]);
      setStats(deckManager.getStats());
      advanceTurn();
    } else {
      actionLockRef.current = false;
    }
  };

  // Resolver oferta de Habilidad (equipar, reemplazar o saltar) y avanzar turno
  const handleResolveAbilityOffer = (abilityId, replaceId = null) => {
    if (!pendingAbilityOffer || actionLockRef.current) return;
    actionLockRef.current = true;
    const res = deckManager.resolveAbilityOffer(pendingAbilityOffer.playerId, abilityId, replaceId);
    if (res.ok) {
      soundManager.playSuccess();
      setPendingAbilityOffer(null);
      setStats(deckManager.getStats());
      advanceTurn();
    } else {
      actionLockRef.current = false;
    }
  };

  // Usar una habilidad personal (D-06, 1 solo uso, después de los Jokers) sobre la carta activa
  const handleUsePersonalAbility = ({ playerId, abilityId, targetPlayerId }) => {
    const otherPlayerNames = players
      .map((p) => p.name)
      .filter((name) => name && name !== playerId);
    const res = deckManager.abilitiesEngine.useAbility({
      playerId,
      abilityId,
      event: revealedCard?.virtualEvent || null,
      targetPlayerId,
      otherPlayers: otherPlayerNames,
    });
    if (res.ok) {
      soundManager.playSuccess();
      if (res.event && revealedCard) {
        setRevealedCard((prev) => (prev ? { ...prev, virtualEvent: res.event } : null));
      }
      setAbilitiesRevision((r) => r + 1);
    }
    return res;
  };

  // Reiniciar partida completa
  const handleResetGame = () => {
    soundManager.playSuccess();
    deckManager.reset();
    setStats(deckManager.getStats());
    setActiveJokers([]);
    setPendingJokerChoices([]);
    setPendingAbilityOffer(null);
    setAbilitiesModalPlayer(null);
    setAbilitiesRevision((r) => r + 1);
    setShowActiveJokersModal(false);
    setShowResetConfirm(false);
    setRevealedCard(null);
    setShowClimaxModal(false);
    setVictimPlayer(null);
    setCurrentPlayerIndex(0);
  };

  // Soporte de tecla Escape para cerrar modales secundarios (reglas / confirmación de reinicio)
  useEffect(() => {
    if (!showCheatSheet && !showResetConfirm) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (showResetConfirm) setShowResetConfirm(false);
        else if (showCheatSheet) setShowCheatSheet(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showCheatSheet, showResetConfirm]);

  return (
    <div className="h-dvh max-h-dvh flex flex-col justify-between items-center px-4 pt-safe pb-safe max-w-md md:max-w-4xl lg:max-w-5xl mx-auto relative overflow-hidden w-full animate-in fade-in duration-200">
      {/* 1. Header Superior */}
      <header className="w-full flex items-center justify-between py-2 border-b border-stone-800/80 shrink-0 gap-2">
        <button
          onClick={onBack}
          className="flex items-center gap-1 text-xs bg-stone-900/90 hover:bg-stone-800 active:scale-95 text-stone-200 font-bold px-3 py-1.5 rounded-xl border border-stone-700/80 transition shadow cursor-pointer"
          title="Volver"
        >
          <span>←</span>
          <span>Volver</span>
        </button>

        <div className="text-center min-w-0">
          <div className="flex items-center justify-center gap-1.5">
            <span className="text-lg">👑</span>
            <h2 className="font-display font-black text-sm sm:text-base text-amber-400 tracking-wide truncate">
              Cuarto Rey
            </h2>
          </div>
          <span className="text-[10px] text-stone-400 block truncate">
            Copa del Káiser • Baraja Tradicional
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setShowCheatSheet(true)}
            className="flex items-center gap-1 text-xs bg-stone-900/90 hover:bg-stone-800 active:scale-95 text-amber-300 font-bold px-2.5 py-1.5 rounded-xl border border-stone-700/80 transition cursor-pointer"
            title="Consultar Reglas y Jokers"
          >
            <span>📖</span>
            <span className="hidden sm:inline">Reglas</span>
          </button>
          {onOpenSettings && (
            <button
              onClick={onOpenSettings}
              className="text-sm bg-stone-900/90 hover:bg-stone-800 active:scale-95 text-stone-300 font-bold p-1.5 rounded-xl border border-stone-700/80 transition cursor-pointer"
              title="Ajustes"
            >
              ⚙️
            </button>
          )}
        </div>
      </header>

      {/* 2. Jerarquía Superior: Turno / Final + Barra Unificada de Estado (Reyes, Mazo, Jokers) */}
      <div className="w-full flex flex-col gap-1.5 shrink-0 my-1">
        {stats.isGameOver ? (
          <div className="w-full bg-red-950/80 border-2 border-red-500/80 rounded-2xl p-2.5 flex items-center justify-between text-xs animate-pulse shadow-lg shadow-red-950/60">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-2xl shrink-0">👑💀</span>
              <div className="min-w-0">
                <strong className="text-white block font-display tracking-wide truncate">
                  ¡PARTIDA FINALIZADA!
                </strong>
                <span className="text-red-200 truncate block">
                  La Copa es para <strong>{victimPlayer?.name || activePlayer.name}</strong>
                </span>
              </div>
            </div>
            <button
              onClick={() => setShowClimaxModal(true)}
              className="text-xs bg-red-500 hover:bg-red-400 text-stone-950 font-black px-3 py-1.5 rounded-xl transition cursor-pointer shrink-0"
            >
              Ver Castigo
            </button>
          </div>
        ) : (
          <div className="w-full bg-[#161214]/90 border border-amber-900/40 rounded-2xl px-3 py-2 flex items-center justify-between gap-3 shadow-md">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={avatar.image}
                alt={avatar.name}
                className="w-10 h-10 object-contain rounded-xl bg-black/60 p-0.5 border border-amber-400/60 drop-shadow shrink-0"
              />
              <div className="min-w-0">
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-400/80 block">
                  ES EL TURNO DE
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="font-display font-black text-sm sm:text-base text-white truncate">
                    {activePlayer.name}
                  </span>
                  <span className="text-xs">
                    {activePlayer.gender === 'mujer' ? '👩' : activePlayer.gender === 'hombre' ? '👨' : '🧑'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setAbilitiesModalPlayer(activePlayer.name)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border text-[11px] font-black transition cursor-pointer ${
                  activePlayerInventory.length > 0
                    ? 'bg-cyan-500/20 hover:bg-cyan-500/35 border-cyan-400/50 text-cyan-200'
                    : 'bg-stone-900/80 hover:bg-stone-800 border-stone-700 text-stone-400'
                }`}
                title="Ver inventario de habilidades personales (D-06)"
              >
                <span>⚡</span>
                <span>{activePlayerInventory.length}/3</span>
              </button>

              {nextPlayer && (
                <span className="hidden sm:inline text-[11px] text-stone-400 text-right">
                  Sig: <strong className="text-stone-300">{nextPlayer.name}</strong>
                </span>
              )}
            </div>
          </div>
        )}

        {/* Barra de Estado Consistente: Reyes • Mazo • Jokers */}
        <div className="w-full grid grid-cols-3 gap-1.5 text-center">
          <div
            className={`rounded-xl px-2 py-1.5 border text-[11px] flex flex-col items-center justify-center ${
              stats.isGameOver
                ? 'bg-red-950/50 border-red-500/50 text-red-200'
                : stats.kingsDrawn === 3
                ? 'bg-amber-950/50 border-amber-500/50 text-amber-200'
                : 'bg-[#161214]/80 border-stone-800 text-stone-200'
            }`}
          >
            <span className="text-[9px] uppercase tracking-wider text-stone-400 font-bold">
              👑 Reyes
            </span>
            <strong className="font-display font-black text-xs sm:text-sm text-amber-300">
              {stats.kingsDrawn} / 4
            </strong>
          </div>

          <div className="rounded-xl px-2 py-1.5 border bg-[#161214]/80 border-stone-800 text-stone-200 text-[11px] flex flex-col items-center justify-center">
            <span className="text-[9px] uppercase tracking-wider text-stone-400 font-bold">
              🃏 Mazo
            </span>
            <strong className="font-display font-black text-xs sm:text-sm text-white">
              {stats.remaining} / {stats.totalCards}
            </strong>
          </div>

          <button
            type="button"
            onClick={() => setShowActiveJokersModal(true)}
            className={`rounded-xl px-2 py-1.5 border text-[11px] flex flex-col items-center justify-center transition cursor-pointer ${
              activeJokers.length > 0
                ? 'bg-purple-950/45 border-purple-500/50 hover:border-purple-400 text-purple-200'
                : 'bg-[#161214]/80 border-stone-800 hover:border-stone-700 text-stone-400'
            }`}
            title="Ver Jokers activos en la mesa"
          >
            <span className="text-[9px] uppercase tracking-wider text-purple-300/80 font-bold">
              🎭 Jokers
            </span>
            <strong className="font-display font-black text-xs sm:text-sm text-purple-200">
              {activeJokers.length} / 3
            </strong>
          </button>
        </div>

        {/* Tira compacta de Efectos activos (Jokers de mesa + Habilidades sobre el jugador en turno) */}
        {(activeJokers.length > 0 || activePlayerEffects.length > 0) && (
          <div className="w-full flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
            <span className="text-[10px] font-black uppercase tracking-wider text-stone-400 shrink-0">
              Efectos activos:
            </span>
            {activeJokers.map((joker, idx) => (
              <React.Fragment key={joker.id}>
                {idx > 0 && <span className="text-stone-600 font-bold text-xs shrink-0">|</span>}
                <button
                  type="button"
                  onClick={() => setShowActiveJokersModal(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/40 text-[11px] font-bold text-purple-200 shrink-0 transition cursor-pointer"
                  title={joker.description}
                >
                  <span>{joker.icon}</span>
                  <span>{joker.title}</span>
                </button>
              </React.Fragment>
            ))}
            {activeJokers.length > 0 && activePlayerEffects.length > 0 && (
              <span className="text-stone-500 font-black text-xs shrink-0">|</span>
            )}
            {activePlayerEffects.map((eff, idx) => (
              <React.Fragment key={`${eff.id}-${idx}`}>
                {idx > 0 && <span className="text-stone-600 font-bold text-xs shrink-0">|</span>}
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/45 text-[11px] font-bold text-cyan-200 shrink-0"
                  title={eff.detail}
                >
                  <span>{eff.icon}</span>
                  <span>{eff.title}</span>
                  {eff.detail && (
                    <span className="text-[10px] text-cyan-300/80">({eff.detail})</span>
                  )}
                </span>
              </React.Fragment>
            ))}
          </div>
        )}
      </div>

      {/* 3. Área Central: La Copa del Káiser + El Mazo 3D */}
      <main className="w-full flex-1 min-h-0 flex flex-col md:flex-row items-center justify-around gap-2 md:gap-8 py-1 overflow-hidden">
        {/* La Copa del Káiser animada */}
        <KingCupVisual
          kingsDrawn={stats.kingsDrawn}
          cupLevel={stats.cupLevel}
          isGameOver={stats.isGameOver}
        />

        {/* Mazo táctil de cartas */}
        <CardDeckStack
          cardsRemaining={stats.remaining}
          onDraw={handleDrawCard}
          isDrawing={isDrawing}
          disabled={
            stats.isGameOver || pendingJokerChoices.length > 0 || Boolean(pendingAbilityOffer)
          }
        />
      </main>

      {/* 4. Footer con Control de Reinicio y Resumen Rápido */}
      <footer className="w-full py-1.5 flex items-center justify-between border-t border-stone-800/80 shrink-0 text-xs text-stone-400">
        <button
          onClick={() => setShowResetConfirm(true)}
          className="text-stone-300 hover:text-red-400 font-bold transition flex items-center gap-1.5 cursor-pointer"
        >
          <span>🔄</span>
          <span>Reiniciar Partida</span>
        </button>

        {stats.isGameOver ? (
          <button
            onClick={() => setShowClimaxModal(true)}
            className="text-red-400 hover:text-red-300 font-bold underline cursor-pointer"
          >
            Ver Resumen Final
          </button>
        ) : (
          <span className="text-[11px] text-stone-500 font-medium">
            {stats.discards} {stats.discards === 1 ? 'carta jugada' : 'cartas jugadas'}
          </span>
        )}
      </footer>

      {/* Modal de Revelación de Carta con Giro 3D */}
      {revealedCard && (
        <CardRevealModal
          card={revealedCard}
          activePlayer={activePlayer}
          otherPlayerNames={players
            .map((p) => p.name)
            .filter((name) => name && name !== activePlayer.name)}
          lastConfirmedAbility={deckManager.abilitiesEngine.getLastConfirmedAbility()}
          onClose={handleCloseCard}
          onRerollMinigame={revealedCard.minigamePrompt ? handleRerollMinigame : undefined}
          activePlayerInventory={activePlayerInventory}
          onOpenAbilitiesForPlayer={(name) => setAbilitiesModalPlayer(name)}
        />
      )}

      {/* Modal de Selección de 1 de 3 Jokers tras destapar Reyes 1 al 3 */}
      {!revealedCard && pendingJokerChoices.length > 0 && !stats.isGameOver && (
        <JokerChoiceModal
          choices={pendingJokerChoices}
          kingNumber={stats.kingsDrawn}
          activePlayer={activePlayer}
          onSelect={handleSelectJoker}
        />
      )}

      {/* Modal de Oferta de 1 de 3 Habilidades Personales tras destapar Carta ⚡ */}
      {!revealedCard && pendingAbilityOffer && !stats.isGameOver && (
        <AbilityOfferModal
          offer={pendingAbilityOffer}
          activePlayer={activePlayer}
          currentInventory={deckManager.abilitiesEngine.getInventory(pendingAbilityOffer.playerId)}
          onSelectAbility={handleResolveAbilityOffer}
          onSkip={() => handleResolveAbilityOffer(null)}
        />
      )}

      {/* Modal de Inventario y Activación de Habilidades Personales */}
      {abilitiesModalPlayer && (
        <PlayerAbilitiesModal
          playerName={abilitiesModalPlayer}
          inventory={deckManager.abilitiesEngine.getInventory(abilitiesModalPlayer)}
          players={players.length > 0 ? players : [activePlayer]}
          virtualEvent={revealedCard?.virtualEvent || null}
          onUseAbility={revealedCard?.virtualEvent ? handleUsePersonalAbility : undefined}
          onClose={() => setAbilitiesModalPlayer(null)}
        />
      )}

      {/* Modal de Consulta de Jokers Activos */}
      {showActiveJokersModal && (
        <ActiveJokersModal
          activeJokers={activeJokers}
          onClose={() => setShowActiveJokersModal(false)}
        />
      )}

      {/* Modal de Confirmación de Reinicio In-App (reemplaza window.confirm) */}
      {showResetConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setShowResetConfirm(false)}
        >
          <div
            className="w-full max-w-sm bg-[#161214] border-2 border-amber-500/50 rounded-3xl p-5 shadow-2xl text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="text-4xl block mb-2">🔄👑</span>
            <h3 className="font-display font-black text-lg text-white uppercase tracking-wide">
              ¿Reiniciar Cuarto Rey?
            </h3>
            <p className="text-xs text-stone-300 mt-2 leading-relaxed">
              Se rebarajarán las 52 cartas y las 8 cartas de Habilidad, se vaciará la Copa del Káiser y se limpiarán los Jokers y habilidades de esta partida.
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={handleResetGame}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:brightness-110 active:scale-95 text-white font-display font-black text-xs uppercase tracking-wider shadow-lg transition cursor-pointer"
              >
                Sí, reiniciar baraja y copa
              </button>
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="w-full py-2.5 px-4 rounded-xl bg-stone-900 hover:bg-stone-800 active:scale-95 text-stone-300 font-bold text-xs border border-stone-700/80 transition cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Clímax Épico del 4.º Rey (Paso 4) */}
      {showClimaxModal && (
        <FourthKingClimaxModal
          victimPlayer={victimPlayer || activePlayer}
          stats={stats}
          onResetGame={handleResetGame}
          onExit={onFinish}
        />
      )}

      {/* Modal de Tabla de Reglas (Cheat Sheet Unificada: Jokers + 13 Cartas) */}
      {showCheatSheet && (
        <ModalLayer className="brand-dialog-cover brand-legacy" label="Reglas de Cuarto Rey">
          <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setShowCheatSheet(false)}
        >
          <div
            className="w-full max-w-md bg-[#161214] border-2 border-amber-500/50 rounded-3xl p-5 shadow-2xl max-h-[85vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-800 pb-3 mb-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">📖</span>
                <h3 className="font-display font-black text-base text-amber-400">
                  Reglas del Cuarto Rey
                </h3>
              </div>
              <button
                onClick={() => setShowCheatSheet(false)}
                className="text-stone-400 hover:text-white font-bold p-1 rounded-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 pr-1">
              {/* Regla destacada de Jokers */}
              <div className="bg-purple-950/35 border border-purple-500/40 rounded-xl p-2.5 flex items-start gap-2.5 text-xs">
                <span className="text-2xl p-1 bg-purple-950/80 rounded-lg shrink-0">
                  {JOKER_RULE.icon}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <strong className="text-purple-200 font-black">
                      {JOKER_RULE.title}
                    </strong>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-200 font-semibold">
                      {JOKER_RULE.badge}
                    </span>
                  </div>
                  <p className="text-stone-300 mt-0.5 leading-snug">{JOKER_RULE.description}</p>
                </div>
              </div>

              {/* Regla destacada de Cartas de Habilidad (D-06) */}
              <div className="bg-cyan-950/35 border border-cyan-500/40 rounded-xl p-2.5 flex items-start gap-2.5 text-xs">
                <span className="text-2xl p-1 bg-cyan-950/80 rounded-lg shrink-0">
                  {ABILITY_CARD_RULE.icon}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <strong className="text-cyan-200 font-black">
                      {ABILITY_CARD_RULE.title}
                    </strong>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-200 font-semibold">
                      {ABILITY_CARD_RULE.badge}
                    </span>
                  </div>
                  <p className="text-stone-300 mt-0.5 leading-snug">
                    {ABILITY_CARD_RULE.description}
                  </p>
                </div>
              </div>

              {Object.values(CARD_RULES).map((r) => (
                <div
                  key={r.value}
                  className="bg-black/40 border border-stone-800/80 rounded-xl p-2.5 flex items-start gap-2.5 text-xs"
                >
                  <span className="text-2xl p-1 bg-stone-900 rounded-lg shrink-0">
                    {r.icon}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <strong className="text-amber-300 font-black">
                        {r.label}: {r.title}
                      </strong>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-stone-300 font-semibold">
                        {r.badge}
                      </span>
                      {MINIGAME_CARD_MAP[r.value] && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-semibold">
                          🎲 Con tarjetas
                        </span>
                      )}
                    </div>
                    <p className="text-stone-300 mt-0.5 leading-snug">{r.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => setShowCheatSheet(false)}
              className="mt-4 w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-black rounded-xl text-xs uppercase tracking-wider transition cursor-pointer"
            >
              Cerrar y Continuar Jugando
            </button>
          </div>
        </div>
        </ModalLayer>
      )}
    </div>
  );
}
