# Food Catalog V2 Enrichment Progress

**Snapshot:** 2026-12-05  
**Catalog:** 677 records across eight canonical V2 JSON datasets  
**Working branch:** `feat/food-v2-nni-enrichment-batch-b`

## Current composition status

| Section | Total | Exchange-only | Analytical table | Clinic-estimated | Recipe-based |
|---|---:|---:|---:|---:|---:|
| Starches | 133 | 47 | 80 | 5 | 1 |
| Fruits | 66 | 19 | 47 | 0 | 0 |
| Vegetables | 91 | 30 | 60 | 0 | 1 |
| Dairy | 31 | 13 | 9 | 9 | 0 |
| Legumes | 31 | 13 | 17 | 1 | 0 |
| Meats and fish | 201 | 94 | 106 | 0 | 1 |
| Fats | 86 | 21 | 65 | 0 | 0 |
| Occasion foods | 38 | 36 | 2 | 0 | 0 |
| **Total** | **677** | **273** | **386** | **15** | **3** |

The 273 exchange-only records retain their exchange/portion role but have no analytical primary macros. They must not be treated as calorie- or macro-calculable foods until supported composition data is added.

## NNI 2006 enrichment completed in the working branch

### Batch A
- Seven direct NNI table matches.
- One documented molasses proxy, explicitly identified as a proxy rather than an assay of a specified molasses type.

### Batch B
Nine direct matches added from the NNI 2006 table reproduced in the MOHP Applied Nutrition coursebook:
- Corn flakes
- Corn starch
- Dried apricots
- HalawaTehinia (sesame halva)
- Honey
- Chickpeas (raw/dried)
- Sardines (raw)
- Chicken luncheon
- Yoghurt

All source values are per 100 g edible portion. COH values are transcribed as published; available carbohydrate remains null where the source does not define it. Explicit zeros remain zero, and unreported sugars/fatty-acid/cholesterol values remain null. Existing household gram weights and exchange mappings were not recalculated during composition enrichment.

The V2 catalog now has **27 NNI-sourced records** in total. This count includes records already present before Batches A and B.

A separate stacked follow-on PR proposes a correction for the boiled skinless chicken drumstick: its current NDB 05073 source is roasted, so the follow-on replaces it with NDB 05671 (braised) as an explicitly documented moist-heat proxy. That correction is not included in this Batch B branch; if applied, it shifts one record from analytical-table to clinic-estimated without changing the exchange-only count.

## Remaining exchange-only workload

The largest remaining groups are:
1. Meats and fish: 94
2. Starches: 47
3. Occasion foods: 36
4. Vegetables: 30
5. Fats: 21
6. Fruits: 19
7. Dairy: 13
8. Legumes: 13

Next enrichment should prioritize exact, commonly selected Egyptian foods with matching preparation state. USDA SR Legacy/FoodData Central is appropriate for exact standard foods; NNI is preferred for Egyptian-specific entries. A raw source row must not be copied directly to a cooked, roasted, grilled, canned, or dried item without a documented conversion or an explicitly labeled proxy.

## Release and runtime status

- The V2 compatibility adapter is the source used by the public clinical food API on the rebuild branch.
- Dedicated tests verify that V2 records resolve through the public food API.
- GitHub unit tests, TypeScript, and production build passed on the latest Batch B commit.
- Cloudflare Workers Builds continues to report preview deployment failures. The dashboard build logs are not accessible through the repository integration, so the exact Cloudflare failure remains unresolved.
- No PR in this workstream has been merged or deployed to production.

## Data integrity rules

- Never infer missing nutrients from exchange factors or household portions.
- Keep unreported values null; do not replace unknowns with zero.
- Preserve source description, release, and exact page/record locator.
- Mark proxies as clinic-estimated and explain the match limitations.
- Review household portions and exchange mappings independently from nutrient composition.
- Keep legacy IDs resolvable when hiding duplicate search entries; point them to a canonical record.
