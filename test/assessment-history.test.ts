/**
 * Nutrition Clinic Pro - Patient Assessment History & Progress Tracking Unit Tests
 * Verification of LocalStorage persistence, progress trends, delta analytics, and import/export.
 */

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  saveAssessment,
  getSavedAssessments,
  isAssessmentStoragePersistent,
  getAssessmentById,
  deleteAssessment,
  clearAllAssessments,
  exportAssessmentsJson,
  importAssessmentsJson,
  seedDemoProgressData,
  calculateProgressTrends,
  sortAssessmentsChronologically,
  getDistinctPatients,
  getDistinctPatientOptions,
} from '../src/clinical/history/index';
import { PatientAssessmentRecord } from '../src/clinical/history/types';

function createMockAssessment(
  id: string,
  date: string,
  weightKg: number,
  heightCm = 175,
  targetKcal = 2000,
  patientName = 'Test Patient'
): PatientAssessmentRecord {
  const bmi = Math.round((weightKg / ((heightCm / 100) ** 2)) * 10) / 10;
  return {
    id,
    patientName,
    patientIdOrMrn: 'MRN-001',
    timestamp: `${date}T10:00:00.000Z`,
    visitDate: date,
    notes: `Assessment on ${date}`,
    inputs: {
      sex: 'male',
      ageYears: 35,
      heightCm,
      weightKg,
      waistCm: 90,
      hipCm: 100,
      bodyFatPercent: 22,
      hasBodyFat: true,
      activityLevel: 'lightly_active',
      stressCondition: 'normal',
      adjustmentKcal: -500,
      selectedEquation: 'mifflin_st_jeor',
      carbsPercent: 35,
      proteinPercent: 35,
      fatPercent: 30,
    },
    anthropometrics: {
      bmi,
      bmiCategoryKey: 'normal',
      bmiCategoryAr: 'وزن طبيعي',
      bmiCategoryEn: 'Normal weight',
      isPediatric: false,
      ibwDevineKg: 70.6,
      abwKg: 70.6,
      isAdjustedWeightNeeded: false,
    },
    energy: {
      equationUsed: 'mifflin_st_jeor',
      bmrKcal: 1750,
      tdeeKcal: 2400,
      targetKcal,
      adjustmentKcal: -500,
    },
    macronutrients: {
      carbsGrams: 175,
      proteinGrams: 175,
      fatGrams: 67,
      carbsKcal: 700,
      proteinKcal: 700,
      fatKcal: 600,
      proteinPerKgActual: 2.0,
    },
  };
}

