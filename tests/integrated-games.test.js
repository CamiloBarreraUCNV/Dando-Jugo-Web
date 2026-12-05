import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CaballosRaceManager, createDeck, createScaledRaceDeck } from '../src/utils/caballosData.js';
import { AbilitiesInventoryEngine } from '../src/utils/jokersAbilitiesEngine.js';
import {
  DEFAULT_ROULETTE_ROUNDS,
  GAME_PHASES,
  createInitialLifecycleState,
  gameLifecycleReducer,
  normalizeRouletteRounds,
} from '../src/utils/gameLifecycle.js';

test('recovers the classic race without extending its track or reshuffling', () => {
  const cards = createDeck();
  const hurdles = cards.slice(0, 6).map(({ id }, index) => ({
    step: index + 1, cardId: id, revealed: index === 0,
  }));
  const snapshot = {
    phase: 'racing',
    trackLength: 7,
    hurdlesCount: 6,
    positions: { corazones: 3, diamantes: 2, treboles: 2, picas: 1 },
    hurdles,
    raceDeck: cards.slice(7).map(({ id }) => id),
    discardPile: [cards[6].id],
  };
  const race = new CaballosRaceManager();
  assert.equal(race.restore(snapshot), true);
  const restored = race.serialize();
  for (const [key, value] of Object.entries(snapshot)) {
    assert.deepEqual(restored[key], value, key);
  }
});

test('retains a pending race joker and resolves it only once after recovery', () => {
  const race = new CaballosRaceManager({ hurdlesCount: 4 });
  race.setBet('ana', 'Ana', 'corazones', 2);
  race.startRace();
  race.positions = { corazones: 0, diamantes: 1, treboles: 1, picas: 1 };
  race.raceDeck.push(createScaledRaceDeck(5).find((card) => card.suit === 'corazones'));
  const event = race.drawNextCard(() => 0.25);
  assert.ok(event.jokerMilestoneTriggered);

  const restored = new CaballosRaceManager();
  restored.restore(race.serialize());
  const target = restored.pendingJokerTarget.id;
  assert.ok(restored.selectJoker(target));
  assert.ok(!restored.selectJoker(target));
  assert.equal(restored.activeJokers.length, 1);
  assert.equal(restored.withdrawPlayer('ana').endedByLowPlayers, true);
  assert.equal(restored.serialize().phase, 'finished');
});

test('a restored personal ability can be used once', () => {
  const inventory = new AbilitiesInventoryEngine();
  assert.equal(inventory.equipAbility('Ana', 'P01').ok, true);
  const restored = new AbilitiesInventoryEngine();
  restored.restore(inventory.serialize());

  const action = { playerId: 'Ana', abilityId: 'P01', event: { penalties: { Ana: 4 } } };
  const result = restored.useAbility(action);
  assert.equal(result.ok, true);
  assert.equal(result.event.penalties.Ana, 0);
  assert.equal(restored.useAbility(action).reason, 'not_owned');
});

test('advances Ruleta rounds across turns and completes at the configured round limit (4-10, default 6)', () => {
  assert.equal(DEFAULT_ROULETTE_ROUNDS, 6);
  assert.equal(normalizeRouletteRounds(3), 4);
  assert.equal(normalizeRouletteRounds(11), 10);
  assert.equal(normalizeRouletteRounds(undefined), 6);

  let state = createInitialLifecycleState({ screen: 'menu' });
  state = gameLifecycleReducer(state, {
    type: 'NAVIGATE_SCREEN',
    screen: 'game',
    rouletteTotalRounds: 4,
  });
  assert.equal(state.rouletteTotalRounds, 4);
  assert.equal(state.rouletteCurrentRound, 1);
  assert.equal(state.rouletteCompleted, false);

  const playersCount = 2;
  // 4 rondas * 2 jugadores = 8 turnos
  for (let turn = 1; turn <= 8; turn += 1) {
    if (turn === 3) {
      // Turno resuelto mediante Ruleta del Jugoso (penitencia directa)
      state = gameLifecycleReducer(state, { type: 'OPEN_PENALTY_DIRECT' });
      state = gameLifecycleReducer(state, {
        type: 'RESOLVE_PENALTY_AND_ADVANCE',
        sessionId: state.sessionId,
        turnId: state.turnId,
        playersCount,
      });
    } else {
      state = gameLifecycleReducer(state, { type: 'START_SPIN' });
      state = gameLifecycleReducer(state, {
        type: 'COMPLETE_SPIN_OPEN_CARD',
        sessionId: state.sessionId,
        card: { id: `c-${turn}`, categoriaJuego: 'reto' },
      });
      state = gameLifecycleReducer(state, {
        type: 'RESOLVE_CARD_AND_ADVANCE',
        sessionId: state.sessionId,
        turnId: state.turnId,
        playersCount,
      });
    }

    if (turn < 8) {
      assert.equal(state.rouletteCompleted, false, `turn ${turn} should not finish yet`);
      assert.equal(state.rouletteCurrentRound, Math.floor(turn / playersCount) + 1);
    }
  }

  assert.equal(state.rouletteCompleted, true);
  assert.equal(state.rouletteCurrentRound, 4);
  assert.equal(state.rouletteTotalTurnsCompleted, 8);

  // Bloquea nuevos giros tras completar la última ronda
  const afterSpin = gameLifecycleReducer(state, { type: 'START_SPIN' });
  assert.equal(afterSpin.phase, GAME_PHASES.READY);
});

