import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getFoodItemById } from '../src/clinical/food/food-database';
import { resolveFoodPreferenceText } from '../src/clinical/planner/optimizer';

describe('Food preference list parsing', () => {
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
