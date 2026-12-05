import assert from 'node:assert/strict';
import { test, beforeEach } from 'node:test';
import { loadTableState, saveTableState, TABLE_STORAGE_KEY, LEGACY_KEYS, resetMemoryStoreForTests } from '../src/utils/sessionStorage.js';
import { loadSessionState, saveSessionState } from '../src/utils/sessionStorage.js';

import { contrastRatio, resolvePalette } from '../src/utils/palette.js';
import { resolveTriviaFuseBounds } from '../src/utils/gameLifecycle.js';

let storage;
beforeEach(() => {
  resetMemoryStoreForTests();
  storage = new Map();
  globalThis.window = {
    localStorage: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, String(value)),
    },
  };
});

test('strips legacy gender and round-trips roster without gender', () => {
  const players = [
    { id: 'first', name: 'Ana', animal: 'gato', gender: 'mujer' },
    { id: 'second', name: 'Beto', animal: 'oso' },
  ];
  saveTableState({ players });
  assert.deepEqual(loadTableState().players, [
    { id: 'first', name: 'Ana', animal: 'gato' },
    { id: 'second', name: 'Beto', animal: 'oso' },
  ]);
});

test('recovers a saved solo race while preserving the two-player minimum for the reel', () => {
  const players = [{ id: 'first', name: 'Ana', animal: 'gato' }];
  saveSessionState({ screen: 'menu', lastGameScreen: 'caballos' });
  assert.equal(loadSessionState(players).status, 'ok');
  saveSessionState({ screen: 'menu', lastGameScreen: 'game' });
  assert.equal(loadSessionState(players).status, 'incompatible');
});

for (const theme of ['light', 'light-2', 'dark', 'dark-2']) {
  test(`persists ${theme} and enhanced color cues together`, () => {
    saveTableState({ preferences: { theme, colorAssist: true, volume: 0.45 } });
    assert.equal(loadTableState().preferences.theme, theme);
    assert.equal(loadTableState().preferences.colorAssist, true);
    assert.equal(loadTableState().preferences.volume, 0.45);
    assert.equal(storage.get(LEGACY_KEYS.theme), theme.startsWith('light') ? 'light' : 'dark');
  });
}

test('keeps existing clear/dark selections and defaults invalid color cues to off', () => {
  storage.set(LEGACY_KEYS.theme, 'light');
  assert.equal(loadTableState().preferences.theme, 'light');
  assert.equal(loadTableState().preferences.colorAssist, false);
  storage.set(TABLE_STORAGE_KEY, JSON.stringify({ preferences: { theme: 'invalid', colorAssist: 'true' } }));
  assert.equal(loadTableState().preferences.theme, 'dark');
  assert.equal(loadTableState().preferences.colorAssist, false);
});

test('persists valid palette overrides independently of theme and color assistance', () => {
  saveTableState({
    preferences: {
      theme: 'dark-2',
      colorAssist: true,
      paletteEnabled: true,
      palette: { primary: '#Aa342F', surface: '#214567', text: 'invalid', extra: '#111111' },
    },
  });
  const preferences = loadTableState().preferences;
  assert.equal(preferences.theme, 'dark-2');
  assert.equal(preferences.colorAssist, true);
  assert.equal(preferences.paletteEnabled, true);
  assert.deepEqual(preferences.palette, { primary: '#aa342f', surface: '#214567' });
  saveTableState({ preferences: { ...preferences, paletteEnabled: false } });
  assert.equal(loadTableState().preferences.paletteEnabled, false);
  assert.deepEqual(loadTableState().preferences.palette, preferences.palette);
});

test('malformed palette settings fall back to the selected theme', () => {
  storage.set(TABLE_STORAGE_KEY, JSON.stringify({
    preferences: { theme: 'light-2', paletteEnabled: 'true', palette: { background: 'red; color: red' } },
  }));
  const preferences = loadTableState().preferences;
  assert.equal(preferences.theme, 'light-2');
  assert.equal(preferences.paletteEnabled, false);
  assert.deepEqual(preferences.palette, {});
});

