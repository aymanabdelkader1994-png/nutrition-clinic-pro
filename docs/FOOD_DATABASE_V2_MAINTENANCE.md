# Maintaining the V2 Food Catalog

The V2 JSON files under `src/clinical/food/v2/data/` are the canonical runtime food-composition data source.

## Files

- `starches.json`, `fruits.json`, `vegetables.json`, `dairy.json`, `legumes.json`, `meats.json`, `fats.json`, `occasions.json`
- `sources.ts`: registered data sources and dataset-level citation/licensing notes
- `model.ts`: normalized domain contract and temporary legacy compatibility adapters
- `validation.ts`: structural and clinical-safety validation
- `catalog.ts`: loads and validates all eight JSON sections

The old TypeScript arrays under `src/clinical/food/data/` are retained as a historical migration snapshot only. Runtime consumers receive records adapted from the V2 JSON catalog. Do not edit the old arrays as the canonical source.

## Adding or updating a food

1. Choose the correct section and give the food a stable, unique ID.
2. Store the canonical Arabic and English names separately from aliases and search terms.
3. Specify the exact preparation state and edible portion.
4. Enter nutrient values per 100 g edible portion only.
5. Keep every unknown/unassayed nutrient as `null`; do not use zero for missing data.
6. Record the source dataset, exact source record or table row, release/edition, locator, and matching method.
7. Use `direct_record` only for an exact food/preparation match. Use `documented_proxy` only with an explicit rationale and a clearly identified proxy source.
8. Keep household gram weights separate from exchange factors. Add a household portion only when its gram weight is sourced or reviewed; never infer grams from an exchange factor.
9. Keep exchange mappings optional and separate from analytical nutrients.
10. Add common Arabic/English spelling and colloquial synonyms to aliases. Do not put generic category labels in aliases.

## Evidence rules

- `analytical_table`: direct analytical/composition-table match with traceable source locator.
- `clinic_estimated`: a reviewed estimate or documented proxy; rationale and source are mandatory.
- `recipe_based`: a standardized recipe with ingredient weights, edible yields and preparation assumptions.
- `exchange_only`: exchange/portion information only; calories and all four primary macros must remain null.
- `user_custom`: clinic-entered data, not automatically treated as verified reference data.

USDA FoodData Central provides downloadable JSON/CSV datasets and publishes its data under CC0 1.0. Preserve the exact FDC ID and data type/release used for every imported record. The API is optional; do not make routine food lookup depend on a live API or expose an API key in the client.

For Egyptian NNI values, record the exact NNI table edition and page/row. The Ministry of Health course PDF is a reproduction of selected NNI 2006 rows, not a substitute for documenting the original table edition and its limitations.

## Validation

Run:

```bash
npm run validate:catalog:v2
npm test
npm run lint
npm run build
```

The legacy catalog generator is available only as `npm run generate:legacy-catalog` for historical recovery work. It does not generate the canonical V2 JSON catalog.
