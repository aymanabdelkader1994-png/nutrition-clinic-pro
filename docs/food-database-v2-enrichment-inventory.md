# V2 Food Catalog — Source-Backed Enrichment Inventory

**Audit baseline:** PR #11 head `d1eaa1de8d8e03e7843114fb2803807daee41d57` on `feat/food-database-rebuild`  
**Audit type:** read-only inventory and prioritization; no nutrient values changed.  
**Catalog:** 677 records across eight canonical JSON sections.

## 1. Verified inventory counts

| Status | Count | Interpretation |
|---|---:|---|
| Exchange-only | 290 | All four primary macros are null; exchange/portion reference only |
| Primary macros present, tracked secondary fields missing | 161 | Not automatically a defect for every secondary field |
| Total | 677 | Current V2 snapshot |

Exchange-only distribution:

- starches: 51
- fruits: 21
- vegetables: 31
- dairy: 14
- legumes: 15
- meats: 101
- fats: 21
- occasions: 36

The earlier “160” figure is stale: the branch contains **161** secondary-incomplete records.

## 2. Evidence and provenance audit finding

Across all 677 records, provenance matching methods currently count as:

- `legacy_unverified`: 380
- `exchange_reference`: 290
- `standardized_recipe`: 3
- `direct_record`: 3
- `documented_proxy`: 1

Of these, 380 records still use `legacy_unverified` matching metadata. Therefore, `analytical_table` plus `verified_standard` must not be treated as independently verified source matching until the source record, food description, preparation state, release/edition and locator are checked. Do not bulk-upgrade these records based only on an existing FDC/NNI ID string.

The 290 exchange-only records all have all four primary macros null and one household portion each. Their portion weights and exchange mappings are still pending independent validation; a populated serving is not proof that its gram weight is reliable.

## 3. Prioritization rules

- **Tier 1 — common Egyptian daily foods / high clinical utility:** foods commonly used in Egyptian meals or frequently relevant to weight, diabetes, dyslipidemia and protein planning. Verify exact raw/cooked state and edible portion first.
- **Tier 2 — regular but more specific / less frequent:** local foods with narrower use, processed foods, selected fish/cheeses, and seasonal traditional drinks/snacks.
- **Tier 3 — niche, imported, branded-like, or composite/recipe-dependent:** do not force a generic proxy. Composite dishes require a defined recipe and yield; otherwise retain exchange-only status.

Priority is a work-order ranking, not a claim that all foods in a tier are equally common. Within each tier, records with direct defensible source matches should be handled before proxy candidates. Hidden duplicate/legacy IDs must be resolved to their canonical record before enrichment.

### Tier 1 — first enrichment batch (0 records)

| Stable ID | Food (AR / EN) | Section | State | Existing portion (not yet revalidated) |
|---|---|---|---|---|

### Tier 2 — second enrichment batch (268 records)

