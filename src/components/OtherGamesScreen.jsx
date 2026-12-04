import React, { useState } from 'react';
import { soundManager } from '../utils/soundEffects';

export const OTHER_GAMES_CATALOG = [
  {
    id: 'cuarto-rey',
    name: 'Cuarto Rey (Copa del Kaiser)',
    icon: '👑',
    category: 'Cartas',
    players: '2+ Jugadores',
    description:
      'Se coloca un vaso grande al centro. Cada carta de la baraja tiene una regla o dinámica. Cuando sale un Rey (Kaiser), debes verter un tercio de tu vaso al centro. ¡Quien saque el 4to Rey debe tomarse el vaso completo!',
    materials: 'Jugable 100% en la app (o con 1 baraja física y 1 vaso central).',
    rules: [
      'As: Cascada (todos beben en orden hasta que el de su izquierda pare).',
      '2 al 6: Reglas de sorbos numéricos (repartes o tomas según el número).',
      '7: Cultura Chupística exprés sobre la marcha.',
      '8: Compañero de trago (cada vez que tú tomes, tu compañero toma).',
      '9: Rima instantánea (el que repita o se quede en blanco, toma).',
      '10: Yo Nunca Nunca con los dedos de la mano.',
      'Jota (J): Nueva regla para toda la mesa (ej: no señalar con el dedo).',
      'Reina (Q): Preguntón (a quien le respondas una pregunta, bebe).',
      'Rey (K): Kaiser. Llena 1/3 del vaso central. El 4to Rey se lo toma al seco.',
    ],
  },
  {
    id: 'trivia-bomba',
    name: 'Trivia Bomba',
    icon: '💣',
    category: 'Competitivo',
    players: '2+ Jugadores',
    description:
      'La Papa Caliente definitiva. Responde preguntas de trivia contrarreloj con un temporizador invisible de 45 a 80 segundos. Cada acierto suma +1 sorbo al pozo y te da derecho a pasar el teléfono. Si te equivocas, no hay spoilers: ¡debes responder otra de inmediato! Quien tenga el teléfono al estallar la bomba, ¡se bebe todo el pozo!',
    materials: 'Jugable 100% en la app (con 100 preguntas curadas, mecha reactiva y temporizador secreto).',
    rules: [
      'Reloj Invisible: La bomba tiene un temporizador secreto aleatorio de 45 a 80 segundos.',
      'Si aciertas: El pozo suma +1 sorbo y debes pasar el teléfono inmediatamente al siguiente jugador.',
      'Si fallas (Sin Spoilers): Borde rojo durante 1 segundo y nueva pregunta inmediata. ¡No puedes pasar el teléfono hasta acertar!',
      'Tic-Tac en Crescendo: La mecha y el sonido de la bomba se aceleran en 4 fases de tensión.',
      'Detonación 💥: Quien tenga el teléfono en las manos al sonar la explosión se bebe todos los sorbos del pozo acumulado.',
    ],
  },
  {
    id: 'caballos',
    name: 'Carrera de Caballos',
    icon: '🏇',
    category: 'Apuestas',
    players: '2+ Jugadores',
    description:
      '4 caballos con 4 colores distintos (Rojo, Oro, Esmeralda y Zafiro) compiten por la gloria. Apuesta sorbos o el vaso al seco, supera las vallas y regala sorbos en cada avance.',
    materials: 'Jugable 100% en la app (con baraja virtual, 6 vallas y apuestas).',
    rules: [
      'Ronda de Apuestas: Cada jugador elige su caballo y define sus sorbos apostados (o activa ¡Al Seco!).',
      'Avance y Regalo: Cuando un caballo avanza, quienes apostaron por él regalan sorbos a la mesa (comienza en 1 sorbo).',
      'Tropiezo en Vallas: Cuando los 4 caballos cruzan un tramo, se revela la carta lateral: ese caballo retrocede 1 casilla y el valor de sorbos a regalar sube en +1.',
      'Meta Final: Quien apostó al caballo ganador regala el DOBLE (o manda 2 vasos al seco); los perdedores beben su apuesta (o el vaso completo al seco).',
    ],
  },
  {
    id: 'apuestas-mayor-menor',
    name: 'Juego de las Apuestas (Mayor o Menor)',
    icon: '📈',
    category: 'Cartas',
    players: '2+ Jugadores',
    description:
      'Casino Speakeasy en vivo. Predice si la carta siguiente será Mayor, Menor o el Jackpot de Mismo Número con probabilidades teóricas anti-conteo. Acierta para regalar sorbos y engordar el pozo, o plántate y pásale la bomba caliente al siguiente.',
    materials: 'Jugable 100% en la app (con probabilidades en vivo, pozo acumulativo y baraja inglesa).',
    rules: [
      'Jerarquía: As (A) vale 1 (la carta más baja) y Rey (K) vale 13 (la más alta).',
      'Probabilidades Teóricas Anti-Trampas: Se calculan sobre las 52 cartas del mazo completo para evitar conteos.',
      'Sorbos según Riesgo: A menor probabilidad de la opción acertada, más sorbos regalas a la mesa (hasta 8 sorbos).',
      'Fallo en Rojo Carmesí: Si te equivocas, la mesa arde en rojo y debes beberte todos los sorbos del pozo acumulado.',
      'Carta Gemela Imprevista: Si sale el mismo valor sin haberlo predicho, el pozo se duplica y se recomienda tomarlo al seco.',
      'Plantarme y Pasar Pozo: Al acertar al menos 1 vez, puedes plantarte y transferirle el pozo caliente al siguiente jugador.',
    ],
  },
  {
    id: 'verdad-reto',
    name: 'Verdad o Reto (La Mesa Caliente)',
    icon: '🌶️',
    category: 'Grupal',
    players: '2+ Jugadores',
    description:
      'El clásico juego de fiesta llevado al extremo con 300 cartas interactivas y 3 niveles de intensidad. Elige entre confesar tus secretos más íntimos o realizar penitencias y pruebas de valor.',
    materials: 'Jugable 100% en la app (300 cartas con 3 niveles de intensidad).',
    rules: [
      'El jugador en turno debe elegir obligatoriamente "Verdad" (😇), "Reto" (😈) o "Al Azar" (🎲).',
      'Regla Anti-Arrugue: No se puede elegir "Verdad" más de 2 veces consecutivas por turno.',
      'Resolución de mesa: Al resolver la carta, la mesa valida si "¡Cumplió! ✅" o "¡Arrugó! 🐔" pagando los sorbos de penitencia.',
      '3 Niveles de Intensidad: Previa Entre Amigos (2 sorbos), Picante 18+ (3 sorbos) y Extremo Jugo (4 sorbos).',
    ],
  },
];

