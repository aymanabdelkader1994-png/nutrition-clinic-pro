import type { FoodCatalogRecordV2 } from './model';
import { FOOD_CATALOG_SOURCES_V2 } from './sources';

export interface FoodCatalogValidationIssue {
  code: string;
  foodId: string;
  message: string;
}

const PRIMARY_NUTRIENTS = ['caloriesKcal', 'carbsG', 'proteinG', 'fatG'] as const;
const NON_NEGATIVE_NUTRIENTS = [
  'caloriesKcal', 'carbsG', 'availableCarbsG', 'proteinG', 'fatG', 'fiberG',
  'totalSugarsG', 'addedSugarsG', 'saturatedFatG', 'transFatG',
  'monounsaturatedFatG', 'polyunsaturatedFatG', 'cholesterolMg', 'sodiumMg',
  'potassiumMg', 'calciumMg', 'ironMg', 'waterG',
] as const;

/**
 * Validates structural and clinical-safety invariants without manufacturing
 * missing values or silently upgrading a record's evidence tier.
 */
export function validateFoodCatalogV2(
  records: readonly FoodCatalogRecordV2[],
): FoodCatalogValidationIssue[] {
  const issues: FoodCatalogValidationIssue[] = [];
  const foodIds = new Set<string>();
  const portionIds = new Set<string>();

  for (const record of records) {
    const id = record.identity.id || '(missing-id)';
    const nutrients = record.composition.nutrients;

    if (record.schemaVersion !== 2) {
      issues.push({ code: 'SCHEMA_VERSION', foodId: id, message: 'Expected schemaVersion 2.' });
    }
    if (!record.identity.id.trim()) {
      issues.push({ code: 'FOOD_ID_REQUIRED', foodId: id, message: 'Food ID is required.' });
    } else if (foodIds.has(id)) {
      issues.push({ code: 'DUPLICATE_FOOD_ID', foodId: id, message: 'Food ID must be unique.' });
    }
    foodIds.add(id);

    if (!record.identity.canonicalName.ar.trim() || !record.identity.canonicalName.en.trim()) {
      issues.push({ code: 'CANONICAL_NAME_REQUIRED', foodId: id, message: 'Arabic and English canonical names are required.' });
    }
    if (record.identity.isSearchable === false && !record.identity.canonicalRecordId) {
      issues.push({ code: 'HIDDEN_RECORD_REQUIRES_CANONICAL', foodId: id, message: 'A hidden legacy duplicate must point to its canonical food record.' });
    }
    if (record.identity.canonicalRecordId === id) {
      issues.push({ code: 'SELF_CANONICAL_REFERENCE', foodId: id, message: 'A food record cannot point to itself as its canonical record.' });
    }
    if (!record.identity.groupId.trim()) {
      issues.push({ code: 'FOOD_GROUP_REQUIRED', foodId: id, message: 'Food group is required.' });
    }
    if (!FOOD_CATALOG_SOURCES_V2[record.composition.provenance.datasetId]) {
      issues.push({
        code: 'UNKNOWN_SOURCE',
        foodId: id,
        message: `Unregistered source: ${record.composition.provenance.datasetId}`,
      });
    }

    if (record.composition.basis !== 'per_100g_edible_portion' || nutrients.basisWeightG !== 100) {
      issues.push({ code: 'INVALID_COMPOSITION_BASIS', foodId: id, message: 'Nutrient values must be expressed per 100 g edible portion.' });
    }

    if (record.composition.evidenceKind === 'exchange_only') {
      for (const key of PRIMARY_NUTRIENTS) {
        if (nutrients[key] !== null) {
          issues.push({
            code: 'EXCHANGE_ONLY_HAS_ANALYTICAL_VALUE',
            foodId: id,
            message: `Exchange-only record must keep ${key} null.`,
          });
        }
      }
    }

    for (const key of NON_NEGATIVE_NUTRIENTS) {
      const value = nutrients[key];
      if (value !== null && value !== undefined && (!Number.isFinite(value) || value < 0)) {
        issues.push({ code: 'INVALID_NUTRIENT_VALUE', foodId: id, message: `${key} must be null or a finite non-negative number.` });
      }
    }

    for (const key of ['carbsG', 'proteinG', 'fatG', 'fiberG', 'waterG'] as const) {
      const value = nutrients[key];
      if (value !== null && value !== undefined && value > 100) {
        issues.push({ code: 'NUTRIENT_EXCEEDS_BASIS', foodId: id, message: `${key} exceeds 100 g per 100 g food.` });
      }
    }

    if (record.composition.provenance.matchMethod === 'documented_proxy'
      && !record.composition.provenance.rationale?.trim()) {
      issues.push({ code: 'PROXY_RATIONALE_REQUIRED', foodId: id, message: 'Documented proxy requires a matching rationale.' });
    }

    let defaultCount = 0;
    for (const portion of record.portions) {
      const p = portion.household;
      if (!p.id.trim() || portionIds.has(p.id)) {
        issues.push({ code: 'DUPLICATE_OR_MISSING_PORTION_ID', foodId: id, message: `Portion ID must be present and globally unique: ${p.id}` });
      }
      portionIds.add(p.id);
      if (!Number.isFinite(p.gramWeight) || p.gramWeight <= 0) {
        issues.push({ code: 'INVALID_PORTION_WEIGHT', foodId: id, message: `Portion ${p.id} must have a positive gram weight.` });
      }
      if (!p.name.ar.trim() || !p.name.en.trim()) {
        issues.push({ code: 'PORTION_NAME_REQUIRED', foodId: id, message: `Portion ${p.id} needs Arabic and English names.` });
      }
      if (p.isDefault) defaultCount += 1;
      if (portion.exchange && (!Number.isFinite(portion.exchange.equivalentFactor) || portion.exchange.equivalentFactor < 0)) {
        issues.push({ code: 'INVALID_EXCHANGE_FACTOR', foodId: id, message: `Portion ${p.id} has an invalid exchange factor.` });
      }
    }
    if (defaultCount > 1) {
      issues.push({ code: 'MULTIPLE_DEFAULT_PORTIONS', foodId: id, message: 'A food may have at most one default household portion.' });
    }
  }

  for (const record of records) {
    const canonicalId = record.identity.canonicalRecordId;
    if (canonicalId) {
      const canonical = records.find((candidate) => candidate.identity.id === canonicalId);
      if (!canonical || canonical.identity.isSearchable === false) {
        issues.push({
          code: 'INVALID_CANONICAL_REFERENCE',
          foodId: record.identity.id,
          message: `Canonical record ${canonicalId} must exist and remain searchable.`,
        });
      }
    }
  }

  return issues;
}
