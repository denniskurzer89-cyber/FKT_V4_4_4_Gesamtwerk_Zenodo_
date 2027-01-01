import { computeBonyPhaseAtMs, ORDER_633 } from './order633';

export type SeedLinkProtocol = 'seedlink-tcp' | 'seedlink-ws' | 'seedlink-tls';

export interface SeedLinkEndpoint {
  id: string;
  label: string;
  region: string;
  host: string;
  port: number;
  protocol: SeedLinkProtocol;
  wsUrl?: string;
  network: string;
  station: string;
  location: string; // Empty string "" represents fixed SEED location "--"
  recommendedChannel: string;
  lat: number;
  lon: number;
  fdsnwsHost: string;
  fdsnwsStationPath: string;
  suitableFor26sPhase: boolean;
  locationNote?: string;
}

export const REFERENCE_SOURCE_NODE_ID = 'epos_france_g_eda';

export const SEEDLINK_ENDPOINTS: SeedLinkEndpoint[] = [
  {
    id: 'epos_france_g_eda',
    label: 'EPOS-France / RESIF (G.EDA, LHZ)',
    region: 'Afrika (Golf von Guinea / Kamerun)',
    host: 'rtserve.resif.fr',
    port: 18000,
    protocol: 'seedlink-tcp',
    network: 'G',
    station: 'EDA',
    location: '00',
    recommendedChannel: 'LHZ',
    lat: 2.7285,
    lon: 9.8981,
    fdsnwsHost: 'ws.resif.fr',
    fdsnwsStationPath: '/fdsnws/station/1/query',
    suitableFor26sPhase: true,
  },
  {
    id: 'geofon_ge_bkb',
    label: 'GEOFON / GFZ Potsdam (GE.BKB, BHZ)',
    region: 'Asien (Balikpapan, Indonesien)',
    host: 'geofon.gfz.de',
    port: 18000,
    protocol: 'seedlink-tcp',
    network: 'GE',
    station: 'BKB',
    location: '',
    recommendedChannel: 'BHZ',
    lat: -1.1073,
    lon: 116.9048,
    fdsnwsHost: 'geofon.gfz.de',
    fdsnwsStationPath: '/fdsnws/station/1/query',
    suitableFor26sPhase: true,
    locationNote: 'Leerer SEED-Location-Code (--); vor Live-Start per FDSNWS station query bestätigen',
  },
  {
    id: 'orfeus_eida_ws',
    label: 'ORFEUS / EIDA (NL.HGN, BHZ)',
    region: 'Europa (Heimansgroeve, Niederlande)',
    host: 'eida.orfeus-eu.org',
    port: 18000,
    protocol: 'seedlink-ws',
    network: 'NL',
    station: 'HGN',
    location: '',
    recommendedChannel: 'BHZ',
    lat: 50.7640,
    lon: 5.9317,
    fdsnwsHost: 'www.orfeus-eu.org',
    fdsnwsStationPath: '/fdsnws/station/1/query',
    suitableFor26sPhase: true,
    locationNote: 'Leerer SEED-Location-Code (--); vor Live-Start per FDSNWS station query bestätigen',
  },
  {
    id: 'earthscope_tls',
    label: 'EarthScope / NGF (IU.ANMO, LHZ)',
    region: 'Nordamerika (Albuquerque, NM, USA)',
    host: 'rtserve.earthscope.org',
    port: 18500,
    protocol: 'seedlink-tls',
    wsUrl: 'wss://rtserve.earthscope.org/seedlink',
    network: 'IU',
    station: 'ANMO',
    location: '00',
    recommendedChannel: 'LHZ',
    lat: 34.9459,
    lon: -106.4572,
    fdsnwsHost: 'service.earthscope.org',
    fdsnwsStationPath: '/fdsnws/station/1/query',
    suitableFor26sPhase: true,
  },
  {
    id: 'earthscope_iu_kip',
    label: 'EarthScope / NGF (IU.KIP, BHZ)',
    region: 'Pazifik (Kipapa, Hawaii, USA)',
    host: 'rtserve.earthscope.org',
    port: 18500,
    protocol: 'seedlink-tls',
    wsUrl: 'wss://rtserve.earthscope.org/seedlink',
    network: 'IU',
    station: 'KIP',
    location: '10',
    recommendedChannel: 'BHZ',
    lat: 21.4200,
    lon: -158.0117,
    fdsnwsHost: 'service.earthscope.org',
    fdsnwsStationPath: '/fdsnws/station/1/query',
    suitableFor26sPhase: true,
  },
  {
    id: 'geoshake_test',
    label: 'GeoShake (1-Hz Teststream, LNZ)',
    region: 'Global (Nur Verbindungstest)',
    host: 'seedlink.geoshake.org',
    port: 18000,
    protocol: 'seedlink-tcp',
    network: 'GS',
    station: 'BH2JN',
    location: '*',
    recommendedChannel: 'LNZ',
    lat: 0.0,
    lon: 0.0,
    fdsnwsHost: 'geoshake.org',
    fdsnwsStationPath: '/fdsnws/station/1/query',
    suitableFor26sPhase: false,
  },
];

