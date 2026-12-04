/**
 * Legacy API compatibility layer backed by the normalized V2 JSON catalog.
 *
 * The V2 JSON files are now the single runtime source of food records.
 * Existing workspaces continue receiving FoodItemRecord values through a
 * loss-aware adapter while they are migrated to the V2 interfaces.
 */
import type { FoodItemRecord } from '../types';
import { adaptV2FoodRecordToLegacy } from '../v2/model';
import { FOOD_CATALOG_V2, FOOD_CATALOG_V2_BY_SECTION } from '../v2/catalog';

export const STARCH_FOOD_ITEMS: FoodItemRecord[] =
  FOOD_CATALOG_V2_BY_SECTION.starches.map(adaptV2FoodRecordToLegacy);
export const FRUIT_FOOD_ITEMS: FoodItemRecord[] =
  FOOD_CATALOG_V2_BY_SECTION.fruits.map(adaptV2FoodRecordToLegacy);
export const VEGETABLE_FOOD_ITEMS: FoodItemRecord[] =
  FOOD_CATALOG_V2_BY_SECTION.vegetables.map(adaptV2FoodRecordToLegacy);
export const DAIRY_FOOD_ITEMS: FoodItemRecord[] =
  FOOD_CATALOG_V2_BY_SECTION.dairy.map(adaptV2FoodRecordToLegacy);
export const LEGUME_FOOD_ITEMS: FoodItemRecord[] =
  FOOD_CATALOG_V2_BY_SECTION.legumes.map(adaptV2FoodRecordToLegacy);
export const MEAT_FOOD_ITEMS: FoodItemRecord[] =
  FOOD_CATALOG_V2_BY_SECTION.meats.map(adaptV2FoodRecordToLegacy);
export const FAT_FOOD_ITEMS: FoodItemRecord[] =
  FOOD_CATALOG_V2_BY_SECTION.fats.map(adaptV2FoodRecordToLegacy);
export const OCCASION_FOOD_ITEMS: FoodItemRecord[] =
  FOOD_CATALOG_V2_BY_SECTION.occasions.map(adaptV2FoodRecordToLegacy);

export {
  FOOD_CATALOG_V2,
  FOOD_CATALOG_V2_BY_SECTION,
  STARCH_FOOD_ITEMS as STARCHES,
  FRUIT_FOOD_ITEMS as FRUITS,
  VEGETABLE_FOOD_ITEMS as VEGETABLES,
  DAIRY_FOOD_ITEMS as DAIRY,
  LEGUME_FOOD_ITEMS as LEGUMES,
  MEAT_FOOD_ITEMS as MEATS,
  FAT_FOOD_ITEMS as FATS,
  OCCASION_FOOD_ITEMS as OCCASIONS,
};

export const ALL_EXPANDED_FOOD_ITEMS: FoodItemRecord[] = [
  ...STARCH_FOOD_ITEMS,
  ...FRUIT_FOOD_ITEMS,
  ...VEGETABLE_FOOD_ITEMS,
  ...DAIRY_FOOD_ITEMS,
  ...LEGUME_FOOD_ITEMS,
  ...MEAT_FOOD_ITEMS,
  ...FAT_FOOD_ITEMS,
  ...OCCASION_FOOD_ITEMS,
];

if (ALL_EXPANDED_FOOD_ITEMS.length !== FOOD_CATALOG_V2.length) {
  throw new Error('V2 food catalog compatibility adapter lost or duplicated records.');
}
