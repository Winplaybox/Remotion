import test from 'node:test';
import assert from 'node:assert/strict';
import { computeLevelFromXp, DEFAULT_SAVE, xpForLevel, YTPlayablesAdapter } from '../src/sdk/ytPlayables.ts';
import { getCityById, WORLD_CITIES } from '../src/data/worldCities.ts';
import { getVehicleById, PLAYER_VEHICLES, UPGRADE_CATALOG } from '../src/data/vehicles.ts';
import { evaluateRoadCurve } from '../src/game/roadBuilder.ts';

test('YTPlayablesAdapter loadSave recovers gracefully when storage is absent or corrupt', async () => {
  const adapter = new YTPlayablesAdapter();
  const loaded = await adapter.loadSave();
  assert.equal(loaded.schemaVersion, DEFAULT_SAVE.schemaVersion);
  assert.equal(loaded.selectedCityId, 'mumbai-2094');
  assert.equal(loaded.selectedVehicleId, 'shuto-gt');
  assert.deepEqual(loaded.unlockedVehicles, ['shuto-gt']);
});

test('YTPlayablesAdapter merges partial legacy cloud save safely without losing upgrades', async () => {
  const store = new Map<string, string>();
  const prevWindow = (globalThis as Record<string, unknown>)['window'];
  (globalThis as Record<string, unknown>)['window'] = {
    ytgame: {
      game: {
        loadData: async () =>
          JSON.stringify({
            schemaVersion: 2,
            credits: 1950,
            bestScore: 42000,
            upgrades: { engine: 3 }
          }),
        saveData: async (data: string) => {
          store.set('cloud', data);
        }
      }
    }
  };

  try {
    const adapter = new YTPlayablesAdapter();
    const save = await adapter.loadSave();
    assert.equal(save.credits, 1950);
    assert.equal(save.bestScore, 42000);
    assert.equal(save.upgrades.engine, 3);
    assert.equal(save.upgrades.turbo, 1);
    assert.equal(save.settings.quality, 'high');

    await adapter.save(save);
    assert.ok(store.has('cloud'));
  } finally {
    (globalThis as Record<string, unknown>)['window'] = prevWindow;
  }
});

test('XP and Driver Level progression is monotonic and invertible', () => {
  assert.equal(computeLevelFromXp(0), 1);
  assert.equal(computeLevelFromXp(xpForLevel(5)), 5);
  assert.equal(computeLevelFromXp(xpForLevel(10)), 10);
});

test('World cities and 4 player vehicle tiers pass configuration invariants', () => {
  assert.equal(WORLD_CITIES.length, 10);
  for (const city of WORLD_CITIES) {
    assert.ok(city.drivingSide === 'LHT' || city.drivingSide === 'RHT');
    assert.ok(city.speedUnit === 'KM/H' || city.speedUnit === 'MPH');
    assert.ok(city.trafficMix.length >= 3);
    const curve = evaluateRoadCurve(-40, 120, city.id);
    assert.ok(Number.isFinite(curve.x) && Number.isFinite(curve.y));
  }
  assert.equal(getCityById('missing-id').id, 'tokyo-2094');

  assert.equal(PLAYER_VEHICLES.length, 4);
  assert.equal(UPGRADE_CATALOG.length, 6);
  assert.equal(getVehicleById('dubai-hyper').tier, 4);
});
