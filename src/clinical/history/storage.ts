/**
 * Nutrition Clinic Pro - LocalStorage Assessment History Engine
 * Resilient, safe persistence with in-memory fallback, export/import, and demo seeds.
 */

import { PatientAssessmentRecord } from './types';

const STORAGE_KEY = 'ncp_patient_assessments_v1';
const CORRUPT_BACKUP_PREFIX = 'ncp_patient_assessments_corrupt_backup_';

// In-memory fallback for environments without localStorage access
let memoryFallback: PatientAssessmentRecord[] = [];
let memoryFallbackActive = false;

function getLocalStorage(): Storage | null {
  try {
    if (typeof window === 'undefined') return null;
    return window.localStorage ?? null;
  } catch {
    return null;
  }
}

function normalizeMrn(value?: string): string {
  return (value ?? '').trim().replace(/\s+/g, ' ').toLocaleLowerCase();
}

function createPatientId(): string {
  return `patient_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function patientIdForLegacyRecord(record: Pick<PatientAssessmentRecord, 'id' | 'patientIdOrMrn'>): string {
  const mrn = normalizeMrn(record.patientIdOrMrn);
  return mrn ? `patient_mrn:${mrn}` : `patient_legacy:${record.id}`;
}

function isLocalStorageAvailable(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    const testKey = '__ncp_test__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

/**
 * Indicates whether the current assessment set is persisted in browser storage.
 * False means records are currently held only in memory and may be lost on reload.
 */
export function isAssessmentStoragePersistent(): boolean {
  return !memoryFallbackActive && isLocalStorageAvailable();
}

/**
 * Retrieves all saved patient assessment records.
 */
export function getSavedAssessments(): PatientAssessmentRecord[] {
  if (memoryFallbackActive) return [...memoryFallback];
  const storage = getLocalStorage();
  if (!storage) return [...memoryFallback];
  let raw: string | null = null;
  try {
    // Reads must not depend on write availability: a full quota can block setItem
    // while existing records remain perfectly readable.
    raw = storage.getItem(STORAGE_KEY);
    if (!raw) {
      memoryFallback = [];
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error('Stored assessment data is not an array');
    const migrated = parsed.map((record: PatientAssessmentRecord) =>
      record && typeof record === 'object' && !record.patientId
        ? { ...record, patientId: patientIdForLegacyRecord(record) }
        : record
    );
    memoryFallback = migrated;
    if (migrated.some((record: PatientAssessmentRecord, index: number) => record?.patientId !== parsed[index]?.patientId)) {
      try { storage.setItem(STORAGE_KEY, JSON.stringify(migrated)); }
      catch { memoryFallbackActive = true; }
    }
    return migrated;
  } catch (err) {
    console.error('Failed to read assessments from localStorage:', err);
    if (raw !== null) {
      const backupKey = `${CORRUPT_BACKUP_PREFIX}${Date.now()}`;
      try {
        storage.setItem(backupKey, raw);
        console.warn(`Corrupt assessment data preserved under localStorage key: ${backupKey}`);
      } catch (backupError) {
        console.error('Could not preserve corrupt assessment data because browser storage is unavailable or full:', backupError);
      }
    }
    memoryFallbackActive = true;
    return [...memoryFallback];
  }
}

/**
 * Persists an assessment record. If an ID already exists, it is updated; otherwise added.
 */
export function saveAssessment(
  record: Omit<PatientAssessmentRecord, 'id' | 'timestamp'> & {
    id?: string;
    timestamp?: string;
  }
): PatientAssessmentRecord {
  const current = getSavedAssessments();
  const id =
    record.id || `asmt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const timestamp = record.timestamp || new Date().toISOString();

  const existingRecord = current.find((item) => item.id === id);
  const normalizedMrn = normalizeMrn(record.patientIdOrMrn);
  const matchingMrnRecord = normalizedMrn
    ? current.find((item) => normalizeMrn(item.patientIdOrMrn) === normalizedMrn)
    : undefined;
  const explicitIdConflict = record.patientId
    ? current.some((item) => item.patientId === record.patientId && normalizedMrn && normalizeMrn(item.patientIdOrMrn) && normalizeMrn(item.patientIdOrMrn) !== normalizedMrn)
    : false;
  const existingIdentityCompatible = existingRecord && (!normalizedMrn || !normalizeMrn(existingRecord.patientIdOrMrn) || normalizeMrn(existingRecord.patientIdOrMrn) === normalizedMrn);
  const patientId = matchingMrnRecord?.patientId
    || (!explicitIdConflict ? record.patientId : undefined)
    || (existingIdentityCompatible ? existingRecord?.patientId : undefined)
    || (normalizedMrn ? `patient_mrn:${normalizedMrn}` : createPatientId());

  const finalRecord: PatientAssessmentRecord = {
    ...record,
    patientId,
    id,
    timestamp,
    patientName: record.patientName?.trim() || 'Patient',
    visitDate: record.visitDate || timestamp.substring(0, 10),
  };

  const existingIdx = current.findIndex((r) => r.id === id);
  let updatedList: PatientAssessmentRecord[];
  if (existingIdx >= 0) {
    updatedList = [...current];
    updatedList[existingIdx] = finalRecord;
  } else {
    updatedList = [finalRecord, ...current];
  }

  const storage = getLocalStorage();
  if (storage) {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(updatedList));
      memoryFallback = updatedList;
      memoryFallbackActive = false;
    } catch (err) {
      console.warn('LocalStorage save failed, using memory fallback:', err);
      memoryFallback = updatedList;
      memoryFallbackActive = true;
    }
  } else {
    memoryFallback = updatedList;
    memoryFallbackActive = true;
  }

  return finalRecord;
}

