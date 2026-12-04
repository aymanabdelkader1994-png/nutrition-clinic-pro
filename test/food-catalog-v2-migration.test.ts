import assert from 'node:assert/strict';
import test from 'node:test';
import { ALL_EXPANDED_FOOD_ITEMS } from '../src/clinical/food/data';
import {
  FOOD_CATALOG_V2,
  FOOD_CATALOG_V2_VALIDATION_ISSUES,
  adaptLegacyFoodRecord,
  validateFoodCatalogV2,
} from '../src/clinical/food/v2';

test('V2 catalog migration preserves every legacy record and its nutrient values', () => {
  assert.equal(FOOD_CATALOG_V2.length, ALL_EXPANDED_FOOD_ITEMS.length);
  const legacyById = new Map(ALL_EXPANDED_FOOD_ITEMS.map((food) => [food.id, food]));
  for (const food of FOOD_CATALOG_V2) {
    const legacy = legacyById.get(food.identity.id);
    assert.ok(legacy, `Missing legacy source record for ${food.identity.id}`);
    assert.deepEqual(food.composition.nutrients, legacy.nutrients100g);
    assert.equal(food.identity.canonicalName.ar, legacy.nameAr);
    assert.equal(food.identity.canonicalName.en, legacy.nameEn);
    assert.equal(food.composition.provenance.datasetId, legacy.sourceId);
  }
});

test('V2 catalog validation reports no unknown source, duplicate identity, or invalid portion IDs', () => {
  const blockingCodes = new Set([
    'UNKNOWN_SOURCE',
    'DUPLICATE_FOOD_ID',
    'DUPLICATE_OR_MISSING_PORTION_ID',
    'INVALID_PORTION_WEIGHT',
    'INVALID_COMPOSITION_BASIS',
    'EXCHANGE_ONLY_HAS_ANALYTICAL_VALUE',
    'HIDDEN_RECORD_REQUIRES_CANONICAL',
    'INVALID_CANONICAL_REFERENCE',
    'SELF_CANONICAL_REFERENCE',
  ]);
  const blockingIssues = FOOD_CATALOG_V2_VALIDATION_ISSUES.filter((issue) => blockingCodes.has(issue.code));
  assert.deepEqual(blockingIssues, []);
});

test('exchange-only legacy records remain analytically null after migration', () => {
  const legacy = ALL_EXPANDED_FOOD_ITEMS.find((food) => food.compositionBasis === 'exchange_only');
  assert.ok(legacy);
  const migrated = adaptLegacyFoodRecord(legacy);
  assert.equal(migrated.composition.evidenceKind, 'exchange_only');
  assert.equal(migrated.composition.nutrients.caloriesKcal, null);
  assert.equal(migrated.composition.nutrients.carbsG, null);
  assert.equal(migrated.composition.nutrients.proteinG, null);
  assert.equal(migrated.composition.nutrients.fatG, null);
});

test('household gram weights and exchange mappings are distinct in V2', () => {
  const legacy = ALL_EXPANDED_FOOD_ITEMS.find((food) => food.portions.length > 0);
  assert.ok(legacy);
  const migrated = adaptLegacyFoodRecord(legacy);
  assert.equal(migrated.portions[0].household.gramWeight, legacy.portions[0].gramWeight);
  assert.equal(migrated.portions[0].exchange?.equivalentFactor, legacy.portions[0].exchangeEquivalentFactor);
  assert.notEqual(migrated.portions[0].household.gramWeight, migrated.portions[0].exchange?.equivalentFactor);
});

test('validator catches an analytical nutrient accidentally assigned to an exchange-only food', () => {
  const source = FOOD_CATALOG_V2.find((food) => food.composition.evidenceKind === 'exchange_only');
  assert.ok(source);
  const invalid = {
    ...source,
    composition: {
      ...source.composition,
      nutrients: { ...source.composition.nutrients, caloriesKcal: 42 },
    },
  };
  assert.ok(validateFoodCatalogV2([invalid]).some((issue) => issue.code === 'EXCHANGE_ONLY_HAS_ANALYTICAL_VALUE'));
});


test('NNI 2006 direct-match imports retain source locators and unknown carbohydrate semantics', () => {
  const driedFigs = FOOD_CATALOG_V2.find((food) => food.identity.id === 'food_fruit_rp_rp_fr_031');
  const rawChickenLiver = FOOD_CATALOG_V2.find((food) => food.identity.id === 'food_meat_rp_mt_047');
  assert.ok(driedFigs);
  assert.ok(rawChickenLiver);

  assert.equal(driedFigs.composition.nutrients.caloriesKcal, 293);
  assert.equal(driedFigs.composition.nutrients.carbsG, 66.6);
  assert.equal(driedFigs.composition.nutrients.availableCarbsG, null);
  assert.equal(driedFigs.composition.nutrients.carbCalculationBasis, 'unspecified');
  assert.equal(driedFigs.composition.provenance.datasetId, 'egyptian_nni_2006');
  assert.equal(driedFigs.composition.provenance.sourceFoodDescription, 'Figs dry');
  assert.match(driedFigs.composition.provenance.locator ?? '', /p\. 58/);

  assert.equal(rawChickenLiver.composition.nutrients.caloriesKcal, 122);
  assert.equal(rawChickenLiver.composition.nutrients.ironMg, 10.5);
  assert.equal(rawChickenLiver.composition.provenance.datasetId, 'egyptian_nni_2006');
  assert.equal(rawChickenLiver.composition.provenance.sourceFoodDescription, 'Chicken liver');
  assert.match(rawChickenLiver.composition.provenance.locator ?? '', /p\. 59/);
});


