import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Image, Play, Settings } from 'lucide-react';
import roulette from '../../assets/frontend-references/Ruleta.png';
import king from '../../assets/frontend-references/Cuarto Rey.png';
import kingPortrait from '../../assets/frontend-references/Cuarto Rey tota.png';
import trivia from '../../assets/frontend-references/Trivia Bomba.png';
import horses from '../../assets/frontend-references/Carrera de Caballos.png';
import { OTHER_GAMES_CATALOG } from './OtherGamesScreen';
import { GAME_MODES } from '../utils/deckManager';
import {
  DEFAULT_ROULETTE_ROUNDS,
  DEFAULT_TRIVIA_FUSE_CONFIG,
  MAX_ROULETTE_ROUNDS,
  MAX_TRIVIA_FUSE_SECONDS,
  MIN_ROULETTE_ROUNDS,
  MIN_TRIVIA_FUSE_SECONDS,
  TRIVIA_FUSE_PRESETS,
  minimumPlayersForGame,
  normalizeTriviaFuseConfig,
  resolveTriviaFuseBounds,
} from '../utils/gameLifecycle';

const ROULETTE_ROUND_OPTIONS = Array.from(
  { length: MAX_ROULETTE_ROUNDS - MIN_ROULETTE_ROUNDS + 1 },
  (_, index) => MIN_ROULETTE_ROUNDS + index,
);

const TRIVIA_FIXED_QUICK_SECONDS = [20, 30, 45, 60, 90, 120];
import { getAnimalAvatar } from '../utils/animalAvatars';

const visibleGames = [
  {
    screen: 'game', name: 'Ruleta', summary: 'Gira, descubre un desafío y comparte el turno.',
    objective: 'Resolver consignas al azar y pasarle el teléfono a la siguiente persona.',
    setup: 'Elige la intensidad de consumo y la cantidad de rondas (de 4 a 10) antes de empezar.',
    rules: ['En tu turno puedes girar la ruleta o elegir Pasar antes de girar para ceder tu turno sin sacar carta.', 'Si giras, lee la carta en voz alta y resuélvela. Si no quieres hacer ese reto específico, gira la Ruleta del Jugoso.', 'Entrega el teléfono a la siguiente persona según el orden de inscripción.'],
    ending: 'La partida termina al completar las rondas configuradas, o cuando la mesa decida cerrarla desde el menú.',
  },
  {
    screen: 'cuarto_rey', name: 'Cuarto Rey', summary: 'Cada carta cambia la mesa. El cuarto rey cierra la partida.',
    objective: 'Resolver las reglas de la baraja hasta encontrar el cuarto rey.',
    setup: 'Usen el mazo y la copa virtual. Consulten la tabla de reglas desde el propio juego.',
    rules: ['Destapa una carta en tu turno y sigue su dinámica.', 'Con cada uno de los tres primeros reyes avanza la copa y puedes elegir un joker para la mesa. Los jokers modifican los sorbos.', 'Las cartas de habilidad ofrecen poderes personales de un uso. Puedes equipar una opción o pasar.', 'Después de resolver la carta o la elección, sigue la próxima persona.'],
    ending: 'El cuarto rey cierra la partida. La copa puede resolverse de forma simbólica.',
  },
  {
    screen: 'trivia_bomba', name: 'Trivia Bomba', summary: 'Responde y pasa el teléfono antes de que explote.',
    objective: 'Responder correctamente antes de que estalle la bomba.',
    setup: 'Elige el tiempo de la mecha antes de empezar. Luego pásenle el teléfono a la primera persona y enciendan la mecha cuando la mesa esté lista.',
    rules: ['Elige una respuesta. Si fallas, la misma persona recibe otra pregunta.', 'Si aciertas, sumas al pozo y pasas el teléfono a quien sigue. La mecha se detiene hasta que esa persona confirme.'],
    ending: 'Esta versión cierra la ronda cuando la bomba estalla y muestra quién tenía el teléfono. Desde ahí pueden jugar otra ronda.',
  },
  {
    screen: 'caballos', name: 'Carrera de Caballos', summary: 'Elige tu caballo y sigue la carrera carta a carta.',
    objective: 'Elegir un caballo y ver quién cruza primero la meta.',
    setup: 'Antes de largar, elijan de 4 a 12 vallas. Cada persona elige un caballo y registra su apuesta, que puede ser simbólica.',
    rules: ['Las cartas hacen avanzar a los caballos según su palo. Cuando todos superan una valla, se revela su carta y puede retroceder un caballo.', 'Cuando todos los caballos alcanzan los hitos de la pista, la ruleta sortea un joker que modifica la carrera.', 'La mesa puede retirar participantes durante la carrera. Los ingresos se hacen antes de largar o en el siguiente recorrido.'],
    ending: 'La carrera termina cuando un caballo cruza la meta. El juego muestra el ganador y el resultado de las apuestas.',
  },
].map((game) => {
  const minimum = minimumPlayersForGame(game.screen);
  return { ...game, minimum, players: minimum === 1 ? '1 o más jugadores' : '2 o más jugadores' };
});