/**
 * Retrieves a single assessment record by ID.
 */
export function getAssessmentById(id: string): PatientAssessmentRecord | undefined {
  const current = getSavedAssessments();
  return current.find((r) => r.id === id);
}

/**
 * Deletes an assessment record by ID.
 */
export function deleteAssessment(id: string): boolean {
  const current = getSavedAssessments();
  const filtered = current.filter((r) => r.id !== id);
  if (filtered.length === current.length) return false;

  const storage = getLocalStorage();
  if (storage) {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(filtered));
      memoryFallback = filtered;
      memoryFallbackActive = false;
    } catch (err) {
      console.error('Failed to update localStorage after delete:', err);
      memoryFallback = filtered;
      memoryFallbackActive = true;
    }
  } else {
    memoryFallback = filtered;
    memoryFallbackActive = true;
  }
  return true;
}

/**
 * Clears all assessments.
 */
export function clearAllAssessments(): void {
  const storage = getLocalStorage();
  if (storage) {
    try {
      storage.removeItem(STORAGE_KEY);
      memoryFallbackActive = false;
    } catch (err) {
      console.error('Failed to clear localStorage assessments:', err);
      memoryFallbackActive = true;
    }
  } else {
    memoryFallbackActive = true;
  }
  memoryFallback = [];
}

/**
 * Exports all assessments as formatted JSON string for backup/sharing.
 */
export function exportAssessmentsJson(): string {
  const data = getSavedAssessments();
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      app: 'Nutrition Clinic Pro',
      version: '1.0',
      recordCount: data.length,
      records: data,
    },
    null,
    2
  );
}

/**
 * Validates the complete minimum clinical record before accepting imported data.
 * This intentionally rejects incomplete or non-finite clinical values rather than
 * silently coercing missing values to zero.
 */
function isValidCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function isValidAssessmentRecord(item: unknown): item is PatientAssessmentRecord {
  if (!item || typeof item !== 'object') return false;
  const record = item as Partial<PatientAssessmentRecord>;
  const finite = (value: unknown, min: number, max: number) =>
    typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
  const text = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0;
  const optionalFinite = (value: unknown, min: number, max: number) =>
    value === undefined || finite(value, min, max);

  if (!text(record.id) || !text(record.patientName) || !text(record.timestamp) || !text(record.visitDate)) return false;
  if (!Number.isFinite(Date.parse(record.timestamp)) || !isValidCalendarDate(record.visitDate)) return false;
  if (record.patientId !== undefined && !text(record.patientId)) return false;
  if (record.patientIdOrMrn !== undefined && typeof record.patientIdOrMrn !== 'string') return false;
  if (record.notes !== undefined && typeof record.notes !== 'string') return false;

  const input = record.inputs;
  if (!input || !['male', 'female'].includes(input.sex)) return false;
  if (!finite(input.ageYears, 0, 120) || !finite(input.heightCm, 30, 250) || !finite(input.weightKg, 1, 500)) return false;
  const validActivityLevels = ['sedentary', 'lightly_active', 'moderately_active', 'very_active', 'extra_active'];
  const validStressConditions = ['normal', 'minor_surgery', 'major_surgery', 'mild_infection', 'moderate_infection', 'severe_infection_sepsis', 'skeletal_trauma', 'head_trauma', 'burn_under_20_percent', 'burn_over_40_percent'];
  const validEquations = ['mifflin_st_jeor', 'harris_benedict_revised', 'katch_mcardle', 'cunningham', 'schofield', 'who_fao_unu'];
  if (typeof input.hasBodyFat !== 'boolean' || !validActivityLevels.includes(input.activityLevel) || !validStressConditions.includes(input.stressCondition) || !validEquations.includes(input.selectedEquation)) return false;
  if (!finite(input.adjustmentKcal, -10000, 10000) || !finite(input.carbsPercent, 0, 100) || !finite(input.proteinPercent, 0, 100) || !finite(input.fatPercent, 0, 100)) return false;
  if (Math.abs(input.carbsPercent + input.proteinPercent + input.fatPercent - 100) > 0.01) return false;
  if (input.selectedDietPreset !== undefined && typeof input.selectedDietPreset !== 'string') return false;
  if (!optionalFinite(input.waistCm, 20, 300) || !optionalFinite(input.hipCm, 20, 300) || !optionalFinite(input.bodyFatPercent, 2, 75)) return false;

  const anthropometrics = record.anthropometrics;
  if (!anthropometrics || !finite(anthropometrics.bmi, 5, 100) || typeof anthropometrics.isPediatric !== 'boolean') return false;
  if (!text(anthropometrics.bmiCategoryKey) || !text(anthropometrics.bmiCategoryAr) || !text(anthropometrics.bmiCategoryEn)) return false;
  const expectedBmi = input.weightKg / ((input.heightCm / 100) ** 2);
  if (Math.abs(anthropometrics.bmi - expectedBmi) > 0.2 || anthropometrics.isPediatric !== (input.ageYears < 19)) return false;
  if (!optionalFinite(anthropometrics.ibwDevineKg, 1, 300) || !optionalFinite(anthropometrics.ibwHamwiKg, 1, 300) || !optionalFinite(anthropometrics.ibwRobinsonKg, 1, 300) || !optionalFinite(anthropometrics.abwKg, 1, 500) || !optionalFinite(anthropometrics.leanBodyMassKg, 1, 500) || !optionalFinite(anthropometrics.fatMassKg, 0, 500)) return false;
  if (!optionalFinite(anthropometrics.waistToHipRatio, 0.1, 5)) return false;
  if (anthropometrics.isAdjustedWeightNeeded !== undefined && typeof anthropometrics.isAdjustedWeightNeeded !== 'boolean') return false;
  if (anthropometrics.whrRiskAr !== undefined && typeof anthropometrics.whrRiskAr !== 'string') return false;
  if (anthropometrics.whrRiskEn !== undefined && !['low', 'moderate', 'high'].includes(anthropometrics.whrRiskEn)) return false;
  if (anthropometrics.isPediatric && [anthropometrics.ibwDevineKg, anthropometrics.ibwHamwiKg, anthropometrics.ibwRobinsonKg, anthropometrics.abwKg, anthropometrics.isAdjustedWeightNeeded, anthropometrics.waistToHipRatio, anthropometrics.whrRiskAr, anthropometrics.whrRiskEn].some((value) => value !== undefined)) return false;

  const energy = record.energy;
  const macros = record.macronutrients;
  // Pediatric records intentionally contain anthropometrics only; never infer adult prescriptions.
  if (anthropometrics.isPediatric) {
    if (energy !== undefined || macros !== undefined) return false;
  } else {
    if (!energy || !validEquations.includes(energy.equationUsed) || !finite(energy.bmrKcal, 1, 20000) || !finite(energy.tdeeKcal, 1, 30000) || !finite(energy.targetKcal, 1, 30000) || !finite(energy.adjustmentKcal, -10000, 10000)) return false;
    if (!macros || !finite(macros.carbsGrams, 0, 2000) || !finite(macros.proteinGrams, 0, 2000) || !finite(macros.fatGrams, 0, 2000) || !finite(macros.carbsKcal, 0, 30000) || !finite(macros.proteinKcal, 0, 30000) || !finite(macros.fatKcal, 0, 30000) || !finite(macros.proteinPerKgActual, 0, 20)) return false;
  }

  return true;
}