test('curated Egyptian aliases are passed into the existing bilingual search engine', async () => {
  const { searchFoodItems } = await import('../src/clinical/food/scaling-engine');
  const baladiResults = searchFoodItems(ALL_EXPANDED_FOOD_ITEMS, 'عيش بلدي');
  assert.ok(baladiResults.some((food) => food.id === 'food_bread_baladi_baked'));

  const fulResults = searchFoodItems(ALL_EXPANDED_FOOD_ITEMS, 'فول مدمس');
  assert.ok(fulResults.some((food) => food.id === 'food_ful_medames_cooked_plain'));

  const molokhiaResults = searchFoodItems(ALL_EXPANDED_FOOD_ITEMS, 'ملوخية');
  assert.ok(molokhiaResults.some((food) => food.id === 'food_veg_rp_rp_vg_001'));
});


test('raw chickpea composition is an exact USDA SR Legacy record with traceable household weight', () => {
  const chickpeas = FOOD_CATALOG_V2.find((food) => food.identity.id === 'food_legume_rp_leg_008');
  assert.ok(chickpeas);
  assert.equal(chickpeas.composition.evidenceKind, 'analytical_table');
  assert.equal(chickpeas.composition.provenance.datasetId, 'usda_fdc');
  assert.equal(chickpeas.composition.provenance.sourceRecordId, '173756');
  assert.equal(chickpeas.composition.nutrients.caloriesKcal, 378);
  assert.equal(chickpeas.composition.nutrients.proteinG, 20.47);
  assert.equal(chickpeas.composition.nutrients.carbsG, 62.95);
  assert.equal(chickpeas.composition.nutrients.fiberG, 12.2);
  assert.equal(chickpeas.composition.nutrients.availableCarbsG, null);
  assert.equal(chickpeas.composition.nutrients.carbCalculationBasis, 'total_by_difference');
  const cup = chickpeas.portions.find((portion) => portion.household.id === 'portion_raw_chickpeas_1_cup_usda');
  assert.ok(cup);
  assert.equal(cup.household.gramWeight, 200);
  assert.equal(cup.exchange?.evidenceStatus, 'clinical_linear_scaling');
});


test('raw brown lentils use a clearly labelled generic USDA proxy, never a false direct match', () => {
  const lentils = FOOD_CATALOG_V2.find((food) => food.identity.id === 'food_legume_rp_leg_007');
  assert.ok(lentils);
  assert.equal(lentils.composition.evidenceKind, 'clinic_estimated');
  assert.equal(lentils.composition.verificationStatus, 'clinic_reviewed');
  assert.equal(lentils.composition.provenance.datasetId, 'usda_fdc');
  assert.equal(lentils.composition.provenance.sourceRecordId, '172420');
  assert.equal(lentils.composition.provenance.matchMethod, 'documented_proxy');
  assert.match(lentils.composition.provenance.rationale ?? '', /does not identify the brown\/green variety/i);
  assert.equal(lentils.composition.nutrients.caloriesKcal, 352);
  assert.equal(lentils.composition.nutrients.proteinG, 24.63);
  assert.equal(lentils.composition.nutrients.availableCarbsG, null);
  assert.equal(lentils.composition.nutrients.carbCalculationBasis, 'total_by_difference');
  const cup = lentils.portions.find((portion) => portion.household.id === 'portion_raw_brown_lentils_1_cup_usda');
  assert.ok(cup);
  assert.equal(cup.household.gramWeight, 192);
  assert.equal(cup.exchange?.equivalentFactor, 6);
});


test('duplicate legacy food IDs stay resolvable but do not appear as duplicate search results', async () => {
  const { searchFoodItems } = await import('../src/clinical/food/scaling-engine');
  const pairs = [
    ['food_meat_rp_mt_003', 'food_legume_rp_leg_003', 'حمص مطبوخ'],
    ['food_meat_rp_mt_013', 'food_chicken_breast_raw_skinless', 'صدر فراخ نيء'],
    ['food_meat_rp_mt_012', 'food_chicken_breast_grilled_skinless', 'صدر فراخ مشوي'],
    ['food_meat_rp_mt_191', 'food_egg_whole_boiled', 'بيض مسلوق'],
  ] as const;

  for (const [duplicateId, canonicalId, query] of pairs) {
    const duplicate = ALL_EXPANDED_FOOD_ITEMS.find((food) => food.id === duplicateId);
    assert.ok(duplicate, `Legacy ID ${duplicateId} must remain available`);
    assert.equal(duplicate.isSearchable, false);
    assert.equal(duplicate.canonicalFoodId, canonicalId);

    const results = searchFoodItems(ALL_EXPANDED_FOOD_ITEMS, query);
    assert.ok(results.some((food) => food.id === canonicalId), `Expected canonical result for ${query}`);
    assert.ok(!results.some((food) => food.id === duplicateId), `Duplicate ${duplicateId} should be hidden from search`);
  }
});