// Existing saves can still display their rules even when a game is outside the selector.
export const games = [
  ...visibleGames,
  { screen: 'freemode', name: 'A la Carta', rules: ['Elige un mazo y resuelve o pasa la carta.'] },
  { ...OTHER_GAMES_CATALOG.find((game) => game.id === 'verdad-reto'), screen: 'verdad_reto' },
  { ...OTHER_GAMES_CATALOG.find((game) => game.id === 'apuestas-mayor-menor'), screen: 'apuestas' },
];

const gameArtwork = { game: roulette, cuarto_rey: king, trivia_bomba: trivia, caballos: horses };

function GameArtwork({ screen }) {
  return <span className="picker-art"><img src={gameArtwork[screen]} alt="" /></span>;
}

export function GameRules({ game }) {
  return (
    <div className="brand-rules">
      {game.objective ? (
        <>
          <dl className="brief-facts">
            <div><dt>Objetivo</dt><dd>{game.objective}</dd></div>
            <div><dt>Jugadores</dt><dd>{game.players}</dd></div>
            <div><dt>Preparación</dt><dd>{game.setup}</dd></div>
          </dl>
          <h3>Cómo se juega</h3>
        </>
      ) : game.description && <p>{game.description}</p>}
      <ol>{game.rules.map((rule) => <li key={rule}>{rule}</li>)}</ol>
      {game.ending && <>
        <h3>Finalización</h3>
        <p>{game.ending}</p>
        <p className="brief-participation">Participar es voluntario. Pueden omitir cualquier desafío o consecuencia y jugar con agua, otra bebida sin alcohol o de forma simbólica.</p>
      </>}
    </div>
  );
}

export function GamePicker({ focusGame, onSelect, onBack }) {
  const lastGameButton = useRef(null);
  useEffect(() => {
    lastGameButton.current?.focus();
  }, [focusGame]);

  return (
    <main className="brand-panel brand-picker" aria-labelledby="picker-title">
      <div className="picker-stage">
        <div className="picker-intro">
          <h2 id="picker-title">¿A qué le damos hoy?</h2>
          <p>Elige tu juego y que empiece el carrete.</p>
        </div>
        <div className="brand-game-grid">
          {visibleGames.map((game) => (
            <div className="picker-card-entry" data-game={game.screen} key={game.screen}>
              <button type="button" className="brand-game-option" onClick={() => onSelect(game)}
                ref={focusGame === game.screen ? lastGameButton : undefined}
                aria-labelledby={`picker-name-${game.screen}`} aria-describedby={`picker-summary-${game.screen}`}>
                <GameArtwork screen={game.screen} />
                <span className="picker-card-copy">
                  <strong id={`picker-name-${game.screen}`}>{game.name}</strong>
                  <span id={`picker-summary-${game.screen}`}>{game.summary}</span>
                </span>
              </button>
            </div>
          ))}
        </div>
      </div>
      <div className="picker-actions">
        <button type="button" className="brand-button picker-back" onClick={onBack}>
          <ArrowLeft size={18} aria-hidden="true" /> Volver a jugadores
        </button>
      </div>
    </main>
  );
}