const CATEGORIES = ['Todos', ...new Set(OTHER_GAMES_CATALOG.map((g) => g.category))];
const CATEGORY_MARKS = {
  Cartas: 'cards',
  Competitivo: 'competitive',
  Apuestas: 'bets',
  Grupal: 'group',
};

function CategoryMark({ category }) {
  const mark = CATEGORY_MARKS[category];
  return mark && <span aria-hidden="true" className="catalog-category-mark" data-mark={mark} />;
}

export default function OtherGamesScreen({
  onBack,
  onOpenSettings,
  onPlayCuartoRey,
  onPlayVerdadReto,
  onPlayCaballos,
  onPlayApuestas,
  onPlayBomba,
}) {
  const playActions = {
    'cuarto-rey': [onPlayCuartoRey, 'Jugar Cuarto Rey'],
    'trivia-bomba': [onPlayBomba, 'Jugar Trivia Bomba'],
    caballos: [onPlayCaballos, 'Jugar Carrera de Caballos'],
    'apuestas-mayor-menor': [onPlayApuestas, 'Jugar Apuestas'],
    'verdad-reto': [onPlayVerdadReto, 'Jugar Verdad o Reto'],
  };
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [expandedGameId, setExpandedGameId] = useState(null);

  const filteredGames =
    selectedCategory === 'Todos'
      ? OTHER_GAMES_CATALOG
      : OTHER_GAMES_CATALOG.filter((g) => g.category === selectedCategory);

  const handleToggleExpand = (gameId) => {
    soundManager.playTick(600);
    setExpandedGameId((prev) => (prev === gameId ? null : gameId));
  };

  return (
    <div className="catalog h-dvh max-h-dvh flex flex-col items-center px-4 pt-safe pb-safe max-w-5xl mx-auto w-full">
      <header className="catalog-divider w-full grid grid-cols-[auto_1fr_auto] items-start gap-2 py-2 border-b shrink-0">
        <button type="button" onClick={onBack} className="catalog-control min-h-11 px-2.5 rounded-xl text-xs font-bold">
          <span aria-hidden="true">← </span>Menú
        </button>
        <div className="py-1 text-center min-w-0">
          <h2 className="catalog-title font-display font-black text-lg leading-tight">Otros Juegos de Carrete</h2>
          <p className="catalog-muted text-xs mt-0.5">Modos alternativos para tu mesa</p>
        </div>
        {onOpenSettings && (
          <button type="button" onClick={onOpenSettings} className="catalog-control min-w-11 min-h-11 rounded-xl grid place-items-center" aria-label="Opciones">
            <svg aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18" viewBox="0 0 24 24">
              <path d="M4 7h16M4 17h16" />
              <circle cx="8" cy="7" r="2" fill="var(--surface-control)" />
              <circle cx="16" cy="17" r="2" fill="var(--surface-control)" />
            </svg>
          </button>
        )}
      </header>

      <div className="w-full py-2 shrink-0 flex flex-wrap items-center gap-1.5" aria-label="Categorías de juegos" role="group">
        {CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            aria-pressed={selectedCategory === category}
            onClick={() => {
              soundManager.playTick(750);
              setSelectedCategory(category);
            }}
            className="catalog-control min-h-10 px-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
          >
            <CategoryMark category={category} />
            {category}
          </button>
        ))}
      </div>

      <main className="w-full flex-1 min-h-0 overflow-y-auto custom-scrollbar my-1 pe-1">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredGames.map((game) => {
            const isExpanded = expandedGameId === game.id;
            const [onPlay, playLabel] = playActions[game.id];
            return (
              <article key={game.id} className="catalog-card rounded-2xl p-3 sm:p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-start gap-2.5 mb-2">
                    <span aria-hidden="true" className="catalog-inset size-11 grid place-items-center text-2xl rounded-xl shrink-0">
                      {game.icon}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-pretty break-words font-display font-black text-base leading-tight">{game.name}</h3>
                      <div className="flex items-center gap-x-2 gap-y-1 flex-wrap mt-1">
                        <span className="catalog-label text-xs font-bold rounded-md px-2 py-0.5 inline-flex items-center gap-1.5" data-category={CATEGORY_MARKS[game.category]}>
                          <CategoryMark category={game.category} />
                          {game.category}
                        </span>
                        <span className="catalog-muted text-xs font-medium">{game.players}</span>
                      </div>
                    </div>
                  </div>
                  <p className="catalog-muted text-sm leading-relaxed">{game.description}</p>

                  {isExpanded && (
                    <div id={`rules-${game.id}`} className="catalog-inset mt-3 rounded-xl p-3 text-sm space-y-2.5">
                      <div>
                        <strong>Lo que necesitas</strong>
                        <p className="catalog-muted">{game.materials}</p>
                      </div>
                      <div>
                        <strong>Reglas e instrucciones</strong>
                        <ul className="catalog-muted mt-1 space-y-1 list-disc ps-5">
                          {game.rules.map((rule) => (
                            <li key={rule}>{rule}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>

                <div className="catalog-divider mt-3 pt-2.5 border-t flex items-center gap-2 flex-wrap">
                  {onPlay && (
                    <button type="button" onClick={onPlay} className="catalog-play min-h-11 px-3 rounded-xl text-sm font-black">
                      {playLabel}
                    </button>
                  )}
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={isExpanded ? `rules-${game.id}` : undefined}
                    onClick={() => handleToggleExpand(game.id)}
                    className="catalog-control min-h-11 px-3 rounded-xl text-sm font-bold"
                  >
                    {isExpanded ? 'Ocultar reglas' : 'Ver reglas'}
                  </button>
                  <span className="catalog-assist-note w-full text-xs font-bold">
                    <span aria-hidden="true">✓ </span>Disponible para jugar en la app
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </main>

      <footer className="catalog-divider catalog-muted w-full py-2 flex flex-wrap items-center justify-between gap-x-3 border-t shrink-0 text-xs">
        <span>Mostrando <strong>{filteredGames.length}</strong> juegos</span>
        <button type="button" onClick={onBack} className="catalog-title min-h-10 font-bold underline underline-offset-2">
          Volver al Menú Principal
        </button>
      </footer>
    </div>
  );
}
