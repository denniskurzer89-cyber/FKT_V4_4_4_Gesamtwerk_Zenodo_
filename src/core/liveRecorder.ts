import { ORDER_633, ScalingPlane, UntLcSnapshot } from './order633';
import { KfemFieldState } from './seismicLive';

export type RecordingIntervalMs = 200 | 1000 | 5000 | 15000;

export const RECORDING_INTERVAL_OPTIONS: { ms: RecordingIntervalMs; label: string }[] = [
  { ms: 200, label: '200 ms' },
  { ms: 1000, label: '1 s' },
  { ms: 5000, label: '5 s' },
  { ms: 15000, label: '15 s' },
];

export interface RecordedNodeSample {
  id: string;
  nslc: string;
  region: string;
  distance_km: number;
  rayleigh_delay_sec: number;
  window_start_utc_ms: number;
  window_end_utc_ms: number;
  sample_rate_hz: number;
  filter_spec: string;
  latency_ms: number;
  corr_residual_signed_rad: number;
  abs_residual_rad: number;
  gate_status: string;
}

export interface RecordedFrame {
  utc_iso: string;
  local_time: string;
  plane: ScalingPlane;
  t_nenn_formatted: string;
  compensated_drift_sec_today: number;
  utc_lead_sec_since_anchor: number;
  bony_cycle_index: number;
  bony_expected_phase_t0_rad: number;
  bridge_source: string;
  bridge_data_utc_iso: string | null;
  bridge_data_age_ms: number | null;
  kfem_solver_label: string;
  kfem_raw_max_abs_rad: number;
  kfem_gate_status: string;
  nodes: RecordedNodeSample[];
}

export interface LiveRecordingDocument {
  schema_version: typeof ORDER_633.RECORDING_SCHEMA;
  protocol: typeof ORDER_633.PROTOCOL;
  governance: typeof ORDER_633.GOVERNANCE;
  package_version: typeof ORDER_633.PACKAGE_VERSION;
  initial_plane: ScalingPlane;
  planes_used: ScalingPlane[];
  started_utc_iso: string;
  stopped_utc_iso: string;
  interval_ms: RecordingIntervalMs;
  sample_count: number;
  m_sdr_limit_rad: number;
  samples: RecordedFrame[];
}

function safeFixed(val: number, decimals: number): number {
  return Number.isFinite(val) ? Number(val.toFixed(decimals)) : 0;
}

export function buildRecordedFrame(
  snap: UntLcSnapshot,
  kfem: KfemFieldState
): RecordedFrame {
  const dt = new Date(snap.nowMs);
  return {
    utc_iso: dt.toISOString(),
    local_time: dt.toLocaleString('de-DE'),
    plane: snap.plane,
    t_nenn_formatted: snap.tNennFormatted,
    compensated_drift_sec_today: safeFixed(snap.compensatedDriftSecToday, 6),
    utc_lead_sec_since_anchor: safeFixed(snap.utcLeadSecSinceAnchor, 6),
    bony_cycle_index: snap.bonyCycleIndex,
    bony_expected_phase_t0_rad: safeFixed(snap.bonyExpectedPhaseRad, 6),
    bridge_source: kfem.sourceMode,
    bridge_data_utc_iso: kfem.bridgeDataUtcIso,
    bridge_data_age_ms: kfem.bridgeDataAgeMs,
    kfem_solver_label: kfem.solverLabel,
    kfem_raw_max_abs_rad: safeFixed(kfem.maxAbsStrainRad, 6),
    kfem_gate_status: kfem.gateStatus,
    nodes: kfem.nodes.map((n) => ({
      id: n.id,
      nslc: n.nslc,
      region: n.region,
      distance_km: safeFixed(n.distanceKm, 3),
      rayleigh_delay_sec: safeFixed(n.rayleighDelaySec, 3),
      window_start_utc_ms: n.windowStartUtcMs,
      window_end_utc_ms: n.windowEndUtcMs,
      sample_rate_hz: n.sampleRateHz,
      filter_spec: n.filterSpec,
      latency_ms: n.latencyMs,
      corr_residual_signed_rad: safeFixed(n.corrResidualSignedRad, 6),
      abs_residual_rad: safeFixed(n.absResidualRad, 6),
      gate_status: n.gateStatus,
    })),
  };
}

export function formatRecordingFilename(date = new Date()): string {
  const p = (v: number) => String(v).padStart(2, '0');
  const stamp = `${date.getUTCFullYear()}${p(date.getUTCMonth() + 1)}${p(
    date.getUTCDate()
  )}_${p(date.getUTCHours())}${p(date.getUTCMinutes())}${p(date.getUTCSeconds())}`;
  return `fkg_v20_order633_live_aufnahme_${stamp}.json`;
}

export interface RecordingDownloadResult {
  filename: string;
  url: string;
  sizeBytes: number;
}

/**
 * Reliable browser/WebView/iframe JSON download helper:
 * 1. Appends the <a> element to document.body before calling .click().
 * 2. Never calls URL.revokeObjectURL synchronously (which cancels async downloads).
 * 3. When keepUrlAlive is true, caller owns revoking the returned Blob URL.
 */
export function triggerJsonBlobDownload(
  filename: string,
  payload: unknown,
  keepUrlAlive = false
): RecordingDownloadResult {
  const jsonText = JSON.stringify(payload, null, 2);
  const blob = new Blob([jsonText], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  try {
    a.click();
  } finally {
    window.setTimeout(() => {
      if (a.parentNode) a.parentNode.removeChild(a);
    }, 250);
    if (!keepUrlAlive) {
      window.setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 60_000);
    }
  }
  return { filename, url, sizeBytes: blob.size };
}

export function downloadRecordingJson(
  doc: LiveRecordingDocument,
  keepUrlAlive = false
): RecordingDownloadResult {
  const date = Number.isFinite(Date.parse(doc.stopped_utc_iso))
    ? new Date(doc.stopped_utc_iso)
    : new Date();
  const filename = formatRecordingFilename(date);
  return triggerJsonBlobDownload(filename, doc, keepUrlAlive);
}