export const CONTINENTAL_NODES: SeedLinkEndpoint[] = SEEDLINK_ENDPOINTS.filter(
  (ep) => ep.suitableFor26sPhase
);

export function formatNslc(ep: SeedLinkEndpoint): string {
  const loc = ep.location === '' ? '--' : ep.location;
  return `${ep.network}.${ep.station}.${loc}.${ep.recommendedChannel}`;
}

export type BonyGateStatus = 'PASS' | 'DRIFT_REJECT' | 'FALLBACK_NOMINAL';
export type KfemGateStatus = 'LOCKED' | 'BIFURCATION_WARN' | 'OFFLINE_FALLBACK';
export type KfemSourceMode = 'BRIDGE_8633' | 'LOCAL_FALLBACK' | 'OFFLINE_FALLBACK';

export interface BonyLiveTelemetry {
  mode: 'LIVE_QUADRATURE' | 'NOMINAL_FALLBACK';
  host: string;
  channel: string;
  sampleCount: number;
  sampleRateHz: number;
  rmsAmplitude: number;
  windowStartUtcMs: number;
  windowEndUtcMs: number;
  latencyMs: number;
  filterSpec: string;
  expectedPhaseRad: number;
  measuredPhaseRad: number;
  signedResidualRad: number;
  phaseResidualRad: number;
  gateLimitRad: number;
  gateStatus: BonyGateStatus;
  liveCycleIndex: number;
  fallbackReason?: string;
}

export interface ContinentalNodeResult {
  id: string;
  nslc: string;
  label: string;
  region: string;
  lat: number;
  lon: number;
  distanceKm: number;
  rayleighDelaySec: number;
  windowStartUtcMs: number;
  windowEndUtcMs: number;
  sampleRateHz: number;
  filterSpec: string;
  latencyMs: number;
  expectedPhaseT0Rad: number;
  measuredPhaseRad: number;
  rawResidualSignedRad: number;
  corrResidualSignedRad: number;
  absResidualRad: number;
  gateStatus: BonyGateStatus;
  locationNote?: string;
}

export interface KfemGridPoint {
  lat: number;
  lon: number;
  rawStrainRad: number;
  clampedStrainRad: number;
  bulkExportRad: number;
}

export interface KfemPeakLocation {
  lat: number;
  lon: number;
  strainRad: number;
}

export interface KfemFieldState {
  sourceMode: KfemSourceMode;
  solverLabel: string;
  nodeCount: number;
  dampingLabel: string;
  gateStatus: KfemGateStatus;
  maxAbsStrainRad: number;
  rmsClampedStrainRad: number;
  clampedMeshNodes: number;
  totalBulkExportRad: number;
  bulkEchoMonopoleRatio: number;
  peakLocation: KfemPeakLocation | null;
  bridgeDataUtcIso: string | null;
  bridgeDataAgeMs: number | null;
  bridgeVersion: string | null;
  grid: KfemGridPoint[];
  nodes: ContinentalNodeResult[];
}

const MIN_SIGNAL_RMS = 0.05;
const MIN_SAMPLES_FOR_26S = 26;
const ZERO_PHASE_FILTER_SPEC =
  'linear_detrend_tukey10_zero_phase_rc_fft_0.034_0.044Hz_decim_2Hz';

