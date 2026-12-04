# Food Database Rebuild — Audit and Implementation Plan

Status: approved direction; implementation branch created. This document records the read-only baseline before replacing the food catalog architecture.

## Baseline inspected

Repository: `aymanabdelkader1994-png/nutrition-clinic-pro`
Base branch for this work: `fix/clinical-food-and-planner-remediation`
Baseline commit: `7dfb5a7d6b627e980058deb90fa82bee79d82bd4`
Implementation branch: `feat/food-database-rebuild`

The canonical V2 catalog currently contains 677 records across eight JSON sections. Four exchange-only records now have composition profiles: two direct NNI 2006 table matches (dried figs and raw chicken liver), one exact USDA SR Legacy match (raw mature chickpeas), and one clearly labelled USDA generic-lentil proxy for brown lentils. The exchange-only count is now 290:

| Module | Records | Analytical table | Clinic estimate | Recipe based | Exchange only |
|---|---:|---:|---:|---:|---:|
| Starches | 133 | 77 | 4 | 1 | 51 |
| Fruits | 66 | 45 | 0 | 0 | 21 |
| Vegetables | 91 | 59 | 0 | 1 | 31 |
| Dairy | 31 | 8 | 9 | 0 | 14 |
| Legumes | 31 | 15 | 1 | 0 | 15 |
| Meats & cheeses | 201 | 99 | 0 | 1 | 101 |
| Fats | 86 | 65 | 0 | 0 | 21 |
| Occasions | 38 | 2 | 0 | 0 | 36 |
| **Total** | **677** | **370** | **14** | **3** | **290** |

- 290/677 records (42.8%) have no analytical energy/macronutrient profile.
- 161 additional records have all four primary values but at least one tracked secondary nutrient is missing. This is a completeness flag, not proof that every secondary field is clinically required.
- Exchange-only entries are not automatically defects: some composite dishes and poorly specified foods should remain unassayed until a defensible source or standardized recipe is available.

## Confirmed architecture and maintenance risks

1. Food records are embedded in eight TypeScript arrays and aggregated by `data/index.ts`.
2. Eight Python category generators write those TypeScript arrays. The generators mix source extraction, mapping, portion construction, and serialization.
3. `build_full_catalog.py` still hard-codes an expected catalog size of 676, while the inspected branch has 677 records.
4. Several changes in the current remediation branch exist only in generated TypeScript output, not in the generator inputs/mappings. A later generator run can therefore revert those changes (including the newly added boiled-beef record and the orzo/puff-pastry updates).
5. The current `FoodItemRecord` combines food identity, nutrient composition, household portions, and exchange mapping in one record. This makes it harder to update one concern without affecting the others.
6. `FoodDataSource` is a source registry, but record-level provenance is too coarse for reliable multi-source or nutrient-specific traceability.
7. Search, nutrient scaling, recall, and meal planning consume the catalog through shared types and functions. The rebuild must preserve a compatibility adapter until all consumers are migrated and tested.

## Current V2 migration status

- All 677 records are now stored in normalized V2 JSON sections and loaded as the runtime source of truth.
- Existing application consumers receive a compatibility-adapted `FoodItemRecord` shape, preserving IDs, nutrient values, portions, exchange factors and internal codes.
- Curated Egyptian Arabic/English aliases are now carried into the existing search engine for core foods including baladi bread, rice, ful medames, molokhia, buffalo milk, chicken breast, boiled egg and chicken liver.
- Four duplicate records from overlapping meat/legume modules now point to canonical records. Their old IDs remain available for saved plans, but are hidden from new search results; aliases were merged into the canonical entries.
- Two NNI 2006 rows were imported with page-level locators; raw mature chickpeas were matched directly to USDA SR Legacy FDC 173756; and raw brown lentils use a documented proxy to USDA generic raw lentils FDC 172420. Their carbohydrate calculation basis remains `unspecified` and available carbohydrate remains null because the reproduced table does not define whether its COH value includes/excludes fibre.

## Target design

Build a curated, offline-first food composition catalog with independent layers:

