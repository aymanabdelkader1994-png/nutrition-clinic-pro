import assert from 'node:assert/strict';
import test from 'node:test';
import { FOOD_CATALOG_V2_VALIDATION_ISSUES, getFoodCatalogV2Record } from '../src/clinical/food/v2/catalog';
import { getFoodItemById } from '../src/clinical/food';

const expected = [
  { id: 'food_starch_rp_rp_st_049', source: 'Corn flakes', page: '55', kcal: 373, carbs: 82.3, protein: 6.2, fat: 2.1, fiber: 2, sodium: 646, potassium: 139, calcium: 15, iron: 1.4, water: 5, portionG: 17 },
  { id: 'food_starch_rp_rp_st_071', source: 'Corn starch', page: '55', kcal: 380, carbs: 94.5, protein: 0.2, fat: 0.1, fiber: 0, sodium: 5, potassium: 7, calcium: 0, iron: 0, water: 5, portionG: 16 },
  { id: 'food_fruit_rp_rp_fr_044', source: 'Apricots dried', page: '58', kcal: 282, carbs: 64.6, protein: 4.2, fat: 0.6, fiber: 3.2, sodium: 18, potassium: 1615, calcium: 86, iron: 5, water: 24, portionG: 24 },
  { id: 'food_fruit_rp_rp_fr_012', source: 'HalawaTehinia', page: '63', kcal: 520, carbs: 57, protein: 11.2, fat: 27.5, fiber: 1.2, sodium: 22, potassium: 95, calcium: 42, iron: 3, water: 2, portionG: 27 },
  { id: 'food_starch_rp_rp_st_122', source: 'Honey', page: '63', kcal: 329, carbs: 82, protein: 0.3, fat: 0, fiber: 0, sodium: 6, potassium: 50, calcium: 11, iron: 0.6, water: 17, portionG: 18 },
] as const;

test('NNI 2006 Batch B exact matches retain source provenance and null carbohydrate semantics', () => {
  for (const item of expected) {
    const record = getFoodCatalogV2Record(item.id);
    assert.ok(record, `Missing record ${item.id}`);
    assert.equal(record.composition.evidenceKind, 'analytical_table');
    assert.equal(record.composition.verificationStatus, 'verified_standard');
    assert.equal(record.composition.provenance.datasetId, 'egyptian_nni_2006');
    assert.equal(record.composition.provenance.matchMethod, 'direct_record');
    assert.equal(record.composition.provenance.sourceFoodDescription, item.source);
    assert.match(record.composition.provenance.locator ?? '', new RegExp(`PDF p. ${item.page}\\b`));

    const n = record.composition.nutrients;
    assert.equal(n.caloriesKcal, item.kcal);
    assert.equal(n.carbsG, item.carbs);
    assert.equal(n.proteinG, item.protein);
    assert.equal(n.fatG, item.fat);
    assert.equal(n.fiberG, item.fiber);
    assert.equal(n.sodiumMg, item.sodium);
    assert.equal(n.potassiumMg, item.potassium);
    assert.equal(n.calciumMg, item.calcium);
    assert.equal(n.ironMg, item.iron);
    assert.equal(n.waterG, item.water);
    assert.equal(n.availableCarbsG, null);
    assert.equal(n.carbCalculationBasis, 'unspecified');
    assert.deepEqual(n.missingNutrientKeys, [
      'availableCarbsG', 'totalSugarsG', 'addedSugarsG', 'saturatedFatG',
      'transFatG', 'monounsaturatedFatG', 'polyunsaturatedFatG', 'cholesterolMg',
    ]);

    // Enrichment must not silently change household weights or exchange mappings.
    assert.equal(record.portions[0].household.gramWeight, item.portionG);
  }
  assert.deepEqual(FOOD_CATALOG_V2_VALIDATION_ISSUES, []);
});

test('NNI Batch B records are available through the public clinical food API', () => {
  for (const item of expected) {
    const runtimeFood = getFoodItemById(item.id);
    assert.ok(runtimeFood, `Public food API cannot resolve ${item.id}`);
    assert.equal(runtimeFood.nutrients100g.caloriesKcal, item.kcal);
    assert.equal(runtimeFood.nutrients100g.carbsG, item.carbs);
    assert.equal(runtimeFood.nutrients100g.availableCarbsG, null);
    assert.equal(runtimeFood.compositionBasis, 'analytical_table');
  }
});