function normalizePhase0To2Pi(rad: number): number {
  const twoPi = 2 * Math.PI;
  return ((rad % twoPi) + twoPi) % twoPi;
}

/**
 * Signed circular residual in [-π, +π] feeding unclamped K-FEM raw field u.
 */
export function signedCircularResidual(measuredRad: number, expectedRad: number): number {
  const diff = measuredRad - expectedRad;
  return Math.atan2(Math.sin(diff), Math.cos(diff));
}

export function circularPhaseResidual(a: number, b: number): number {
  return Math.abs(signedCircularResidual(a, b));
}

/**
 * Great-circle (Haversine) surface distance on Earth in kilometers.
 */
export function haversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const rKm = 6371.0;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
  return rKm * c;
}

/**
 * Evaluates a seismic window around 0.038462 Hz (26.000000 s) referenced at t0
 * (windowStartUtcMs, DFT index 0). Computes signed residual in [-π, +π] for K-FEM
 * and unsigned residual |corr_residual_signed_rad| for the m_SdR gate (1.127300 rad).
 */
export function evaluateBonyLiveWindow(
  samples: number[],
  sampleRateHz: number,
  windowStartUtcMs: number,
  nowMs: number,
  host: string,
  channel: string
): BonyLiveTelemetry {
  const phaseT0 = computeBonyPhaseAtMs(windowStartUtcMs);
  const expectedNorm = normalizePhase0To2Pi(phaseT0.bonyExpectedPhaseRad);
  const durationMs =
    sampleRateHz > 0 ? Math.round((samples.length / sampleRateHz) * 1000) : 0;
  const windowEndUtcMs = windowStartUtcMs + durationMs;
  const latencyMs = Math.max(0, Math.round(nowMs - windowEndUtcMs));

  if (samples.length < MIN_SAMPLES_FOR_26S * Math.max(1, sampleRateHz) || sampleRateHz <= 0) {
    return {
      mode: 'NOMINAL_FALLBACK',
      host,
      channel,
      sampleCount: samples.length,
      sampleRateHz,
      rmsAmplitude: 0,
      windowStartUtcMs,
      windowEndUtcMs,
      latencyMs: 0,
      filterSpec: ZERO_PHASE_FILTER_SPEC,
      expectedPhaseRad: expectedNorm,
      measuredPhaseRad: expectedNorm,
      signedResidualRad: 0,
      phaseResidualRad: 0,
      gateLimitRad: ORDER_633.M_SDR_RAD,
      gateStatus: 'FALLBACK_NOMINAL',
      liveCycleIndex: phaseT0.bonyCycleIndex,
      fallbackReason:
        samples.length === 0
          ? 'Kein aktiver SeedLink-Datenstrom gekoppelt — deterministischer Rückfall auf Anker-Sollphase.'
          : 'Unzureichende Fensterlänge für 26,000000-s-Quadraturphase.',
    };
  }

  const mean = samples.reduce((acc, v) => acc + v, 0) / samples.length;
  const centered = samples.map((v) => v - mean);
  const rms = Math.sqrt(centered.reduce((acc, v) => acc + v * v, 0) / centered.length);

  if (rms < MIN_SIGNAL_RMS) {
    return {
      mode: 'NOMINAL_FALLBACK',
      host,
      channel,
      sampleCount: samples.length,
      sampleRateHz,
      rmsAmplitude: rms,
      windowStartUtcMs,
      windowEndUtcMs,
      latencyMs,
      filterSpec: ZERO_PHASE_FILTER_SPEC,
      expectedPhaseRad: expectedNorm,
      measuredPhaseRad: expectedNorm,
      signedResidualRad: 0,
      phaseResidualRad: 0,
      gateLimitRad: ORDER_633.M_SDR_RAD,
      gateStatus: 'FALLBACK_NOMINAL',
      liveCycleIndex: phaseT0.bonyCycleIndex,
      fallbackReason: `Signalamplitude (${rms.toFixed(4)}) unter Schwellwert (${MIN_SIGNAL_RMS.toFixed(2)}) — Rückfall auf Anker-Sollphase.`,
    };
  }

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
  const signedResidualRad = signedCircularResidual(measuredPhaseRad, expectedNorm);
  const phaseResidualRad = Math.abs(signedResidualRad);
  const gateStatus: BonyGateStatus =
    phaseResidualRad <= ORDER_633.M_SDR_RAD ? 'PASS' : 'DRIFT_REJECT';

  const cycleShift = Math.round(
    (signedResidualRad / (2 * Math.PI)) * ORDER_633.BONY_Q_PHASE_CYCLES
  );
  const liveCycleIndex =
    gateStatus === 'PASS'
      ? (((phaseT0.bonyCycleIndex + cycleShift) % ORDER_633.BONY_Q_PHASE_CYCLES) +
          ORDER_633.BONY_Q_PHASE_CYCLES) %
        ORDER_633.BONY_Q_PHASE_CYCLES
      : phaseT0.bonyCycleIndex;

  return {
    mode: 'LIVE_QUADRATURE',
    host,
    channel,
    sampleCount: samples.length,
    sampleRateHz,
    rmsAmplitude: rms,
    windowStartUtcMs,
    windowEndUtcMs,
    latencyMs,
    filterSpec: ZERO_PHASE_FILTER_SPEC,
    expectedPhaseRad: expectedNorm,
    measuredPhaseRad,
    signedResidualRad,
    phaseResidualRad,
    gateLimitRad: ORDER_633.M_SDR_RAD,
    gateStatus,
    liveCycleIndex,
  };
}

