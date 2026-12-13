/**
 * Target-aware meal-plan generator.
 *
 * Uses only foods with complete analytical energy/macronutrient data.
 * Exchange-only and incomplete records are never eligible for optimization.
 */

import { FoodAllergenId, FoodDietaryRestrictionId, FoodItemRecord } from '../food/types';
import { getAllFoodItems, searchFoodCatalog } from '../food/food-database';
import { normalizeArabicText, normalizeEnglishText } from '../food/scaling-engine';
import {
  addItemToMeal,
  calculateDailyMealPlanAnalysis,
  createDailyMealPlan,
  resolveMealPlanItem,
} from './planner-engine';
import { DailyMealPlan, MealPlanTargetInputs } from './types';

type MacroVector = {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  /** Present only when a positive fiber target is configured and fully assayed foods are used. */
  fiber?: number;
};

type Candidate = {
  food: FoodItemRecord;
  perGram: MacroVector;
  maxGrams: number;
};

export interface MealPlanFoodPreferences {
  preferredFoodIds?: string[];
  excludedFoodIds?: string[];
  /** Active allergen exclusions require a reviewed profile on every selected food. */
  excludedAllergens?: FoodAllergenId[];
  /** Diet patterns require affirmative reviewed suitability metadata. */
  dietaryRestrictions?: FoodDietaryRestrictionId[];
  /** Optional deterministic seed for repeatable tests and reproducible plans. */
  randomSeed?: number;
}

export interface FoodPreferenceMatch {
  query: string;
  status: 'matched' | 'ambiguous' | 'not_found';
  foodId?: string;
  foodNameEn?: string;
  foodNameAr?: string;
  suggestions: Array<{ id: string; nameEn: string; nameAr: string }>;
}

/** Exact bilingual name/tag matching; fuzzy results are suggestions, never silently chosen. */
export function resolveFoodPreferenceText(input: string): FoodPreferenceMatch[] {
  const eligibleIds = new Set(buildCandidates().map((candidate) => candidate.food.id));
  const fullQuery = input.trim();
  if (fullQuery) {
    const fullSearch = searchFoodCatalog(fullQuery);
    const fullExact = fullSearch.filter((food) => eligibleIds.has(food.id) && (
      normalizeArabicText(food.nameAr) === normalizeArabicText(fullQuery) ||
      normalizeEnglishText(food.nameEn) === normalizeEnglishText(fullQuery) ||
      (food.tags ?? []).some((tag) =>
        normalizeArabicText(tag) === normalizeArabicText(fullQuery) ||
        normalizeEnglishText(tag) === normalizeEnglishText(fullQuery)
      )
    ));
    const uniqueFull = Array.from(new Map(fullExact.map((food) => [food.id, food])).values());
    if (uniqueFull.length === 1) {
      const food = uniqueFull[0];
      return [{
        query: fullQuery, status: 'matched' as const, foodId: food.id,
        foodNameEn: food.nameEn, foodNameAr: food.nameAr,
        suggestions: [{ id: food.id, nameEn: food.nameEn, nameAr: food.nameAr }],
      }];
    }
  }
  // English food-composition names frequently contain commas (e.g. USDA-style names).
  // English lists therefore use semicolons/new lines; Arabic lists may use Arabic commas.
  const queries = input.split(/[،;؛\n]+/).map((value) => value.trim()).filter(Boolean);
  return queries.map((query) => {
    const ar = normalizeArabicText(query);
    const en = normalizeEnglishText(query);
    const searchResults = searchFoodCatalog(query);
    const exact = searchResults.filter((food) => eligibleIds.has(food.id) && (() => {
      const exactName =
        (ar.length > 0 && normalizeArabicText(food.nameAr) === ar) ||
        (en.length > 0 && normalizeEnglishText(food.nameEn) === en);
      const exactAlias = (food.tags ?? []).some((tag) =>
        (ar.length > 0 && normalizeArabicText(tag) === ar) ||
        (en.length > 0 && normalizeEnglishText(tag) === en)
      );
      return exactName || exactAlias;
    })());
    const unique = Array.from(new Map(exact.map((food) => [food.id, food])).values());
    const suggestions = searchResults.filter((food) => eligibleIds.has(food.id)).slice(0, 4).map((food) => ({
      id: food.id, nameEn: food.nameEn, nameAr: food.nameAr,
    }));
    if (unique.length === 1) {
      const food = unique[0];
      return { query, status: 'matched' as const, foodId: food.id,
        foodNameEn: food.nameEn, foodNameAr: food.nameAr, suggestions };
    }
    return { query, status: unique.length > 1 ? 'ambiguous' as const : 'not_found' as const, suggestions };
  });
}

