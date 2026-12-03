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
  const match = /^(\\d{4})-(\\d{2})-(\\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day, 12, 0, 0, 0);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return date;
}

function calendarDayOrdinal(value: string, timestamp: string): number {
  const match = /^(\\d{4})-(\\d{2})-(\\d{2})$/.exec(value);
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
    const target = selectedPatient.trim().toLowerCase();
    filtered = records.filter(
      (r) => r.patientName.trim().toLowerCase() === target
    );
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
      targetKcal: r.energy.targetKcal,
      tdeeKcal: r.energy.tdeeKcal,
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
  const caloricDeltaKcal = latest.targetKcal - first.targetKcal;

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
    initialTargetKcal: first.targetKcal,
    latestTargetKcal: latest.targetKcal,
    caloricDeltaKcal,
    averageWeeklyWeightDeltaKg,
  };

  return { points, stats };
}
