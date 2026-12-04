import { ALL_EXPANDED_FOOD_ITEMS } from '../data';
import { adaptLegacyFoodRecord, type FoodCatalogRecordV2 } from './model';
import { validateFoodCatalogV2 } from './validation';

/**
 * Temporary V2 catalog assembled from the current curated records.
 * This is the migration seam: consumers can move to V2 without changing the
 * source catalog or recalculating any nutrient values during this phase.
 */
export const FOOD_CATALOG_V2: FoodCatalogRecordV2[] =
  ALL_EXPANDED_FOOD_ITEMS.map(adaptLegacyFoodRecord);

export const FOOD_CATALOG_V2_VALIDATION_ISSUES =
  validateFoodCatalogV2(FOOD_CATALOG_V2);

export function getFoodCatalogV2Record(foodId: string): FoodCatalogRecordV2 | undefined {
  return FOOD_CATALOG_V2.find((record) => record.identity.id === foodId);
}