export interface GeneratedMealPlanResult {
  plan: DailyMealPlan;
  achieved: MacroVector;
  difference: MacroVector;
  withinTolerance: boolean;
  /** The current optimizer is heuristic; a missed target is not proof of mathematical infeasibility. */
  targetFeasibility: 'targets_met' | 'best_effort_not_proven_infeasible';
  searchStrategy: 'randomized_heuristic';
  searchRestarts: number;
  eligibleFoodCount: number;
  preferredFoodsUsedCount: number;
  alternativeFoodsUsedCount: number;
  preferredFoodsNotUsed: Array<{ id: string; nameEn: string; nameAr: string }>;
  alternativeFoodsUsed: Array<{ id: string; nameEn: string; nameAr: string }>;
}

const finiteNonNegative = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0;

/**
 * Per-food search ceiling, not a recommended clinical serving.
 * Cheese records share meat exchange categories in this catalog, so identify
 * them before applying the much higher meat/protein-source ceiling.
 */
export function getMaximumFoodGrams(food: FoodItemRecord): number {
  const group = food.foodGroupId.toLowerCase();
  const exchange = food.primaryExchangeCategoryId;
  const nameEn = food.nameEn.toLowerCase();
  const nameAr = food.nameAr;
  const tags = (food.tags ?? []).map((tag) => tag.toLowerCase());
  const isCheese = nameEn.includes('cheese') || nameAr.includes('جبن') ||
    tags.some((tag) => tag.includes('cheese') || tag.includes('جبن'));
  if (isCheese) {
    const isFreshLeanCheese = nameEn.includes('quraish') ||
      nameEn.includes('cottage cheese') || nameAr.includes('قريش');
    return isFreshLeanCheese ? 250 : 120;
  }
  if (exchange === 'fat') return 45;
  if (exchange === 'meat_lean' || exchange === 'meat_medium_fat' || exchange === 'meat_high_fat') return 300;
  if (exchange === 'starch') return 400;
  if (exchange === 'fruit') return 350;
  if (exchange === 'vegetable_non_starchy') return 450;
  if (exchange.startsWith('milk_')) return 500;
  if (exchange === 'plant_protein_legumes') return 300;
  if (group.includes('occasion')) return 180;
  return 250;
}

/**
 * Fail closed for allergy filtering: missing or unreviewed metadata is unknown,
 * and unknown foods are not considered safe for an allergy-restricted plan.
 */
export function foodMatchesAllergenRestrictions(
  food: FoodItemRecord,
  excludedAllergens: FoodAllergenId[]
): boolean {
  if (excludedAllergens.length === 0) return true;
  const assessment = food.allergenAssessment;
  // "Reviewed" alone is not enough: the ingredient list AND cross-contact
  // status must both have been explicitly assessed with an auditable source.
  if (
    !assessment ||
    assessment.status !== 'reviewed' ||
    assessment.ingredientReviewComplete !== true ||
    assessment.crossContactReviewed !== true ||
    !Array.isArray(assessment.contains) ||
    !Array.isArray(assessment.mayContain) ||
    !assessment.evidenceNote?.trim() ||
    !assessment.reviewedBy?.trim() ||
    !assessment.reviewedAt ||
    !Number.isFinite(Date.parse(assessment.reviewedAt))
  ) return false;
  const documentedAllergens = new Set([
    ...assessment.contains,
    ...assessment.mayContain,
  ]);
  return !excludedAllergens.some((allergen) => documentedAllergens.has(allergen));
}

/**
 * Fail closed for dietary patterns: a food must be affirmatively reviewed as
 * suitable for every selected restriction. Unknown is not treated as suitable.
 */
