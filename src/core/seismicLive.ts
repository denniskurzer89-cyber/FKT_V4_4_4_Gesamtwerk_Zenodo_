import { ORDER_633 } from './order633';

export type SeedLinkProtocol = 'seedlink-tcp' | 'seedlink-ws' | 'seedlink-tls';

export interface SeedLinkEndpoint {
  id: string;
  label: string;
  host: string;
  port: number;
  protocol: SeedLinkProtocol;
  network: string;
  station: string;
  location: string;
  recommendedChannel: string;
  fdsnwsHost: string;
  fdsnwsStationPath: string;
  suitableFor26sPhase: boolean;
}

export const SEEDLINK_ENDPOINTS: SeedLinkEndpoint[] = [
  {
    id: 'epos_france_g_eda',
    label: 'EPOS-France / RESIF (G.EDA, LHZ)',
    host: 'rtserve.resif.fr',
    port: 18000,
    protocol: 'seedlink-tcp',
    network: 'G',
    station: 'EDA',
    location: '00',
    recommendedChannel: 'LHZ',
    fdsnwsHost: 'ws.resif.fr',
    fdsnwsStationPath: '/fdsnws/station/1/query',
    suitableFor26sPhase: true,
  },
  {
    id: 'geofon_ge_bkb',
    label: 'GEOFON / GFZ Potsdam (GE.BKB, BHZ)',
    host: 'geofon.gfz.de',
    port: 18000,
    protocol: 'seedlink-tcp',
    network: 'GE',
    station: 'BKB',
    location: '*',
    recommendedChannel: 'BHZ',
    fdsnwsHost: 'geofon.gfz.de',
    fdsnwsStationPath: '/fdsnws/station/1/query',
    suitableFor26sPhase: true,
  },
  {
    id: 'orfeus_eida_ws',
    label: 'ORFEUS / EIDA (WebSocket, LHZ)',
    host: 'eida.orfeus-eu.org',
    port: 18000,
    protocol: 'seedlink-ws',
    network: '*',
    station: '*',
    location: '*',
    recommendedChannel: 'LHZ',
    fdsnwsHost: 'www.orfeus-eu.org',
    fdsnwsStationPath: '/fdsnws/station/1/query',
    suitableFor26sPhase: true,
  },
  {
    id: 'earthscope_tls',
    label: 'EarthScope / NGF (SeedLink v4 TLS, LHZ)',
    host: 'rtserve.earthscope.org',
    port: 18500,
    protocol: 'seedlink-tls',
    network: 'IU',
    station: '*',
    location: '00',
    recommendedChannel: 'LHZ',
    fdsnwsHost: 'service.earthscope.org',
    fdsnwsStationPath: '/fdsnws/station/1/query',
    suitableFor26sPhase: true,
  },
  {
    id: 'geoshake_test',
    label: 'GeoShake (1-Hz Teststream, LNZ)',
    host: 'seedlink.geoshake.org',
    port: 18000,
    protocol: 'seedlink-tcp',
    network: 'GS',
    station: 'BH2JN',
    location: '*',
    recommendedChannel: 'LNZ',
    fdsnwsHost: 'geoshake.org',
    fdsnwsStationPath: '/fdsnws/station/1/query',
    suitableFor26sPhase: false,
  },
];

export type BonyGateStatus = 'PASS' | 'DRIFT_REJECT' | 'FALLBACK_NOMINAL';

export interface BonyLiveTelemetry {
  mode: 'LIVE_QUADRATURE' | 'NOMINAL_FALLBACK';
  host: string;
  channel: string;
  sampleCount: number;
  rmsAmplitude: number;
  expectedPhaseRad: number;
  measuredPhaseRad: number;
  phaseResidualRad: number;
  gateLimitRad: number;
  gateStatus: BonyGateStatus;
  liveCycleIndex: number;
  fallbackReason?: string;
}

const MIN_SIGNAL_RMS = 0.05;
const MIN_SAMPLES_FOR_26S = 26;

function normalizePhase0To2Pi(rad: number): number {
  const twoPi = 2 * Math.PI;
  return ((rad % twoPi) + twoPi) % twoPi;
}

export function circularPhaseResidual(a: number, b: number): number {
  const diff = a - b;
  return Math.abs(Math.atan2(Math.sin(diff), Math.cos(diff)));
}

/**
 * Evaluates a seismic sample window around the Bony 26-s center frequency (0.038462 Hz)
 * using a Hann-windowed single-bin quadrature estimator and gates the circular phase
 * residual against m_SdR = 1.127300 rad.
 * Deterministically falls back to the nominal anchor phase if no active window is present
 * or signal amplitude drops below threshold.
 */
