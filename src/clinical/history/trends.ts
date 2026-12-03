/**
 * Nutrition Clinic Pro - Progress Trend & Analytics Calculations
 * Pure deterministic calculations for weight, BMI, and caloric changes over time.
 */

import { PatientAssessmentRecord, ProgressTrendPoint, TrendStatistics } from './types';

/**
 * Parses a YYYY-MM-DD calendar date as a local midday Date for display.
 * Date-only ISO strings are parsed as UTC by JavaScript and can display as
 * the previous day in western timezones; constructing local components avoids that.
 */
function parseLocalCalendarDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day, 12, 0, 0, 0);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return date;
}

function calendarDayOrdinal(value: string, timestamp: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const date = new Date(Date.UTC(year, month - 1, day));
    if (date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day) {
      return Math.floor(Date.UTC(year, month - 1, day) / 86400000);
    }
  }
  const fallback = Date.parse(timestamp);
  return Number.isFinite(fallback) ? Math.floor(fallback / 86400000) : 0;
}

/**
 * Sorts assessment records chronologically (oldest to newest).
 */
export function sortAssessmentsChronologically(
  records: PatientAssessmentRecord[]
): PatientAssessmentRecord[] {
  return [...records].sort((a, b) => {
    const dayA = calendarDayOrdinal(a.visitDate, a.timestamp);
    const dayB = calendarDayOrdinal(b.visitDate, b.timestamp);
    return dayA - dayB;
  });
}

/**
 * Extracts distinct patient names from saved records.
 */
export function getDistinctPatients(records: PatientAssessmentRecord[]): string[] {
  const names = new Set<string>();
  for (const r of records) {
    if (r.patientName && r.patientName.trim()) {
      names.add(r.patientName.trim());
    }
  }
  return Array.from(names);
}

export interface DistinctPatientOption {
  value: string;
  label: string;
}

/**
 * Builds stable filter values using MRN when available, with normalized name
 * as a legacy fallback for records that do not contain an MRN.
 */
export function getDistinctPatientOptions(records: PatientAssessmentRecord[]): DistinctPatientOption[] {
  const options = new Map<string, DistinctPatientOption>();
  for (const record of records) {
    const name = record.patientName?.trim();
    if (!name) continue;
    const mrn = record.patientIdOrMrn?.trim();
    const value = record.patientId ? `patient:${record.patientId}` : mrn ? `mrn:${mrn.toLocaleLowerCase()}` : `legacy:${record.id}`;
    if (!options.has(value)) {
      options.set(value, { value, label: mrn ? `${name} — ${mrn}` : name });
    }
  }
  return Array.from(options.values());
}

/**
 * Computes chronological progress points and aggregate delta statistics.
 */
export function calculateProgressTrends(
  records: PatientAssessmentRecord[],
  selectedPatient?: string
): {
  points: ProgressTrendPoint[];
  stats: TrendStatistics | null;
} {
  let filtered = records;
  if (selectedPatient && selectedPatient.trim() && selectedPatient !== 'all') {
    const selection = selectedPatient.trim();
    if (selection.startsWith('patient:')) {
      const targetId = selection.slice(8);
      filtered = records.filter((record) => record.patientId === targetId);
    } else if (selection.startsWith('legacy:')) {
      const targetRecordId = selection.slice(7);
      filtered = records.filter((record) => record.id === targetRecordId);
    } else if (selection.startsWith('mrn:')) {
      const targetMrn = selection.slice(4).toLocaleLowerCase();
      filtered = records.filter((r) => (r.patientIdOrMrn ?? '').trim().toLocaleLowerCase() === targetMrn);
    } else if (selection.startsWith('name:')) {
      const targetName = selection.slice(5).replace(/\s+/g, ' ').toLocaleLowerCase();
      filtered = records.filter((r) => r.patientName.trim().replace(/\s+/g, ' ').toLocaleLowerCase() === targetName);
    } else {
      // Backward compatibility for callers still passing a plain patient name.
      const targetName = selection.toLocaleLowerCase();
      filtered = records.filter((r) => r.patientName.trim().toLocaleLowerCase() === targetName);
    }
  }

  if (filtered.length === 0) {
    return { points: [], stats: null };
  }

  const sorted = sortAssessmentsChronologically(filtered);

  const points: ProgressTrendPoint[] = sorted.map((r) => {
    const d = parseLocalCalendarDate(r.visitDate) ?? new Date(r.timestamp);
    const dateLabel = !isNaN(d.getTime())
      ? d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
      : r.visitDate;

    return {
      id: r.id,
      timestamp: r.timestamp,
      visitDate: r.visitDate,
      dateLabel,
      weightKg: r.inputs.weightKg,
      bmi: r.anthropometrics.bmi,
      targetKcal: r.energy?.targetKcal ?? null,
      tdeeKcal: r.energy?.tdeeKcal ?? null,
      bodyFatPercent: r.inputs.bodyFatPercent,
      waistCm: r.inputs.waistCm,
      patientName: r.patientName,
    };
  });

  const first = points[0];
  const latest = points[points.length - 1];

  const firstDay = calendarDayOrdinal(first.visitDate, first.timestamp);
  const latestDay = calendarDayOrdinal(latest.visitDate, latest.timestamp);
  const totalDays = Math.max(0, latestDay - firstDay);

  const weightDeltaKg = Math.round((latest.weightKg - first.weightKg) * 10) / 10;
  const weightChangePercent =
    first.weightKg > 0
      ? Math.round(((latest.weightKg - first.weightKg) / first.weightKg) * 1000) / 10
      : 0;

  const bmiDelta = Math.round((latest.bmi - first.bmi) * 10) / 10;
  const caloriePoints = points.filter((point) => point.targetKcal !== null);
  const initialTargetKcal = caloriePoints[0]?.targetKcal ?? null;
  const latestTargetKcal = caloriePoints[caloriePoints.length - 1]?.targetKcal ?? null;
  const caloricDeltaKcal = initialTargetKcal !== null && latestTargetKcal !== null ? latestTargetKcal - initialTargetKcal : null;

  let averageWeeklyWeightDeltaKg: number | undefined;
  if (totalDays >= 7) {
    averageWeeklyWeightDeltaKg =
      Math.round((weightDeltaKg / (totalDays / 7)) * 100) / 100;
  }

  const stats: TrendStatistics = {
    recordsCount: points.length,
    firstDate: first.visitDate,
    latestDate: latest.visitDate,
    totalDays,
    initialWeightKg: first.weightKg,
    latestWeightKg: latest.weightKg,
    weightDeltaKg,
    weightChangePercent,
    initialBmi: first.bmi,
    latestBmi: latest.bmi,
    bmiDelta,
    initialTargetKcal,
    latestTargetKcal,
    caloricDeltaKcal,
    averageWeeklyWeightDeltaKg,
  };

  return { points, stats };
}