export function foodMatchesDietaryRestrictions(
  food: FoodItemRecord,
  restrictions: FoodDietaryRestrictionId[]
): boolean {
  if (restrictions.length === 0) return true;
  const assessment = food.dietaryAssessment;
  // Suitability requires traceable ingredient review and cross-contact review;
  // a bare "reviewed" flag must never silently certify a restrictive diet.
  if (
    !assessment ||
    assessment.status !== 'reviewed' ||
    assessment.ingredientReviewComplete !== true ||
    assessment.crossContactReviewed !== true ||
    !Array.isArray(assessment.suitableFor) ||
    !assessment.evidenceNote?.trim() ||
    !assessment.reviewedBy?.trim() ||
    !assessment.reviewedAt ||
    !Number.isFinite(Date.parse(assessment.reviewedAt))
  ) return false;
  const suitableFor = new Set(assessment.suitableFor);
  return restrictions.every((restriction) => suitableFor.has(restriction));
}

function buildCandidates(
  excludedFoodIds: Set<string> = new Set(),
  requireFiberData = false,
  excludedAllergens: FoodAllergenId[] = [],
  dietaryRestrictions: FoodDietaryRestrictionId[] = []
): Candidate[] {
  return getAllFoodItems()
    .filter((food) => {
      const n = food.nutrients100g;
      if (excludedFoodIds.has(food.id)) return false;
      if (excludedAllergens.length > 0 && !foodMatchesAllergenRestrictions(food, excludedAllergens)) return false;
      if (dietaryRestrictions.length > 0 && !foodMatchesDietaryRestrictions(food, dietaryRestrictions)) return false;
      if (food.isCustom || food.verificationStatus === 'user_custom') return false;
      // The planner must use sourced food-composition tables only. A complete
      // macro tuple is not enough when the record itself is merely a clinic estimate
      // or a recipe-derived proxy; those remain searchable in the wider catalog.
      if (food.compositionBasis !== 'analytical_table') return false;
      if (
        !finiteNonNegative(n.caloriesKcal) ||
        !finiteNonNegative(n.proteinG) ||
        !finiteNonNegative(n.carbsG) ||
        !finiteNonNegative(n.fatG)
      ) return false;
      if (n.caloriesKcal <= 0 || (n.proteinG === 0 && n.carbsG === 0 && n.fatG === 0)) return false;
      // A configured fiber target must never treat an unassayed fiber value as zero.
      if (requireFiberData && !finiteNonNegative(n.fiberG)) return false;

      // Do not suggest uncooked meat, grains, or legumes as ready-to-eat foods.
      const group = food.foodGroupId.toLowerCase();
      const exchange = food.primaryExchangeCategoryId;
      if (
        food.preparationState === 'raw' &&
        (group.includes('meat') || group.includes('starch') || group.includes('legume') ||
          exchange.startsWith('meat_') || exchange === 'starch' || exchange === 'plant_protein_legumes')
      ) return false;

      return true;
    })
    .map((food) => ({
      food,
      perGram: {
        kcal: food.nutrients100g.caloriesKcal! / 100,
        protein: food.nutrients100g.proteinG! / 100,
        carbs: food.nutrients100g.carbsG! / 100,
        fat: food.nutrients100g.fatG! / 100,
        ...(finiteNonNegative(food.nutrients100g.fiberG)
          ? { fiber: food.nutrients100g.fiberG / 100 }
          : {}),
      },
      maxGrams: getMaximumFoodGrams(food),
    }));
}

