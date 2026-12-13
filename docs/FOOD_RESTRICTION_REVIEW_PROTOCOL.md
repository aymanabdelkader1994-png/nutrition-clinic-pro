# Food Allergy and Dietary Suitability Review Protocol

## Purpose

This protocol governs the food-level metadata used by the Meal Planner's allergy and dietary-restriction filters. These fields are safety-critical. A missing, incomplete, stale, or ambiguous assessment must remain unreviewed and must never be interpreted as evidence that a food is safe or suitable.

Nutrient composition references (including USDA FoodData Central and Egyptian NNI tables) establish nutrient values. They do **not**, by themselves, establish ingredient completeness, allergen absence, manufacturing cross-contact status, halal status, or suitability for a restrictive diet.

## Required audit evidence

A profile may use `status: 'reviewed'` only after all applicable checks below are complete:

- `ingredientReviewComplete: true`: the complete ingredient identity has been checked for the exact food/preparation/recipe represented by the catalog record.
- `crossContactReviewed: true`: cross-contact risk has been explicitly assessed from a suitable source or documented preparation controls.
- `evidenceNote`: identify the evidence used (for example, manufacturer label/version and access date, documented recipe and ingredient list, or a cited authoritative specification). A nutrient-table citation alone is insufficient.
- `reviewedBy`: the responsible reviewer or clinic role.
- `reviewedAt`: an ISO-compatible date.
- For allergen assessments, `contains` and `mayContain` must both be explicit arrays. An empty `mayContain: []` means cross-contact was actually reviewed and no relevant warning was identified; it does not mean unknown.

If any required element is unavailable, contradictory, or not applicable but unexplained, keep the profile missing or `unreviewed`. Do not use an empty array as a substitute for missing information.

## Allergen review

The supported allergen identifiers currently cover milk, eggs, fish, crustacean shellfish, tree nuts, peanuts, wheat, soy, and sesame.

1. Review the full ingredient list, including sub-ingredients, coatings, marinades, seasonings, cooking fats, and recipe components.
2. Record confirmed allergens in `contains`.
3. Record explicit precautionary statements or documented cross-contact risks in `mayContain`.
4. Do not infer allergen absence from a food name, food group, exchange category, or nutrient profile.
5. For composite dishes, every constituent ingredient must be identified. If any constituent or sub-ingredient is unknown, the profile is not complete.
6. For packaged/brand-specific foods, evidence must match the exact brand/product and current formulation. Re-review when the formulation or supplier changes.
7. If cross-contact information cannot be established, leave `crossContactReviewed` false and the profile will remain ineligible for allergy-restricted plans.

## Dietary suitability review

Suitability must be assessed independently for every selected restriction; one label does not imply another.

- **Vegetarian:** verify the complete ingredient list contains no meat, poultry, fish, seafood, or animal-derived ingredients excluded by the clinic's defined vegetarian standard.
- **Vegan:** verify the complete ingredient list contains no animal-derived ingredients, including dairy, eggs, gelatin, animal fats, and relevant additives.
- **Pescatarian:** verify no meat or poultry; fish/seafood may be acceptable under the patient's stated pattern. Do not infer this from a generic protein category.
- **Gluten-free:** verify ingredients and processing/cross-contact evidence against the clinic's gluten-free standard. A food's name or absence of obvious wheat is not enough.
- **Lactose-free:** verify lactose status from a reliable product specification, label, or validated recipe calculation. Milk-free and lactose-free are not interchangeable.
- **Halal:** require reliable evidence for the exact animal-derived ingredient/product and its sourcing/slaughter/certification where relevant. Never infer halal status from the animal species, country, or generic food name.

Only add a restriction to `suitableFor` when it has been affirmatively reviewed. If a food fails or cannot be verified for a restriction, omit that restriction; if the evidence is incomplete, leave the whole profile unreviewed rather than certifying a partial review.

## Re-review triggers

Re-review a profile when the brand, formulation, supplier, recipe, preparation method, ingredient list, or relevant handling controls change. Do not copy a reviewed profile to a different brand or composite recipe merely because the food names are similar.

## Operational rule

The optimizer intentionally fails closed. When fewer than six foods have complete audited profiles after all selected restrictions and exclusions, it blocks generation rather than constructing a potentially unsafe plan. This is expected behavior until the catalog has been curated and tested; it is not a reason to weaken the checks.
