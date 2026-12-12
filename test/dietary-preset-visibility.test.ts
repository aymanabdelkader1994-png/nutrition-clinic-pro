import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { DIETARY_APPROACH_PRESETS } from '../src/clinical/macronutrients';

test('dietary approach selector remains visible before patient energy calculation', () => {
  const appSource = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const selectorIndex = appSource.indexOf('/* Dietary Approach Presets — independent of patient energy calculation */');
  const macroCardIndex = appSource.indexOf('/* Macronutrient Distribution & Balancing Card */');
  const calculationGateIndex = appSource.indexOf('{macronutrients && (', macroCardIndex);

  assert.notEqual(selectorIndex, -1, 'Dietary preset selector must exist');
  assert.ok(macroCardIndex > selectorIndex, 'Preset selector must appear before the calculated macro card');
  assert.ok(calculationGateIndex > macroCardIndex, 'Calculated macro card must retain its patient-data gate');
});

test('all established dietary presets have valid 100% macro ratios', () => {
  assert.deepEqual(
    Object.keys(DIETARY_APPROACH_PRESETS).sort(),
    [
      'balanced_clinical',
      'endurance_athlete',
      'high_protein_weight_loss',
      'ketogenic',
      'low_carb',
      'mediterranean',
    ].sort()
  );

  for (const preset of Object.values(DIETARY_APPROACH_PRESETS)) {
    const { carbsPercent, proteinPercent, fatPercent } = preset.defaultRatio;
    assert.equal(carbsPercent + proteinPercent + fatPercent, 100, `${preset.id} must total 100%`);
  }

  assert.deepEqual(DIETARY_APPROACH_PRESETS.ketogenic.defaultRatio, {
    carbsPercent: 5,
    proteinPercent: 25,
    fatPercent: 70,
  });
  assert.deepEqual(DIETARY_APPROACH_PRESETS.endurance_athlete.defaultRatio, {
    carbsPercent: 60,
    proteinPercent: 18,
    fatPercent: 22,
  });
});