function createSeededRandom(seed: number): () => number {
  let state = Math.trunc(seed) >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(values: T[], random: () => number = Math.random): T[] {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function targetVector(targets: MealPlanTargetInputs): MacroVector {
  const values = {
    kcal: targets.targetCalories,
    protein: targets.targetProteinG,
    carbs: targets.targetCarbsG,
    fat: targets.targetFatG,
  };
  for (const [key, value] of Object.entries(values)) {
    if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
      throw new Error(`A valid positive Phase 1 ${key} target is required to generate a balanced plan.`);
    }
  }
  const fiberTarget = targets.targetFiberG;
  if (fiberTarget !== undefined && fiberTarget !== null &&
      (typeof fiberTarget !== 'number' || !Number.isFinite(fiberTarget) || fiberTarget < 0)) {
    throw new Error('Fiber target must be a finite non-negative number when provided.');
  }
  return {
    kcal: targets.targetCalories!,
    protein: targets.targetProteinG!,
    carbs: targets.targetCarbsG!,
    fat: targets.targetFatG!,
    ...(typeof fiberTarget === 'number' && fiberTarget > 0 ? { fiber: fiberTarget } : {}),
  };
}

function totals(candidates: Candidate[], grams: number[]): MacroVector {
  const hasCompleteFiber = candidates.every((candidate) => typeof candidate.perGram.fiber === 'number');
  return candidates.reduce<MacroVector>((sum, candidate, index) => {
    const amount = grams[index] ?? 0;
    sum.kcal += candidate.perGram.kcal * amount;
    sum.protein += candidate.perGram.protein * amount;
    sum.carbs += candidate.perGram.carbs * amount;
    sum.fat += candidate.perGram.fat * amount;
    if (hasCompleteFiber && sum.fiber !== undefined && candidate.perGram.fiber !== undefined) {
      sum.fiber += candidate.perGram.fiber * amount;
    }
    return sum;
  }, { kcal: 0, protein: 0, carbs: 0, fat: 0, ...(hasCompleteFiber ? { fiber: 0 } : {}) });
}

function score(actual: MacroVector, target: MacroVector): number {
  const errors = {
    kcal: (actual.kcal - target.kcal) / 40,
    protein: (actual.protein - target.protein) / Math.max(1, target.protein * 0.02),
    carbs: (actual.carbs - target.carbs) / Math.max(2, target.carbs * 0.02),
    fat: (actual.fat - target.fat) / Math.max(1, target.fat * 0.02),
  };
  // Protein overshoot is a hard clinical priority: penalize it much more heavily
  // than a similar-sized shortfall so the optimizer does not "buy" extra calories with protein.
  const proteinOverPenalty = actual.protein > target.protein
    ? Math.pow((actual.protein - target.protein) / Math.max(0.5, target.protein * 0.01), 2) * 20
    : 0;
  const fiberError = target.fiber !== undefined && actual.fiber !== undefined
    ? ((actual.fiber - target.fiber) / Math.max(2, target.fiber * 0.1)) ** 2
    : 0;
  return errors.kcal ** 2 + errors.protein ** 2 + errors.carbs ** 2 + errors.fat ** 2 +
    fiberError + proteinOverPenalty;
}

function isWithinTargetTolerance(actual: MacroVector, target: MacroVector): boolean {
  return (
    Math.abs(actual.kcal - target.kcal) <= 50 &&
    Math.abs(actual.protein - target.protein) <= Math.max(1, target.protein * 0.02) &&
    actual.protein - target.protein <= 1 &&
    Math.abs(actual.carbs - target.carbs) <= Math.max(2, target.carbs * 0.02) &&
    Math.abs(actual.fat - target.fat) <= Math.max(1, target.fat * 0.02) &&
    (target.fiber === undefined ||
      (actual.fiber !== undefined && Math.abs(actual.fiber - target.fiber) <= Math.max(2, target.fiber * 0.1)))
  );
}

function optimizeSubset(subset: Candidate[], target: MacroVector): { grams: number[]; actual: MacroVector; score: number } {
  const weights = {
    kcal: 1 / 40,
    protein: 1 / Math.max(1, target.protein * 0.02),
    carbs: 1 / Math.max(2, target.carbs * 0.02),
    fat: 1 / Math.max(1, target.fat * 0.02),
    ...(target.fiber !== undefined ? { fiber: 1 / Math.max(2, target.fiber * 0.1) } : {}),
  };
  const grams = subset.map(() => 0);

  // Coordinate descent over continuous gram weights; final quantities are rounded
  // to 1g increments so macro targets are not distorted by coarse serving steps.
  for (let pass = 0; pass < 90; pass += 1) {
    let changed = false;
    for (let i = 0; i < subset.length; i += 1) {
      const current = grams[i];
      const without = totals(subset, grams);
      without.kcal -= subset[i].perGram.kcal * current;
      without.protein -= subset[i].perGram.protein * current;
      without.carbs -= subset[i].perGram.carbs * current;
      without.fat -= subset[i].perGram.fat * current;
      const p = subset[i].perGram;
      const fiberWithout = without.fiber;
      const foodFiberPerGram = p.fiber;
      if (fiberWithout !== undefined && foodFiberPerGram !== undefined) {
        without.fiber = fiberWithout - foodFiberPerGram * current;
      }
      const fiberNumerator = target.fiber !== undefined && without.fiber !== undefined && p.fiber !== undefined
        ? weights.fiber! ** 2 * p.fiber * (target.fiber - without.fiber)
        : 0;
      const fiberDenominator = target.fiber !== undefined && p.fiber !== undefined
        ? (weights.fiber! * p.fiber) ** 2
        : 0;
      const numerator =
        weights.kcal ** 2 * p.kcal * (target.kcal - without.kcal) +
        weights.protein ** 2 * p.protein * (target.protein - without.protein) +
        weights.carbs ** 2 * p.carbs * (target.carbs - without.carbs) +
        weights.fat ** 2 * p.fat * (target.fat - without.fat) +
        fiberNumerator;
      const denominator =
        (weights.kcal * p.kcal) ** 2 +
        (weights.protein * p.protein) ** 2 +
        (weights.carbs * p.carbs) ** 2 +
        (weights.fat * p.fat) ** 2 +
        fiberDenominator;

      if (denominator <= 0) continue;
      const next = Math.max(0, Math.min(subset[i].maxGrams, numerator / denominator));
      if (Math.abs(next - current) > 0.01) changed = true;
      grams[i] = next;
    }
    if (!changed) break;
  }

  const practicalGrams = grams.map((value, index) => {
    const rounded = Math.round(value);
    return rounded < 5 ? 0 : Math.min(subset[index].maxGrams, rounded);
  });
  const actual = totals(subset, practicalGrams);
  return { grams: practicalGrams, actual, score: score(actual, target) };
}

function mealIndexFor(
  food: FoodItemRecord,
  currentMealItemCounts: number[],
  random: () => number = Math.random
): number {
  const exchange = food.primaryExchangeCategoryId;
  // Keep food placement clinically plausible while allowing eggs/dairy/fruit at
  // breakfast and snacks. Lunch/dinner are the preferred slots for vegetables,
  // added fats, and the main protein portions.
  let allowedIndexes: number[];
  if (exchange === 'fruit' || exchange.startsWith('milk_')) {
    allowedIndexes = [0, 1, 3, 4];
  } else if (
    exchange === 'meat_lean' || exchange === 'meat_medium_fat' ||
    exchange === 'meat_high_fat' || exchange === 'plant_protein_legumes'
  ) {
    allowedIndexes = [0, 2, 4];
  } else if (exchange === 'starch') {
    allowedIndexes = [0, 2, 4];
  } else if (exchange === 'vegetable_non_starchy' || exchange === 'fat') {
    allowedIndexes = [2, 4];
  } else {
    allowedIndexes = currentMealItemCounts.map((_, index) => index);
  }

  const minimumCount = Math.min(...allowedIndexes.map((index) => currentMealItemCounts[index] ?? 0));
  const leastLoadedIndexes = allowedIndexes.filter(
    (index) => (currentMealItemCounts[index] ?? 0) === minimumCount
  );
  return leastLoadedIndexes[Math.floor(random() * leastLoadedIndexes.length)];
}

/**
 * Generates a fresh target-aware plan on every call. The search spans the complete
 * eligible analytical catalog, rather than reusing a fixed hand-picked sample.
 */
export function generateTargetAwareMealPlan(
  targets: MealPlanTargetInputs,
  patientName?: string,
  preferences: MealPlanFoodPreferences = {}
): GeneratedMealPlanResult {
  const target = targetVector(targets);
  const random = preferences.randomSeed === undefined ? Math.random : createSeededRandom(preferences.randomSeed);
  const excludedFoodIds = new Set(preferences.excludedFoodIds ?? []);
  const preferredFoodIds = new Set(preferences.preferredFoodIds ?? []);
  const excludedAllergens = preferences.excludedAllergens ?? [];
  const dietaryRestrictions = preferences.dietaryRestrictions ?? [];
  // Keep the full recognized preference list for transparent reporting, even
  // when a preferred item is later filtered out by fiber/allergy/diet constraints.
  const preferredFoodRecords = getAllFoodItems().filter((food) => preferredFoodIds.has(food.id));
  const candidates = buildCandidates(excludedFoodIds, target.fiber !== undefined, excludedAllergens, dietaryRestrictions);
  if (candidates.length < 6) {
    if (excludedAllergens.length > 0 || dietaryRestrictions.length > 0) {
      const reasons = [
        ...(excludedAllergens.length > 0 ? ['reviewed allergen profiles'] : []),
        ...(dietaryRestrictions.length > 0 ? ['reviewed dietary-suitability profiles'] : []),
      ].join(' and ');
      throw new Error(`Cannot generate this restricted plan safely: fewer than 6 foods have ${reasons} with complete audit evidence after exclusions. Ingredient review, cross-contact review, evidence, reviewer, and review date are required. Missing or incomplete restriction data is not treated as safe or suitable. Review and update the food catalog first.`);
    }
    throw new Error('Not enough foods with complete analytical macros are available for optimization.');
  }

  const ranked: Array<{ subset: Candidate[]; grams: number[]; actual: MacroVector; score: number; preferenceCount: number }> = [];
  const restartCount = 72;
  const preferredCandidates = candidates.filter((candidate) => preferredFoodIds.has(candidate.food.id));
  const subsetSize = Math.min(16, Math.max(10, Math.min(12, preferredCandidates.length + 6)), candidates.length);

  for (let restart = 0; restart < restartCount; restart += 1) {
    const chooseCategory = (category: string) => {
      const pool = candidates.filter((candidate) => {
        const exchange = candidate.food.primaryExchangeCategoryId;
        if (category === 'protein') {
          return exchange.startsWith('meat_') || exchange === 'plant_protein_legumes';
        }
        if (category === 'dairy') return exchange.startsWith('milk_');
        return exchange === category;
      });
      return shuffle(pool, random).slice(0, category === 'protein' ? 2 : 1);
    };
    // Reserve slots for the core food groups before adding preferences. Otherwise
    // 8+ preferred foods can fill the subset and silently truncate protein/fat picks.
    const categoryPicks = [
      ...chooseCategory('starch'),
      ...chooseCategory('fruit'),
      ...chooseCategory('vegetable_non_starchy'),
      ...chooseCategory('dairy'),
      ...chooseCategory('protein'),
      ...chooseCategory('fat'),
    ];
    const preferenceSlots = Math.max(0, subsetSize - categoryPicks.length);
    const preferencePicks = shuffle(preferredCandidates, random).slice(0, preferenceSlots);
    // A preferred food may also be selected as a category representative. Keep
    // each catalog food once so duplicate entries cannot bypass its gram cap.
    const stratified = Array.from(new Map(
      [...categoryPicks, ...preferencePicks].map((candidate) => [candidate.food.id, candidate])
    ).values());
    const selectedIds = new Set(stratified.map((candidate) => candidate.food.id));
    const fill = shuffle(candidates.filter((candidate) => !selectedIds.has(candidate.food.id)), random);
    const subset = [...stratified, ...fill].slice(0, subsetSize);
    const result = optimizeSubset(subset, target);
    const preferenceCount = subset.reduce((count, candidate, index) =>
      count + (result.grams[index] > 0 && preferredFoodIds.has(candidate.food.id) ? 1 : 0), 0);
    ranked.push({ subset, ...result, preferenceCount });
  }

  if (ranked.length === 0) throw new Error('Meal-plan optimization did not produce a candidate solution.');

  // Evaluate every candidate using the exact same planner-engine path that the UI
  // displays. Candidate-level floating-point totals are only search estimates;
  // scaling-engine rounding and item construction can change the final totals.
  const evaluated = ranked.map((candidate) => {
    let candidatePlan = createDailyMealPlan({
      titleEn: 'Personalized Optimized Daily Meal Plan',
      titleAr: 'خطة وجبات يومية محسوبة حسب أهداف المريض',
      patientName,
    });

    const mealItemCounts = candidatePlan.meals.map(() => 0);
    for (let i = 0; i < candidate.subset.length; i += 1) {
      const grams = candidate.grams[i];
      if (grams <= 0) continue;
      const food = candidate.subset[i].food;
      const mealIndex = mealIndexFor(food, mealItemCounts, random);
      const meal = candidatePlan.meals[mealIndex];
      const item = resolveMealPlanItem({ food, selectedPortionId: 'grams', quantity: grams });
      candidatePlan = addItemToMeal(candidatePlan, meal.id, item);
      mealItemCounts[mealIndex] += 1;
    }

    const analysis = calculateDailyMealPlanAnalysis(candidatePlan, targets);
    const achieved: MacroVector = {
      kcal: analysis.dailySummary.caloriesKcal.completeTotal ?? Number.NaN,
      protein: analysis.dailySummary.proteinG.completeTotal ?? Number.NaN,
      carbs: analysis.dailySummary.carbsG.completeTotal ?? Number.NaN,
      fat: analysis.dailySummary.fatG.completeTotal ?? Number.NaN,
      ...(target.fiber !== undefined
        ? { fiber: analysis.dailySummary.fiberG.completeTotal ?? Number.NaN }
        : {}),
    };
    if (!Object.values(achieved).every(Number.isFinite)) {
      throw new Error('Generated candidate contains incomplete analytical macronutrient data; optimization was rejected.');
    }

    const difference: MacroVector = {
      kcal: achieved.kcal - target.kcal,
      protein: achieved.protein - target.protein,
      carbs: achieved.carbs - target.carbs,
      fat: achieved.fat - target.fat,
      ...(target.fiber !== undefined ? { fiber: achieved.fiber! - target.fiber } : {}),
    };
    return {
      ...candidate,
      plan: candidatePlan,
      achieved,
      difference,
      withinTolerance: isWithinTargetTolerance(achieved, target),
      // Re-rank on exact displayed values, not the pre-rounding search estimate.
      score: score(achieved, target),
    };
  });

  evaluated.sort((a, b) => a.score - b.score || b.preferenceCount - a.preferenceCount);

  // Clinical target tolerances always outrank preference count. Among exact
  // planner-engine results that meet every target, preserve the best fit first.
  const toleranceMet = evaluated.filter((candidate) => candidate.withinTolerance);
  let selectionPool: typeof evaluated;
  if (toleranceMet.length > 0) {
    const bestTolerantScore = Math.min(...toleranceMet.map((candidate) => candidate.score));
    const tolerantNearOptimal = toleranceMet.filter(
      (candidate) => candidate.score <= bestTolerantScore + Math.max(0.05, bestTolerantScore * 0.08)
    );
    const maxPreferredCount = Math.max(...tolerantNearOptimal.map((candidate) => candidate.preferenceCount));
    selectionPool = tolerantNearOptimal
      .filter((candidate) => candidate.preferenceCount === maxPreferredCount)
      .slice(0, 8);
  } else {
    const bestScore = evaluated[0].score;
    selectionPool = evaluated.filter(
      (candidate, index) => index < 8 && candidate.score <= bestScore + Math.max(0.05, bestScore * 0.08)
    );
  }
  const best = selectionPool[Math.floor(random() * selectionPool.length)];

  best.plan.notes = best.withinTolerance
    ? 'Generated from complete analytical food records; final displayed plan totals were recalculated and are within the configured tolerance.'
    : 'Best candidate found by a randomized heuristic search (72 restarts). This does not prove the requested targets are mathematically infeasible. Final displayed totals were recalculated; review the exact differences and adjust targets or food constraints before clinical use.';

  return {
    plan: best.plan,
    achieved: best.achieved,
    difference: best.difference,
    withinTolerance: best.withinTolerance,
    targetFeasibility: best.withinTolerance ? 'targets_met' : 'best_effort_not_proven_infeasible',
    searchStrategy: 'randomized_heuristic',
    searchRestarts: restartCount,
    eligibleFoodCount: candidates.length,
    preferredFoodsUsedCount: best.subset.reduce((count, candidate, index) =>
      count + (best.grams[index] > 0 && preferredFoodIds.has(candidate.food.id) ? 1 : 0), 0),
    alternativeFoodsUsedCount: best.subset.reduce((count, candidate, index) =>
      count + (best.grams[index] > 0 && preferredFoodIds.size > 0 && !preferredFoodIds.has(candidate.food.id) ? 1 : 0), 0),
    preferredFoodsNotUsed: preferredFoodRecords
      .filter((food) => !best.subset.some((selected, index) =>
        selected.food.id === food.id && best.grams[index] > 0))
      .map((food) => ({
        id: food.id,
        nameEn: food.nameEn,
        nameAr: food.nameAr,
      })),
    alternativeFoodsUsed: best.subset
      .filter((candidate, index) => best.grams[index] > 0 && preferredFoodIds.size > 0 &&
        !preferredFoodIds.has(candidate.food.id))
      .map((candidate) => ({
        id: candidate.food.id,
        nameEn: candidate.food.nameEn,
        nameAr: candidate.food.nameAr,
      })),
  };
}
