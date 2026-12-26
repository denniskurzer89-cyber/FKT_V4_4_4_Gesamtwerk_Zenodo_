export type ScalingPlane = 'NUCLEAR_EP' | 'TELLURIC_FL_SEK';

export interface PlaneConfig {
  id: ScalingPlane;
  labelDe: string;
  labelEn: string;
  shortLabelDe: string;
  shortLabelEn: string;
  scaleFactor: number;
  dailyShiftSeconds: number;
  webhookPlane: string;
  referenceNoteDe: string;
  referenceNoteEn: string;
}

export const ORDER_633 = {
  PROTOCOL: 'fkg-v20-order633-v2',
  GOVERNANCE: 'ORA Governance Order 633',
  PACKAGE_VERSION: 'v4',
  FROZEN_SINCE: '2025-09-27',
  ANCHOR_UTC_ISO: '2026-08-06T19:24:30Z',
  ANCHOR_EPOCH_MS: 1786044270000,
  ANCHOR_T_NENN_FORMATTED: '0000-00-000, 18:35:25 Uhr',
  ANCHOR_T_NENN_OFFSET_SECONDS: 66925,

  // Planes (strictly separated — NEVER convert via 33.16x)
  E_P_PERCENT: 0.127111,
  NUCLEAR_SCALE_FACTOR: 0.99872889,
  NUCLEAR_DAILY_SHIFT_SECONDS: 109.823904,

  BULK_HZ: 7.500000,
  SCHUMANN_HZ: 7.830000,
  SYNC_BUFFER_HZ: 0.330000,
  TELLURIC_SCALE_FACTOR: 7.500000 / 7.830000, // 0.9578544061302682
  TELLURIC_DAILY_SHIFT_SECONDS: 3641.379310,

  // Core locked constants (6 decimal places)
  FLEROVIUM_298_MEV: 3.773000,
  TH229_SOLL_EV: 8.289000,
  TH229_REAL_EV: 8.355733,
  TH229_FORBIDDEN_EV: 8.298000, // LOCKED / GESPERRT
  TEMP_KELVIN: 196.000000,

  BONY_PULSE_SECONDS: 26.000000,
  BONY_CENTER_HZ: 0.038462,
  BONY_BANDPASS_LOW_HZ: 0.034000,
  BONY_BANDPASS_HIGH_HZ: 0.044000,
  BONY_Q_PHASE_CYCLES: 195,

  M_SDR_RAD: 1.127300,
  CAUSAL_FIDELITY_PERCENT: 99.872889,
  CAUSAL_FIDELITY_NORM_PERCENT: 99.873000,
  R_HAT: 0.009700,
} as const;

export const PLANE_CONFIGS: Record<ScalingPlane, PlaneConfig> = {
  NUCLEAR_EP: {
    id: 'NUCLEAR_EP',
    labelDe: 'Nukleare Ebene (Operativer Standard)',
    labelEn: 'Nuclear Plane (Operational Standard)',
    shortLabelDe: 'Nuklear (E_p = 0,127111 %)',
    shortLabelEn: 'Nuclear (E_p = 0.127111 %)',
    scaleFactor: ORDER_633.NUCLEAR_SCALE_FACTOR,
    dailyShiftSeconds: ORDER_633.NUCLEAR_DAILY_SHIFT_SECONDS,
    webhookPlane: 'NUCLEAR_METROLOGY',
    referenceNoteDe: 'Subatomarer Taktfaktor 1 − 0,00127111 = 0,99872889 (+109,823904 s/Tag)',
    referenceNoteEn: 'Subatomic rate factor 1 − 0.00127111 = 0.99872889 (+109.823904 s/day)',
  },
  TELLURIC_FL_SEK: {
    id: 'TELLURIC_FL_SEK',
    labelDe: 'Tellurische Ebene (Langzeitsimulation)',
    labelEn: 'Telluric Plane (Long-Range Simulation)',
    shortLabelDe: 'Tellurik (7,50 / 7,83 Hz)',
    shortLabelEn: 'Telluric (7.50 / 7.83 Hz)',
    scaleFactor: ORDER_633.TELLURIC_SCALE_FACTOR,
    dailyShiftSeconds: ORDER_633.TELLURIC_DAILY_SHIFT_SECONDS,
    webhookPlane: 'TELLURIC_RESONANCE',
    referenceNoteDe: 'Resonanzverhältnis 7,500000 / 7,830000 = 0,95785441 (+3.641,379310 s/Tag)',
    referenceNoteEn: 'Resonance ratio 7.500000 / 7.830000 = 0.95785441 (+3,641.379310 s/day)',
  },
};

export interface UntLcSnapshot {
  plane: ScalingPlane;
  nowMs: number;
  scaleFactor: number;
  dailyShiftSeconds: number;
  dayIndex: number;
  yearIndex: number;
  dayOfYear: number;
  tNennTimeFormatted: string;
  tNennDateFormatted: string;
  tNennFormatted: string;
  tNennSecInDay: number;
  rolloverCountdownSec: number;
  rolloverCountdownFormatted: string;
  compensatedDriftSecToday: number;
  compensatedDriftFormatted: string;
  utcLeadSecSinceAnchor: number;
  utcLeadFormatted: string;
  bonyCycleIndex: number;
  bonyPhaseCycles: number;
  bonyExpectedPhaseRad: number;
  bonyProgressInCycle: number;
}

