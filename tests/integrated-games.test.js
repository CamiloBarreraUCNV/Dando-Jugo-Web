import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CaballosRaceManager, createDeck, createScaledRaceDeck } from '../src/utils/caballosData.js';
import { AbilitiesInventoryEngine } from '../src/utils/jokersAbilitiesEngine.js';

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