describe('Patient Assessment History & Progress Tracking', () => {
  beforeEach(() => {
    clearAllAssessments();
  });

  it('reports session-only persistence when browser storage is unavailable', () => {
    assert.equal(isAssessmentStoragePersistent(), false);
  });

  it('continues reading existing records when localStorage is full and writes are blocked', () => {
    const previousWindow = (globalThis as any).window;
    const values = new Map<string, string>();
    (globalThis as any).window = {
      localStorage: {
        setItem() { throw new Error('QuotaExceededError'); },
        getItem(key: string) { return values.get(key) ?? null; },
        removeItem(key: string) { values.delete(key); },
      },
    };
    try {
      clearAllAssessments();
      const existing = createMockAssessment('already_persisted', '2026-08-01', 90.0);
      values.set('ncp_patient_assessments_v1', JSON.stringify([existing]));
      assert.equal(isAssessmentStoragePersistent(), false);
      assert.equal(getSavedAssessments().length, 1);
      assert.equal(getSavedAssessments()[0].id, 'already_persisted');
    } finally {
      if (previousWindow === undefined) delete (globalThis as any).window;
      else (globalThis as any).window = previousWindow;
      clearAllAssessments();
    }
  });

  it('preserves the original raw payload when stored assessment JSON is corrupt', () => {
    const previousWindow = (globalThis as any).window;
    const values = new Map<string, string>([['ncp_patient_assessments_v1', '{broken-json']]);
    (globalThis as any).window = {
      localStorage: {
        setItem(key: string, value: string) { values.set(key, value); },
        getItem(key: string) { return values.get(key) ?? null; },
        removeItem(key: string) { values.delete(key); },
      },
    };
    try {
      clearAllAssessments();
      values.set('ncp_patient_assessments_v1', '{broken-json');
      const records = getSavedAssessments();
      assert.equal(records.length, 0);
      const backups = [...values.entries()].filter(([key]) => key.startsWith('ncp_patient_assessments_corrupt_backup_'));
      assert.equal(backups.length, 1);
      assert.equal(backups[0][1], '{broken-json');
      assert.equal(isAssessmentStoragePersistent(), false);
    } finally {
      if (previousWindow === undefined) delete (globalThis as any).window;
      else (globalThis as any).window = previousWindow;
      clearAllAssessments();
    }
  });

  it('keeps a saved assessment readable and flags non-durable storage after a quota-style write failure', () => {
    const previousWindow = (globalThis as any).window;
    const values = new Map<string, string>();
    (globalThis as any).window = {
      localStorage: {
        setItem(key: string, value: string) {
          if (key === 'ncp_patient_assessments_v1') throw new Error('QuotaExceededError');
          values.set(key, value);
        },
        getItem(key: string) { return values.get(key) ?? null; },
        removeItem(key: string) { values.delete(key); },
      },
    };
    try {
      clearAllAssessments();
      saveAssessment(createMockAssessment('quota_fallback', '2026-08-01', 90.0));
      assert.equal(isAssessmentStoragePersistent(), false);
      assert.equal(getSavedAssessments().length, 1);
      assert.equal(getSavedAssessments()[0].id, 'quota_fallback');
    } finally {
      if (previousWindow === undefined) delete (globalThis as any).window;
      else (globalThis as any).window = previousWindow;
      clearAllAssessments();
    }
  });

  it('saves and retrieves patient assessments correctly', () => {
    const item1 = createMockAssessment('asmt_1', '2026-09-01', 95.0);
    saveAssessment(item1);

    const all = getSavedAssessments();
    assert.equal(all.length, 1);
    assert.equal(all[0].id, 'asmt_1');
    assert.equal(all[0].inputs.weightKg, 95.0);

    const fetched = getAssessmentById('asmt_1');
    assert.ok(fetched);
    assert.equal(fetched?.visitDate, '2026-09-01');
  });

  it('updates an existing record if same ID is saved', () => {
    const item1 = createMockAssessment('asmt_1', '2026-09-01', 95.0);
    saveAssessment(item1);

    const updated = {
      ...item1,
      inputs: { ...item1.inputs, weightKg: 94.0 },
      anthropometrics: { ...item1.anthropometrics, bmi: 30.7 },
    };
    saveAssessment(updated);

    const all = getSavedAssessments();
    assert.equal(all.length, 1);
    assert.equal(all[0].inputs.weightKg, 94.0);
  });

  it('deletes an assessment by ID', () => {
    saveAssessment(createMockAssessment('asmt_1', '2026-09-01', 95.0));
    saveAssessment(createMockAssessment('asmt_2', '2026-10-01', 92.0));

    assert.equal(getSavedAssessments().length, 2);
    const deleted = deleteAssessment('asmt_1');
    assert.equal(deleted, true);

    const remaining = getSavedAssessments();
    assert.equal(remaining.length, 1);
    assert.equal(remaining[0].id, 'asmt_2');
  });

  it('computes chronological progress trends and delta statistics accurately', () => {
    const a1 = createMockAssessment('asmt_1', '2026-08-01', 100.0, 175, 2100);
    const a2 = createMockAssessment('asmt_2', '2026-09-01', 96.0, 175, 2050);
    const a3 = createMockAssessment('asmt_3', '2026-10-01', 92.0, 175, 2000);

    // Save in non-chronological order to test sorting
    saveAssessment(a2);
    saveAssessment(a3);
    saveAssessment(a1);

    const { points, stats } = calculateProgressTrends(getSavedAssessments());

    assert.equal(points.length, 3);
    assert.equal(points[0].visitDate, '2026-08-01');
    assert.equal(points[1].visitDate, '2026-09-01');
    assert.equal(points[2].visitDate, '2026-10-01');

    assert.ok(stats);
    assert.equal(stats.recordsCount, 3);
    assert.equal(stats.initialWeightKg, 100.0);
    assert.equal(stats.latestWeightKg, 92.0);
    assert.equal(stats.weightDeltaKg, -8.0);
    assert.equal(stats.weightChangePercent, -8.0);
    assert.equal(stats.initialTargetKcal, 2100);
    assert.equal(stats.latestTargetKcal, 2000);
    assert.equal(stats.caloricDeltaKcal, -100);

    // BMI: 100 / (1.75^2) = 32.7; 92 / (1.75^2) = 30.0 -> delta -2.7
    assert.equal(stats.initialBmi, 32.7);
    assert.equal(stats.latestBmi, 30.0);
    assert.equal(stats.bmiDelta, -2.7);

    // Time span: Aug 1 to Oct 1 = 61 days
    assert.ok(stats.totalDays >= 60 && stats.totalDays <= 62);
    // Weekly rate: -8.0 kg / (61 / 7) ~= -0.92 kg/week
    assert.ok(stats.averageWeeklyWeightDeltaKg !== undefined);
    assert.ok(stats.averageWeeklyWeightDeltaKg! < -0.8 && stats.averageWeeklyWeightDeltaKg! > -1.1);
  });

  it('keeps visit calendar labels correct in western timezones and counts days across DST', () => {
    const originalTimezone = process.env.TZ;
    process.env.TZ = 'America/Los_Angeles';
    try {
      const first = createMockAssessment('tz_1', '2026-03-07', 90.0);
      const second = createMockAssessment('tz_2', '2026-03-09', 89.0);
      const { points, stats } = calculateProgressTrends([first, second]);
      const expectedLabel = new Date(2026, 2, 7, 12).toLocaleDateString(undefined, {
        month: 'short', day: 'numeric', year: 'numeric',
      });
      assert.equal(points[0].dateLabel, expectedLabel);
      assert.equal(points[0].visitDate, '2026-03-07');
      assert.equal(stats?.totalDays, 2);
    } finally {
      if (originalTimezone === undefined) delete process.env.TZ;
      else process.env.TZ = originalTimezone;
    }
  });

  it('filters trends by selected patient name and lists distinct patients', () => {
    saveAssessment(createMockAssessment('asmt_1', '2026-08-01', 100.0, 175, 2100, 'Patient Alpha'));
    saveAssessment(createMockAssessment('asmt_2', '2026-09-01', 96.0, 175, 2050, 'Patient Alpha'));
    saveAssessment(createMockAssessment('asmt_3', '2026-08-15', 75.0, 165, 1600, 'Patient Beta'));

    const patients = getDistinctPatients(getSavedAssessments());
    assert.equal(patients.length, 2);
    assert.ok(patients.includes('Patient Alpha'));
    assert.ok(patients.includes('Patient Beta'));

    const alphaTrends = calculateProgressTrends(getSavedAssessments(), 'Patient Alpha');
    assert.equal(alphaTrends.points.length, 2);
    assert.equal(alphaTrends.stats?.weightDeltaKg, -4.0);

    const betaTrends = calculateProgressTrends(getSavedAssessments(), 'Patient Beta');
    assert.equal(betaTrends.points.length, 1);
    assert.equal(betaTrends.stats?.weightDeltaKg, 0);
  });

  it('reconciles imported patient IDs by MRN and rejects one internal ID assigned to different MRNs', () => {
    const first = createMockAssessment('import_same_mrn_1', '2026-08-10', 80);
    const second = createMockAssessment('import_same_mrn_2', '2026-08-11', 79);
    first.patientId = 'export_patient_a';
    second.patientId = 'export_patient_b';
    first.patientIdOrMrn = 'MRN-SHARED';
    second.patientIdOrMrn = 'mrn-shared';
    const samePatientImport = importAssessmentsJson(JSON.stringify({ records: [first, second] }));
    assert.equal(samePatientImport.importedCount, 2);
    const samePatientRecords = getSavedAssessments();
    assert.equal(samePatientRecords[0].patientId, samePatientRecords[1].patientId);

    clearAllAssessments();
    const conflictA = createMockAssessment('import_conflict_1', '2026-08-12', 80);
    const conflictB = createMockAssessment('import_conflict_2', '2026-08-13', 79);
    conflictA.patientId = 'reused_internal_id';
    conflictB.patientId = 'reused_internal_id';
    conflictA.patientIdOrMrn = 'MRN-A';
    conflictB.patientIdOrMrn = 'MRN-B';
    const conflictImport = importAssessmentsJson(JSON.stringify({ records: [conflictA, conflictB] }));
    assert.equal(conflictImport.importedCount, 1);
    assert.ok(conflictImport.errors.some((message) => message.includes('conflicts with a different MRN')));
  });

  it('does not reuse a loaded patient ID after the MRN is changed to another patient', () => {
    const first = saveAssessment(createMockAssessment('identity_save_1', '2026-08-14', 80));
    const secondInput = createMockAssessment('identity_save_2', '2026-08-15', 79);
    secondInput.patientId = first.patientId;
    secondInput.patientIdOrMrn = 'MRN-OTHER';
    const second = saveAssessment(secondInput);
    assert.notEqual(first.patientId, second.patientId);
  });

  it('does not merge different patients who share a name when no MRN is available', () => {
    const first = createMockAssessment('same_name_1', '2026-08-01', 80, 175, 1900, 'Mohamed Ali');
    const second = createMockAssessment('same_name_2', '2026-08-02', 70, 175, 1800, 'Mohamed Ali');
    first.patientIdOrMrn = undefined;
    second.patientIdOrMrn = undefined;
    const savedFirst = saveAssessment(first);
    const savedSecond = saveAssessment(second);
    assert.notEqual(savedFirst.patientId, savedSecond.patientId);
    const options = getDistinctPatientOptions([savedFirst, savedSecond]);
    assert.equal(options.length, 2);
    assert.equal(calculateProgressTrends([savedFirst, savedSecond], options[0].value).points.length, 1);
  });

  it('keeps legacy same-name records without MRNs separate in patient filters', () => {
    const first = createMockAssessment('legacy_a', '2026-08-01', 80, 175, 1900, 'Mohamed Ali');
    const second = createMockAssessment('legacy_b', '2026-08-02', 70, 175, 1800, 'Mohamed Ali');
    first.patientIdOrMrn = undefined;
    second.patientIdOrMrn = undefined;
    const options = getDistinctPatientOptions([first, second]);
    assert.equal(options.length, 2);
    assert.equal(calculateProgressTrends([first, second], options[0].value).points.length, 1);
  });

  it('separates patients with identical names when their MRNs differ', () => {
    const patientA1 = createMockAssessment('mrn_a_1', '2026-08-01', 100.0, 175, 2100, 'Mohamed Ali');
    const patientA2 = createMockAssessment('mrn_a_2', '2026-09-01', 95.0, 175, 2050, 'Mohamed Ali');
    const patientB = createMockAssessment('mrn_b_1', '2026-08-15', 70.0, 175, 1800, 'Mohamed Ali');
    patientA1.patientIdOrMrn = 'MRN-A';
    patientA2.patientIdOrMrn = 'MRN-A';
    patientB.patientIdOrMrn = 'MRN-B';
    const records = [patientA1, patientA2, patientB];

    const options = getDistinctPatientOptions(records);
    assert.equal(options.length, 2);
    const optionA = options.find((option) => option.value === 'mrn:mrn-a');
    const optionB = options.find((option) => option.value === 'mrn:mrn-b');
    assert.ok(optionA);
    assert.ok(optionB);
    assert.match(optionA.label, /MRN-A/);
    assert.equal(calculateProgressTrends(records, optionA.value).points.length, 2);
    assert.equal(calculateProgressTrends(records, optionB.value).points.length, 1);
  });

  it('exports and imports JSON safely', () => {
    saveAssessment(createMockAssessment('asmt_1', '2026-08-01', 90.0));
    const exportedJson = exportAssessmentsJson();
    assert.ok(exportedJson.includes('"recordCount": 1'));

    clearAllAssessments();
    assert.equal(getSavedAssessments().length, 0);

    const result = importAssessmentsJson(exportedJson);
    assert.equal(result.importedCount, 1);
    // Node's test environment has no browser localStorage, so the record is
    // intentionally available in memory only and the API must report that clearly.
    assert.ok(result.errors.length === 0 || result.errors.some((message) => message.includes('session only')));
    assert.equal(getSavedAssessments().length, 1);

    // Reject malformed JSON
    const badResult = importAssessmentsJson('not-json');
    assert.equal(badResult.importedCount, 0);
    assert.ok(badResult.errors.length > 0);
  });

  it('saves, exports, imports, and trends pediatric assessments without adult energy targets', () => {
    const pediatric = createMockAssessment('pediatric_001', '2026-11-01', 45, 150);
    pediatric.inputs.ageYears = 12;
    pediatric.anthropometrics.isPediatric = true;
    delete pediatric.energy;
    delete pediatric.macronutrients;
    delete pediatric.anthropometrics.ibwDevineKg;
    delete pediatric.anthropometrics.ibwHamwiKg;
    delete pediatric.anthropometrics.ibwRobinsonKg;
    delete pediatric.anthropometrics.abwKg;
    delete pediatric.anthropometrics.isAdjustedWeightNeeded;
    saveAssessment(pediatric);
    const saved = getSavedAssessments();
    assert.equal(saved.length, 1);
    assert.equal(saved[0].energy, undefined);
    assert.equal(saved[0].macronutrients, undefined);
    const trends = calculateProgressTrends(saved);
    assert.equal(trends.points[0].targetKcal, null);
    assert.equal(trends.points[0].tdeeKcal, null);
    assert.equal(trends.stats?.initialTargetKcal, null);
    assert.equal(trends.stats?.latestTargetKcal, null);
    assert.equal(trends.stats?.caloricDeltaKcal, null);
    const backup = exportAssessmentsJson();
    clearAllAssessments();
    const imported = importAssessmentsJson(backup);
    assert.equal(imported.importedCount, 1);
    assert.equal(getSavedAssessments()[0].energy, undefined);
    assert.equal(getSavedAssessments()[0].macronutrients, undefined);
  });

  it('rejects adult imports with zero or non-physiological energy requirements', () => {
    const zeroEnergy = createMockAssessment('adult_zero_energy', '2026-11-05', 80);
    zeroEnergy.energy!.bmrKcal = 0;
    const result = importAssessmentsJson(JSON.stringify({ records: [zeroEnergy] }));
    assert.equal(result.importedCount, 0);
    assert.ok(result.errors.some((message) => message.includes('skipped:')));
  });

  it('rejects pediatric imports that contain adult IBW or adjusted-weight calculations', () => {
    const pediatricWithAdultIBW = createMockAssessment('pediatric_with_adult_ibw', '2026-11-04', 45, 150);
    pediatricWithAdultIBW.inputs.ageYears = 12;
    pediatricWithAdultIBW.anthropometrics.isPediatric = true;
    delete pediatricWithAdultIBW.energy;
    delete pediatricWithAdultIBW.macronutrients;
    const result = importAssessmentsJson(JSON.stringify({ records: [pediatricWithAdultIBW] }));
    assert.equal(result.importedCount, 0);
    assert.ok(result.errors.some((message) => message.includes('skipped:')));
  });

  it('continues rejecting adult assessments that omit required energy or macronutrients', () => {
    const adultMissingEnergy = createMockAssessment('adult_missing_energy', '2026-11-02', 80);
    delete adultMissingEnergy.energy;
    const adultMissingMacros = createMockAssessment('adult_missing_macros', '2026-11-03', 80);
    delete adultMissingMacros.macronutrients;
    const result = importAssessmentsJson(JSON.stringify({ records: [adultMissingEnergy, adultMissingMacros] }));
    assert.equal(result.importedCount, 0);
    assert.equal(result.errors.filter((message) => message.includes('skipped:')).length, 2);
  });

  it('rejects incomplete and implausible imported clinical records without dropping valid records', () => {
    const valid = createMockAssessment('import_valid', '2026-08-01', 90.0);
    const incomplete = { ...createMockAssessment('import_incomplete', '2026-08-02', 89.0) } as Partial<PatientAssessmentRecord>;
    delete incomplete.macronutrients;
    const implausible = createMockAssessment('import_invalid', '2026-08-03', 89.0);
    implausible.inputs.weightKg = -5;

    const result = importAssessmentsJson(JSON.stringify({ records: [valid, incomplete, implausible] }));
    assert.equal(result.importedCount, 1);
    assert.equal(result.errors.filter((message) => message.includes('skipped:')).length, 2);
    assert.deepEqual(getSavedAssessments().map((record) => record.id), ['import_valid']);
  });

  it('rejects invalid imported activity enums and inconsistent macro percentages', () => {
    const invalidActivity = createMockAssessment('bad_activity', '2026-08-01', 90.0);
    (invalidActivity.inputs as any).activityLevel = 'superhuman';
    const invalidMacros = createMockAssessment('bad_macros', '2026-08-02', 89.0);
    invalidMacros.inputs.carbsPercent = 60;

    const result = importAssessmentsJson(JSON.stringify([invalidActivity, invalidMacros]));
    assert.equal(result.importedCount, 0);
    assert.equal(result.errors.filter((message) => message.includes('skipped:')).length, 2);
    assert.equal(getSavedAssessments().length, 0);
  });

  it('rejects malformed calendar dates during import', () => {
    const invalidDate = createMockAssessment('bad_date', '2026-02-31', 90.0);
    const result = importAssessmentsJson(JSON.stringify([invalidDate]));
    assert.equal(result.importedCount, 0);
    assert.equal(getSavedAssessments().length, 0);
    assert.equal(result.errors.filter((message) => message.includes('skipped:')).length, 1);
  });

  it('keeps imported records readable from memory when browser storage is unavailable', () => {
    const valid = createMockAssessment('memory_fallback', '2026-08-01', 90.0);
    const result = importAssessmentsJson(JSON.stringify([valid]));
    assert.equal(result.importedCount, 1);
    assert.ok(getSavedAssessments().some((record) => record.id === 'memory_fallback'));
  });

  it('assigns a new record ID when an imported ID collides with an existing record', () => {
    const existing = createMockAssessment('same_id', '2026-08-01', 90.0);
    saveAssessment(existing);
    const incoming = createMockAssessment('same_id', '2026-08-02', 88.0);

    const result = importAssessmentsJson(JSON.stringify([incoming]));
    const records = getSavedAssessments();
    assert.equal(result.importedCount, 1);
    assert.equal(records.length, 2);
    assert.equal(new Set(records.map((record) => record.id)).size, 2);
    assert.ok(records.some((record) => record.inputs.weightKg === 88.0));
  });

  it('seeds demo progress data with 4 sequential visits', () => {
    const demoRecords = seedDemoProgressData('Ahmed Mansour');
    assert.equal(demoRecords.length, 4);

    const { points, stats } = calculateProgressTrends(demoRecords);
    assert.equal(points.length, 4);
    assert.ok(stats);
    assert.equal(stats?.initialWeightKg, 96.0);
    assert.equal(stats?.latestWeightKg, 88.0);
    assert.equal(stats?.weightDeltaKg, -8.0);
    assert.ok(stats?.totalDays > 70); // ~12 weeks
  });
});