test('PASS_TURN_BEFORE_SPIN advances turn and round without drawing a card and is blocked during spin or open card', () => {
  let state = createInitialLifecycleState({ screen: 'menu' });
  state = gameLifecycleReducer(state, {
    type: 'NAVIGATE_SCREEN',
    screen: 'game',
    rouletteTotalRounds: 4,
  });

  const firstTurnId = state.turnId;
  state = gameLifecycleReducer(state, {
    type: 'PASS_TURN_BEFORE_SPIN',
    sessionId: state.sessionId,
    turnId: firstTurnId,
    playersCount: 2,
  });
  assert.equal(state.phase, GAME_PHASES.READY);
  assert.equal(state.currentCard, null);
  assert.equal(state.currentPlayerIndex, 1);
  assert.equal(state.rouletteCurrentRound, 1);
  assert.equal(state.rouletteTurnsInRound, 1);

  // Doble toque con el turnId anterior no debe avanzar otra vez
  const duplicate = gameLifecycleReducer(state, {
    type: 'PASS_TURN_BEFORE_SPIN',
    sessionId: state.sessionId,
    turnId: firstTurnId,
    playersCount: 2,
  });
  assert.equal(duplicate.currentPlayerIndex, 1);
  assert.equal(duplicate.rouletteTurnsInRound, 1);

  // Segundo pase completa la ronda 1 y pasa a la ronda 2
  state = gameLifecycleReducer(state, {
    type: 'PASS_TURN_BEFORE_SPIN',
    sessionId: state.sessionId,
    turnId: state.turnId,
    playersCount: 2,
  });
  assert.equal(state.currentPlayerIndex, 0);
  assert.equal(state.rouletteCurrentRound, 2);
  assert.equal(state.rouletteTurnsInRound, 0);

  // Bloqueado mientras gira la ruleta
  const spinning = gameLifecycleReducer(state, { type: 'START_SPIN' });
  const passDuringSpin = gameLifecycleReducer(spinning, {
    type: 'PASS_TURN_BEFORE_SPIN',
    sessionId: spinning.sessionId,
    turnId: spinning.turnId,
    playersCount: 2,
  });
  assert.equal(passDuringSpin.phase, GAME_PHASES.SPINNING);
  assert.equal(passDuringSpin.currentPlayerIndex, 0);

  // Bloqueado cuando la carta ya está abierta
  const cardOpen = gameLifecycleReducer(spinning, {
    type: 'COMPLETE_SPIN_OPEN_CARD',
    sessionId: spinning.sessionId,
    card: { id: 'c-pass-check', categoriaJuego: 'reto' },
  });
  const passWithCard = gameLifecycleReducer(cardOpen, {
    type: 'PASS_TURN_BEFORE_SPIN',
    sessionId: cardOpen.sessionId,
    turnId: cardOpen.turnId,
    playersCount: 2,
  });
  assert.equal(passWithCard.phase, GAME_PHASES.CARD_OPEN);
  assert.equal(passWithCard.currentPlayerIndex, 0);
});
