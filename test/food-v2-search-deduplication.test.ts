import assert from 'node:assert/strict';
import test from 'node:test';
import { FOOD_CATALOG_V2, FOOD_CATALOG_V2_VALIDATION_ISSUES, getFoodCatalogV2Record } from '../src/clinical/food/v2/catalog';
import { getFoodItemById, searchFoodCatalog } from '../src/clinical/food';

const hiddenPairs = [
  { hidden: 'food_meat_rp_mt_001', canonical: 'food_legume_rp_leg_012', query: 'Cooked Mung Beans' },
  { hidden: 'food_meat_rp_mt_019', canonical: 'food_legume_rp_leg_021', query: 'Cooked Urad Dal' },
  { hidden: 'food_meat_rp_mt_017', canonical: 'food_legume_rp_leg_026', query: 'Canned Chickpeas' },
  { hidden: 'food_dairy_rp_da_001', canonical: 'food_milk_cow_whole', query: 'Whole Cow Milk' },
  { hidden: 'food_legume_rp_leg_002', canonical: 'food_lentils_brown_cooked', query: 'Cooked Brown Lentils' },
  { hidden: 'food_meat_rp_mt_011', canonical: 'food_chicken_breast_grilled_skinless', query: 'Baked Chicken Breast' },
  { hidden: 'food_meat_rp_mt_003', canonical: 'food_legume_rp_leg_003', query: 'Cooked Chickpeas' },
  { hidden: 'food_meat_rp_mt_012', canonical: 'food_chicken_breast_grilled_skinless', query: 'Grilled Chicken Breast' },
  { hidden: 'food_meat_rp_mt_013', canonical: 'food_chicken_breast_raw_skinless', query: 'Raw Chicken Breast' },
  { hidden: 'food_meat_rp_mt_191', canonical: 'food_egg_whole_boiled', query: 'Hard-Boiled Whole Egg' },
] as const;

test('legacy duplicate IDs remain resolvable but are excluded from search', () => {
  for (const pair of hiddenPairs) {
    const hidden = getFoodItemById(pair.hidden);
    const canonical = getFoodItemById(pair.canonical);
    assert.ok(hidden, `Legacy ID must remain resolvable: ${pair.hidden}`);
    assert.ok(canonical, `Canonical ID must resolve: ${pair.canonical}`);
    assert.equal(hidden.isSearchable, false);
    assert.equal(hidden.canonicalFoodId, pair.canonical);
    assert.notEqual(canonical.isSearchable, false);

    const results = searchFoodCatalog(pair.query);
    assert.ok(results.some((food) => food.id === pair.canonical), `Search must return canonical ID for ${pair.query}`);
    assert.ok(!results.some((food) => food.id === pair.hidden), `Search must not return hidden duplicate ${pair.hidden}`);
  }
});

test('canonical legume search records preserve exchange breakdowns from hidden legacy duplicates', () => {
  for (const id of ['food_legume_rp_leg_003', 'food_legume_rp_leg_012', 'food_legume_rp_leg_021', 'food_legume_rp_leg_026']) {
    const record = getFoodCatalogV2Record(id);
    assert.ok(record, `Missing canonical legume record ${id}`);
    const portion = record.portions[0];
    assert.ok(portion, `Missing exchange portion for ${id}`);
    const exchange = portion.exchange;
    assert.ok(exchange, `Missing exchange mapping for ${id}`);
    assert.equal(exchange.evidenceStatus, 'clinic_reviewed');
    assert.deepEqual(exchange.breakdown, { starch: 1, meat_lean: 1 });
  }
});

test('searchable V2 catalog has no duplicate canonical English names', () => {
  const searchable = FOOD_CATALOG_V2.filter((record) => record.identity.isSearchable !== false);
  const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const seen = new Set<string>();
  const duplicates: string[] = [];
  for (const record of searchable) {
    const name = normalize(record.identity.canonicalName.en);
    if (seen.has(name)) duplicates.push(name);
    seen.add(name);
  }
  assert.deepEqual(duplicates, []);
});

test('Egyptian beef basterma and USDA pastrami are distinct searchable records', () => {
  const basterma = getFoodItemById('food_meat_rp_mt_063');
  const pastrami = getFoodItemById('food_meat_rp_mt_072');
  assert.ok(basterma);
  assert.ok(pastrami);
  assert.equal(basterma.nameEn, 'Egyptian Beef Basterma');
  assert.equal(basterma.sourceId, 'egyptian_nni_2006');
  assert.equal(pastrami.nameEn, 'Pastrami (USDA SR Legacy)');
  assert.equal(pastrami.sourceId, 'usda_fdc');
  assert.ok(searchFoodCatalog('basterma').some((food) => food.id === 'food_meat_rp_mt_063'));
  assert.ok(!searchFoodCatalog('basterma').some((food) => food.id === 'food_meat_rp_mt_072'));
  assert.ok(searchFoodCatalog('pastrami').some((food) => food.id === 'food_meat_rp_mt_072'));
  assert.ok(!searchFoodCatalog('pastrami').some((food) => food.id === 'food_meat_rp_mt_063'));
});

test('V2 catalog validation remains clean after duplicate canonicalization', () => {
  assert.deepEqual(FOOD_CATALOG_V2_VALIDATION_ISSUES, []);
});