test('derives readable text for opposing backgrounds and bright action colors', () => {
  const { tokens, textAdjusted, accentAdjusted } = resolvePalette({
    background: '#ffffff', surface: '#181320', text: '#909090',
    primary: '#ff9b54', secondary: '#181320',
  });
  assert.equal(textAdjusted, true);
  assert.equal(accentAdjusted, true);
  for (const [foreground, background] of [
    ['--text-primary', '--surface-dialog'],
    ['--text-primary', '--surface-control'],
    ['--text-muted', '--surface-hover'],
    ['--palette-canvas-text', '--surface-canvas'],
    ['--palette-canvas-accent', '--surface-canvas'],
    ['--accent-text', '--surface-dialog'],
    ['--accent-text', '--surface-hover'],
    ['--accent-ink', '--accent-fill'],
    ['--accent-ink', '--accent-hover'],
  ]) {
    assert.ok(contrastRatio(tokens[foreground], tokens[background]) >= 4.5,
      `${foreground} on ${background} must retain 4.5:1 contrast`);
  }
});

test('persists rouletteRounds within 4-10, defaulting to 6 and clamping out-of-range values', () => {
  assert.equal(loadTableState().preferences.rouletteRounds, 6);

  saveTableState({ preferences: { rouletteRounds: 8 } });
  assert.equal(loadTableState().preferences.rouletteRounds, 8);

  saveTableState({ preferences: { rouletteRounds: 2 } });
  assert.equal(loadTableState().preferences.rouletteRounds, 4);

  saveTableState({ preferences: { rouletteRounds: 15 } });
  assert.equal(loadTableState().preferences.rouletteRounds, 10);

  storage.set(TABLE_STORAGE_KEY, JSON.stringify({ preferences: { rouletteRounds: 'invalid' } }));
  assert.equal(loadTableState().preferences.rouletteRounds, 6);
});

test('persists and restores rouletteProgress in session while tolerating legacy saves without it', () => {
  const players = [
    { id: 'p1', name: 'Ana', animal: 'gato' },
    { id: 'p2', name: 'Beto', animal: 'oso' },
  ];
  saveSessionState({
    screen: 'game',
    lastGameScreen: 'game',
    rouletteProgress: { totalRounds: 9, currentRound: 3, turnsInRound: 1, totalTurnsCompleted: 5 },
  });
  const loaded = loadSessionState(players);
  assert.equal(loaded.status, 'ok');
  assert.deepEqual(loaded.session.rouletteProgress, {
    totalRounds: 9,
    currentRound: 3,
    turnsInRound: 1,
    totalTurnsCompleted: 5,
  });

  saveSessionState({ screen: 'game', lastGameScreen: 'game', rouletteProgress: null });
  const legacyLoaded = loadSessionState(players);
  assert.equal(legacyLoaded.status, 'ok');
  assert.equal(legacyLoaded.session.rouletteProgress, null);
});

test('persists and clamps triviaFuse presets and custom seconds (15-180s, default classic 45-80s)', () => {
  const initialFuse = loadTableState().preferences.triviaFuse;
  assert.deepEqual(initialFuse, { preset: 'normal', seconds: 60 });
  assert.deepEqual(resolveTriviaFuseBounds(initialFuse), {
    preset: 'normal',
    minDuration: 45,
    maxDuration: 80,
    isFixed: false,
    label: '45 a 80 segundos',
  });

  saveTableState({ preferences: { triviaFuse: { preset: 'corta', seconds: 30 } } });
  assert.equal(loadTableState().preferences.triviaFuse.preset, 'corta');
  assert.equal(resolveTriviaFuseBounds(loadTableState().preferences.triviaFuse).minDuration, 25);
  assert.equal(resolveTriviaFuseBounds(loadTableState().preferences.triviaFuse).maxDuration, 45);

  saveTableState({ preferences: { triviaFuse: { preset: 'personalizado', seconds: 5 } } });
  assert.deepEqual(loadTableState().preferences.triviaFuse, { preset: 'personalizado', seconds: 15 });
  assert.deepEqual(resolveTriviaFuseBounds(loadTableState().preferences.triviaFuse), {
    preset: 'personalizado',
    minDuration: 15,
    maxDuration: 15,
    isFixed: true,
    label: '15 segundos',
  });

  saveTableState({ preferences: { triviaFuse: { preset: 'personalizado', seconds: 999 } } });
  assert.deepEqual(loadTableState().preferences.triviaFuse, { preset: 'personalizado', seconds: 180 });

  storage.set(TABLE_STORAGE_KEY, JSON.stringify({ preferences: { triviaFuse: { preset: 'desconocido', seconds: 'abc' } } }));
  assert.deepEqual(loadTableState().preferences.triviaFuse, { preset: 'normal', seconds: 60 });
});