function PreparationHeading({ game, description }) {
  const heading = useRef(null);
  useEffect(() => {
    heading.current.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, []);

  return (
    <header className="preparation-heading">
      <h2 id="preparation-title" ref={heading} tabIndex={-1}>{game.name}</h2>
      <p className="brand-muted">{description}</p>
    </header>
  );
}

function KingArtwork() {
  const [showPortrait, setShowPortrait] = useState(false);
  const [portraitReady, setPortraitReady] = useState(false);

  return (
    <div className="king-artwork" data-ready={portraitReady} data-portrait={showPortrait}>
      <div className="preparation-image">
        <img className="king-artwork-original" src={king} alt="" />
        <img className="king-artwork-portrait" src={kingPortrait} alt="" onLoad={() => setPortraitReady(true)} />
      </div>
      <button type="button" className="brand-button king-artwork-toggle" aria-pressed={showPortrait}
        disabled={!portraitReady} onClick={() => setShowPortrait((visible) => !visible)}>
        <Image size={16} aria-hidden="true" /> Ilustración alternativa
      </button>
    </div>
  );
}

export function GameBrief({ game, onConfigure, onBack }) {
  return (
    <main className="brand-panel game-preparation game-instructions" aria-labelledby="preparation-title">
      <div className="preparation-copy">
        <PreparationHeading game={game} description={game.summary} />
        <div className="preparation-card"><GameRules game={game} /></div>
      </div>
      <div className="preparation-art">
        {game.screen === 'cuarto_rey' ? <KingArtwork /> : (
          <div className="preparation-image"><img src={gameArtwork[game.screen]} alt="" /></div>
        )}
      </div>
      <button type="button" className="brand-button preparation-back" onClick={onBack}>
        <ArrowLeft size={18} aria-hidden="true" /> Volver a juegos
      </button>
      <button type="button" className="brand-button brand-button-primary preparation-next" onClick={onConfigure}>
        <Settings size={18} aria-hidden="true" /> Configurar partida
      </button>
    </main>
  );
}

const startDetails = {
  cuarto_rey: 'La mesa está lista. Por ahora, este juego utiliza sus reglas predeterminadas.',
  trivia_bomba: 'La ronda comienza cuando la primera persona enciende la mecha desde el juego.',
  caballos: 'Al empezar, entrarás a la Casa de Apuestas. Allí eligen de 4 a 12 vallas y cada persona registra su caballo y su apuesta antes de largar.',
};

export function GameConfiguration({
  game,
  mode,
  onModeChange,
  rouletteRounds = DEFAULT_ROULETTE_ROUNDS,
  onRouletteRoundsChange,
  triviaFuse = DEFAULT_TRIVIA_FUSE_CONFIG,
  onTriviaFuseChange,
  onStart,
  onBack,
  players,
}) {
  const canStart = players.length >= game.minimum;
  const playerCount = players.length === 1 ? '1 persona' : `${players.length} personas`;
  const totalRouletteTurns = players.length > 0 ? rouletteRounds * players.length : null;
  const normalizedTriviaFuse = normalizeTriviaFuseConfig(triviaFuse);
  const resolvedTriviaFuse = resolveTriviaFuseBounds(normalizedTriviaFuse);
  const hasSettingsForm = game.screen === 'game' || game.screen === 'trivia_bomba';

  return (
    <main className="brand-panel game-preparation game-configuration" aria-labelledby="preparation-title">
      <div className="preparation-copy">
        <PreparationHeading game={game} description="Prepara la partida" />
        <section className="preparation-card" aria-labelledby="preparation-options">
          <h3 id="preparation-options">{hasSettingsForm ? 'Ajustes de partida' : 'Antes de empezar'}</h3>
          {game.screen === 'game' ? (
            <div className="preparation-fields">
              <label className="brand-field">Intensidad de consumo
                <select value={mode} onChange={(event) => onModeChange(event.target.value)}>
                  {GAME_MODES.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.tag}</option>)}
                </select>
                <small>Cambia las cantidades de sorbos que aparecen en las cartas.</small>
              </label>
              <fieldset className="brand-field roulette-rounds-field">
                <legend>Cantidad de rondas</legend>
                <div className="roulette-rounds-options" role="group" aria-label="Seleccionar cantidad de rondas">
                  {ROULETTE_ROUND_OPTIONS.map((count) => {
                    const selected = rouletteRounds === count;
                    return (
                      <button
                        key={count}
                        type="button"
                        className="roulette-round-option"
                        aria-pressed={selected}
                        onClick={() => onRouletteRoundsChange?.(count)}
                      >
                        {count}
                      </button>
                    );
                  })}
                </div>
                <small>
                  {rouletteRounds} rondas{rouletteRounds === DEFAULT_ROULETTE_ROUNDS ? ' (predeterminado)' : ''}
                  {totalRouletteTurns ? ` · ${totalRouletteTurns} turnos en total` : ''}.
                  {' '}Cada ronda completa una vuelta por toda la mesa.
                </small>
              </fieldset>
            </div>
          ) : game.screen === 'trivia_bomba' ? (
            <div className="preparation-fields">
              <fieldset className="brand-field trivia-fuse-field">
                <legend>Tiempo de la mecha</legend>
                <div className="trivia-fuse-presets" role="group" aria-label="Seleccionar duración de la mecha">
                  {TRIVIA_FUSE_PRESETS.map((preset) => {
                    const selected = normalizedTriviaFuse.preset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        className="trivia-fuse-option"
                        aria-pressed={selected}
                        onClick={() => onTriviaFuseChange?.({ ...normalizedTriviaFuse, preset: preset.id })}
                      >
                        <strong>{preset.label}</strong>
                        <span>{preset.id === 'personalizado' ? `${normalizedTriviaFuse.seconds} s` : preset.rangeLabel}</span>
                      </button>
                    );
                  })}
                </div>

                {normalizedTriviaFuse.preset === 'personalizado' && (
                  <div className="trivia-fuse-custom">
                    <div className="trivia-fuse-slider-header">
                      <label htmlFor="trivia-fuse-seconds">Duración exacta</label>
                      <strong>{normalizedTriviaFuse.seconds} segundos</strong>
                    </div>
                    <input
                      id="trivia-fuse-seconds"
                      type="range"
                      min={MIN_TRIVIA_FUSE_SECONDS}
                      max={MAX_TRIVIA_FUSE_SECONDS}
                      step={5}
                      value={normalizedTriviaFuse.seconds}
                      onChange={(event) =>
                        onTriviaFuseChange?.({
                          ...normalizedTriviaFuse,
                          preset: 'personalizado',
                          seconds: Number(event.target.value),
                        })
                      }
                    />
                    <div className="trivia-fuse-quick-picks" role="group" aria-label="Tiempos rápidos de mecha">
                      {TRIVIA_FIXED_QUICK_SECONDS.map((secs) => (
                        <button
                          key={secs}
                          type="button"
                          className="roulette-round-option trivia-fuse-quick"
                          aria-pressed={normalizedTriviaFuse.seconds === secs}
                          onClick={() =>
                            onTriviaFuseChange?.({
                              ...normalizedTriviaFuse,
                              preset: 'personalizado',
                              seconds: secs,
                            })
                          }
                        >
                          {secs}s
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <small>
                  {resolvedTriviaFuse.isFixed
                    ? `Mecha fija de ${resolvedTriviaFuse.label}. El reloj sigue siendo secreto durante la partida.`
                    : `Mecha aleatoria secreta de ${resolvedTriviaFuse.label}${normalizedTriviaFuse.preset === 'normal' ? ' (predeterminado)' : ''}.`}
                  {' '}La ronda comienza cuando la primera persona enciende la mecha.
                </small>
              </fieldset>
            </div>
          ) : (
            <p className="brand-muted">
              {game.screen === 'cuarto_rey' && !canStart ? 'Este juego utiliza sus reglas predeterminadas.' : startDetails[game.screen]}
            </p>
          )}
        </section>
      </div>
      <section className="preparation-card preparation-roster" aria-labelledby="preparation-roster-title">
        <h3 id="preparation-roster-title">Tu mesa</h3>
        <p className="brand-muted">{playerCount} · {game.players}</p>
        {players.length > 0 && (
          <ul>
            {players.map((player) => (
              <li key={player.id}>
                <img src={getAnimalAvatar(player.animal).image} alt="" width="28" height="28" />
                <span>{player.name}</span>
              </li>
            ))}
          </ul>
        )}
        {!canStart && (
          <p id="preparation-validation" role="status">
            Necesitas al menos {game.minimum} personas para empezar. Vuelve al selector y elige «Volver a jugadores» para completar la mesa.
          </p>
        )}
      </section>
      <button type="button" className="brand-button preparation-back" onClick={onBack}>
        <ArrowLeft size={18} aria-hidden="true" /> Volver a instrucciones
      </button>
      <button type="button" className="brand-button brand-button-primary preparation-next" disabled={!canStart}
        onClick={onStart}>
        <Play size={18} aria-hidden="true" /> Empezar partida
      </button>
    </main>
  );
}
