import type { FoodDataSource } from '../types';

/**
 * Curated source registry for the V2 catalog.
 * URLs identify the dataset documentation; record-level IDs and match decisions
 * remain on each food record and must be reviewed independently.
 */
export const FOOD_CATALOG_SOURCES_V2: Record<string, FoodDataSource & {
  datasetVersion: string;
  dataPolicy: 'public_domain' | 'published_reference' | 'internal' | 'exchange_reference';
  documentationUrl?: string;
}> = {
  usda_fdc: {
    id: 'usda_fdc',
    code: 'USDA-FDC',
    nameEn: 'USDA FoodData Central (Foundation Foods / SR Legacy)',
    nameAr: 'قاعدة بيانات وزارة الزراعة الأمريكية FoodData Central',
    citation: 'U.S. Department of Agriculture, Agricultural Research Service. FoodData Central. SR Legacy final release April 2018; Foundation Foods release must be recorded per imported batch.',
    countryOrRegion: 'United States / International',
    publicationYear: 2018,
    isStandardReference: true,
    datasetVersion: 'SR Legacy April 2018; Foundation Foods release recorded per batch',
    dataPolicy: 'public_domain',
    documentationUrl: 'https://fdc.nal.usda.gov/download-datasets/',
  },
  egyptian_nni_2006: {
    id: 'egyptian_nni_2006',
    code: 'NNI-EGY-2006',
    nameEn: 'National Nutrition Institute Food Composition Tables for Egypt',
    nameAr: 'جداول تركيب الأغذية للمعهد القومي للتغذية بمصر',
    citation: 'National Nutrition Institute (NNI). Food Composition Tables for Egypt. Cairo, 2006. Verify exact edition, table and page for each imported record.',
    countryOrRegion: 'Egypt',
    publicationYear: 2006,
    isStandardReference: true,
    datasetVersion: '2006; record-level page/table locator required',
    dataPolicy: 'published_reference',
    documentationUrl: 'https://www.mohp.gov.eg/theducation/SecondGroup/Therapeutic_nutrition/Term2/Applied_Nutrition/Applied_Nutrition.pdf',
  },
  regimeplan_2026: {
    id: 'regimeplan_2026',
    code: 'REGIMEPLAN-2026',
    nameEn: 'RegimePlan Arabic Food Exchange Reference',
    nameAr: 'مرجع ريجيم بلان العربي للبدائل الغذائية',
    citation: 'RegimePlan Arabic Food Exchange Reference, 2026. Exchange portions only; not an analytical composition source.',
    countryOrRegion: 'Egypt & Arab Region',
    publicationYear: 2026,
    isStandardReference: false,
    datasetVersion: '2026 Arabic edition',
    dataPolicy: 'exchange_reference',
  },
  egyptian_exchange_guide_2026: {
    id: 'egyptian_exchange_guide_2026',
    code: 'EGY-OCC-GUIDE-2026',
    nameEn: 'Egyptian Traditional & Occasions Exchange Guide',
    nameAr: 'دليل بدائل الأطعمة المصرية التقليدية وأطعمة المناسبات',
    citation: 'Egyptian Traditional & Occasions Exchange Guide, 2026. Portion/exchange guidance only unless a separately cited composition source is recorded.',
    countryOrRegion: 'Egypt',
    publicationYear: 2026,
    isStandardReference: false,
    datasetVersion: '2026',
    dataPolicy: 'exchange_reference',
  },
  clinic_reviewed: {
    id: 'clinic_reviewed',
    code: 'NCP-CLINIC-REV',
    nameEn: 'Nutrition Clinic Pro Clinical Review',
    nameAr: 'المراجعة السريرية لبرنامج Nutrition Clinic Pro',
    citation: 'Internal clinical review protocol. Must include a record-level rationale and supporting reference for every estimated composition.',
    countryOrRegion: 'Internal',
    isStandardReference: false,
    datasetVersion: 'internal controlled review',
    dataPolicy: 'internal',
  },
};
