import assert from 'node:assert/strict';
import test from 'node:test';
import { FOOD_CATALOG_V2_VALIDATION_ISSUES, getFoodCatalogV2Record } from '../src/clinical/food/v2/catalog';
import { getFoodItemById } from '../src/clinical/food';

test('boiled skinless drumstick uses a documented moist-heat proxy, not the roasted NDB record', () => {
  const record = getFoodCatalogV2Record('food_meat_rp_mt_043');
  const baked = getFoodCatalogV2Record('food_meat_rp_mt_044');
  assert.ok(record);
  assert.ok(baked);

  assert.equal(record.composition.evidenceKind, 'clinic_estimated');
  assert.equal(record.composition.verificationStatus, 'clinic_reviewed');
  assert.equal(record.composition.provenance.datasetId, 'usda_fdc');
  assert.equal(record.composition.provenance.sourceRecordId, '05671');
  assert.equal(record.composition.provenance.matchMethod, 'documented_proxy');
  assert.match(record.composition.provenance.sourceFoodDescription ?? '', /cooked, braised/i);
  assert.match(record.composition.provenance.locator ?? '', /PDF p\. 133/);

  const n = record.composition.nutrients;
  assert.equal(n.caloriesKcal, 149);
  assert.equal(n.proteinG, 23.93);
  assert.equal(n.fatG, 5.95);
  assert.equal(n.carbsG, 0);
  assert.equal(n.carbCalculationBasis, 'total_by_difference');
  assert.equal(n.fiberG, 0);
  assert.equal(n.sodiumMg, 117);
  assert.equal(n.potassiumMg, 239);
  assert.equal(n.calciumMg, 12);
  assert.equal(n.ironMg, 0.94);
  assert.equal(n.waterG, 69.94);
  assert.equal(n.saturatedFatG, 1.601);
  assert.equal(n.transFatG, 0.03);
  assert.equal(n.monounsaturatedFatG, 2.375);
  assert.equal(n.polyunsaturatedFatG, 1.28);
  assert.equal(n.cholesterolMg, 132);
  assert.equal(n.totalSugarsG, 0);
  assert.equal(n.availableCarbsG, null);
  assert.equal(n.addedSugarsG, null);
  assert.deepEqual(n.missingNutrientKeys, ['availableCarbsG', 'addedSugarsG']);

  // The baked counterpart retains the distinct roasted NDB source and its own serving weight.
  assert.equal(baked.composition.provenance.sourceRecordId, '05073');
  assert.equal(record.portions[0].household.gramWeight, 25);
  assert.equal(baked.portions[0].household.gramWeight, 29);
  assert.deepEqual(FOOD_CATALOG_V2_VALIDATION_ISSUES, []);
});

test('corrected drumstick proxy is available through the public clinical food API', () => {
  const food = getFoodItemById('food_meat_rp_mt_043');
  assert.ok(food);
  assert.equal(food.compositionBasis, 'clinic_estimated');
  assert.equal(food.nutrients100g.caloriesKcal, 149);
  assert.equal(food.nutrients100g.proteinG, 23.93);
});
