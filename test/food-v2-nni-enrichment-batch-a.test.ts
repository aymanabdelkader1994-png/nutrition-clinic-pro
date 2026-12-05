import assert from 'node:assert/strict';
import test from 'node:test';
import { getFoodCatalogV2Record, FOOD_CATALOG_V2_VALIDATION_ISSUES } from '../src/clinical/food/v2/catalog';

const expected = [
  ['food_veg_rp_rp_vg_001', 'Jew\'s mallow', 54, 6.3, 5, 1, 1.5],
  ['food_starch_rp_rp_st_125', 'Molasses', 280, 70, 0, 0, 0],
  ['food_legume_rp_leg_001', 'Beans, broad', 326, 54, 24.1, 1.5, 6.9],
  ['food_legume_rp_leg_025', 'Lentils peeled yellow', 340, 60.5, 22.9, 0.7, 2.3],
  ['food_meat_rp_mt_025', 'Beef liver', 132, 4.4, 19.5, 4, 0],
  ['food_meat_rp_mt_063', 'Beef Basterma', 156, 0, 29.9, 4, 0],
  ['food_meat_rp_mt_068', 'Camel meat', 108, 0, 19, 3.6, 0],
  ['food_meat_rp_mt_192', 'Egg chicken, whole', 149, 0.3, 12.6, 10.8, 0],
] as const;

test('NNI 2006 Batch A records retain exact source provenance and null semantics', () => {
  for (const [id, sourceDescription, kcal, carbs, protein, fat, fiber] of expected) {
    const record = getFoodCatalogV2Record(id);
    assert.ok(record, `Missing record ${id}`);
    const isGenericMolassesProxy = id === 'food_starch_rp_rp_st_125';
    assert.equal(record.composition.evidenceKind, isGenericMolassesProxy ? 'clinic_estimated' : 'analytical_table');
    assert.equal(record.composition.verificationStatus, isGenericMolassesProxy ? 'clinic_reviewed' : 'verified_standard');
    assert.equal(record.composition.provenance.datasetId, 'egyptian_nni_2006');
    assert.equal(record.composition.provenance.matchMethod, isGenericMolassesProxy ? 'documented_proxy' : 'direct_record');
    assert.equal(record.composition.provenance.sourceFoodDescription, sourceDescription);
    const expectedPdfPage: Record<string, string> = {
      food_veg_rp_rp_vg_001: '60',
      food_starch_rp_rp_st_125: '63',
      food_legume_rp_leg_001: '56',
      food_legume_rp_leg_025: '56',
      food_meat_rp_mt_025: '60',
      food_meat_rp_mt_063: '60',
      food_meat_rp_mt_068: '60',
      food_meat_rp_mt_192: '61',
    };
    assert.match(record.composition.provenance.locator ?? '', new RegExp(`PDF p. ${expectedPdfPage[id]}\\b`));
    assert.equal(record.composition.nutrients.caloriesKcal, kcal);
    assert.equal(record.composition.nutrients.carbsG, carbs);
    assert.equal(record.composition.nutrients.proteinG, protein);
    assert.equal(record.composition.nutrients.fatG, fat);
    assert.equal(record.composition.nutrients.fiberG, fiber);
    assert.equal(record.composition.nutrients.availableCarbsG, null);
    assert.equal(record.composition.nutrients.carbCalculationBasis, 'unspecified');
    assert.deepEqual(record.composition.nutrients.missingNutrientKeys, [
      'availableCarbsG', 'totalSugarsG', 'addedSugarsG', 'saturatedFatG',
      'transFatG', 'monounsaturatedFatG', 'polyunsaturatedFatG', 'cholesterolMg',
    ]);
  }
  assert.deepEqual(FOOD_CATALOG_V2_VALIDATION_ISSUES, []);
});

test('raw beef liver household label no longer contains corrupted gram text', () => {
  const record = getFoodCatalogV2Record('food_meat_rp_mt_025');
  assert.ok(record);
  assert.equal(record.portions[0].household.gramWeight, 34);
  assert.equal(record.portions[0].household.measure.ar, 'حصة 34 جم');
});