/**
 * Imports assessments from JSON string with validation.
 */
export function importAssessmentsJson(
  jsonString: string
): { importedCount: number; errors: string[] } {
  try {
    const parsed = JSON.parse(jsonString);
    const candidateList = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed.records)
      ? parsed.records
      : null;

    if (!candidateList) {
      return { importedCount: 0, errors: ['Invalid JSON format: missing array of records'] };
    }

    const current = getSavedAssessments();
    const existingIds = new Set(current.map((r) => r.id));
    let count = 0;
    const errors: string[] = [];

    const toAdd: PatientAssessmentRecord[] = [];
    for (let i = 0; i < candidateList.length; i++) {
      const item = candidateList[i];
      if (!isValidAssessmentRecord(item)) {
        errors.push(`Record #${i + 1} skipped: incomplete, malformed, or implausible clinical record`);
        continue;
      }

      const id = item.id && !existingIds.has(item.id)
        ? item.id
        : `asmt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

      const normalizedMrn = normalizeMrn(item.patientIdOrMrn);
      const knownRecords = [...toAdd, ...current];
      const matchingPatient = normalizedMrn
        ? knownRecords.find((record) => normalizeMrn(record.patientIdOrMrn) === normalizedMrn)
        : undefined;
      const conflictingIdentity = !matchingPatient && item.patientId
        ? knownRecords.find((record) => record.patientId === item.patientId && normalizeMrn(record.patientIdOrMrn) && normalizedMrn && normalizeMrn(record.patientIdOrMrn) !== normalizedMrn)
        : undefined;
      if (conflictingIdentity) {
        errors.push(`Record #${i + 1} skipped: patient identity conflicts with a different MRN`);
        continue;
      }
      toAdd.push({
        ...item,
        patientId: matchingPatient?.patientId || item.patientId || (normalizedMrn ? `patient_mrn:${normalizedMrn}` : createPatientId()),
        id,
        patientName: item.patientName || 'Imported Patient',
        timestamp: item.timestamp || new Date().toISOString(),
        visitDate: item.visitDate || new Date().toISOString().substring(0, 10),
      });
      existingIds.add(id);
      count++;
    }

    const merged = [...toAdd, ...current];
    // Keep the in-memory copy current even when browser storage is blocked/full.
    // The warning makes it explicit that imported records may not survive reload.
    memoryFallback = merged;
    const storage = getLocalStorage();
    if (storage) {
      try {
        storage.setItem(STORAGE_KEY, JSON.stringify(merged));
        memoryFallbackActive = false;
      } catch {
        memoryFallbackActive = true;
        errors.push('Import is available in this session only: browser storage could not be written. Export a backup before closing the page.');
      }
    } else {
      memoryFallbackActive = true;
      errors.push('Import is available in this session only: browser storage is unavailable. Export a backup before closing the page.');
    }

    return { importedCount: count, errors };
  } catch (err) {
    return {
      importedCount: 0,
      errors: [err instanceof Error ? err.message : 'Invalid JSON file'],
    };
  }
}

/**
 * Seeds a realistic 12-week clinical progression for demo & testing purposes.
 */
