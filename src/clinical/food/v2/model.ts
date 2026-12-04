/**
 * Version 2 food-catalog domain model.
 *
 * The new model separates food identity, composition, household portions,
 * exchange mappings, and provenance. The legacy adapter is intentionally
 * loss-preserving: it does not invent aliases, source citations, or evidence.
 */
import type {
  CompositionBasis,
  ExchangeCategoryId,
  ExchangeEvidenceStatus,
  FoodItemRecord,
  FoodNutrientProfile100g,
  PreparationState,
  VerificationStatus,
} from '../types';

export type FoodEvidenceKind =
  | 'analytical_table'
  | 'clinic_estimated'
  | 'recipe_based'
  | 'exchange_only'
  | 'user_custom'
  | 'legacy_unclassified';

export type SourceMatchMethod =
  | 'direct_record'
  | 'documented_proxy'
  | 'standardized_recipe'
  | 'exchange_reference'
  | 'product_label'
  | 'user_entered'
  | 'legacy_unverified';

export interface FoodSourceProvenance {
  /** Stable key into the catalog's source registry. */
  datasetId: string;
  /** Exact source record/table identifier, when present in the source. */
  sourceRecordId?: string;
  /** How the source record was matched to this food identity. */
  matchMethod: SourceMatchMethod;
  /** Original source description, only when captured verbatim from the source. */
  sourceFoodDescription?: string;
  /** Dataset release/publication version, when verified. */
  sourceRelease?: string;
  /** Page, table, or record locator, when verified. */
  locator?: string;
  /** Human-readable matching rationale; never a substitute for a citation. */
  rationale?: string;
}

export interface FoodIdentityV2 {
  id: string;
  canonicalName: { ar: string; en: string };
  /** Explicit synonyms only; generic search tags are stored separately. */
  aliases: { ar: string[]; en: string[] };
  searchTerms: string[];
  groupId: string;
  primaryExchangeCategoryId: ExchangeCategoryId;
  internalCode?: string;
  /** Keep old IDs resolvable while hiding duplicate search results. */
  canonicalRecordId?: string;
  isSearchable?: boolean;
  scientificName?: string;
  preparationState: PreparationState;
  ediblePart?: string;
}

export interface FoodCompositionV2 {
  basis: 'per_100g_edible_portion';
  nutrients: FoodNutrientProfile100g;
  evidenceKind: FoodEvidenceKind;
  verificationStatus: VerificationStatus;
  provenance: FoodSourceProvenance;
}

export interface HouseholdPortionV2 {
  id: string;
  name: { ar: string; en: string };
  measure: { ar: string; en: string };
  gramWeight: number;
  isDefault: boolean;
  notes?: { ar?: string; en?: string };
}

export interface FoodExchangeMappingV2 {
  categoryId: ExchangeCategoryId;
  equivalentFactor: number;
  evidenceStatus?: ExchangeEvidenceStatus;
  breakdown?: Partial<Record<ExchangeCategoryId, number>>;
  isUnclassified?: boolean;
  notice?: { ar?: string; en?: string };
}

export interface FoodPortionV2 {
  household: HouseholdPortionV2;
  /** Exchange mapping is optional and remains separate from composition. */
  exchange?: FoodExchangeMappingV2;
}

export interface FoodCatalogRecordV2 {
  schemaVersion: 2;
  identity: FoodIdentityV2;
  composition: FoodCompositionV2;
  portions: FoodPortionV2[];
  notes?: { ar?: string; en?: string };
  isCustom: boolean;
}

const evidenceKindFromLegacy: Record<CompositionBasis, FoodEvidenceKind> = {
  analytical_table: 'analytical_table',
  clinic_estimated: 'clinic_estimated',
  recipe_based: 'recipe_based',
  exchange_only: 'exchange_only',
};

/**
 * Converts an existing record into the separated V2 model without changing
 * nutrient values or treating tags as verified aliases.
 *
 * Legacy records do not consistently capture source matching method,
 * dataset release, or exact source description. Those fields are deliberately
 * left unknown and marked legacy_unverified until independently reviewed.
 */
