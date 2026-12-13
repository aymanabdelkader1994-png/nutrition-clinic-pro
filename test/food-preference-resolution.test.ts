import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getAllFoodItems, getFoodItemById } from '../src/clinical/food/food-database';
import { foodMatchesAllergenRestrictions, foodMatchesDietaryRestrictions, generateTargetAwareMealPlan, getMaximumFoodGrams } from '../src/clinical/planner/optimizer';
import { resolveFoodPreferenceText } from '../src/clinical/planner/optimizer';

describe('Food-specific optimizer quantity ceilings', () => {
  it('does not apply the meat ceiling to cheeses stored in the meat exchange group', () => {
    const quraish = getFoodItemById('food_cheese_quraish_egyptian');
    const feta = getFoodItemById('food_meat_rp_mt_184');
    const chicken = getFoodItemById('food_chicken_breast_grilled_skinless');
    const rice = getFoodItemById('food_rice_white_cooked');
    const oliveOil = getFoodItemById('food_oil_olive_extra_virgin');
    assert.ok(quraish);
    assert.ok(feta);
    assert.ok(chicken);
    assert.ok(rice);
    assert.ok(oliveOil);

    assert.equal(getMaximumFoodGrams(quraish), 250,
      'fresh lean Quraish/cottage cheese uses its own search ceiling');
    assert.equal(getMaximumFoodGrams(feta), 120,
      'higher-fat cheeses must not inherit the 300g meat ceiling');
    assert.equal(getMaximumFoodGrams(chicken), 300);
    assert.equal(getMaximumFoodGrams(rice), 400);
    assert.equal(getMaximumFoodGrams(oliveOil), 45);
  });
});