export function seedDemoProgressData(patientName = 'Ahmed Mansour (أحمد منصور)'): PatientAssessmentRecord[] {
  const visits = [
    {
      date: '2026-08-15',
      weight: 96.0,
      waist: 102,
      bodyFat: 28,
      notes: 'Initial clinical assessment. Diagnosis: Class I Obesity (BMI 31.3). Caloric deficit initialized at -500 kcal.',
      equation: 'mifflin_st_jeor' as const,
      adjKcal: -500,
      targetKcal: 2050,
      tdeeKcal: 2550,
      bmrKcal: 1880,
    },
    {
      date: '2026-09-12',
      weight: 93.2,
      waist: 99,
      bodyFat: 26.5,
      notes: 'Week 4 follow-up. Satisfactory adherence. Weight down 2.8 kg. No reported hunger or fatigue.',
      equation: 'mifflin_st_jeor' as const,
      adjKcal: -500,
      targetKcal: 2010,
      tdeeKcal: 2510,
      bmrKcal: 1845,
    },
    {
      date: '2026-10-10',
      weight: 90.5,
      waist: 96,
      bodyFat: 25.0,
      notes: 'Week 8 follow-up. Sustained progress. Total loss: 5.5 kg. Patient commenced moderate aerobic resistance training.',
      equation: 'mifflin_st_jeor' as const,
      adjKcal: -500,
      targetKcal: 1980,
      tdeeKcal: 2480,
      bmrKcal: 1815,
    },
    {
      date: '2026-11-07',
      weight: 88.0,
      waist: 93,
      bodyFat: 23.5,
      notes: 'Week 12 follow-up. Weight loss milestone achieved: 8.0 kg total reduction. BMI transitioned to Overweight category (28.7).',
      equation: 'mifflin_st_jeor' as const,
      adjKcal: -450,
      targetKcal: 1990,
      tdeeKcal: 2440,
      bmrKcal: 1785,
    },
  ];

  const heightCm = 175;
  const ageYears = 35;
  const sex = 'male' as const;

  const records: PatientAssessmentRecord[] = visits.map((v, i) => {
    const bmi = Math.round((v.weight / ((heightCm / 100) ** 2)) * 10) / 10;
    const id = `demo_asmt_${i + 1}`;
    const timestamp = `${v.date}T09:00:00.000Z`;

    return {
      id,
      patientName,
      patientIdOrMrn: 'MRN-2026-089',
      timestamp,
      visitDate: v.date,
      notes: v.notes,
      inputs: {
        sex,
        ageYears,
        heightCm,
        weightKg: v.weight,
        waistCm: v.waist,
        hipCm: 104 - (i * 2),
        bodyFatPercent: v.bodyFat,
        hasBodyFat: true,
        activityLevel: 'lightly_active',
        stressCondition: 'normal',
        adjustmentKcal: v.adjKcal,
        selectedEquation: v.equation,
        selectedDietPreset: 'high_protein_weight_loss',
        carbsPercent: 35,
        proteinPercent: 35,
        fatPercent: 30,
      },
      anthropometrics: {
        bmi,
        bmiCategoryKey: bmi >= 30 ? 'obese_1' : 'overweight',
        bmiCategoryAr: bmi >= 30 ? 'سمنة من الدرجة الأولى' : 'زيادة في الوزن',
        bmiCategoryEn: bmi >= 30 ? 'Obesity Class I' : 'Overweight',
        isPediatric: false,
        ibwDevineKg: 70.6,
        ibwHamwiKg: 73.0,
        ibwRobinsonKg: 69.5,
        abwKg: 79.5,
        isAdjustedWeightNeeded: bmi >= 30,
        waistToHipRatio: Math.round((v.waist / (104 - (i * 2))) * 100) / 100,
        whrRiskAr: 'خطر أيضي معتدل',
        whrRiskEn: 'Moderate Cardiometabolic Risk',
        leanBodyMassKg: Math.round(v.weight * (1 - v.bodyFat / 100) * 10) / 10,
        fatMassKg: Math.round(v.weight * (v.bodyFat / 100) * 10) / 10,
      },
      energy: {
        equationUsed: v.equation,
        bmrKcal: v.bmrKcal,
        tdeeKcal: v.tdeeKcal,
        targetKcal: v.targetKcal,
        adjustmentKcal: v.adjKcal,
      },
      macronutrients: {
        carbsGrams: Math.round((v.targetKcal * 0.35) / 4),
        proteinGrams: Math.round((v.targetKcal * 0.35) / 4),
        fatGrams: Math.round((v.targetKcal * 0.30) / 9),
        carbsKcal: Math.round(v.targetKcal * 0.35),
        proteinKcal: Math.round(v.targetKcal * 0.35),
        fatKcal: Math.round(v.targetKcal * 0.30),
        proteinPerKgActual: Math.round(((v.targetKcal * 0.35) / 4 / v.weight) * 10) / 10,
      },
    };
  });

  const existing = getSavedAssessments().filter((r) => !r.id.startsWith('demo_'));
  const merged = [...records, ...existing];
  memoryFallback = merged;
  const storage = getLocalStorage();
  if (storage) {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(merged));
      memoryFallbackActive = false;
    } catch (err) {
      console.warn('Failed to persist demo records; keeping them for this session only:', err);
      memoryFallbackActive = true;
    }
  } else {
    memoryFallbackActive = true;
  }
  return records;
}