/**
 * Generates a deterministic 2-Hz zero-phase calibration window (104 samples = 52 s)
 * referenced to t0 (windowStartUtcMs).
 */
export function buildCalibrationWindow(
  expectedPhaseT0Rad: number,
  phaseOffsetRad: number,
  amplitude: number,
  sampleRateHz = 2.0,
  durationSec = 52
): number[] {
  const count = Math.round(sampleRateHz * durationSec);
  const samples: number[] = [];
  for (let i = 0; i < count; i++) {
    const tSec = i / sampleRateHz;
    samples.push(
      amplitude *
        Math.cos(
          2 * Math.PI * ORDER_633.BONY_CENTER_HZ * tSec -
            (expectedPhaseT0Rad + phaseOffsetRad)
        )
    );
  }
  return samples;
}

/**
 * Computes deterministic 5-continental-node telemetry with 3.500000 km/s Rayleigh
 * travel-time correction relative to G.EDA (2.7285° N, 9.8981° E), plus the
 * local 96-node Gaussian S² fallback field (damping = 0.12). No artificial noise.
 */
export function evaluateAllContinentalNodes(
  nowMs: number,
  activeCalibration: boolean,
  injectedOffsetRad: number,
  amplitude: number
): KfemFieldState {
  const refNode =
    CONTINENTAL_NODES.find((ep) => ep.id === REFERENCE_SOURCE_NODE_ID) ??
    CONTINENTAL_NODES[0];
  const windowDurationSec = 52;
  const sampleRateHz = 2.0;
  const nominalLatencyMs = 450;
  const windowEndUtcMs = nowMs - nominalLatencyMs;
  const windowStartUtcMs = windowEndUtcMs - windowDurationSec * 1000;
  const phaseT0 = computeBonyPhaseAtMs(windowStartUtcMs);

  const nodes: ContinentalNodeResult[] = CONTINENTAL_NODES.map((ep, idx) => {
    const distanceKm =
      ep.id === refNode.id
        ? 0
        : haversineDistanceKm(refNode.lat, refNode.lon, ep.lat, ep.lon);
    const rayleighDelaySec = distanceKm / ORDER_633.RAYLEIGH_GROUP_VELOCITY_KM_S;
    const travelPhaseShift =
      2 * Math.PI * ORDER_633.BONY_CENTER_HZ * rayleighDelaySec;

    if (!activeCalibration || amplitude < MIN_SIGNAL_RMS) {
      return {
        id: ep.id,
        nslc: formatNslc(ep),
        label: ep.label,
        region: ep.region,
        lat: ep.lat,
        lon: ep.lon,
        distanceKm,
        rayleighDelaySec,
        windowStartUtcMs,
        windowEndUtcMs,
        sampleRateHz,
        filterSpec: ZERO_PHASE_FILTER_SPEC,
        latencyMs: 0,
        expectedPhaseT0Rad: phaseT0.bonyExpectedPhaseRad,
        measuredPhaseRad: phaseT0.bonyExpectedPhaseRad,
        rawResidualSignedRad: 0,
        corrResidualSignedRad: 0,
        absResidualRad: 0,
        gateStatus: 'FALLBACK_NOMINAL',
        locationNote: ep.locationNote,
      };
    }

    // Deterministic continental sign weighting (reference node carries full injected offset;
    // remote nodes carry exact physical Rayleigh travel delay + deterministic phase coupling)
    const couplingFactor =
      idx === 0 ? 1.0 : idx === 1 ? 0.62 : idx === 2 ? -0.48 : idx === 3 ? 0.35 : -0.71;
    const nodeOffset = injectedOffsetRad * couplingFactor;
    const measuredPhaseRad = normalizePhase0To2Pi(
      phaseT0.bonyExpectedPhaseRad + travelPhaseShift + nodeOffset
    );
    const rawResidualSignedRad = signedCircularResidual(
      measuredPhaseRad,
      phaseT0.bonyExpectedPhaseRad
    );
    // Subtract 3.500000 km/s Rayleigh propagation phase from G.EDA
    const corrResidualSignedRad = signedCircularResidual(
      measuredPhaseRad - travelPhaseShift,
      phaseT0.bonyExpectedPhaseRad
    );
    const absResidualRad = Math.abs(corrResidualSignedRad);

    return {
      id: ep.id,
      nslc: formatNslc(ep),
      label: ep.label,
      region: ep.region,
      lat: ep.lat,
      lon: ep.lon,
      distanceKm,
      rayleighDelaySec,
      windowStartUtcMs,
      windowEndUtcMs,
      sampleRateHz,
      filterSpec: ZERO_PHASE_FILTER_SPEC,
      latencyMs: nominalLatencyMs,
      expectedPhaseT0Rad: phaseT0.bonyExpectedPhaseRad,
      measuredPhaseRad,
      rawResidualSignedRad,
      corrResidualSignedRad,
      absResidualRad,
      gateStatus: absResidualRad <= ORDER_633.M_SDR_RAD ? 'PASS' : 'DRIFT_REJECT',
      locationNote: ep.locationNote,
    };
  });

  if (!activeCalibration || amplitude < MIN_SIGNAL_RMS) {
    return {
      sourceMode: 'OFFLINE_FALLBACK',
      solverLabel: 'Lokaler Gauß-Fallback (96 Knoten, Dämpfung 0,12)',
      nodeCount: ORDER_633.KFEM_FALLBACK_NODES,
      dampingLabel: 'Dämpfung 0,12',
      gateStatus: 'OFFLINE_FALLBACK',
      maxAbsStrainRad: 0,
      rmsClampedStrainRad: 0,
      clampedMeshNodes: 0,
      totalBulkExportRad: 0,
      bulkEchoMonopoleRatio: 0,
      peakLocation: null,
      bridgeDataUtcIso: null,
      bridgeDataAgeMs: null,
      bridgeVersion: null,
      grid: buildFallbackFibonacciSphere(ORDER_633.KFEM_FALLBACK_NODES, nodes),
      nodes,
    };
  }

  const grid = buildFallbackFibonacciSphere(ORDER_633.KFEM_FALLBACK_NODES, nodes);
  const gridMax = grid.reduce(
    (max, p) => Math.max(max, Math.abs(p.rawStrainRad)),
    0
  );
  const nodeMax = nodes.reduce(
    (max, n) => Math.max(max, n.absResidualRad),
    0
  );
  const maxAbsStrainRad = Math.max(gridMax, nodeMax);
  const rmsClampedStrainRad = Math.sqrt(
    grid.reduce((sum, p) => sum + p.clampedStrainRad * p.clampedStrainRad, 0) /
      Math.max(1, grid.length)
  );
  const meanRaw =
    grid.reduce((sum, p) => sum + p.rawStrainRad, 0) / Math.max(1, grid.length);
  const clampedMeshNodes = grid.filter((p) => p.bulkExportRad > 0).length;
  const totalBulkExportRad = grid.reduce((sum, p) => sum + p.bulkExportRad, 0);
  const bulkEchoMonopoleRatio =
    rmsClampedStrainRad > 0
      ? Math.min(1.0, Math.abs(meanRaw) / Math.max(rmsClampedStrainRad, 1e-9))
      : 0;
  const peakPt = grid.reduce<KfemGridPoint | null>(
    (best, pt) =>
      best === null || Math.abs(pt.rawStrainRad) > Math.abs(best.rawStrainRad)
        ? pt
        : best,
    null
  );
  const anyNodeExceeded = nodes.some((n) => n.absResidualRad > ORDER_633.M_SDR_RAD);
  const gateStatus: KfemGateStatus =
    maxAbsStrainRad > ORDER_633.M_SDR_RAD || anyNodeExceeded
      ? 'BIFURCATION_WARN'
      : 'LOCKED';

  return {
    sourceMode: 'LOCAL_FALLBACK',
    solverLabel: 'Lokaler Gauß-Fallback (96 Knoten, Dämpfung 0,12)',
    nodeCount: ORDER_633.KFEM_FALLBACK_NODES,
    dampingLabel: 'Dämpfung 0,12',
    gateStatus,
    maxAbsStrainRad,
    rmsClampedStrainRad,
    clampedMeshNodes,
    totalBulkExportRad,
    bulkEchoMonopoleRatio,
    peakLocation: peakPt
      ? { lat: peakPt.lat, lon: peakPt.lon, strainRad: peakPt.rawStrainRad }
      : null,
    bridgeDataUtcIso: null,
    bridgeDataAgeMs: null,
    bridgeVersion: null,
    grid,
    nodes,
  };
}