describe('Food preference list parsing', () => {
  it('keeps core protein and fat options when many preferred fruits are supplied', () => {
    const fruitPreferences = getAllFoodItems()
      .filter((food) => food.primaryExchangeCategoryId === 'fruit' && food.compositionBasis === 'analytical_table')
      .slice(0, 8)
      .map((food) => food.id);
    assert.equal(fruitPreferences.length, 8);

    const generated = generateTargetAwareMealPlan(
      { targetCalories: 1800, targetProteinG: 100, targetCarbsG: 170, targetFatG: 80 },
      'Test Patient',
      { preferredFoodIds: fruitPreferences, randomSeed: 1711 }
    );
    const items = generated.plan.meals.flatMap((meal) => meal.items);
    const foodIds = items.map((item) => item.foodId);
    assert.equal(new Set(foodIds).size, foodIds.length, 'a catalog food must not be duplicated to bypass its per-food gram cap');
    const usedFoods = items.map((item) => getFoodItemById(item.foodId)).filter(Boolean);
    assert.ok(usedFoods.some((food) => food!.primaryExchangeCategoryId.startsWith('meat_') ||
      food!.primaryExchangeCategoryId === 'plant_protein_legumes'));
    assert.ok(usedFoods.some((food) => food!.primaryExchangeCategoryId === 'fat'));
  });

  it('reports preferred foods that become ineligible when a fiber target is active', () => {
    const preferredWithoutFiber = getAllFoodItems().find((food) =>
      food.compositionBasis === 'analytical_table' &&
      food.nutrients100g.fiberG === null &&
      resolveFoodPreferenceText(food.nameEn).some((match) =>
        match.status === 'matched' && match.foodId === food.id
      )
    );
    assert.ok(preferredWithoutFiber, 'catalog should include a recognized analytical food without assayed fiber');

    const generated = generateTargetAwareMealPlan(
      { targetCalories: 1800, targetProteinG: 135, targetCarbsG: 180, targetFatG: 60, targetFiberG: 25.2 },
      'Test Patient',
      { preferredFoodIds: [preferredWithoutFiber.id], randomSeed: 5521 }
    );
    assert.equal(generated.preferredFoodsUsedCount, 0);
    assert.ok(generated.preferredFoodsNotUsed.some((food) => food.id === preferredWithoutFiber.id),
      'a preferred item filtered out for missing fiber data must still be reported as not used');
  });

  it('preserves English commas inside exact catalog names in semicolon-separated lists', () => {
    const tuna = getFoodItemById('food_tuna_canned_water');
    const bread = getFoodItemById('food_bread_baladi_baked');
    assert.ok(tuna);
    assert.ok(bread);

    const matches = resolveFoodPreferenceText(`${tuna.nameEn}; ${bread.nameEn}`);
    assert.equal(matches.length, 2);
    assert.deepEqual(matches.map((match) => match.status), ['matched', 'matched']);
    assert.deepEqual(matches.map((match) => match.foodId), [tuna.id, bread.id]);
  });

  it('fails closed when allergen data is missing, unreviewed, present, or may be present', () => {
    const baseFood = getFoodItemById('food_peanut_raw') ?? getFoodItemById('food_bread_baladi_baked');
    assert.ok(baseFood);

    assert.equal(foodMatchesAllergenRestrictions(baseFood, ['peanuts']), false,
      'missing allergen metadata must not be treated as safe');
    assert.equal(foodMatchesAllergenRestrictions({
      ...baseFood,
      allergenAssessment: { status: 'reviewed', contains: [], mayContain: [] },
    }, ['peanuts']), false,
    'a bare reviewed flag without ingredient and cross-contact audit evidence must not certify safety');
    assert.equal(foodMatchesAllergenRestrictions({
      ...baseFood,
      allergenAssessment: { status: 'unreviewed', contains: [] },
    }, ['peanuts']), false);
    assert.equal(foodMatchesAllergenRestrictions({
      ...baseFood,
      allergenAssessment: { status: 'reviewed', contains: ['peanuts'], mayContain: [], ingredientReviewComplete: true, crossContactReviewed: true, evidenceNote: 'Ingredient list and cross-contact review completed', reviewedBy: 'test reviewer', reviewedAt: '2026-12-13' },
    }, ['peanuts']), false);
    assert.equal(foodMatchesAllergenRestrictions({
      ...baseFood,
      allergenAssessment: { status: 'reviewed', contains: [], mayContain: ['peanuts'], ingredientReviewComplete: true, crossContactReviewed: true, evidenceNote: 'Ingredient list and cross-contact review completed', reviewedBy: 'test reviewer', reviewedAt: '2026-12-13' },
    }, ['peanuts']), false);
    assert.equal(foodMatchesAllergenRestrictions({
      ...baseFood,
      allergenAssessment: { status: 'reviewed', contains: [], mayContain: [], ingredientReviewComplete: true, crossContactReviewed: true, evidenceNote: 'Ingredient list and cross-contact review completed', reviewedBy: 'test reviewer', reviewedAt: '2026-12-13' },
    }, ['peanuts']), true);
  });

  it('fails closed for dietary patterns unless every restriction is affirmatively reviewed', () => {
    const baseFood = getFoodItemById('food_bread_baladi_baked');
    assert.ok(baseFood);

    assert.equal(foodMatchesDietaryRestrictions(baseFood, ['vegan']), false,
      'missing dietary suitability must not be treated as suitable');
    assert.equal(foodMatchesDietaryRestrictions({
      ...baseFood,
      dietaryAssessment: { status: 'reviewed', suitableFor: ['vegan'] },
    }, ['vegan']), false,
    'a bare reviewed flag without ingredient and cross-contact audit evidence must not certify suitability');
    assert.equal(foodMatchesDietaryRestrictions({
      ...baseFood,
      dietaryAssessment: { status: 'unreviewed', suitableFor: ['vegan'] },
    }, ['vegan']), false);
    assert.equal(foodMatchesDietaryRestrictions({
      ...baseFood,
      dietaryAssessment: { status: 'reviewed', suitableFor: ['vegetarian'], ingredientReviewComplete: true, crossContactReviewed: true, evidenceNote: 'Ingredient list and cross-contact review completed', reviewedBy: 'test reviewer', reviewedAt: '2026-12-13' },
    }, ['vegan']), false);
    assert.equal(foodMatchesDietaryRestrictions({
      ...baseFood,
      dietaryAssessment: { status: 'reviewed', suitableFor: ['vegan', 'gluten_free'], ingredientReviewComplete: true, crossContactReviewed: true, evidenceNote: 'Ingredient list and cross-contact review completed', reviewedBy: 'test reviewer', reviewedAt: '2026-12-13' },
    }, ['vegan', 'gluten_free']), true);
  });

  it('blocks allergy-restricted generation until enough catalog foods have reviewed allergen profiles', () => {
    assert.throws(
      () => generateTargetAwareMealPlan(
        { targetCalories: 1800, targetProteinG: 120, targetCarbsG: 180, targetFatG: 60 },
        'Test Patient',
        { excludedAllergens: ['peanuts'], randomSeed: 20261216 }
      ),
      /fewer than 6 foods have reviewed allergen profiles/
    );
  });

  it('blocks diet-pattern generation until enough catalog foods have reviewed suitability profiles', () => {
    assert.throws(
      () => generateTargetAwareMealPlan(
        { targetCalories: 1800, targetProteinG: 120, targetCarbsG: 180, targetFatG: 60 },
        'Test Patient',
        { dietaryRestrictions: ['vegan'], randomSeed: 20261217 }
      ),
      /fewer than 6 foods have reviewed dietary-suitability profiles/
    );
  });

  it('does not interpret an allergy phrase as a verified allergen exclusion', () => {
    const matches = resolveFoodPreferenceText('peanut allergy');
    assert.equal(matches.length, 1);
    assert.notEqual(matches[0].status, 'matched');
    assert.equal(matches[0].foodId, undefined);
  });

  it('continues to support Arabic-comma-separated food names', () => {
    const bread = getFoodItemById('food_bread_baladi_baked');
    const chicken = getFoodItemById('food_chicken_breast_grilled_skinless');
    assert.ok(bread);
    assert.ok(chicken);

    const matches = resolveFoodPreferenceText(`${bread.nameAr}، ${chicken.nameAr}`);
    assert.equal(matches.length, 2);
    assert.deepEqual(matches.map((match) => match.status), ['matched', 'matched']);
    assert.deepEqual(matches.map((match) => match.foodId), [bread.id, chicken.id]);
  });
});