export function evaluateBonyLiveWindow(
  samples: number[],
  sampleRateHz: number,
  expectedPhaseRad: number,
  host: string,
  channel: string,
  nominalCycleIndex = 0
): BonyLiveTelemetry {
  const expectedNorm = normalizePhase0To2Pi(expectedPhaseRad);

  if (samples.length < MIN_SAMPLES_FOR_26S || sampleRateHz <= 0) {
    return {
      mode: 'NOMINAL_FALLBACK',
      host,
      channel,
      sampleCount: samples.length,
      rmsAmplitude: 0,
      expectedPhaseRad: expectedNorm,
      measuredPhaseRad: expectedNorm,
      phaseResidualRad: 0,
      gateLimitRad: ORDER_633.M_SDR_RAD,
      gateStatus: 'FALLBACK_NOMINAL',
      liveCycleIndex: nominalCycleIndex,
      fallbackReason:
        samples.length === 0
          ? 'Kein aktiver SeedLink-Datenstrom gekoppelt — deterministischer Rückfall auf Anker-Sollphase.'
          : 'Unzureichende Fensterlänge für 26,000000-s-Quadraturphase.',
    };
  }

  // DC offset removal
  const mean = samples.reduce((acc, v) => acc + v, 0) / samples.length;
  const centered = samples.map((v) => v - mean);
  const rms = Math.sqrt(centered.reduce((acc, v) => acc + v * v, 0) / centered.length);

  if (rms < MIN_SIGNAL_RMS) {
    return {
      mode: 'NOMINAL_FALLBACK',
      host,
      channel,
      sampleCount: samples.length,
      rmsAmplitude: rms,
      expectedPhaseRad: expectedNorm,
      measuredPhaseRad: expectedNorm,
      phaseResidualRad: 0,
      gateLimitRad: ORDER_633.M_SDR_RAD,
      gateStatus: 'FALLBACK_NOMINAL',
      liveCycleIndex: nominalCycleIndex,
      fallbackReason: `Signalamplitude (${rms.toFixed(4)}) unter Schwellwert (${MIN_SIGNAL_RMS.toFixed(2)}) — Rückfall auf Anker-Sollphase.`,
    };
  }

  // Hann-windowed quadrature projection at f0 = 0.038462 Hz
  const nLen = centered.length;
  const omega = (2 * Math.PI * ORDER_633.BONY_CENTER_HZ) / sampleRateHz;
  let re = 0;
  let im = 0;
  for (let i = 0; i < nLen; i++) {
    const w = nLen > 1 ? 0.5 * (1 - Math.cos((2 * Math.PI * i) / (nLen - 1))) : 1;
    const val = centered[i] * w;
    re += val * Math.cos(omega * i);
    im += val * Math.sin(omega * i);
  }

  const measuredPhaseRad = normalizePhase0To2Pi(Math.atan2(im, re));
  const phaseResidualRad = circularPhaseResidual(measuredPhaseRad, expectedNorm);
  const gateStatus: BonyGateStatus =
    phaseResidualRad <= ORDER_633.M_SDR_RAD ? 'PASS' : 'DRIFT_REJECT';

  const cycleShift = Math.round(
    (Math.atan2(Math.sin(measuredPhaseRad - expectedNorm), Math.cos(measuredPhaseRad - expectedNorm)) /
      (2 * Math.PI)) *
      ORDER_633.BONY_Q_PHASE_CYCLES
  );
  const liveCycleIndex =
    gateStatus === 'PASS'
      ? ((nominalCycleIndex + cycleShift) % ORDER_633.BONY_Q_PHASE_CYCLES + ORDER_633.BONY_Q_PHASE_CYCLES) %
        ORDER_633.BONY_Q_PHASE_CYCLES
      : nominalCycleIndex;

  return {
    mode: 'LIVE_QUADRATURE',
    host,
    channel,
    sampleCount: samples.length,
    rmsAmplitude: rms,
    expectedPhaseRad: expectedNorm,
    measuredPhaseRad,
    phaseResidualRad,
    gateLimitRad: ORDER_633.M_SDR_RAD,
    gateStatus,
    liveCycleIndex,
  };
}

/**
 * Generates a synthetic 1-Hz calibration window at 0.038462 Hz for deterministic
 * verification of the m_SdR residual gate before attaching a live SeedLink TCP/WS bridge.
 */
export function buildCalibrationWindow(
  expectedPhaseRad: number,
  phaseOffsetRad: number,
  amplitude: number,
  sampleCount = 52
): number[] {
  const samples: number[] = [];
  for (let i = 0; i < sampleCount; i++) {
    const carrier = Math.cos(
      2 * Math.PI * ORDER_633.BONY_CENTER_HZ * i - (expectedPhaseRad + phaseOffsetRad)
    );
    samples.push(amplitude * carrier);
  }
  return samples;
}