export function adaptLegacyFoodRecord(record: FoodItemRecord): FoodCatalogRecordV2 {
  const basis = record.compositionBasis;
  const evidenceKind = basis
    ? evidenceKindFromLegacy[basis]
    : record.isCustom
      ? 'user_custom'
      : 'legacy_unclassified';

  const matchMethod: SourceMatchMethod = record.isCustom
    ? 'user_entered'
    : basis === 'recipe_based'
      ? 'standardized_recipe'
      : basis === 'exchange_only'
        ? 'exchange_reference'
        : 'legacy_unverified';

  return {
    schemaVersion: 2,
    identity: {
      id: record.id,
      canonicalName: { ar: record.nameAr, en: record.nameEn },
      aliases: { ar: [], en: [] },
      searchTerms: [...(record.tags ?? [])],
      groupId: record.foodGroupId,
      primaryExchangeCategoryId: record.primaryExchangeCategoryId,
      ...(record.code ? { internalCode: record.code } : {}),
      ...(record.isSearchable !== undefined ? { isSearchable: record.isSearchable } : {}),
      ...(record.canonicalFoodId ? { canonicalRecordId: record.canonicalFoodId } : {}),
      ...(record.scientificName ? { scientificName: record.scientificName } : {}),
      preparationState: record.preparationState,
    },
    composition: {
      basis: 'per_100g_edible_portion',
      nutrients: {
        ...record.nutrients100g,
        missingNutrientKeys: [...record.nutrients100g.missingNutrientKeys],
      },
      evidenceKind,
      verificationStatus: record.verificationStatus,
      provenance: {
        datasetId: record.sourceId,
        ...(record.sourceRecordId ? { sourceRecordId: record.sourceRecordId } : {}),
        matchMethod,
        rationale: 'Migrated from legacy catalog; source matching metadata requires review.',
      },
    },
    portions: record.portions.map((portion) => ({
      household: {
        id: portion.id,
        name: { ar: portion.portionNameAr, en: portion.portionNameEn },
        measure: { ar: portion.householdMeasureAr, en: portion.householdMeasureEn },
        gramWeight: portion.gramWeight,
        isDefault: portion.isDefaultServing,
        ...((portion.notesAr || portion.notesEn)
          ? { notes: { ar: portion.notesAr, en: portion.notesEn } }
          : {}),
      },
      exchange: {
        categoryId: portion.exchangeCategory,
        equivalentFactor: portion.exchangeEquivalentFactor,
        ...(portion.exchangeEvidenceStatus
          ? { evidenceStatus: portion.exchangeEvidenceStatus }
          : {}),
        ...(portion.exchangeBreakdown
          ? { breakdown: { ...portion.exchangeBreakdown } }
          : {}),
        ...(portion.isUnclassifiedExchange !== undefined
          ? { isUnclassified: portion.isUnclassifiedExchange }
          : {}),
        ...((portion.unclassifiedExchangeNoticeAr || portion.unclassifiedExchangeNoticeEn)
          ? {
              notice: {
                ar: portion.unclassifiedExchangeNoticeAr,
                en: portion.unclassifiedExchangeNoticeEn,
              },
            }
          : {}),
      },
    })),
    ...((record.notesAr || record.notesEn)
      ? { notes: { ar: record.notesAr, en: record.notesEn } }
      : {}),
    isCustom: record.isCustom,
  };
}


/**
 * Compatibility adapter for legacy clinical calculators and workspaces.
 * This adapter is intentionally loss-preserving for all fields represented in
 * V2. Missing exchange mappings are represented as zero-count mappings only
 * at this legacy boundary; they never affect analytical nutrient values.
 */
export function adaptV2FoodRecordToLegacy(record: FoodCatalogRecordV2): FoodItemRecord {
  const compositionBasis: CompositionBasis | undefined =
    record.composition.evidenceKind === 'user_custom'
      || record.composition.evidenceKind === 'legacy_unclassified'
      ? undefined
      : record.composition.evidenceKind;

  return {
    id: record.identity.id,
    ...(record.identity.internalCode ? { code: record.identity.internalCode } : {}),
    ...(record.identity.isSearchable !== undefined ? { isSearchable: record.identity.isSearchable } : {}),
    ...(record.identity.canonicalRecordId ? { canonicalFoodId: record.identity.canonicalRecordId } : {}),
    sourceId: record.composition.provenance.datasetId,
    sourceRecordId: record.composition.provenance.sourceRecordId,
    dataSourceId: record.composition.provenance.datasetId,
    nameEn: record.identity.canonicalName.en,
    nameAr: record.identity.canonicalName.ar,
    ...(record.identity.scientificName ? { scientificName: record.identity.scientificName } : {}),
    foodGroupId: record.identity.groupId,
    primaryExchangeCategoryId: record.identity.primaryExchangeCategoryId,
    preparationState: record.identity.preparationState,
    verificationStatus: record.composition.verificationStatus,
    ...(compositionBasis ? { compositionBasis } : {}),
    isCustom: record.isCustom,
    nutrients100g: {
      ...record.composition.nutrients,
      missingNutrientKeys: [...record.composition.nutrients.missingNutrientKeys],
    },
    portions: record.portions.map(({ household, exchange }) => ({
      id: household.id,
      portionNameEn: household.name.en,
      portionNameAr: household.name.ar,
      householdMeasureEn: household.measure.en,
      householdMeasureAr: household.measure.ar,
      gramWeight: household.gramWeight,
      exchangeCategory: exchange?.categoryId ?? record.identity.primaryExchangeCategoryId,
      exchangeEquivalentFactor: exchange?.equivalentFactor ?? 0,
      ...(exchange?.breakdown ? { exchangeBreakdown: { ...exchange.breakdown } } : {}),
      ...(exchange?.evidenceStatus ? { exchangeEvidenceStatus: exchange.evidenceStatus } : {}),
      ...(exchange?.isUnclassified !== undefined ? { isUnclassifiedExchange: exchange.isUnclassified } : {}),
      ...(exchange?.notice?.ar ? { unclassifiedExchangeNoticeAr: exchange.notice.ar } : {}),
      ...(exchange?.notice?.en ? { unclassifiedExchangeNoticeEn: exchange.notice.en } : {}),
      ...(household.notes?.ar ? { notesAr: household.notes.ar } : {}),
      ...(household.notes?.en ? { notesEn: household.notes.en } : {}),
      isDefaultServing: household.isDefault,
    })),
    tags: [...new Set([...record.identity.searchTerms, ...record.identity.aliases.ar, ...record.identity.aliases.en])],
    ...(record.notes?.ar ? { notesAr: record.notes.ar } : {}),
    ...(record.notes?.en ? { notesEn: record.notes.en } : {}),
  };
}