function pad2(n: number): string {
  return String(Math.floor(Math.max(0, n))).padStart(2, '0');
}

function pad3(n: number): string {
  return String(Math.floor(Math.max(0, n))).padStart(3, '0');
}

function pad4(n: number): string {
  return String(Math.floor(Math.max(0, n))).padStart(4, '0');
}

function formatHms(totalSeconds: number): string {
  const abs = Math.abs(totalSeconds);
  const h = Math.floor(abs / 3600);
  const m = Math.floor((abs % 3600) / 60);
  const s = Math.floor(abs % 60);
  return `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
}

function formatSignedDuration(seconds: number): string {
  const sign = seconds >= 0 ? '+' : '−';
  const abs = Math.abs(seconds);
  if (abs < 3600) {
    const m = Math.floor(abs / 60);
    const s = abs - m * 60;
    return m > 0
      ? `${sign}${m} min ${s.toFixed(3).replace('.', ',')} s`
      : `${sign}${s.toFixed(3).replace('.', ',')} s`;
  }
  const d = Math.floor(abs / 86400);
  const remAfterDays = abs - d * 86400;
  const h = Math.floor(remAfterDays / 3600);
  const m = Math.floor((remAfterDays % 3600) / 60);
  const s = remAfterDays % 60;
  if (d > 0) {
    return `${sign}${d} d ${pad2(h)}:${pad2(m)}:${pad2(s)}`;
  }
  return `${sign}${pad2(h)}:${pad2(m)}:${pad2(s)} (${sign}${abs.toFixed(1).replace('.', ',')} s)`;
}

export function computeUntLcSnapshot(nowMs: number, plane: ScalingPlane): UntLcSnapshot {
  const cfg = PLANE_CONFIGS[plane];
  const scaleFactor = cfg.scaleFactor;
  const elapsedUtcSec = (nowMs - ORDER_633.ANCHOR_EPOCH_MS) / 1000;

  const totalTNennSec = ORDER_633.ANCHOR_T_NENN_OFFSET_SECONDS + elapsedUtcSec * scaleFactor;
  const dayIndex = Math.floor(totalTNennSec / 86400);
  const tNennSecInDay = ((totalTNennSec % 86400) + 86400) % 86400;

  const yearIndex = dayIndex >= 0 ? Math.floor(dayIndex / 365) : Math.floor(dayIndex / 365);
  const dayOfYear = ((dayIndex % 365) + 365) % 365;
  const signPrefix = dayIndex < 0 ? '−' : '';
  const absYear = Math.abs(yearIndex);

  const hh = Math.floor(tNennSecInDay / 3600);
  const mm = Math.floor((tNennSecInDay % 3600) / 60);
  const ss = Math.floor(tNennSecInDay % 60);
  const tNennTimeFormatted = `${pad2(hh)}:${pad2(mm)}:${pad2(ss)} Uhr`;
  const tNennDateFormatted = `${signPrefix}${pad4(absYear)}-00-${pad3(dayOfYear)}`;
  const tNennFormatted = `${tNennDateFormatted}, ${tNennTimeFormatted}`;

  const remainingTNennSec = 86400 - tNennSecInDay;
  const rolloverCountdownSec = remainingTNennSec / scaleFactor;
  const rolloverCountdownFormatted = formatHms(rolloverCountdownSec);

  const nowDate = new Date(nowMs);
  const utcSecInDay =
    nowDate.getUTCHours() * 3600 +
    nowDate.getUTCMinutes() * 60 +
    nowDate.getUTCSeconds() +
    nowDate.getUTCMilliseconds() / 1000;
  const compensatedDriftSecToday = utcSecInDay * (1 - scaleFactor);
  const compensatedDriftFormatted = `+${compensatedDriftSecToday.toFixed(3).replace('.', ',')} s (heute)`;

  const utcLeadSecSinceAnchor = elapsedUtcSec * (1 - scaleFactor);
  const utcLeadFormatted = formatSignedDuration(utcLeadSecSinceAnchor);

  const rawCycleFloat = elapsedUtcSec / ORDER_633.BONY_PULSE_SECONDS;
  const cycleMod =
    ((rawCycleFloat % ORDER_633.BONY_Q_PHASE_CYCLES) + ORDER_633.BONY_Q_PHASE_CYCLES) %
    ORDER_633.BONY_Q_PHASE_CYCLES;
  const bonyCycleIndex = Math.floor(cycleMod);
  const bonyProgressInCycle = cycleMod - bonyCycleIndex;
  const bonyExpectedPhaseRad = bonyProgressInCycle * 2 * Math.PI;

  return {
    plane,
    nowMs,
    scaleFactor,
    dailyShiftSeconds: cfg.dailyShiftSeconds,
    dayIndex,
    yearIndex,
    dayOfYear,
    tNennTimeFormatted,
    tNennDateFormatted,
    tNennFormatted,
    tNennSecInDay,
    rolloverCountdownSec,
    rolloverCountdownFormatted,
    compensatedDriftSecToday,
    compensatedDriftFormatted,
    utcLeadSecSinceAnchor,
    utcLeadFormatted,
    bonyCycleIndex,
    bonyPhaseCycles: ORDER_633.BONY_Q_PHASE_CYCLES,
    bonyExpectedPhaseRad,
    bonyProgressInCycle,
  };
}