/**
 * Generates a deterministic Fibonacci-sphere grid (96 nodes for local fallback)
 * weighted by Gaussian angular distance from each of the 5 continental nodes using
 * their signed Rayleigh-corrected residual (corrResidualSignedRad). Zero noise.
 */
function buildFallbackFibonacciSphere(
  count: number,
  nodes: ContinentalNodeResult[]
): KfemGridPoint[] {
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const sigmaRad = 0.72;
  const damping = ORDER_633.KFEM_FALLBACK_DAMPING;
  const limit = ORDER_633.M_SDR_RAD;
  const grid: KfemGridPoint[] = [];

  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const lat = (Math.asin(Math.max(-1, Math.min(1, y))) * 180) / Math.PI;
    const lon = (((goldenAngle * i) % (2 * Math.PI)) * 180) / Math.PI - 180;

    let raw = 0;
    for (const node of nodes) {
      if (node.corrResidualSignedRad === 0) continue;
      const distKm = haversineDistanceKm(lat, lon, node.lat, node.lon);
      const angRad = distKm / 6371.0;
      const w = Math.exp(-(angRad * angRad) / (2 * sigmaRad * sigmaRad));
      raw += node.corrResidualSignedRad * w;
    }

    const rawStrainRad = raw / (1 + damping);
    const mag = Math.abs(rawStrainRad);
    const clampedStrainRad =
      mag > limit ? Math.sign(rawStrainRad) * limit : rawStrainRad;
    const bulkExportRad = mag > limit ? mag - limit : 0;

    grid.push({
      lat,
      lon,
      rawStrainRad,
      clampedStrainRad,
      bulkExportRad,
    });
  }

  return grid;
}

