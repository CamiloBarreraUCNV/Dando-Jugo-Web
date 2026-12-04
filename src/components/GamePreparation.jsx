import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import roulette from '../../assets/frontend-references/Ruleta.png';
import king from '../../assets/frontend-references/Cuarto Rey.png';
import trivia from '../../assets/frontend-references/Trivia Bomba.png';
import horses from '../../assets/frontend-references/Carrera de Caballos.png';
import { OTHER_GAMES_CATALOG } from './OtherGamesScreen';
import { GAME_MODES } from '../utils/deckManager';
import { minimumPlayersForGame } from '../utils/gameLifecycle';

const visibleGames = [
  {
    screen: 'game', name: 'Ruleta', summary: 'Gira, descubre un desafío y comparte el turno.',
    objective: 'Resolver consignas al azar y pasarle el teléfono a la siguiente persona.',
    setup: 'Elige la intensidad de consumo antes de empezar. La mesa puede jugar con agua o acordar una alternativa sin bebida.',
    rules: ['La ruleta elige entre Trivia, Reto, Jugo y Minijuego.', 'Lee la carta en voz alta. Resuélvela o usa Pasar en la carta.', 'Entrega el teléfono a la siguiente persona.'],
    ending: 'Esta versión permite seguir jugando hasta que la mesa termine la partida desde el menú.',
  },
  {
    screen: 'cuarto_rey', name: 'Cuarto Rey', summary: 'Cada carta cambia la mesa. El cuarto rey cierra la partida.',
    objective: 'Resolver las reglas de la baraja hasta encontrar el cuarto rey.',
    setup: 'Usen el mazo y la copa virtual. Consulten la tabla de reglas desde el propio juego.',
    rules: ['Destapa una carta en tu turno y sigue su dinámica.', 'La copa avanza cuando aparece un rey. Después de resolver la carta, sigue la próxima persona.'],
    ending: 'El cuarto rey cierra la partida. La copa puede resolverse de forma simbólica.',
  },
  {
    screen: 'trivia_bomba', name: 'Trivia Bomba', summary: 'Responde y pasa el teléfono antes de que explote.',
    objective: 'Responder correctamente antes de que estalle la bomba.',
    setup: 'Pásenle el teléfono a la primera persona. Enciendan la mecha desde el juego cuando la mesa esté lista.',
    rules: ['Elige una respuesta. Si fallas, la misma persona recibe otra pregunta.', 'Si aciertas, pásale el teléfono a quien sigue. La mecha se detiene en el traspaso hasta que esa persona confirme.'],
    ending: 'Esta versión cierra la ronda cuando la bomba estalla y muestra quién tenía el teléfono. Desde ahí pueden jugar otra ronda.',
  },
  {
    screen: 'caballos', name: 'Carrera de Caballos', summary: 'Elige tu caballo y sigue la carrera carta a carta.',
    objective: 'Elegir un caballo y ver quién cruza primero la meta.',
    setup: 'En el juego, cada persona elige un caballo y registra su apuesta antes de largar. Acuerden cómo representarla sin alcohol si así lo prefieren.',
    rules: ['Las cartas hacen avanzar a los caballos según su palo.', 'Las cartas laterales de las vallas pueden hacer retroceder a un caballo.'],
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
        <p className="brief-participation">Participar es voluntario. Puedes pasar cualquier desafío y jugar con agua o una bebida sin alcohol.</p>
      </>}
    </div>
  );
}

export function GamePicker({ onSelect, onBack }) {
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

export function GameBrief({ game, mode, onModeChange, onStart, onBack, playerCount }) {
  const canStart = playerCount >= game.minimum;
  return (
    <main className="brand-panel brand-brief">
      <div className="brief-heading">
        <div><p className="brand-muted">Instrucciones</p><h2>{game.name}</h2></div>
        <GameArtwork screen={game.screen} />
      </div>
      <GameRules game={game} />
      {game.screen === 'game' && (
        <label className="brand-field">Intensidad de consumo
          <select value={mode} onChange={(event) => onModeChange(event.target.value)}>
            {GAME_MODES.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.tag}</option>)}
          </select>
          <small>Cambia las cantidades de sorbos que aparecen en las cartas.</small>
        </label>
      )}
      {!canStart && <p className="brand-muted">Necesitas al menos {game.minimum} personas. Vuelve a la selección para añadir jugadores.</p>}
      <div className="brand-button-row">
        <button type="button" className="brand-button" onClick={onBack}>Volver a juegos</button>
        <button type="button" className="brand-button brand-button-primary" disabled={!canStart} onClick={onStart}>Continuar <ArrowRight size={18} aria-hidden="true" /></button>
      </div>
    </main>
  );
}