| Stable ID | Food (AR / EN) | Section | State | Existing portion (not yet revalidated) |
|---|---|---|---|---|
| `food_starch_rp_rp_st_002` | تورتيلا دقيق / Flour Tortilla | starches | baked | 30g; حبة (6 إنش); exchange 1 |
| `food_starch_rp_rp_st_004` | عيش مخمر / Sourdough Bread | starches | baked | 29g; نصف شريحة; exchange 1 |
| `food_starch_rp_rp_st_008` | عيش سن / Sunn Bread (Whole Wheat & Bran Egyptian Flatbread) | starches | baked | 28g; ربع رغيف سن; exchange 1 |
| `food_starch_rp_rp_st_012` | بقسماط / Breadsticks / Rusks | starches | baked | 19g; حبتان; exchange 1 |
| `food_starch_rp_rp_st_013` | كعك بالسمسم / Sesame Kaak Ring | starches | baked | 27g; ثلث حلقة (27غ); exchange 1 |
| `food_starch_rp_rp_st_014` | عجينة بيتزا نيئة / Raw Pizza Dough | starches | raw | 32g; كرة عجين صغيرة; exchange 1 |
| `food_starch_rp_rp_st_017` | بانكو / Panko Japanese Breadcrumbs | starches | baked | 20g; ثلث كوب; exchange 1 |
| `food_starch_rp_rp_st_018` | عيش محمر / Fried Pita Croutons | starches | fried | 20g; ثلثا كوب; exchange 1 |
| `food_starch_rp_rp_st_019` | عجينة كنافة / Raw Kunafa Pastry Threads | starches | raw | 29g; قبضة عجين; exchange 1 |
| `food_starch_rp_rp_st_020` | رقاق ناشف / Dry Roqaq Flatbread | starches | baked | 18g; نصف شريحة; exchange 1 |
| `food_starch_rp_rp_st_022` | فريك مطبوخ / Cooked Freekeh (Green Wheat) | starches | cooked | 86g; نصف كوب; exchange 1 |
| `food_starch_rp_rp_st_023` | شعرية ناشفة / Dry Vermicelli Pasta | starches | raw | 20g; 3 ملاعق كبيرة ونصف; exchange 1 |
| `food_starch_rp_rp_st_037` | نودلز أرز مطبوخة / Cooked Rice Noodles | starches | cooked | 63g; ثلث كوب; exchange 1 |
| `food_starch_rp_rp_st_038` | بولنتا مطبوخة / Cooked Cornmeal Polenta | starches | cooked | 81g; ثلث كوب; exchange 1 |
| `food_starch_rp_rp_st_049` | كورن فليكس / Cornflakes Cereal | starches | ready-to-eat | 17g; ثلثا كوب; exchange 1 |
| `food_starch_rp_rp_st_050` | ميوزلي / Muesli Cereal | starches | ready-to-eat | 20g; ربع كوب; exchange 1 |
| `food_starch_rp_rp_st_051` | رقائق النخالة / Bran Flakes Cereal | starches | ready-to-eat | 19g; نصف كوب; exchange 1 |
| `food_starch_rp_rp_st_054` | شرائح لازانيا نيئة / Raw Lasagna Sheets | starches | raw | 20g; ورقة ونصف; exchange 1 |
| `food_starch_rp_rp_st_056` | أودون مطبوخ / Cooked Udon Noodles | starches | cooked | 69g; 6 ملاعق كبيرة ونصف; exchange 1 |
| `food_starch_rp_rp_st_058` | أرز بسمتي مطبوخ / Cooked Basmati Rice | starches | cooked | 59g; 6 ملاعق كبيرة; exchange 1 |
| `food_starch_rp_rp_st_059` | أرز ياسمين مطبوخ / Cooked Jasmine Rice | starches | cooked | 53g; ثلث كوب; exchange 1 |
| `food_starch_rp_rp_st_060` | أرز أربوريو نيء / Raw Arborio Risotto Rice | starches | raw | 19g; ملعقة كبيرة ونصف; exchange 1 |
| `food_starch_rp_rp_st_061` | أرز لزج مطبوخ / Cooked Glutinous Sticky Rice | starches | cooked | 71g; 6 ملاعق كبيرة ونصف; exchange 1 |
| `food_starch_rp_rp_st_062` | فريك نيء / Raw Freekeh Green Wheat | starches | raw | 20g; ملعقتان كبيرتان; exchange 1 |
| `food_starch_rp_rp_st_064` | أرز بسمتي نيء / Raw Basmati Rice | starches | raw | 19g; ملعقة كبيرة ونصف; exchange 1 |
| `food_starch_rp_rp_st_067` | نيوكي بطاطس / Potato Gnocchi | starches | cooked | 40g; ربع كوب; exchange 1 |
| `food_starch_rp_rp_st_071` | نشا ذرة / Cornstarch | starches | raw | 16g; ملعقتان كبيرتان; exchange 1 |
| `food_starch_rp_rp_st_078` | ماسا هارينا / Masa Harina Corn Flour | starches | raw | 20g; ملعقتان كبيرتان ونصف; exchange 1 |
| `food_starch_rp_rp_st_080` | نشا تابيوكا / Tapioca Starch | starches | raw | 17g; ملعقتان كبيرتان; exchange 1 |
| `food_starch_rp_rp_st_081` | نشا بطاطس / Potato Starch | starches | raw | 17g; ملعقتان كبيرتان; exchange 1 |
| `food_starch_rp_rp_st_082` | أروروت / Arrowroot Starch | starches | raw | 17g; ملعقتان كبيرتان; exchange 1 |
| `food_starch_rp_rp_st_090` | قرع نيء / Raw Pumpkin | starches | raw | 230g; كوبان مكعبات; exchange 1 |
| `food_starch_rp_rp_st_091` | قرع مسلوق / Boiled Pumpkin | starches | boiled | 305g; كوب وربع بيوريه; exchange 1 |
| `food_starch_rp_rp_st_096` | بطاطس بيوريه مهروسة دون حليب / Mashed Potatoes (Plain) | starches | cooked | 89g; 7 ملاعق كبيرة; exchange 1 |
| `food_starch_rp_rp_st_097` | ذرة مشوية على الفحم / Grilled Corn on the Cob | starches | grilled | 68g; ثلاثة أرباع كوز; exchange 1 |
| `food_starch_rp_rp_st_104` | كعك أرز مقرمش / Puffed Rice Cakes | starches | ready-to-eat | 18g; قطعتان; exchange 1 |
| `food_starch_rp_rp_st_107` | جرانولا بالعسل / Granola Cereal with Honey | starches | baked | 28g; ربع كوب; exchange 1 |
| `food_starch_rp_rp_st_108` | نودلز سريعة التحضير ناشفة / Dry Instant Ramen Noodles | starches | fried | 25g; ربع قالب; exchange 1 |
| `food_starch_rp_rp_st_109` | كرواسون سادة بالزبدة / Butter Croissant | starches | baked | 33g; نصف حبة كبيرة; exchange 1 |
| `food_starch_rp_rp_st_110` | فطير مشلتت فلاحي / Egyptian Feteer Meshaltet (Flaky Layered Pastry) | starches | baked | 34g; ثلاثة أرباع شريحة; exchange 1 |
| `food_starch_rp_rp_st_111` | عجينة فطيرة بالزبدة نيئة / Raw Shortcrust Pie Pastry | starches | raw | 31g; قطعة عجين; exchange 1 |
| `food_starch_rp_rp_st_113` | عجينة سكونز / Scone Pastry | starches | baked | 32g; قطعة; exchange 1 |
| `food_starch_rp_rp_st_114` | بطاطس مقلية بالزيت / French Fried Potatoes | starches | fried | 36g; نصف حبة صغيرة; exchange 1 |
| `food_starch_rp_rp_st_115` | حب العزيز جاف / Tiger Nuts (Chufa / Hab el-Aziz) | starches | dried | 25g; 3 ملاعق كبيرة ونصف; exchange 1 |
| `food_starch_rp_rp_st_117` | صلصة هويسين صينية / Hoisin Sauce | starches | cooked | 34g; ملعقتان كبيرتان; exchange 1 |
| `food_starch_rp_rp_st_120` | دبس رمان طبيعي / Pomegranate Molasses | starches | cooked | 23g; 3 ملاعق صغيرة ونصف; exchange 1 |
| `food_starch_rp_rp_st_122` | عسل نحل طبيعي / Pure Bee Honey | starches | raw | 18g; ملعقتان صغيرتان ونصف; exchange 1 |
| `food_starch_rp_rp_st_123` | شراب القيقب الطبيعي / Pure Maple Syrup | starches | raw | 22g; 3 ملاعق صغيرة ونصف; exchange 1 |
| `food_starch_rp_rp_st_124` | شراب أغاف العضوي / Agave Nectar | starches | raw | 20g; ملعقة كبيرة; exchange 1 |
| `food_starch_rp_rp_st_125` | عسل أسود مصري (دبس قصب السكر) / Egyptian Black Honey (Sugarcane Molasses) | starches | cooked | 20g; ملعقة كبيرة; exchange 1 |
| `food_starch_rp_rp_st_126` | سكر جوز الهند / Coconut Palm Sugar | starches | raw | 16g; 4 ملاعق صغيرة; exchange 1 |
| `food_fruit_rp_rp_fr_001` | دبس تمر طبيعي / Natural Date Molasses / Silan | fruits | cooked | 21g; ملعقة كبيرة; exchange 1 |
| `food_fruit_rp_rp_fr_002` | شوكولاتة داكنة 70% / Dark Chocolate 70% Cacao | fruits | ready-to-eat | 33g; 3 مربعات; exchange 0 |
| `food_fruit_rp_rp_fr_003` | شوكولاتة بالحليب / Milk Chocolate Bar | fruits | ready-to-eat | 25g; مربعان ونصف; exchange 0 |
| `food_fruit_rp_rp_fr_004` | مربى فراولة طبيعية / Strawberry Jam | fruits | cooked | 22g; ملعقة كبيرة; exchange 1 |
| `food_fruit_rp_rp_fr_005` | مربى مشمش طبيعية / Apricot Jam | fruits | cooked | 23g; ملعقة كبيرة; exchange 1 |
| `food_fruit_rp_rp_fr_006` | مربى برتقال طبيعية / Orange Marmalade | fruits | cooked | 23g; ملعقة كبيرة; exchange 1 |
| `food_fruit_rp_rp_fr_007` | مرزبان لوز حلو / Almond Marzipan Paste | fruits | ready-to-eat | 21g; ملعقة كبيرة ونصف; exchange 0 |
| `food_fruit_rp_rp_fr_008` | شوكولاتة بالبندق للدهن / Hazelnut Cocoa Spread | fruits | ready-to-eat | 25g; ملعقة كبيرة; exchange 0 |
| `food_fruit_rp_rp_fr_009` | شراب ذرة حلو / Corn Syrup | fruits | raw | 20g; ملعقة كبيرة; exchange 1 |
| `food_fruit_rp_rp_fr_010` | دبس خروب طبيعي / Carob Molasses | fruits | cooked | 21g; ملعقة كبيرة; exchange 1 |
| `food_fruit_rp_rp_fr_011` | شربات سكر تقليدي / Sugar Syrup (Qatr / Shira) | fruits | cooked | 22g; ملعقة كبيرة; exchange 1 |
| `food_fruit_rp_rp_fr_012` | حلاوة طحينية سمسم / Sesame Halva (Halawa Tahiniya) | fruits | ready-to-eat | 27g; ملعقة كبيرة ونصف; exchange 0 |
| `food_fruit_rp_rp_fr_013` | حبيبات شوكولاتة نصف حلوة / Semi-Sweet Chocolate Chips | fruits | ready-to-eat | 23g; ملعقتان كبيرتان; exchange 0 |
| `food_fruit_rp_rp_fr_039` | فاكهة التنين طازجة نيئة (دراجون فروت) / Fresh Dragon Fruit (Pitaya) | fruits | raw | 115g; نصف حبة متوسطة; exchange 1 |
| `food_fruit_rp_rp_fr_044` | مشمش مجفف (مشمشية) / Dried Apricots (Mishmishiya) | fruits | dried | 24g; 3 ملاعق كبيرة (4-5 أنصاف); exchange 1 |
| `food_fruit_rp_rp_fr_047` | مانجو مجففة طبيعية / Dried Mango Slices | fruits | dried | 19g; حبتان ونصف شرائح; exchange 1 |
| `food_fruit_rp_rp_fr_049` | مانغوستين طازجة نيئة / Fresh Mangosteen | fruits | raw | 86g; حبتان وثلاثة أرباع; exchange 1 |
| `food_fruit_rp_rp_fr_055` | بلح أصفر/أحمر زغلول طازج / Fresh Zaghloul / Samani Dates (Balah) | fruits | raw | 38g; تمرتان ونصف; exchange 1 |
| `food_fruit_rp_rp_fr_056` | عجوة تمر مهروسة / Date Paste (Ajwa) | fruits | ready-to-eat | 20g; ملعقة كبيرة; exchange 1 |
| `food_fruit_rp_rp_fr_057` | قمر الدين جاف (لفائف مشمش) / Qamar el-Din (Dried Apricot Paste Sheet) | fruits | dried | 19g; قطعة مربعة; exchange 1 |
| `food_fruit_rp_rp_fr_062` | عصير مانجو طبيعي غير محلى / Natural Mango Juice (No Added Sugar) | fruits | raw | 115g; نصف كوب; exchange 1 |
| `food_veg_rp_rp_vg_001` | ملوخية خضراء طازجة نيئة / Fresh Molokhia Greens (Jute Mallow) | vegetables | raw | 86g; كوب أوراق مفرومة; exchange 1 |
| `food_veg_rp_rp_vg_006` | بروكلي مطهو على البخار / Steamed Broccoli | vegetables | cooked | 78g; نصف كوب; exchange 1 |
| `food_veg_rp_rp_vg_012` | فلفل رومي مشوي بالفرن / Roasted Bell Pepper | vegetables | roasted | 77g; نصف كوب; exchange 1 |
| `food_veg_rp_rp_vg_014` | كوسة مشوية بالفرن دون زيت / Grilled Zucchini (Fat-Free) | vegetables | grilled | 105g; نصف كوب; exchange 1 |
| `food_veg_rp_rp_vg_018` | قرنبيط مشوي بالفرن / Roasted Cauliflower | vegetables | roasted | 78g; نصف كوب; exchange 1 |
| `food_veg_rp_rp_vg_020` | مشروم مشوي دون زيت / Grilled Mushrooms (Fat-Free) | vegetables | grilled | 61g; نصف كوب; exchange 1 |
| `food_veg_rp_rp_vg_025` | خس بلدي طازج نيء / Raw Egyptian Romaine Lettuce | vegetables | raw | 47g; كوب أوراق مفرومة; exchange 1 |
| `food_veg_rp_rp_vg_026` | باذنجان مشوي بالفرن (بابا غنوج سادة) / Roasted Eggplant Pulp (Plain) | vegetables | roasted | 88g; نصف كوب لب; exchange 1 |
| `food_veg_rp_rp_vg_027` | طماطم مشوية بالفرن / Roasted Tomatoes | vegetables | roasted | 93g; نصف كوب; exchange 1 |
| `food_veg_rp_rp_vg_028` | بصل مسلوق بالماء / Boiled Onions | vegetables | boiled | 105g; نصف كوب; exchange 1 |
| `food_veg_rp_rp_vg_030` | خيار مخلل قليل الملح / Pickled Cucumbers (Low-Sodium) | vegetables | canned | 215g; حبتان متوسطتان; exchange 1 |
| `food_veg_rp_rp_vg_041` | جزر مشوي بالفرن دون زيت / Roasted Carrots | vegetables | roasted | 41g; نصف كوب; exchange 1 |
| `food_veg_rp_rp_vg_043` | بوك تشوي مطهو على البخار / Steamed Bok Choy | vegetables | cooked | 85g; نصف كوب; exchange 1 |
| `food_veg_rp_rp_vg_047` | شمر مطبوخ بالبخار / Cooked Fennel Bulb | vegetables | cooked | 96g; نصف كوب; exchange 1 |
| `food_veg_rp_rp_vg_054` | بسلة سكرية قرون نيئة (شوجر سناب) / Raw Sugar Snap Peas | vegetables | raw | 63g; كوب قرون; exchange 1 |
| `food_veg_rp_rp_vg_060` | سلق بلدي طازج نيء / Raw Swiss Chard (Selq) | vegetables | raw | 36g; كوب أوراق; exchange 1 |
| `food_veg_rp_rp_vg_061` | كرنب أوراق أخضر نيء (كولارد) / Raw Collard Greens | vegetables | raw | 36g; كوب مفروم; exchange 1 |
| `food_veg_rp_rp_vg_065` | بصل شالوت صغير نيء / Raw Shallots | vegetables | raw | 30g; حبتان صغيرتان; exchange 1 |
| `food_veg_rp_rp_vg_069` | فلفل هابانيرو شديد الحرارة / Raw Habanero Pepper | vegetables | raw | 57g; نصف كوب مفروم; exchange 1 |
| `food_veg_rp_rp_vg_070` | فلفل بوبلانو مكسيكي نيء / Raw Poblano Pepper | vegetables | raw | 98g; حبة متوسطة; exchange 1 |
| `food_veg_rp_rp_vg_071` | فلفل عين الطائر التايلاندي حار / Raw Bird's Eye Chili | vegetables | raw | 57g; نصف كوب مفروم; exchange 1 |
| `food_veg_rp_rp_vg_072` | فلفل هالابينو مخلل شرائح / Pickled Jalapeño Slices | vegetables | canned | 105g; نصف كوب; exchange 1 |
| `food_veg_rp_rp_vg_073` | أعشاب بحرية نوري مجففة / Dried Nori Seaweed Sheets | vegetables | dried | 11g; 4 أوراق كبيرة; exchange 1 |
| `food_veg_rp_rp_vg_074` | أعشاب بحرية واكامي مجففة / Dried Wakame Seaweed | vegetables | dried | 11g; ملعقتان كبيرتان جافة; exchange 1 |
| `food_veg_rp_rp_vg_075` | أعشاب بحرية كومبو مجففة / Dried Kombu Kelp | vegetables | dried | 8g; شريحة جافة; exchange 1 |
| `food_veg_rp_rp_vg_078` | طماطم كاملة مقشرة معلبة / Canned Whole Peeled Tomatoes | vegetables | canned | 120g; نصف كوب; exchange 1 |
| `food_veg_rp_rp_vg_080` | ملوخية جافة ناشفة مطحونة / Dry Powdered Molokhia Leaves | vegetables | dried | 9g; ملعقتان كبيرتان بودرة; exchange 1 |
| `food_veg_rp_rp_vg_081` | ورق عنب طازج/مسلوق / Boiled Grape Leaves (Waraq Enab) | vegetables | boiled | 43g; 8-10 ورقات مسلوقة; exchange 1 |
| `food_veg_rp_rp_vg_082` | رجلة خضراء طازجة نيئة (بربير) / Fresh Purslane Leaves (Regla) | vegetables | raw | 43g; كوب أوراق; exchange 1 |
| `food_veg_rp_rp_vg_086` | لفت مخلل بلدي أحمر / Traditional Egyptian Pickled Turnip (Left) | vegetables | canned | 125g; نصف كوب شرائح; exchange 1 |
| `food_veg_rp_rp_vg_087` | مخلل خضار مشكل بلدي (طرشي) / Egyptian Mixed Pickled Vegetables (Torshi) | vegetables | canned | 150g; كوب مخلل مشكل; exchange 1 |
| `food_dairy_rp_da_007` | لبن زبادي طازج / Fresh Traditional Yogurt | dairy | ready-to-eat | 245g; كوب; exchange 1 |
| `food_dairy_rp_da_014` | لبن خالي اللاكتوز منزوع الدسم / Lactose-Free Skim Milk | dairy | ready-to-eat | 240g; كوب; exchange 1 |
| `food_dairy_rp_da_016` | لبن لوز بدون سكر / Unsweetened Almond Milk | dairy | ready-to-eat | 245g; كوب; exchange 1 |
| `food_dairy_rp_da_017` | لبن شوفان بدون سكر / Unsweetened Oat Milk | dairy | ready-to-eat | 245g; كوب; exchange 1 |
| `food_dairy_rp_da_018` | لبن صويا بدون سكر / Unsweetened Soy Milk | dairy | ready-to-eat | 245g; كوب; exchange 1 |
| `food_dairy_rp_da_019` | لبن أرز غير محلى / Unsweetened Rice Milk | dairy | ready-to-eat | 245g; كوب; exchange 1 |
| `food_dairy_rp_da_020` | لبن كاجو غير محلى / Unsweetened Cashew Milk | dairy | ready-to-eat | 245g; كوب; exchange 1 |
| `food_dairy_rp_da_021` | لبن قنب غير محلى / Hemp Milk | dairy | ready-to-eat | 245g; كوب; exchange 1 |
| `food_dairy_rp_da_022` | لبن بسلة غير محلى / Pea Protein Milk | dairy | ready-to-eat | 245g; كوب; exchange 1 |
| `food_dairy_rp_da_023` | لبن كتان غير محلى / Flax Milk | dairy | ready-to-eat | 245g; كوب; exchange 1 |
| `food_dairy_rp_da_024` | لبن مكاداميا غير محلى / Macadamia Milk | dairy | ready-to-eat | 245g; كوب; exchange 1 |
| `food_dairy_rp_da_025` | لبن جوز الهند للشرب / Coconut Milk Beverage (Carton) | dairy | ready-to-eat | 245g; كوب; exchange 1 |
| `food_dairy_rp_da_026` | لبن لوز محلى خفيفاً / Lightly Sweetened Almond Milk | dairy | ready-to-eat | 245g; كوب; exchange 1 |
| `food_dairy_rp_da_027` | لبن شوفان محلى خفيفاً / Lightly Sweetened Oat Milk | dairy | ready-to-eat | 245g; كوب; exchange 1 |
| `food_legume_rp_leg_001` | فول جاف نيء / Raw Dry Fava Beans | legumes | raw | 35g; 3 ملاعق كبيرة ونصف; exchange 1 |
| `food_legume_rp_leg_005` | فاصوليا حمراء مطبوخة / Cooked Red Kidney Beans | legumes | cooked | 89g; نصف كوب; exchange 1 |
| `food_legume_rp_leg_013` | عدس أصفر مطبوخ / Cooked Yellow Lentils | legumes | cooked | 78g; 6 ملاعق كبيرة ونصف; exchange 1 |
| `food_legume_rp_leg_016` | لوبيا مطبوخة / Cooked Black-Eyed Peas (Cowpeas) | legumes | cooked | 97g; نصف كوب; exchange 1 |
| `food_legume_rp_leg_017` | بسلة مجروشة مطبوخة / Cooked Split Yellow/Green Peas | legumes | cooked | 93g; نصف كوب; exchange 1 |
| `food_legume_rp_leg_018` | ترمس مطبوخ حلو / Cooked Lupini / Termis Beans | legumes | cooked | 100g; ثلثا كوب; exchange 1 |
| `food_legume_rp_leg_019` | حمص محمص (قضامة) / Dry Roasted Chickpeas (Qedameh) | legumes | ready-to-eat | 32g; ثلث كوب; exchange 1 |
| `food_legume_rp_leg_020` | دال توور مطبوخ / Cooked Toor Dal (Yellow Pigeon Peas) | legumes | cooked | 98g; نصف كوب; exchange 1 |
| `food_legume_rp_leg_021` | دال أوراد مطبوخ / Cooked Urad Dal (Black Gram) | legumes | cooked | 105g; نصف كوب; exchange 1 |
| `food_legume_rp_leg_022` | دال حمص شانا مطبوخ / Cooked Chana Dal | legumes | cooked | 78g; 7 ملاعق كبيرة; exchange 1 |
| `food_legume_rp_leg_023` | فول مدمس معلب مصفى / Canned Fava Beans (Drained) | legumes | ready-to-eat | 150g; نصف كوب; exchange 1 |
| `food_legume_rp_leg_024` | فول أخضر حراتي طازج / Fresh Green Fava Beans (Harati) | legumes | raw | 150g; كوب ونصف; exchange 1 |
| `food_legume_rp_leg_025` | عدس أصفر نيء / Raw Yellow Lentils | legumes | raw | 32g; ملعقتان كبيرتان ونصف; exchange 1 |
| `food_legume_rp_leg_026` | حمص معلب مصفى / Canned Chickpeas (Drained) | legumes | ready-to-eat | 98g; ثلثا كوب; exchange 1 |
| `food_legume_rp_leg_027` | دقيق حمص طبيعي / Chickpea Besan Flour | legumes | raw | 34g; 6 ملاعق كبيرة; exchange 1 |
| `food_meat_rp_mt_001` | ماش مطبوخ / Cooked Mung Beans | meats | cooked | 105g; نصف كوب; exchange 1 |
| `food_meat_rp_mt_002` | حمص نيء / Raw Dried Chickpeas | meats | raw | 34g; ملعقتان كبيرتان  ونصف; exchange 1 |
| `food_meat_rp_mt_006` | دبوس فراخ بدون جلد مشوي / Grilled Skinless Chicken Drumstick | meats | grilled | 29g; نصف دبوس; exchange 1 |
| `food_meat_rp_mt_007` | دبوس فراخ بدون جلد نيء / Raw Skinless Chicken Drumstick | meats | raw | 36g; نصف دبوس; exchange 1 |
| `food_meat_rp_mt_014` | حمص بطحينة / Hummus with Tahini | meats | cooked | 115g; حصة معيارية; exchange 0 |
| `food_meat_rp_mt_015` | طعمية / Egyptian Taameya / Falafel | meats | cooked | 60g; حبتان  ونصف; exchange 0 |
| `food_meat_rp_mt_016` | دقيق حمص / Chickpea Flour (Besan) | meats | raw | 34g; حصة معيارية; exchange 1 |
| `food_meat_rp_mt_017` | حمص معلب / Canned Chickpeas (Drained) | meats | ready-to-eat | 98g; كوب; exchange 1 |
| `food_meat_rp_mt_018` | دال حمص مطبوخ / Cooked Chana Dal (Split Chickpeas) | meats | cooked | 78g; حصة معيارية; exchange 1 |
| `food_meat_rp_mt_019` | دال أوراد مطبوخ / Cooked Urad Dal (Black Gram) | meats | cooked | 105g; نصف كوب; exchange 1 |
| `food_meat_rp_mt_020` | دال توور مطبوخ / Cooked Toor Dal (Split Pigeon Peas) | meats | cooked | 98g; نصف كوب; exchange 1 |
| `food_meat_rp_mt_021` | حمص محمص / Roasted Chickpeas | meats | roasted | 32g; ثلث كوب; exchange 1 |
| `food_meat_rp_mt_022` | ترمس مطبوخ / Cooked Lupini Beans (Termis) | meats | cooked | 100g; كوب; exchange 1 |
| `food_meat_rp_mt_023` | بسلة مجروشة مطبوخة / Cooked Split Peas | meats | cooked | 93g; نصف كوب; exchange 1 |
| `food_meat_rp_mt_025` | كبدة بقري نيئة / Raw Beef Liver | meats | raw | 34g; شريحة  )501 غ( = 3 حصص; exchange 1 |
| `food_meat_rp_mt_029` | لحم بقري قليل الدهن في الفرن / Baked Lean Beef | meats | baked | 25g; 25 جم; exchange 1 |
| `food_meat_rp_mt_030` | لحم بقري قليل الدهن مشوي / Lean Beef | meats | cooked | 25g; 25 جم; exchange 1 |
| `food_meat_rp_mt_031` | لحم بقري قليل الدهن نيء / Raw Lean Beef | meats | raw | 32g; 32 جم; exchange 1 |
| `food_meat_rp_mt_034` | سمان مشوي / Grilled Quail | meats | grilled | 24g; حصة معيارية; exchange 1 |
| `food_meat_rp_mt_036` | حمام في الفرن / Baked Pigeon / Squab | meats | baked | 29g; حصة معيارية; exchange 1 |
| `food_meat_rp_mt_039` | رومي مدخن / Smoked Turkey | meats | ready-to-eat | 47g; حصة معيارية; exchange 1 |
| `food_meat_rp_mt_063` | بسطرمة / Pastrami | meats | cooked | 23g; حصة معيارية; exchange 1 |
| `food_meat_rp_mt_067` | لحم جملي مطبوخ / Cooked Camel Meat | meats | cooked | 22g; 22 جم; exchange 1 |
| `food_meat_rp_mt_068` | لحم جملي نيء / Raw Camel Meat | meats | raw | 34g; 34 جم; exchange 1 |
| `food_meat_rp_mt_071` | لحم بقري مفروم قليل الدهن مشوح / Lean Ground Beef | meats | cooked | 25g; 25 جم; exchange 1 |
| `food_meat_rp_mt_077` | كابوريا مقلدة / Imitation Crab (Surimi) | meats | cooked | 92g; 5 أصابع; exchange 1 |
| `food_meat_rp_mt_080` | ماكريل معلب بالزيت / Canned Mackerel in Oil | meats | ready-to-eat | 34g; 34 جم; exchange 1 |
| `food_meat_rp_mt_081` | جمبري نهري مطبوخ / Cooked Freshwater Shrimp | meats | cooked | 42g; حبة; exchange 1 |
| `food_meat_rp_mt_084` | أويستر نيء / Raw Oysters | meats | raw | 74g; حبة ونصف; exchange 1 |
| `food_meat_rp_mt_085` | سردين طازج نيء / Raw Fresh Sardines | meats | raw | 36g; 36 جم; exchange 1 |
| `food_meat_rp_mt_098` | محار مطبوخ / Cooked Clams / Oysters | meats | cooked | 27g; حصة معيارية; exchange 1 |
| `food_meat_rp_mt_099` | بلح البحر مطبوخ / Cooked Mussels | meats | cooked | 29g; حصة معيارية; exchange 1 |
| `food_meat_rp_mt_101` | كاليماري مشوي / Grilled Calamari | meats | grilled | 33g; حصة معيارية; exchange 1 |
| `food_meat_rp_mt_109` | سجق فراخ / Chicken Sausage | meats | cooked | 45g; إصبع; exchange 1 |
| `food_meat_rp_mt_111` | جناح فراخ مقلي / Fried Chicken Wing | meats | fried | 27g; 27 جم; exchange 1 |
| `food_meat_rp_mt_115` | ورك فراخ بدون جلد مقلي / Fried Skinless Chicken Thigh | meats | fried | 25g; ورك متوسط  )07 غ(; exchange 1 |
| `food_meat_rp_mt_116` | صدر فراخ مقلي / Fried Chicken Breast | meats | fried | 21g; صدر متوسط  )021 غ(; exchange 1 |
| `food_meat_rp_mt_117` | برجر نباتي / Plant-Based Veggie Burger Patty | meats | cooked | 45g; حصة معيارية; exchange 1 |
| `food_meat_rp_mt_118` | لحم صويا جاف / Dry Textured Soy Protein (TVP) | meats | dried | 14g; ملعقتان كبيرتان  ونصف; exchange 1 |
| `food_meat_rp_mt_119` | سيتان / Seitan (Wheat Gluten) | meats | cooked | 34g; 34 جم; exchange 1 |
| `food_meat_rp_mt_120` | جبنة بيضاء لايت / Light White Cheese (Reduced-Fat Feta) | meats | cooked | 58g; 58 جم; exchange 1 |
| `food_meat_rp_mt_121` | جبنة قريش / Egyptian Quraish / Cottage Cheese | meats | cooked | 56g; ربع كوب; exchange 1 |
| `food_meat_rp_mt_123` | فسيخ / Feseekh (Cured Grey Mullet) | meats | cooked | 33g; 33 جم; exchange 1 |
| `food_meat_rp_mt_125` | بربوني نيء / Raw Red Mullet | meats | raw | 38g; 38 جم; exchange 1 |
| `food_meat_rp_mt_127` | كنعد مشوي / Grilled Kingfish | meats | grilled | 27g; قطعة فيليه  )041 غ(; exchange 1 |
| `food_meat_rp_mt_128` | كنعد نيء / Raw Kingfish | meats | raw | 34g; قطعة فيليه  )081 غ(; exchange 1 |
| `food_meat_rp_mt_131` | دنيس مشوي / Grilled Sea Bream | meats | grilled | 30g; 30 جم; exchange 1 |
| `food_meat_rp_mt_132` | دنيس نيء / Raw Sea Bream | meats | raw | 33g; قطعة فيليه; exchange 1 |
| `food_meat_rp_mt_133` | بوري مشوي / Grilled Grey Mullet | meats | grilled | 28g; قطعة فيليه  )39 غ(; exchange 1 |
| `food_meat_rp_mt_134` | بوري نيء / Raw Grey Mullet | meats | raw | 36g; قطعة فيليه  )021 غ(; exchange 1 |
| `food_meat_rp_mt_136` | كاليماري مقلي / Fried Breaded Calamari | meats | fried | 39g; حصة معيارية; exchange 1 |
| `food_meat_rp_mt_137` | جمبري مقلي / Fried Breaded Shrimp | meats | fried | 33g; حبتان  كبيرتان; exchange 1 |
| `food_meat_rp_mt_138` | سمك القد مقلي / Fried Breaded Cod Fillet | meats | fried | 35g; قطعة فيليه  )502 غ(; exchange 1 |
| `food_meat_rp_mt_139` | بلطي مقلي / Fried Tilapia | meats | fried | 31g; قطعة فيليه  )501 غ(; exchange 1 |
| `food_meat_rp_mt_140` | سالمون مقلي / Fried Salmon | meats | fried | 30g; قطعة فيليه; exchange 1 |
| `food_meat_rp_mt_141` | برجر لحم مشوي / Grilled Beef Burger Patty | meats | grilled | 30g; حصة معيارية; exchange 1 |
| `food_meat_rp_mt_142` | لانشون بقري / Beef Luncheon Meat | meats | cooked | 54g; حصة معيارية; exchange 1 |
| `food_meat_rp_mt_144` | إسكالوب بانيه / Breaded Beef Escalope (Pané) | meats | cooked | 26g; حبة; exchange 1 |
| `food_meat_rp_mt_145` | لحم ضاني مسلوق / Boiled Lamb | meats | boiled | 24g; 24 جم; exchange 1 |
| `food_meat_rp_mt_146` | لحم بقري مفروم مشوح / Sautéed Ground Beef | meats | cooked | 26g; 26 جم; exchange 1 |
| `food_meat_rp_mt_148` | سلامي بقري / Beef Salami | meats | cooked | 56g; حصة معيارية; exchange 1 |
| `food_meat_rp_mt_149` | لحم ضاني مفروم نيء / Raw Ground Lamb | meats | raw | 42g; 42 جم; exchange 1 |
| `food_meat_rp_mt_150` | ستيك بقري مشوي / Grilled Beef Steak | meats | grilled | 26g; قطعة  )061 غ( = 6 حصص; exchange 1 |
| `food_meat_rp_mt_151` | ستيك بقري نيء / Raw Beef Steak | meats | raw | 34g; قطعة  )512 غ( = 6 حصص; exchange 1 |
| `food_meat_rp_mt_152` | كبدة بقري مقلية / Pan-Fried Beef Liver | meats | fried | 28g; شريحة  )58 غ( = 3 حصص; exchange 1 |
| `food_meat_rp_mt_153` | لحم ضاني في الفرن / Baked Lamb | meats | baked | 27g; 27 جم; exchange 1 |
| `food_meat_rp_mt_154` | لحم ضاني مشوي / Grilled Lamb | meats | grilled | 29g; 29 جم; exchange 1 |
| `food_meat_rp_mt_155` | لحم ضاني نيء / Raw Lamb | meats | raw | 41g; 41 جم; exchange 1 |
| `food_meat_rp_mt_156` | لحم بقري مفروم في الفرن / Baked Ground Beef | meats | baked | 28g; 28 جم; exchange 1 |
| `food_meat_rp_mt_157` | لحم بقري مفروم مشوي / Grilled Ground Beef | meats | grilled | 27g; 27 جم; exchange 1 |
| `food_meat_rp_mt_158` | لحم بقري مفروم نيء / Raw Ground Beef | meats | raw | 41g; 41 جم; exchange 1 |
| `food_meat_rp_mt_159` | لانشون فراخ / Chicken Luncheon Meat | meats | cooked | 61g; حصة معيارية; exchange 1 |
| `food_meat_rp_mt_160` | ناجتس فراخ / Chicken Nuggets | meats | cooked | 49g; حبتان  ونصف; exchange 1 |
| `food_meat_rp_mt_161` | كبدة فراخ مقلية / Pan-Cooked / Fried Chicken Liver | meats | fried | 27g; حصة معيارية; exchange 1 |
| `food_meat_rp_mt_162` | فراخ مشوية على الفحم / Charcoal-Grilled Chicken | meats | grilled | 26g; ربع فرخة  )051 غ(; exchange 1 |
| `food_meat_rp_mt_165` | فراخ بانيه / Breaded Chicken Cutlet (Pané) | meats | cooked | 30g; صدر متوسط  )561 غ(; exchange 1 |
| `food_meat_rp_mt_167` | هوت دوج بقري / Beef Hot Dog / Frankfurter | meats | cooked | 60g; إصبع  وربع; exchange 1 |
| `food_meat_rp_mt_168` | ريش ضاني مشوية / Grilled Lamb Ribs | meats | grilled | 32g; حصة معيارية; exchange 1 |
| `food_meat_rp_mt_169` | بيبروني بقري / Beef Pepperoni | meats | cooked | 39g; شريحة; exchange 1 |
| `food_meat_rp_mt_170` | سجق بقري مشوي / Grilled Beef Sausage | meats | grilled | 38g; 38 جم; exchange 1 |
| `food_meat_rp_mt_171` | شاورما لحمة / Beef Shawarma | meats | cooked | 28g; 28 جم; exchange 1 |
| `food_meat_rp_mt_172` | شاورما فراخ / Chicken Shawarma | meats | cooked | 27g; 27 جم; exchange 1 |
| `food_meat_rp_mt_173` | كفتة مشوية / Grilled Kofta | meats | grilled | 31g; 31 جم; exchange 1 |
| `food_meat_rp_mt_174` | شرائح دجاج نباتية / Plant-Based Chick'n Strips | meats | cooked | 30g; حصة معيارية; exchange 1 |
| `food_meat_rp_mt_175` | سجق نباتي / Plant-Based Vegetarian Sausage | meats | cooked | 34g; 34 جم; exchange 1 |
| `food_meat_rp_mt_176` | توفو طري / Soft Tofu | meats | cooked | 97g; 97 جم; exchange 1 |
| `food_meat_rp_mt_177` | توفو حريري / Silken Tofu | meats | cooked | 145g; 145 جم; exchange 1 |
| `food_meat_rp_mt_178` | تمبيه / Tempeh | meats | cooked | 34g; 34 جم; exchange 1 |
| `food_meat_rp_mt_180` | جبنة عكاوي / Akkawi Cheese | meats | cooked | 43g; 43 جم; exchange 1 |
| `food_meat_rp_mt_181` | جبنة مثلثات / Processed Triangle Cheese Wedges | meats | cooked | 65g; حصة معيارية; exchange 1 |
| `food_meat_rp_mt_182` | بانير / Paneer Cheese | meats | cooked | 38g; حصة معيارية; exchange 1 |
| `food_meat_rp_mt_186` | جبنة بيضاء دمياطي / Egyptian Domiati White Cheese | meats | cooked | 48g; 48 جم; exchange 1 |
| `food_meat_rp_mt_187` | أومليت / Omelet (Cooked Whole Egg) | meats | cooked | 66g; حصة معيارية; exchange 1 |
| `food_meat_rp_mt_188` | بيض مخفوق / Scrambled Egg | meats | cooked | 70g; حبة كبيرة  وربع; exchange 1 |
| `food_meat_rp_mt_189` | بيض بوشيه / Poached Egg | meats | cooked | 56g; حبة كبيرة; exchange 1 |
| `food_meat_rp_mt_190` | بيض مقلي / Fried Egg | meats | fried | 51g; حبة متوسطة; exchange 1 |
| `food_meat_rp_mt_192` | بيض نيء / Raw Whole Egg | meats | raw | 56g; حبة كبيرة; exchange 1 |
| `food_meat_rp_mt_193` | فيليه سمك بانيه / Breaded Fried Fish Fillet (Pané) | meats | cooked | 52g; قطعة فيليه; exchange 1 |
| `food_meat_rp_mt_194` | سردين مقلي / Fried Sardines | meats | fried | 32g; 32 جم; exchange 1 |
| `food_meat_rp_mt_195` | بربوني مقلي / Fried Red Mullet | meats | fried | 33g; 33 جم; exchange 1 |
| `food_meat_rp_mt_196` | سمك موسى مقلي / Fried Sole Fish | meats | fried | 35g; قطعة فيليه; exchange 1 |
| `food_fat_rp_ft_001` | زبدة لب عباد الشمس / Sunflower Seed Butter | fats | ready-to-eat | 9g; ملعقة كبيرة; exchange 1 |
| `food_fat_rp_ft_002` | بذور خشخاش / Poppy Seeds, Dried | fats | dried | 12g; ملعقة كبيرة ونصف; exchange 1 |
| `food_fat_rp_ft_005` | لب القرع محمص / Pumpkin Seeds, Roasted | fats | roasted | 10g; ملعقة كبيرة ونصف; exchange 1 |
| `food_fat_rp_ft_007` | لب عباد الشمس مملح / Sunflower Seed Kernels, Roasted Salted | fats | roasted | 10g; 10 جم; exchange 1 |
| `food_fat_rp_ft_015` | زبدة نباتية / Plant-Based Butter Spread | fats | ready-to-eat | 6g; ملعقة كبيرة; exchange 1 |
| `food_fat_rp_ft_016` | بارميزان نباتي / Vegan Parmesan Alternative | fats | ready-to-eat | 35g; حصة معيارية; exchange 1 |
| `food_fat_rp_ft_017` | جبنة قشقوان / Kashkaval Cheese | fats | ready-to-eat | 27g; حصة معيارية; exchange 1 |
| `food_fat_rp_ft_018` | جبنة رومي / Egyptian Rumi Cheese (Aged Hard Cheese) | fats | ready-to-eat | 26g; حصة معيارية; exchange 1 |
| `food_fat_rp_ft_027` | حلوم / Halloumi Cheese | fats | ready-to-eat | 32g; حصة معيارية; exchange 1 |
| `food_fat_rp_ft_039` | كريمة شوفان / Oat Culinary Cream | fats | ready-to-eat | 38g; ملعقتان كبيرتان  ونصف; exchange 1 |
| `food_fat_rp_ft_040` | كريمة كاجو / Cashew Cream (Blended Recipe) | fats | ready-to-eat | 23g; ملعقة كبيرة ونصف; exchange 1 |
| `food_fat_rp_ft_041` | جبنة كاجو / Cashew Cheese Spread (Cultured Recipe) | fats | ready-to-eat | 14g; ملعقة كبيرة; exchange 1 |
| `food_fat_rp_ft_042` | ثومية / Toum (Middle Eastern Garlic Sauce) | fats | ready-to-eat | 8g; ملعقة كبيرة; exchange 1 |
| `food_fat_rp_ft_043` | طحينة بالخل / Seasoned Tahini Dressing (Tahini with Vinegar) | fats | ready-to-eat | 19g; حصة معيارية; exchange 1 |
| `food_fat_rp_ft_045` | صلصة خل وزيت / Oil & Vinegar Vinaigrette Dressing | fats | ready-to-eat | 10g; 10 جم; exchange 1 |
| `food_fat_rp_ft_051` | زيت بذور اليقطين / Pumpkin Seed Oil | fats | ready-to-eat | 5g; ملعقة صغيرة; exchange 1 |
| `food_fat_rp_ft_057` | زيت نباتي / Vegetable Oil (Blended Cooking Oil) | fats | ready-to-eat | 5g; ملعقة صغيرة; exchange 1 |
| `food_fat_rp_ft_062` | عين جمل محمص / Walnuts, Roasted | fats | roasted | 7g; ملعقة كبيرة; exchange 1 |
| `food_fat_rp_ft_064` | دقيق لوز / Almond Flour, Blanched | fats | raw | 10g; ملعقة كبيرة ونصف; exchange 1 |
| `food_fat_rp_ft_071` | زبدة فستق / Pistachio Butter | fats | ready-to-eat | 11g; 11 جم; exchange 1 |
| `food_fat_rp_ft_084` | كاجو محمص / Cashews, Dry Roasted, Unsalted | fats | roasted | 11g; حبات; exchange 1 |
| `food_occasion_rp_occ_001` | بلح باللبن / Ramadan Dates with Milk Drink | occasions | ready-to-eat | 250g; كوب متوسط; exchange 0 |
| `food_occasion_rp_occ_002` | قمر الدين / Qamar Al-Din Apricot Nectar | occasions | ready-to-eat | 250g; كوب متوسط; exchange 0 |
| `food_occasion_rp_occ_003` | عرقسوس مصري / Traditional Licorice Infusion (Erq Sous) | occasions | ready-to-eat | 250g; كوب متوسط; exchange 0 |
| `food_occasion_rp_occ_004` | كركديه بالسكر / Sweetened Hibiscus Drink (Karkadeh) | occasions | ready-to-eat | 250g; كوب متوسط; exchange 0 |
| `food_occasion_rp_occ_005` | تمر هندي طبيعي بدون سكر / Unsweetened Tamarind Drink | occasions | ready-to-eat | 250g; كوب متوسط; exchange 0 |
| `food_occasion_rp_occ_006` | تمر هندي بالسكر / Sweetened Tamarind Drink | occasions | ready-to-eat | 250g; كوب متوسط; exchange 0 |
| `food_occasion_rp_occ_007` | دوم طبيعي بدون سكر / Unsweetened Doum Palm Drink | occasions | ready-to-eat | 250g; كوب متوسط; exchange 0 |
| `food_occasion_rp_occ_008` | دوم باللبن / Doum Palm Drink with Milk | occasions | ready-to-eat | 250g; كوب متوسط; exchange 0 |
| `food_occasion_rp_occ_010` | سوبيا مصرية / Egyptian Sobia Coconut Milk Drink | occasions | ready-to-eat | 250g; كوب متوسط; exchange 0 |
| `food_occasion_rp_occ_011` | طبق خشاف رمضاني (7 قطع فواكه مجففة) / Ramadan Khoshaf Dried Fruit Compote (7 pieces) | occasions | ready-to-eat | 180g; طبق صغير; exchange 0 |
| `food_occasion_rp_occ_032` | لب أسمر مصري (بذر بطيخ أسود) / Egyptian Black Watermelon Seeds (El-Leb El-Asmar, 1/8 kg) | occasions | ready-to-eat | 125g; ثمن كيلو (125 جم); exchange 0 |
| `food_occasion_rp_occ_033` | لب سوري (بذور دوار الشمس بقشرها) / Syrian Sunflower Seeds (El-Leb El-Souri, 1/8 kg) | occasions | ready-to-eat | 125g; ثمن كيلو (125 جم); exchange 0 |
| `food_occasion_rp_occ_034` | لب أبيض مصري (بذور القرع/اليقطين) / Egyptian White Pumpkin Seeds (El-Leb El-Abyad, 1/8 kg) | occasions | ready-to-eat | 125g; ثمن كيلو (125 جم); exchange 0 |
| `food_occasion_rp_occ_035` | لب خشب مصري / Egyptian Wood / Squash Seeds (El-Leb El-Khashab, 1/8 kg) | occasions | ready-to-eat | 125g; ثمن كيلو (125 جم); exchange 0 |

### Tier 3 — defer pending demand, direct source, or recipe evidence (22 records)

| Stable ID | Food (AR / EN) | Section | State | Existing portion (not yet revalidated) |
|---|---|---|---|---|
| `food_occasion_rp_occ_009` | كوب خروب طبيعي / Traditional Carob Drink (Kharroub) | occasions | ready-to-eat | 250g; كوب متوسط; exchange 0 |
| `food_occasion_rp_occ_012` | كنافة محشية بالقشطة/المكسرات / Stuffed Kunafa with Cream / Nuts (Palm Size) | occasions | ready-to-eat | 140g; قطعة حجم كف اليد; exchange 0 |
| `food_occasion_rp_occ_013` | بسبوسة بالسمن والقطر / Traditional Semolina Basbousa (Palm Size) | occasions | ready-to-eat | 125g; قطعة حجم كف اليد; exchange 0 |
| `food_occasion_rp_occ_014` | بقلاوة شرقية محشية / Stuffed Baklava (3 pieces) | occasions | ready-to-eat | 75g; 3 قطع متوسطة; exchange 0 |
| `food_occasion_rp_occ_015` | قطايف مقلية بالمسكرات / Fried Qatayef with Nuts and Syrup (2 pieces) | occasions | ready-to-eat | 90g; قطعتان; exchange 0 |
| `food_occasion_rp_occ_016` | بلح الشام المقلي بالقطر / Balah El Sham with Sugar Syrup (2 pieces) | occasions | ready-to-eat | 90g; قطعتان; exchange 0 |
| `food_occasion_rp_occ_017` | زلابية / لقمة القاضي / Zalabia / Luqaimat Dumplings (5 pieces) | occasions | ready-to-eat | 85g; 5 حبات; exchange 0 |
| `food_occasion_rp_occ_018` | قراقيش سادة فلاحي / Plain Egyptian Qaraqeesh | occasions | ready-to-eat | 25g; حبة واحدة; exchange 0 |
| `food_occasion_rp_occ_019` | منين بالعجوة والتمر / Meneen Date Paste Stuffed Roll | occasions | ready-to-eat | 30g; حبة واحدة; exchange 0 |
| `food_occasion_rp_occ_020` | سمبوسك مقلية بالجبن/اللحم / Fried Sambousek Pastry | occasions | ready-to-eat | 35g; حبة واحدة; exchange 0 |
| `food_occasion_rp_occ_021` | جلاش أو رقاق باللحم المفروم / Phyllo / Roqaq Pie with Minced Meat (1/2 Palm) | occasions | ready-to-eat | 80g; نصف حجم كف اليد; exchange 0 |
| `food_occasion_rp_occ_022` | قطايف باللحم المفروم / Savory Qatayef with Minced Beef | occasions | ready-to-eat | 40g; حبة واحدة; exchange 0 |
| `food_occasion_rp_occ_023` | قطايف بالجبنة المقلية / Savory Qatayef with White Cheese | occasions | ready-to-eat | 40g; حبة واحدة; exchange 0 |
| `food_occasion_rp_occ_024` | سبرنج رولز بالخضار / Vegetable Spring Roll | occasions | ready-to-eat | 40g; حبة واحدة; exchange 0 |
| `food_occasion_rp_occ_025` | سبرنج رولز باللحم / Meat Spring Roll | occasions | ready-to-eat | 40g; حبة واحدة; exchange 0 |
| `food_occasion_rp_occ_026` | كحك العيد سادة بالسمن البلدي / Traditional Plain Eid Kahk | occasions | ready-to-eat | 35g; حبة واحدة; exchange 0 |
| `food_occasion_rp_occ_027` | كحك العيد بالعجوة / Eid Kahk with Date Filling (Agwa) | occasions | ready-to-eat | 42g; حبة واحدة; exchange 0 |
| `food_occasion_rp_occ_028` | كحك العيد بالمكسرات وعين الجمل / Eid Kahk with Walnut / Nut Filling | occasions | ready-to-eat | 42g; حبة واحدة; exchange 0 |
| `food_occasion_rp_occ_029` | بسكويت العيد بالنشادر والزبدة / Eid Ammonia Butter Biscuit | occasions | ready-to-eat | 20g; حبة واحدة; exchange 0 |
| `food_occasion_rp_occ_030` | بيتي فور مشكل بالسمن والشوكولاتة / Petit Four Butter Cookie with Jam / Chocolate | occasions | ready-to-eat | 20g; حبة واحدة; exchange 0 |
| `food_occasion_rp_occ_031` | غريبة دايبة بالسمن البلدي / Ghorayeba Melt-in-Mouth Butter Cookie | occasions | ready-to-eat | 30g; حبة واحدة; exchange 0 |
| `food_occasion_rp_occ_036` | لب بطيخ أصفر/أحمر مصري / Egyptian Salted Watermelon Seeds (Leb El-Bateekh, 1/8 kg) | occasions | ready-to-eat | 125g; ثمن كيلو (125 جم); exchange 0 |

## 4. Secondary-field gap profile (161 records)

Frequency of missing fields (one record may miss multiple fields):

- `transFatG`: 153
- `cholesterolMg`: 20
- `monounsaturatedFatG`: 19
- `polyunsaturatedFatG`: 19
- `saturatedFatG`: 17
- `sodiumMg`: 13
- `potassiumMg`: 13
- `calciumMg`: 13
- `ironMg`: 13
- `waterG`: 12
- `fiberG`: 8
- `availableCarbsG`: 4
- `addedSugarsG`: 4
- `totalSugarsG`: 2

The most frequent gap is trans fat (153/161). This is often not a clinically meaningful reason to block the food record. Do not invent zero for unreported trans fat. Distinguish “not reported by source” from “analytically measured zero”; if the model cannot express that distinction, preserve null and document the limitation.

### Full secondary-incomplete record list

| Stable ID | Food (AR / EN) | Section | Missing fields | Evidence / match |
|---|---|---|---|---|
| `food_starch_rp_rp_st_001` | عيش شامي / Shami Pita Bread | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_003` | عيش جاودار / Rye Bread | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_006` | مافن إنجليزي / English Muffin | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_007` | عيش فينو / Fino Roll Bread (Egyptian Baguette) | starches | saturatedFatG, transFatG, monounsaturatedFatG, polyunsaturatedFatG, cholesterolMg, sodiumMg, potassiumMg, calciumMg, ironMg, waterG | recipe_based / standardized_recipe |
| `food_starch_rp_rp_st_009` | عيش شامي أسمر / Brown Shami Bread | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_016` | بقسماط مطحون / Dry Breadcrumbs | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_021` | برغل مطبوخ / Cooked Bulgur Wheat | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_030` | شوفان نيء / Raw Rolled Oats | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_031` | كينوا مطبوخة / Cooked Quinoa | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_032` | كينوا نيئة / Raw Quinoa | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_033` | كسكس مطبوخ / Cooked Couscous | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_034` | كسكس نيء / Raw Couscous | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_035` | شعير مطبوخ / Cooked Whole Barley | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_036` | برغل نيء / Raw Bulgur Grain | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_039` | حنطة سوداء نيئة / Raw Buckwheat Groats | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_040` | حنطة سوداء مطبوخة / Cooked Buckwheat | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_041` | أمارانت نيء / Raw Amaranth Grain | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_042` | أمارانت مطبوخ / Cooked Amaranth | starches | saturatedFatG, transFatG, monounsaturatedFatG, polyunsaturatedFatG, cholesterolMg | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_043` | دخن نيء / Raw Pearl Millet | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_044` | دخن مطبوخ / Cooked Millet | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_045` | تيف نيء / Raw Teff Grain | starches | transFatG, cholesterolMg | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_046` | حنطة قديمة نيئة / Raw Spelt / Farro | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_048` | أرز بري مطبوخ / Cooked Wild Rice | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_052` | أرز منفوش / Puffed Rice Cereal | starches | transFatG, monounsaturatedFatG, polyunsaturatedFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_053` | لسان عصفور مطبوخ (تقدير باستخدام المكرونة المطبوخة) / Cooked Orzo (USDA Plain Cooked Pasta Proxy) | starches | transFatG | clinic_estimated / legacy_unverified |
| `food_starch_rp_rp_st_057` | سوبا مطبوخ / Cooked Soba Buckwheat Noodles | starches | fiberG, transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_063` | شعير نيء / Raw Pearl Barley | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_065` | ردة ناعمة / Wheat Bran | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_066` | نخالة شوفان / Oat Bran | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_068` | دقيق ذرة أصفر نيء / Raw Yellow Corn Flour | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_069` | دقيق أبيض / All-Purpose White Flour | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_070` | دقيق أسمر بلدي / Whole Wheat Flour | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_072` | لؤلؤ تابيوكا ناشف / Dry Tapioca Pearls | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_073` | دقيق شوفان / Oat Flour | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_074` | دقيق أرز / White Rice Flour | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_075` | سميد بسبوسة / Semolina (Durum Wheat Farina) | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_076` | دقيق عيش قوي / High-Protein Bread Flour | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_077` | دقيق ذاتي التخمر / Self-Rising Flour | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_079` | دقيق حنطة سوداء / Buckwheat Flour | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_105` | فشار محضر بالهواء الساخن / Air-Popped Popcorn | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_112` | عجينة بف باستري مورقة مجمدة (نيئة) / Puff Pastry, Frozen, Ready-to-Bake (Raw) | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_116` | لبن مكثف محلى / Sweetened Condensed Milk | starches | transFatG | analytical_table / legacy_unverified |
| `food_starch_rp_rp_st_121` | سكر أبيض مائد / Granulated White Sugar | starches | fiberG, saturatedFatG, transFatG, monounsaturatedFatG, polyunsaturatedFatG, cholesterolMg, sodiumMg, potassiumMg, calciumMg, ironMg, waterG | clinic_estimated / legacy_unverified |
| `food_starch_rp_rp_st_127` | سكر بني / Brown Sugar | starches | fiberG, saturatedFatG, transFatG, monounsaturatedFatG, polyunsaturatedFatG, cholesterolMg, sodiumMg, potassiumMg, calciumMg, ironMg, waterG | clinic_estimated / legacy_unverified |
| `food_starch_rp_rp_st_128` | سكر بودرة ناعم / Powdered / Confectioners Sugar | starches | fiberG, saturatedFatG, transFatG, monounsaturatedFatG, polyunsaturatedFatG, cholesterolMg, sodiumMg, potassiumMg, calciumMg, ironMg | clinic_estimated / legacy_unverified |
| `food_fruit_rp_rp_fr_014` | تمر مجدول فاخر / Medjool Dates | fruits | saturatedFatG, monounsaturatedFatG, polyunsaturatedFatG, cholesterolMg | analytical_table / legacy_unverified |
| `food_fruit_rp_rp_fr_031` | تين مجفف / Dried Figs | fruits | availableCarbsG, totalSugarsG, addedSugarsG, saturatedFatG, transFatG, monounsaturatedFatG, polyunsaturatedFatG, cholesterolMg | analytical_table / direct_record |
| `food_fruit_rp_rp_fr_045` | برقوق مجفف (قراصيا) / Dried Prunes (Qarasya) | fruits | transFatG | analytical_table / legacy_unverified |
| `food_dairy_rp_da_001` | لبن كامل الدسم / Whole Cow Milk | dairy | transFatG | analytical_table / legacy_unverified |
| `food_dairy_rp_da_002` | زبادي سادة كامل الدسم / Plain Whole Milk Yogurt | dairy | saturatedFatG, transFatG, monounsaturatedFatG, polyunsaturatedFatG, cholesterolMg, sodiumMg, potassiumMg, calciumMg, ironMg, waterG | clinic_estimated / legacy_unverified |
| `food_dairy_rp_da_004` | لبن مبخر كامل الدسم / Evaporated Whole Milk | dairy | saturatedFatG, transFatG, monounsaturatedFatG, polyunsaturatedFatG, cholesterolMg, sodiumMg, potassiumMg, calciumMg, ironMg, waterG | clinic_estimated / legacy_unverified |
| `food_dairy_rp_da_005` | كيفير سادة كامل الدسم / Plain Whole Milk Kefir | dairy | saturatedFatG, transFatG, monounsaturatedFatG, polyunsaturatedFatG, cholesterolMg, sodiumMg, potassiumMg, calciumMg, ironMg, waterG | clinic_estimated / legacy_unverified |
| `food_dairy_rp_da_006` | لبن رايب كامل الدسم / Whole Rayeb Buttermilk | dairy | saturatedFatG, transFatG, monounsaturatedFatG, polyunsaturatedFatG, cholesterolMg, sodiumMg, potassiumMg, calciumMg, ironMg, waterG | clinic_estimated / legacy_unverified |
| `food_dairy_rp_da_008` | لبن بودرة كامل الدسم / Whole Dry Milk Powder | dairy | saturatedFatG, transFatG, monounsaturatedFatG, polyunsaturatedFatG, cholesterolMg, sodiumMg, potassiumMg, calciumMg, ironMg, waterG | clinic_estimated / legacy_unverified |
| `food_dairy_rp_da_009` | لبن قليل الدسم (1%-2%) / Low-Fat Milk (1%-2%) | dairy | saturatedFatG, transFatG, monounsaturatedFatG, polyunsaturatedFatG, cholesterolMg, sodiumMg, potassiumMg, calciumMg, ironMg, waterG | clinic_estimated / legacy_unverified |
| `food_dairy_rp_da_010` | زبادي سادة قليل الدسم / Low-Fat Plain Yogurt | dairy | saturatedFatG, transFatG, monounsaturatedFatG, polyunsaturatedFatG, cholesterolMg, sodiumMg, potassiumMg, calciumMg, ironMg, waterG | clinic_estimated / legacy_unverified |
| `food_dairy_rp_da_011` | لبن فرز (خالي الدسم) / Skim Milk (Fat-Free) | dairy | saturatedFatG, transFatG, monounsaturatedFatG, polyunsaturatedFatG, cholesterolMg, sodiumMg, potassiumMg, calciumMg, ironMg, waterG | clinic_estimated / legacy_unverified |
| `food_dairy_rp_da_012` | لبن مخيض (خالي الدسم) / Nonfat Cultured Buttermilk | dairy | saturatedFatG, transFatG, monounsaturatedFatG, polyunsaturatedFatG, cholesterolMg, sodiumMg, potassiumMg, calciumMg, ironMg, waterG | clinic_estimated / legacy_unverified |
| `food_dairy_rp_da_013` | لبن بودرة خالي الدسم / Nonfat Dry Milk Powder | dairy | transFatG | analytical_table / legacy_unverified |
| `food_legume_rp_leg_007` | عدس بني نيء / Raw Brown Lentils | legumes | availableCarbsG, addedSugarsG | clinic_estimated / documented_proxy |
| `food_legume_rp_leg_008` | حمص حب جاف نيء / Chickpeas (Mature Seeds), Raw | legumes | availableCarbsG, addedSugarsG | analytical_table / direct_record |
| `food_legume_rp_leg_010` | فاصوليا بيضاء صغيرة مطبوخة / Cooked Small Navy Beans | legumes | cholesterolMg | analytical_table / legacy_unverified |
| `food_meat_rp_mt_011` | صدر فراخ في الفرن / Baked Chicken Breast | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_012` | صدر فراخ مشوي / Grilled Chicken Breast | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_026` | لحم بتلو في الفرن / Baked Veal | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_027` | لحم بتلو مشوي / Grilled Veal | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_028` | لحم بتلو نيء / Raw Veal | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_032` | وز في الفرن / Baked Goose | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_033` | وز نيء / Raw Goose | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_035` | سمان نيء / Raw Quail | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_037` | حمام نيء / Raw Pigeon / Squab | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_040` | بط في الفرن / Baked Duck | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_045` | ورك فراخ بدون جلد مسلوق / Boiled Skinless Chicken Thigh | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_046` | صدر فراخ مسلوق / Boiled Chicken Breast | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_047` | كبدة فراخ نيئة / Raw Chicken Liver | meats | availableCarbsG, totalSugarsG, addedSugarsG, saturatedFatG, transFatG, monounsaturatedFatG, polyunsaturatedFatG, cholesterolMg | analytical_table / direct_record |
| `food_meat_rp_mt_049` | لحم بط نيء / Raw Duck Meat | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_051` | سمك القد نيء / Raw Cod Fish | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_052` | سردين معلب بالزيت / Canned Sardines in Oil | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_053` | ماكريل مشوي / Grilled Mackerel | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_054` | ماكريل نيء / Raw Mackerel | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_055` | بلطي مشوي / Grilled Tilapia | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_056` | بلطي نيء / Raw Tilapia | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_057` | تونة معلبة بالزيت / Canned Tuna in Oil | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_060` | سالمون في الفرن / Baked Salmon | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_061` | سالمون مشوي / Grilled Salmon | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_062` | سالمون نيء / Raw Salmon | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_064` | أرانب في الفرن / Baked Rabbit | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_065` | أرانب مطبوخة / Cooked Rabbit | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_066` | أرانب نيئة / Raw Rabbit | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_072` | باسترامي / Pastrami | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_073` | لحم ماعز في الفرن / Baked Goat Meat | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_074` | لحم ماعز نيء / Raw Goat Meat | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_079` | سالمون مدخن / Smoked Salmon | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_082` | كافيار / Caviar | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_083` | أنشوجة طازجة نيئة / Raw Fresh Anchovies | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_087` | سمك بولاك نيء / Raw Pollock Fish | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_088` | قرموط نيء / Raw Catfish | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_089` | هاليبوت نيء / Raw Halibut | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_092` | رنجة مشوية / Grilled Herring | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_093` | رنجة نيئة / Raw Herring | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_094` | أنشوجة معلبة بالزيت / Canned Anchovies in Oil | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_095` | تراوت مشوي / Grilled Trout | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_096` | تراوت نيء / Raw Trout | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_097` | أخطبوط مطبوخ / Cooked Octopus | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_102` | كاليماري نيء / Raw Calamari | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_103` | جمبري مسلوق / Boiled Shrimp | meats | fiberG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_104` | جمبري مشوي / Grilled Shrimp | meats | fiberG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_105` | جمبري نيء / Raw Shrimp | meats | fiberG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_106` | قاروص مشوي / Grilled Sea Bass | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_107` | قاروص نيء / Raw Sea Bass | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_108` | سمك القد في الفرن / Baked Cod Fish | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_110` | فرخة كاملة في الفرن / Baked Whole Chicken | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_114` | دبوس فراخ بدون جلد مقلي / Fried Skinless Chicken Drumstick | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_122` | بياض بيض / Egg White (Raw) | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_124` | رنجة مدخنة / Smoked Herring | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_129` | هامور مشوي / Grilled Grouper | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_130` | هامور نيء / Raw Grouper | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_147` | لحم بقري مملح / Corned / Salted Beef | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_163` | فراخ مسلوقة / Boiled Chicken | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_166` | صفار بيض / Egg Yolk (Raw) | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_184` | جبنة فيتا / Feta Cheese | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_185` | موتزاريلا / Whole Milk Mozzarella Cheese | meats | transFatG | analytical_table / legacy_unverified |
| `food_meat_rp_mt_191` | بيض مسلوق / Hard-Boiled Whole Egg | meats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_004` | صنوبر / Pine Nuts, Raw | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_008` | لب عباد الشمس محمص / Sunflower Seed Kernels, Dry Roasted, Unsalted | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_009` | لب عباد الشمس نيء / Sunflower Seed Kernels, Raw / Dried | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_010` | سمسم / Sesame Seeds, Whole, Dried | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_011` | بذر كتان / Flaxseed, Whole / Raw | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_013` | عين جمل نيء / Walnuts, English, Raw | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_014` | طحينة / Tahini (Sesame Paste) | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_020` | مونتيري جاك / Monterey Jack Cheese | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_021` | جرير / Gruyere Cheese | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_022` | جبنة زرقاء / Blue Cheese | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_023` | بري / Brie Cheese | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_024` | جودة / Gouda Cheese | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_026` | بروفولون / Provolone Cheese | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_029` | شيدر / Cheddar Cheese | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_030` | كاجو نيء / Cashews, Raw | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_034` | زبدة لوز / Almond Butter, Creamy | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_044` | صلصة ثاوزند آيلاند / Thousand Island Salad Dressing, Regular | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_046` | صلصة سيزر / Caesar Salad Dressing, Regular | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_049` | زيت بذرة القطن / Cottonseed Oil | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_052` | زيت بذور العنب / Grapeseed Oil | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_053` | زيت عصفر / Safflower Oil | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_055` | زيت جوز / Walnut Oil | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_058` | زيت ذرة / Corn Oil | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_059` | زيت سمسم / Sesame Oil | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_060` | زيت عباد الشمس / Sunflower Oil | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_061` | بذور بطيخ مجففة / Watermelon Seed Kernels, Dried | fats | fiberG, transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_065` | زيت أفوكادو / Avocado Oil | fats | transFatG, cholesterolMg | analytical_table / legacy_unverified |
| `food_fat_rp_ft_067` | زيت زيتون / Olive Oil (Standard Culinary) | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_069` | بندق محمص / Hazelnuts, Dry Roasted, Unsalted | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_070` | بيكان محمص / Pecans, Dry Roasted, Unsalted | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_072` | زبدة كاجو / Cashew Butter, Plain | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_073` | مكادميا نيئة / Macadamia Nuts, Raw | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_074` | جوز برازيلي / Brazil Nuts, Dried / Raw | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_075` | بيكان نيء / Pecans, Raw | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_076` | بندق نيء / Hazelnuts, Raw | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_080` | فول سوداني مملح / Peanuts, Roasted, Salted | fats | transFatG | analytical_table / legacy_unverified |
| `food_fat_rp_ft_083` | كاجو مملح / Cashews, Dry Roasted, Salted | fats | transFatG | analytical_table / legacy_unverified |
| `food_hibiscus_tea_karkadeh` | كركديه مصري مغلي أو منقوع (بدون سكر) / Egyptian Hibiscus Infusion (Karkadeh, Unsweetened) | occasions | monounsaturatedFatG, polyunsaturatedFatG | analytical_table / legacy_unverified |

## 5. Data-quality gates before any write

For every candidate enrichment:

1. Match exact food identity, variety/cut, preparation state, edible portion and source record description.
2. Prefer Egyptian NNI tables for exact Egyptian foods; otherwise use a directly matching USDA FoodData Central record. Record dataset edition/release and exact FDC ID/table page-row.
3. If no direct match exists, allow a documented proxy only when identity and preparation are close enough; label it `clinic_estimated` + `documented_proxy`, record source ID and rationale, and do not present it as an assay of the target food.
4. For composite foods (feteer, taameya, shawarma, kofta, mixed drinks/desserts, etc.), use a standardized recipe with ingredient weights, edible yield and cooking assumptions; otherwise leave analytical fields null.
5. Preserve carbohydrate basis semantics. Do not calculate available carbohydrate unless source definitions support it.
6. Validate each household measure against the stated gram weight using a credible source or reviewed measurement. Do not derive grams from exchange factors.
7. Reconcile exchange mapping separately from analytical nutrients. Never let an exchange equivalent create calories/macros.
8. Preserve unknown values as null; zero is allowed only when the source explicitly reports zero or a documented calculation supports zero.
9. Add tests for every modified record: source provenance, state, per-100g values, null semantics, portion scaling and exchange behavior.

## 6. Execution sequence

- Batch A: Tier 1 direct-source candidates; first deliver a source-match worksheet before changing JSON.
- Batch B: Tier 1 proxy/recipe candidates, individually justified.
- Batch C: Tier 2 direct matches.
- Tier 3 remains exchange-only unless a clear clinical-use case and defensible source/recipe are found.
- After each batch: V2 validation, focused data tests, full tests, TypeScript, production build, and a before/after diff of all changed nutrient and portion fields.

**No V2 record was changed by this inventory. This document does not declare the catalog complete.**