- **Food identity:** stable ID, canonical Arabic/English names, aliases/synonyms, food group, edible portion, and explicit preparation state.
- **Composition profile:** values per 100 g edible portion; unknown values remain null; carbohydrate definition is explicit.
- **Provenance:** dataset/source, source record/table/page, release/publication year, source food description, matching method, and whether values are direct analytical data, a documented proxy, or a standardized recipe estimate.
- **Portions:** household measure and gram weight are separate from exchange equivalents. A household weight must have a defensible source or be labelled as a reviewed estimate.
- **Exchange mappings:** separate, optional mappings to a named exchange system. Exchange values must never be used to synthesize analytical nutrients.
- **Search metadata:** Arabic spelling variants, colloquial aliases, transliterations, English aliases, and deterministic ranking.
- **Branded products:** a separate product layer; label-derived values must not be confused with generic food-composition records.

The app should continue to work offline from a bundled curated dataset. Do not make the core recall or meal planner depend on live third-party API availability.

## Source policy

1. **USDA FoodData Central** is the principal broad composition source where the food and preparation state are a defensible match. Preserve exact FDC IDs and data type/release. FDC data are public domain/CC0; cite USDA in-app and in dataset metadata.
2. **Egyptian NNI tables** take priority for directly matched Egyptian foods. The available official references need bibliographic/page-level verification before importing. FAO/INFOODS currently lists Egypt's 1996 table; an Egyptian Ministry of Health educational PDF reproduces an NNI 2006 composition table. Do not silently conflate these editions.
3. **FAO/INFOODS directory** is a discovery and evaluation resource, not itself a universal nutrient dataset or endorsement of every listed table.
4. **Open Food Facts** may support a separate branded-product workflow only after checking product completeness and license obligations. Its entries are user-contributed and may be inaccurate; it is not the primary source for generic foods.
5. **Proxies** are permitted only when the food identity/preparation is sufficiently close, with explicit proxy labeling, source record, rationale, and review status. Do not label a proxy as an analytical assay of the target food.
6. **Recipes/composite foods** require a defined ingredient recipe, edible yields, cooking/retention assumptions, and explicit recipe-based status. Do not assign generic macros to a mixed dish from a calorie-only leaflet.
7. **Unknown stays null.** Never derive nutrients from exchange lists or silently convert missing values to zero.

## Implementation sequence

### Phase 0 — data contract and migration safety
- Introduce normalized types and a versioned catalog manifest without deleting current records.
- Add validators for stable IDs, source references, preparation states, per-100g basis, portion weights, nutrient plausibility, and null semantics.
- Add a compatibility adapter that exposes the legacy `FoodItemRecord` shape to current consumers.
- Make the build reproducible from committed source inputs; generated output must not contain hand-edited records that disappear on regeneration.

### Phase 1 — high-value food coverage
Prioritize common Egyptian foods and common clinical foods: baladi bread, rice, pasta/orzo, potatoes, eggs, chicken, common beef cuts, fish, milk/yogurt/cheese, fava beans/lentils/chickpeas, common vegetables/fruits, cooking oils, nuts, and common local dishes with standardized recipes where defensible.

For each record, capture exact state (raw/cooked/boiled/grilled/fried), edible part, and source match. Avoid one generic record standing for materially different cuts or preparation methods.

### Phase 2 — search and portions
- Add common Egyptian colloquial synonyms and spelling variants.
- Add household measures such as loaf fraction, egg, piece, tablespoon, cup, slice, and serving only where gram weights are grounded.
- Keep direct grams available.
- Separate food search from exchange-list filtering and show data quality/provenance clearly.

### Phase 3 — integration and validation
- Migrate recall and meal planner through the compatibility adapter.
- Verify all calculations remain null-safe and no unknown nutrients become zero.
- Add regression tests for Arabic/English search, preparation variants, household scaling, custom foods, exchange mappings, recipe estimates, and old saved plans.
- Compare representative outputs before/after migration and document intentional changes.
- Remove the legacy catalog only after all consumers and tests use the new catalog successfully.

## Non-goals / safeguards

- Do not replace the app's clinical calculators or redesign unrelated workspaces.
- Do not add a live API dependency to normal food entry.
- Do not force the exchange-only count to zero as a cosmetic target.
- Do not merge PR #10 or deploy production as part of this rebuild without separate explicit approval.
