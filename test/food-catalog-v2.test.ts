import assert from 'node:assert/strict';
import test from 'node:test';
import type { FoodItemRecord } from '../src/clinical/food/types';
import { adaptLegacyFoodRecord } from '../src/clinical/food/v2/model';

test('legacy adapter separates household portion from exchange mapping', () => {
  const legacy: FoodItemRecord = {
    id: 'food_test_cooked_rice',
    sourceId: 'usda_fdc',
    sourceRecordId: '20045',
    nameEn: 'White Rice, Cooked',
    nameAr: 'أرز أبيض مطبوخ',
    foodGroupId: 'starches',
    primaryExchangeCategoryId: 'starch',
    preparationState: 'boiled',
    verificationStatus: 'verified_standard',
    compositionBasis: 'analytical_table',
    isCustom: false,
    nutrients100g: {
      basisWeightG: 100,
      caloriesKcal: 130,
      carbsG: 28.17,
      availableCarbsG: null,
      carbCalculationBasis: 'total_by_difference',
      proteinG: 2.69,
      fatG: 0.28,
      fiberG: 0.4,
      totalSugarsG: null,
      saturatedFatG: 0.08,
      transFatG: 0,
      monounsaturatedFatG: 0.09,
      polyunsaturatedFatG: 0.08,
      cholesterolMg: 0,
      sodiumMg: 1,
      potassiumMg: 35,
      calciumMg: 10,
      ironMg: 0.2,
      waterG: 68.4,
      missingNutrientKeys: ['totalSugarsG'],
    },
    portions: [{
      id: 'portion_rice_half_cup',
      portionNameEn: '1/2 cup',
      portionNameAr: 'نصف كوب',
      householdMeasureEn: '1/2 cup',
      householdMeasureAr: 'نصف كوب',
      gramWeight: 79,
      exchangeCategory: 'starch',
      exchangeEquivalentFactor: 1.5,
      isDefaultServing: true,
      exchangeEvidenceStatus: 'clinic_reviewed',
    }],
    tags: ['rice', 'أرز', 'cooked'],
  };

  const v2 = adaptLegacyFoodRecord(legacy);
  assert.equal(v2.schemaVersion, 2);
  assert.equal(v2.identity.canonicalName.ar, 'أرز أبيض مطبوخ');
  assert.deepEqual(v2.identity.aliases, { ar: [], en: [] });
  assert.deepEqual(v2.identity.searchTerms, ['rice', 'أرز', 'cooked']);
  assert.equal(v2.composition.nutrients.caloriesKcal, 130);
  assert.equal(v2.composition.nutrients.availableCarbsG, null);
  assert.deepEqual(v2.composition.nutrients.missingNutrientKeys, ['totalSugarsG']);
  assert.equal(v2.composition.provenance.sourceRecordId, '20045');
  assert.equal(v2.composition.provenance.matchMethod, 'legacy_unverified');
  assert.equal(v2.portions[0].household.gramWeight, 79);
  assert.equal(v2.portions[0].exchange?.equivalentFactor, 1.5);
  assert.equal(v2.portions[0].exchange?.categoryId, 'starch');
});

test('legacy exchange-only food remains null in the V2 composition', () => {
  const legacy: FoodItemRecord = {
    id: 'food_test_exchange_only',
    sourceId: 'regimeplan_2026',
    nameEn: 'Unassayed composite',
    nameAr: 'صنف مركب غير محلل',
    foodGroupId: 'occasions',
    primaryExchangeCategoryId: 'combination_food',
    preparationState: 'ready-to-eat',
    verificationStatus: 'clinic_reviewed',
    compositionBasis: 'exchange_only',
    isCustom: false,
    nutrients100g: {
      basisWeightG: 100,
      caloriesKcal: null,
      carbsG: null,
      availableCarbsG: null,
      carbCalculationBasis: 'unspecified',
      proteinG: null,
      fatG: null,
      fiberG: null,
      saturatedFatG: null,
      transFatG: null,
      monounsaturatedFatG: null,
      polyunsaturatedFatG: null,
      cholesterolMg: null,
      sodiumMg: null,
      potassiumMg: null,
      calciumMg: null,
      ironMg: null,
      waterG: null,
      missingNutrientKeys: ['caloriesKcal', 'carbsG', 'proteinG', 'fatG'],
    },
    portions: [],
  };

  const v2 = adaptLegacyFoodRecord(legacy);
  assert.equal(v2.composition.evidenceKind, 'exchange_only');
  assert.equal(v2.composition.nutrients.caloriesKcal, null);
  assert.equal(v2.composition.nutrients.carbsG, null);
  assert.equal(v2.composition.provenance.matchMethod, 'exchange_reference');
});