/**
 * Direct client query against the local Python K-FEM Live Bridge
 * (tools/kfem_live_bridge.py v1.1.0 on http://localhost:8633/api/kfem/live).
 * Parses the exact nested kfem_field & bridge_snapshot_utc_iso contract and falls
 * back gracefully to null if unreachable.
 */
export async function fetchKfemLiveBridge(
  timeoutMs = 2200
): Promise<KfemFieldState | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(ORDER_633.KFEM_BRIDGE_URL, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const data = await res.json();
    const nowMs = Date.now();
    const bridgeIso =
      typeof data.bridge_snapshot_utc_iso === 'string'
        ? data.bridge_snapshot_utc_iso
        : typeof data.updated_utc_iso === 'string'
        ? data.updated_utc_iso
        : typeof data.utc_iso === 'string'
        ? data.utc_iso
        : new Date(nowMs).toISOString();
    const bridgeMs =
      typeof data.bridge_snapshot_utc_ms === 'number'
        ? data.bridge_snapshot_utc_ms
        : Date.parse(bridgeIso);
    const bridgeAgeMs = Number.isFinite(bridgeMs) ? Math.max(0, Math.round(nowMs - bridgeMs)) : 0;

    const kfemObj =
      data.kfem_field && typeof data.kfem_field === 'object'
        ? (data.kfem_field as Record<string, unknown>)
        : null;

    const rawNodes: ContinentalNodeResult[] = Array.isArray(data.nodes)
      ? data.nodes.map((n: Record<string, unknown>, idx: number) => {
          const fallback = CONTINENTAL_NODES[idx] ?? CONTINENTAL_NODES[0];
          const corrSigned =
            typeof n.corr_residual_signed_rad === 'number'
              ? n.corr_residual_signed_rad
              : typeof n.corr_residual_rad === 'number'
              ? n.corr_residual_rad
              : 0;
          const absRes =
            typeof n.corr_residual_rad === 'number'
              ? Math.abs(n.corr_residual_rad)
              : Math.abs(corrSigned);
          const distKm = Number(n.dist_km ?? n.distance_km ?? 0);
          const delaySec = Number(n.rayleigh_delay_s ?? n.rayleigh_delay_sec ?? 0);
          const latencyMs =
            typeof n.latency_s === 'number'
              ? Math.round(n.latency_s * 1000)
              : Number(n.latency_ms ?? bridgeAgeMs);
          const gateRaw = String(n.gate ?? n.gate_status ?? '');
          const gateStatus: BonyGateStatus =
            gateRaw === 'OFFLINE_FALLBACK'
              ? 'FALLBACK_NOMINAL'
              : gateRaw === 'BIFURCATION_WARN' || absRes > ORDER_633.M_SDR_RAD
              ? 'DRIFT_REJECT'
              : 'PASS';

          return {
            id: String(n.id ?? fallback.id),
            nslc: String(n.nslc ?? formatNslc(fallback)),
            label: String(n.label ?? fallback.label),
            region: String(n.region ?? fallback.region),
            lat: Number(n.lat ?? fallback.lat),
            lon: Number(n.lon ?? fallback.lon),
            distanceKm: distKm,
            rayleighDelaySec: delaySec,
            windowStartUtcMs: Number(n.window_start_utc_ms ?? nowMs - 52000),
            windowEndUtcMs: Number(n.window_end_utc_ms ?? nowMs),
            sampleRateHz: Number(n.fs ?? n.sample_rate_hz ?? 2.0),
            filterSpec: String(n.filter_spec ?? ZERO_PHASE_FILTER_SPEC),
            latencyMs,
            expectedPhaseT0Rad: Number(n.expected_rad ?? n.expected_phase_t0_rad ?? 0),
            measuredPhaseRad: Number(n.corr_phase_rad ?? n.measured_phase_rad ?? 0),
            rawResidualSignedRad: Number(n.raw_residual_signed_rad ?? corrSigned),
            corrResidualSignedRad: corrSigned,
            absResidualRad: absRes,
            gateStatus,
            locationNote: fallback.locationNote,
          };
        })
      : [];

    const meshSource = kfemObj && Array.isArray(kfemObj.mesh)
      ? kfemObj.mesh
      : Array.isArray(data.grid)
      ? data.grid
      : null;

    const limit = ORDER_633.M_SDR_RAD;
    const grid: KfemGridPoint[] = meshSource
      ? meshSource.map((p: Record<string, unknown>) => {
          const rawStrainRad = Number(p.raw_strain_rad ?? p.u ?? 0);
          const mag = Math.abs(rawStrainRad);
          const clampedStrainRad =
            typeof p.clamped_strain_rad === 'number'
              ? p.clamped_strain_rad
              : mag > limit
              ? Math.sign(rawStrainRad) * limit
              : rawStrainRad;
          const bulkExportRad =
            typeof p.bulk_export_rad === 'number'
              ? p.bulk_export_rad
              : mag > limit
              ? mag - limit
              : 0;
          return {
            lat: Number(p.lat ?? 0),
            lon: Number(p.lon ?? 0),
            rawStrainRad,
            clampedStrainRad,
            bulkExportRad,
          };
        })
      : buildFallbackFibonacciSphere(ORDER_633.KFEM_BRIDGE_NODES, rawNodes);

    const maxAbsStrainRad =
      kfemObj && typeof kfemObj.max_raw_strain_rad === 'number'
        ? kfemObj.max_raw_strain_rad
        : typeof data.max_abs_strain_rad === 'number'
        ? data.max_abs_strain_rad
        : grid.reduce((m, p) => Math.max(m, Math.abs(p.rawStrainRad)), 0);

    const rmsClampedStrainRad =
      kfemObj && typeof kfemObj.rms_clamped_strain_rad === 'number'
        ? kfemObj.rms_clamped_strain_rad
        : Math.sqrt(
            grid.reduce((s, p) => s + p.clampedStrainRad * p.clampedStrainRad, 0) /
              Math.max(1, grid.length)
          );

    const clampedMeshNodes =
      kfemObj && typeof kfemObj.clamped_mesh_nodes === 'number'
        ? kfemObj.clamped_mesh_nodes
        : grid.filter((p) => p.bulkExportRad > 0).length;

    const totalBulkExportRad =
      kfemObj && typeof kfemObj.total_bulk_export_rad === 'number'
        ? kfemObj.total_bulk_export_rad
        : grid.reduce((s, p) => s + p.bulkExportRad, 0);

    const bulkEchoMonopoleRatio =
      kfemObj && typeof kfemObj.bulk_echo_monopole_ratio === 'number'
        ? kfemObj.bulk_echo_monopole_ratio
        : 0;

    const peakRaw =
      kfemObj && kfemObj.peak_location && typeof kfemObj.peak_location === 'object'
        ? (kfemObj.peak_location as Record<string, unknown>)
        : null;
    const peakLocation: KfemPeakLocation | null = peakRaw
      ? {
          lat: Number(peakRaw.lat ?? 0),
          lon: Number(peakRaw.lon ?? 0),
          strainRad: Number(peakRaw.strain_rad ?? 0),
        }
        : null;

    const anyNodeExceeded = rawNodes.some(
      (n) => n.absResidualRad > ORDER_633.M_SDR_RAD
    );
    const overallGateStr = String(data.overall_gate ?? '');
    const gateStatus: KfemGateStatus =
      overallGateStr === 'OFFLINE_FALLBACK'
        ? 'OFFLINE_FALLBACK'
        : overallGateStr === 'BIFURCATION_WARN' ||
          maxAbsStrainRad > ORDER_633.M_SDR_RAD ||
          anyNodeExceeded
        ? 'BIFURCATION_WARN'
        : 'LOCKED';

    return {
      sourceMode: 'BRIDGE_8633',
      solverLabel: String(
        kfemObj?.solver_name ?? 'K-FEM Laplace-Beltrami (S², 162 Knoten, κ = 0,125)'
      ),
      nodeCount: Number(kfemObj?.mesh_nodes ?? ORDER_633.KFEM_BRIDGE_NODES),
      dampingLabel: `κ = ${String(kfemObj?.kappa_bulk ?? ORDER_633.KFEM_BRIDGE_KAPPA).replace('.', ',')}`,
      gateStatus,
      maxAbsStrainRad,
      rmsClampedStrainRad,
      clampedMeshNodes,
      totalBulkExportRad,
      bulkEchoMonopoleRatio,
      peakLocation,
      bridgeDataUtcIso: bridgeIso,
      bridgeDataAgeMs: bridgeAgeMs,
      bridgeVersion: typeof data.bridge_version === 'string' ? data.bridge_version : null,
      grid,
      nodes: rawNodes,
    };
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}
