import starches from './data/starches.json';
import fruits from './data/fruits.json';
import vegetables from './data/vegetables.json';
import dairy from './data/dairy.json';
import legumes from './data/legumes.json';
import meats from './data/meats.json';
import fats from './data/fats.json';
import occasions from './data/occasions.json';
import type { FoodCatalogRecordV2 } from './model';
import { validateFoodCatalogV2 } from './validation';

/**
 * Canonical V2 catalog. The eight versioned JSON datasets are now the data
 * source for V2; the legacy TypeScript arrays remain temporarily for consumers
 * not yet migrated. No nutrient values are recalculated during this migration.
 */
export const FOOD_CATALOG_V2_BY_SECTION = {
  starches: starches as unknown as FoodCatalogRecordV2[],
  fruits: fruits as unknown as FoodCatalogRecordV2[],
  vegetables: vegetables as unknown as FoodCatalogRecordV2[],
  dairy: dairy as unknown as FoodCatalogRecordV2[],
  legumes: legumes as unknown as FoodCatalogRecordV2[],
  meats: meats as unknown as FoodCatalogRecordV2[],
  fats: fats as unknown as FoodCatalogRecordV2[],
  occasions: occasions as unknown as FoodCatalogRecordV2[],
};

export const FOOD_CATALOG_V2: FoodCatalogRecordV2[] = Object.values(FOOD_CATALOG_V2_BY_SECTION).flat();

export const FOOD_CATALOG_V2_VALIDATION_ISSUES =
  validateFoodCatalogV2(FOOD_CATALOG_V2);

export function getFoodCatalogV2Record(foodId: string): FoodCatalogRecordV2 | undefined {
  return FOOD_CATALOG_V2.find((record) => record.identity.id === foodId);
}
