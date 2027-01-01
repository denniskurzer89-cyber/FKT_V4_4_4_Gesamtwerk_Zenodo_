import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileJson,
  Lock,
  Plus,
  Radio,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Square,
  Trash2,
  Upload,
} from 'lucide-react';
import { Language } from '../types';
import {
  ZENODO_V19_GESAMTWERK_DOI,
  ZENODO_V19_GESAMTWERK_URL,
} from '../data/fktData';
import {
  computeBonyPhaseAtMs,
  computeUntLcSnapshot,
  ORDER_633,
  PLANE_CONFIGS,
  ScalingPlane,
} from '../core/order633';
import {
  buildCalibrationWindow,
  evaluateAllContinentalNodes,
  evaluateBonyLiveWindow,
  fetchKfemLiveBridge,
  formatNslc,
  KfemFieldState,
  SEEDLINK_ENDPOINTS,
} from '../core/seismicLive';
import {
  buildRecordedFrame,
  downloadRecordingJson,
  LiveRecordingDocument,
  RECORDING_INTERVAL_OPTIONS,
  RecordedFrame,
  RecordingIntervalMs,
  triggerJsonBlobDownload,
} from '../core/liveRecorder';
import { KfemWorldMap } from './KfemWorldMap';

interface FkgV20Order633ModuleProps {
  lang: Language;
}

type IntakeCategory =
  | 'GITHUB_REPO'
  | 'ANDROID_APK'
  | 'SEEDLINK_MSEED'
  | 'AUDIT_VORBEREITUNG';

interface PreAudit8Entry {
  id: string;
  dateIso: string;
  category: IntakeCategory;
  title: string;
  reference: string;
  note: string;
  status: 'BESTAETIGT' | 'EINGEGANGEN' | 'AUSSTEHEND';
}

const PRE_AUDIT_STORAGE_KEY = 'fkg_v20_pre_audit8_intake_v1';

const T_NENN_SCHEMA_REGEX =
  /^0000-00-[0-9]{3}, [0-9]{2}:[0-9]{2}:[0-9]{2} Uhr$/;
const REFERENCE_RECORDING_URL =
  '/assets/aistudio/fkg_v20_order633_live_aufnahme_20270101_024255_6c982c32.json';
const REFERENCE_KFEM_MAP_URL =
  '/assets/aistudio/kfem_3d_bran_weltkarte_d6386b68.png';

interface RecordingAuditSummary {
  fileName: string;
  schemaVersion: string;
  packageVersion: string;
  protocol: string;
  initialPlane: string;
  planesUsed: string[];
  sampleCount: number;
  startedUtcIso: string;
  stoppedUtcIso: string;
  intervalMs: number;
  driftMin: number | null;
  driftMax: number | null;
  cycleMin: number | null;
  cycleMax: number | null;
  maxAbsStrainRad: number;
  modeCounts: Record<string, number>;
  firstTransition: string | null;
  tNennValidCount: number;
  uniqueStations: number;
}

function analyzeRecordingJson(
  raw: Record<string, unknown>,
  fileName: string
): RecordingAuditSummary {
  const samplesArr = Array.isArray(raw.samples)
    ? (raw.samples as Record<string, unknown>[])
    : [];
  let driftMin: number | null = null;
  let driftMax: number | null = null;
  let cycleMin: number | null = null;
  let cycleMax: number | null = null;
  let maxAbsStrainRad = 0;
  let tNennValidCount = 0;
  const modeCounts: Record<string, number> = {};
  const stations = new Set<string>();
  let prevMode: string | null = null;
  let firstTransition: string | null = null;

  for (const s of samplesArr) {
    const mode = String(s.bridge_source ?? 'UNBEKANNT');
    modeCounts[mode] = (modeCounts[mode] ?? 0) + 1;
    if (prevMode !== null && prevMode !== mode && firstTransition === null) {
      firstTransition = `${prevMode} → ${mode} (${String(s.utc_iso ?? '')})`;
    }
    prevMode = mode;

    const tn = typeof s.t_nenn_formatted === 'string' ? s.t_nenn_formatted : '';
    if (T_NENN_SCHEMA_REGEX.test(tn)) tNennValidCount += 1;

    if (typeof s.compensated_drift_sec_today === 'number') {
      const d = s.compensated_drift_sec_today;
      driftMin = driftMin === null ? d : Math.min(driftMin, d);
      driftMax = driftMax === null ? d : Math.max(driftMax, d);
    }
    if (typeof s.bony_cycle_index === 'number') {
      const c = s.bony_cycle_index;
      cycleMin = cycleMin === null ? c : Math.min(cycleMin, c);
      cycleMax = cycleMax === null ? c : Math.max(cycleMax, c);
    }
    if (typeof s.kfem_raw_max_abs_rad === 'number') {
      maxAbsStrainRad = Math.max(maxAbsStrainRad, Math.abs(s.kfem_raw_max_abs_rad));
    }
    if (Array.isArray(s.nodes)) {
      for (const n of s.nodes as Record<string, unknown>[]) {
        if (typeof n.nslc === 'string') stations.add(n.nslc);
      }
    }
  }

  return {
    fileName,
    schemaVersion: String(raw.schema_version ?? 'unbekannt'),
    packageVersion: String(raw.package_version ?? 'unbekannt'),
    protocol: String(raw.protocol ?? 'unbekannt'),
    initialPlane: String(raw.initial_plane ?? 'unbekannt'),
    planesUsed: Array.isArray(raw.planes_used)
      ? raw.planes_used.map(String)
      : [],
    sampleCount: samplesArr.length,
    startedUtcIso: String(raw.started_utc_iso ?? ''),
    stoppedUtcIso: String(raw.stopped_utc_iso ?? ''),
    intervalMs: Number(raw.interval_ms ?? 0),
    driftMin,
    driftMax,
    cycleMin,
    cycleMax,
    maxAbsStrainRad,
    modeCounts,
    firstTransition,
    tNennValidCount,
    uniqueStations: stations.size,
  };
}

const INITIAL_PRE_AUDIT_ENTRIES: PreAudit8Entry[] = [
  {
    id: 'v20-pkg-v16',
    dateIso: '2026-12-31',
    category: 'AUDIT_VORBEREITUNG',
    title: 'Referenzpaket FKG V20 / ORA Governance Order 633 (v16) — Bridge v1.1.0 & Aufnahme',
    reference: `README_a2147fed.md · schema_fkg_v20_order633_v2_dc389e97.json · ${ZENODO_V19_GESAMTWERK_DOI}`,
    note: 'Angleichung an kfem_live_bridge.py v1.1.0 (kfem_field, Bulk-Export ΔS = 0), reale 146-Punkt-Live-Aufnahme, Doppelpanel-K-FEM-Referenzkarte (0,0005 rad vs. 1,45 rad / 47,37 rad) und Android-Keystore-Ausschlussregeln.',
    status: 'BESTAETIGT',
  },
  {
    id: 'v20-apk-live',
    dateIso: '2026-12-26',
    category: 'ANDROID_APK',
    title: 'Android-APK (UNT-LC Startbildschirm-Anzeige & 5-Knoten-Bony-Puls)',
    reference: 'unt_lc_android_widget_fkg_v20_order633',
    note: 'Laufende APK-Fassung mit Chronometer-Countdown, WorkManager-Abgleich, evaluateAllContinentalNodes() und deterministischem Rückfall auf Soll-Phase 0..194 / 195.',
    status: 'BESTAETIGT',
  },
  {
    id: 'v20-github-staged',
    dateIso: '2026-12-26',
    category: 'GITHUB_REPO',
    title: 'GitHub-Repository & Erweiterung vor dem 8. Haupt-Audit',
    reference: 'Bestandsdaten hinterlegt · Erweiterung in Übertragung',
    note: 'Zusätzliche Messreihen, SeedLink-Mitschnitte und Ausarbeitungen vor dem 8. Haupt-Audit folgen in den nächsten Tagen.',
    status: 'AUSSTEHEND',
  },
  {
    id: 'v20-seedlink-check',
    dateIso: '2026-12-31',
    category: 'SEEDLINK_MSEED',
    title: '5-Knoten-SeedLink-Verifikation (Zero-Phase-FFT, dezimiert 2 Hz)',
    reference: 'tools/multi_node_seedlink_26s.py · tools/kfem_live_bridge.py (:8633)',
    note: 'Feste Location-Codes: GE.BKB.--.BHZ und NL.HGN.--.BHZ vor Live-Start per FDSNWS station query bestätigen.',
    status: 'AUSSTEHEND',
  },
];

function formatDe(num: number, decimals: number): string {
  return num.toFixed(decimals).replace('.', ',');
}

export const FkgV20Order633Module: React.FC<FkgV20Order633ModuleProps> = ({
  lang,
}) => {
  const [plane, setPlane] = useState<ScalingPlane>('NUCLEAR_EP');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [selectedEndpointId, setSelectedEndpointId] = useState<string>(
    SEEDLINK_ENDPOINTS[0].id
  );
  const [calibrationActive, setCalibrationActive] = useState<boolean>(false);
  const [phaseOffsetRad, setPhaseOffsetRad] = useState<number>(0);
  const [signalAmplitude, setSignalAmplitude] = useState<number>(1.0);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Live Bridge (http://localhost:8633/api/kfem/live) state
  const [bridgeState, setBridgeState] = useState<KfemFieldState | null>(null);
  const [bridgeBusy, setBridgeBusy] = useState<boolean>(false);
  const [bridgeMsg, setBridgeMsg] = useState<string | null>(null);

  // Live Recorder state (fkg-v20-order633-recording-v2)
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordIntervalMs, setRecordIntervalMs] =
    useState<RecordingIntervalMs>(1000);
  const [recordedCount, setRecordedCount] = useState<number>(0);
  const [recordingInfo, setRecordingInfo] = useState<string | null>(null);
  const [lastExport, setLastExport] = useState<{
    url: string;
    filename: string;
    sampleCount: number;
    sizeKb: string;
    doc: LiveRecordingDocument;
  } | null>(null);
  const recordedSamplesRef = useRef<RecordedFrame[]>([]);
  const recordingStartIsoRef = useRef<string>('');
  const recordingInitialPlaneRef = useRef<ScalingPlane>('NUCLEAR_EP');
  const recordingPlanesUsedRef = useRef<Set<ScalingPlane>>(new Set());
  const lastExportUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (lastExportUrlRef.current) {
        URL.revokeObjectURL(lastExportUrlRef.current);
        lastExportUrlRef.current = null;
      }
    };
  }, []);

  // Dual-panel reference image fallback + JSON recording auditor state
  const [refImgError, setRefImgError] = useState<boolean>(false);
  const [auditSummary, setAuditSummary] = useState<RecordingAuditSummary | null>(
    null
  );
  const [auditBusy, setAuditBusy] = useState<boolean>(false);
  const [auditError, setAuditError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Pre-8th Main Audit Intake State (localStorage persisted)
  const [entries, setEntries] = useState<PreAudit8Entry[]>(() => {
    try {
      const raw = window.localStorage.getItem(PRE_AUDIT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fallback to initial entries
    }
    return INITIAL_PRE_AUDIT_ENTRIES;
  });
  const [intakeFilter, setIntakeFilter] = useState<string>('ALL');
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newCategory, setNewCategory] =
    useState<IntakeCategory>('GITHUB_REPO');
  const [newRef, setNewRef] = useState<string>('');
  const [newNote, setNewNote] = useState<string>('');

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 200);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        PRE_AUDIT_STORAGE_KEY,
        JSON.stringify(entries)
      );
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [entries]);

  const snap = computeUntLcSnapshot(nowMs, plane);
  const planeCfg = PLANE_CONFIGS[plane];
  const endpoint =
    SEEDLINK_ENDPOINTS.find((e) => e.id === selectedEndpointId) ??
    SEEDLINK_ENDPOINTS[0];

  // Window t0 calculation (52-s window, 2-Hz decimated, 450 ms transport latency)
  const windowEndUtcMs = calibrationActive ? nowMs - 450 : nowMs;
  const windowStartUtcMs = windowEndUtcMs - 52000;
  const phaseT0 = computeBonyPhaseAtMs(windowStartUtcMs);

  const samples = useMemo(() => {
    if (!calibrationActive) return [];
    return buildCalibrationWindow(
      phaseT0.bonyExpectedPhaseRad,
      phaseOffsetRad,
      signalAmplitude,
      2.0,
      52
    );
  }, [calibrationActive, phaseT0.bonyExpectedPhaseRad, phaseOffsetRad, signalAmplitude]);

  const seismic = useMemo(
    () =>
      evaluateBonyLiveWindow(
        samples,
        2.0,
        windowStartUtcMs,
        nowMs,
        endpoint.host,
        endpoint.recommendedChannel
      ),
    [samples, windowStartUtcMs, nowMs, endpoint.host, endpoint.recommendedChannel]
  );

  // Local 5-continental-node fallback evaluation (96-node Gaussian S²)
  const localKfem = useMemo(
    () =>
      evaluateAllContinentalNodes(
        nowMs,
        calibrationActive,
        phaseOffsetRad,
        signalAmplitude
      ),
    [nowMs, calibrationActive, phaseOffsetRad, signalAmplitude]
  );

  const effectiveKfem = bridgeState ?? localKfem;

  // Track latest snapshot/kfem in refs for deterministic interval recording
  const latestSnapRef = useRef(snap);
  const latestKfemRef = useRef(effectiveKfem);
  latestSnapRef.current = snap;
  latestKfemRef.current = effectiveKfem;

  useEffect(() => {
    if (!isRecording) return;
    recordingPlanesUsedRef.current.add(plane);
  }, [isRecording, plane]);

  useEffect(() => {
    if (!isRecording) return;
    const capture = () => {
      const currentSnap = latestSnapRef.current;
      recordingPlanesUsedRef.current.add(currentSnap.plane);
      const frame = buildRecordedFrame(currentSnap, latestKfemRef.current);
      recordedSamplesRef.current.push(frame);
      setRecordedCount(recordedSamplesRef.current.length);
    };
    capture();
    const timer = window.setInterval(capture, recordIntervalMs);
    return () => window.clearInterval(timer);
  }, [isRecording, recordIntervalMs]);

  const handleToggleRecording = () => {
    if (!isRecording) {
      if (lastExportUrlRef.current) {
        URL.revokeObjectURL(lastExportUrlRef.current);
        lastExportUrlRef.current = null;
      }
      setLastExport(null);
      recordedSamplesRef.current = [];
      recordingStartIsoRef.current = new Date().toISOString();
      recordingInitialPlaneRef.current = plane;
      recordingPlanesUsedRef.current = new Set([plane]);
      setRecordedCount(0);
      setRecordingInfo(null);
      setIsRecording(true);
      return;
    }

    setIsRecording(false);
    // Ensure at least one frame exists even if stopped immediately
    if (recordedSamplesRef.current.length === 0) {
      const currentSnap = latestSnapRef.current;
      recordingPlanesUsedRef.current.add(currentSnap.plane);
      recordedSamplesRef.current.push(
        buildRecordedFrame(currentSnap, latestKfemRef.current)
      );
    }

    const stoppedIso = new Date().toISOString();
    const samplesSnapshot = [...recordedSamplesRef.current];
    const doc: LiveRecordingDocument = {
      schema_version: ORDER_633.RECORDING_SCHEMA,
      protocol: ORDER_633.PROTOCOL,
      governance: ORDER_633.GOVERNANCE,
      package_version: ORDER_633.PACKAGE_VERSION,
      initial_plane: recordingInitialPlaneRef.current,
      planes_used: Array.from(recordingPlanesUsedRef.current),
      started_utc_iso: recordingStartIsoRef.current,
      stopped_utc_iso: stoppedIso,
      interval_ms: recordIntervalMs,
      sample_count: samplesSnapshot.length,
      m_sdr_limit_rad: ORDER_633.M_SDR_RAD,
      samples: samplesSnapshot,
    };

    try {
      const result = downloadRecordingJson(doc, true);
      if (lastExportUrlRef.current) {
        URL.revokeObjectURL(lastExportUrlRef.current);
      }
      lastExportUrlRef.current = result.url;
      const sizeKb = (result.sizeBytes / 1024).toFixed(1).replace('.', ',');
      setLastExport({
        url: result.url,
        filename: result.filename,
        sampleCount: doc.sample_count,
        sizeKb,
        doc,
      });
      setRecordingInfo(
        `${doc.sample_count} Messpunkte bereit (${sizeKb} KB · ${result.filename}).`
      );
    } catch {
      setRecordingInfo(
        lang === 'de'
          ? `Export konnte nicht automatisch gestartet werden (${doc.sample_count} Messpunkte erfasst).`
          : `Automatic export could not start (${doc.sample_count} samples captured).`
      );
    }
  };

  const handlePollBridge = async () => {
    setBridgeBusy(true);
    setBridgeMsg(null);
    const res = await fetchKfemLiveBridge(2200);
    setBridgeBusy(false);
    if (res) {
      setBridgeState(res);
      setBridgeMsg(
        lang === 'de'
          ? `Bridge 8633 aktiv (${res.bridgeDataUtcIso ?? 'jetzt'} · Alter ${res.bridgeDataAgeMs ?? 0} ms).`
          : `Bridge 8633 active (${res.bridgeDataUtcIso ?? 'now'} · age ${res.bridgeDataAgeMs ?? 0} ms).`
      );
    } else {
      setBridgeState(null);
      setBridgeMsg(
        lang === 'de'
          ? 'Bridge localhost:8633 nicht erreichbar — automatischer Verbleib im lokalen 96-Knoten-Gauß-Fallback.'
          : 'Bridge localhost:8633 unreachable — remaining in local 96-node Gaussian fallback.'
      );
    }
  };

  const handleLoadReferenceRecording = async () => {
    setAuditBusy(true);
    setAuditError(null);
    try {
      const res = await fetch(REFERENCE_RECORDING_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as Record<string, unknown>;
      setAuditSummary(
        analyzeRecordingJson(
          json,
          'fkg_v20_order633_live_aufnahme_20270101_024255.json'
        )
      );
    } catch {
      setAuditError(
        lang === 'de'
          ? 'Referenzaufnahme konnte nicht geladen werden.'
          : 'Reference recording could not be loaded.'
      );
    } finally {
      setAuditBusy(false);
    }
  };

  const handleUploadRecordingFile = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAuditBusy(true);
    setAuditError(null);
    try {
      const text = await file.text();
      const json = JSON.parse(text) as Record<string, unknown>;
      if (!Array.isArray(json.samples)) {
        throw new Error('Missing samples array');
      }
      setAuditSummary(analyzeRecordingJson(json, file.name));
    } catch {
      setAuditError(
        lang === 'de'
          ? 'Ungültige Aufnahme-Datei — erwartet wird ein Export mit samples-Feld.'
          : 'Invalid recording file — expected an export containing a samples array.'
      );
    } finally {
      setAuditBusy(false);
      e.target.value = '';
    }
  };

  const diagnosticCmd = useMemo(() => {
    const loc = endpoint.location === '' ? '' : endpoint.location;
    const nslc = `${endpoint.network}_${endpoint.station}:${loc}${endpoint.recommendedChannel}.D`;
    const fdsnUrl = `https://${endpoint.fdsnwsHost}${endpoint.fdsnwsStationPath}?net=${encodeURIComponent(endpoint.network)}&sta=${encodeURIComponent(endpoint.station)}&cha=${encodeURIComponent(endpoint.recommendedChannel)}&level=channel&format=text`;
    return [
      `# 1. Stationsabfrage (Location-Code bestätigen)`,
      `curl -s "${fdsnUrl}" | head -n 10`,
      ``,
      `# 2. 5-Knoten-Zero-Phase-Prüfung & lokale K-FEM-Bridge (Port 8633)`,
      `python3 tools/kfem_live_bridge.py --port 8633`,
      ``,
      `# 3. Einzelstation SeedLink (45-s-Mitschnitt, ${endpoint.protocol})`,
      `slinktool -S "${nslc}" -o /tmp/bony_check.mseed -t 45 ${endpoint.host}:${endpoint.port}`,
    ].join('\n');
  }, [endpoint]);

  const copyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const entry: PreAudit8Entry = {
      id: `intake-${Date.now()}`,
      dateIso: new Date().toISOString().slice(0, 10),
      category: newCategory,
      title: newTitle.trim(),
      reference: newRef.trim() || 'Ohne Referenzangabe',
      note: newNote.trim(),
      status: 'EINGEGANGEN',
    };
    setEntries((prev) => [entry, ...prev]);
    setNewTitle('');
    setNewRef('');
    setNewNote('');
    setShowAddForm(false);
  };

  const handleDeleteEntry = (id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const handleExportIntakeJson = () => {
    triggerJsonBlobDownload(
      'fkg_v20_eingangsverzeichnis_vor_8_haupt_audit.json',
      {
        protocol: ORDER_633.PROTOCOL,
        governance: ORDER_633.GOVERNANCE,
        package_version: ORDER_633.PACKAGE_VERSION,
        exported_at: new Date().toISOString(),
        target_audit: '8. Haupt-Audit',
        entries,
      },
      false
    );
  };

  const filteredEntries = entries.filter(
    (entry) => intakeFilter === 'ALL' || entry.category === intakeFilter
  );

  // SVG Waveform path computation (52 s @ 2 Hz = 104 samples, 2 full periods)
  const waveWidth = 560;
  const waveHeight = 148;
  const wavePadX = 16;
  const wavePadY = 20;
  const plotW = waveWidth - wavePadX * 2;
  const plotH = waveHeight - wavePadY * 2;

  const nominalPoints = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i < 104; i++) {
      const tSec = i / 2.0;
      const x = wavePadX + (i / 103) * plotW;
      const v = Math.cos(
        2 * Math.PI * ORDER_633.BONY_CENTER_HZ * tSec -
          phaseT0.bonyExpectedPhaseRad
      );
      const y = wavePadY + plotH / 2 - v * (plotH * 0.4);
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [phaseT0.bonyExpectedPhaseRad, plotW, plotH]);

  const livePoints = useMemo(() => {
    if (!calibrationActive || samples.length === 0) return '';
    const pts: string[] = [];
    for (let i = 0; i < samples.length; i++) {
      const x = wavePadX + (i / (samples.length - 1)) * plotW;
      const clamped = Math.max(-1.5, Math.min(1.5, samples[i]));
      const y = wavePadY + plotH / 2 - (clamped / 1.5) * (plotH * 0.44);
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [calibrationActive, samples, plotW, plotH]);

  // Polar phase diagram coordinates
  const polarSize = 156;
  const pc = polarSize / 2;
  const pr = 56;
  const expAngle = -seismic.expectedPhaseRad;
  const measAngle = -seismic.measuredPhaseRad;
  const arcStart = expAngle - ORDER_633.M_SDR_RAD;
  const arcEnd = expAngle + ORDER_633.M_SDR_RAD;
  const arcPath = [
    `M ${pc} ${pc}`,
    `L ${(pc + pr * Math.cos(arcStart)).toFixed(2)} ${(pc + pr * Math.sin(arcStart)).toFixed(2)}`,
    `A ${pr} ${pr} 0 0 1 ${(pc + pr * Math.cos(arcEnd)).toFixed(2)} ${(pc + pr * Math.sin(arcEnd)).toFixed(2)}`,
    'Z',
  ].join(' ');

  const constantsRows = [
    {
      symbol: 'E_p',
      labelDe: 'Isentropischer Entropie-Puffer (0,798649 % ÷ 2π ≈ 0,127109 %)',
      labelEn: 'Isentropic entropy buffer (0.798649% ÷ 2π ≈ 0.127109%)',
      value: `${formatDe(ORDER_633.E_P_PERCENT, 6)} %`,
      state: 'EINGEFROREN',
    },
    {
      symbol: 'F_c',
      labelDe: 'Kausale Treue (exakt / Normwert)',
      labelEn: 'Causal fidelity (exact / norm)',
      value: `${formatDe(ORDER_633.CAUSAL_FIDELITY_PERCENT, 6)} % / ${formatDe(ORDER_633.CAUSAL_FIDELITY_NORM_PERCENT, 6)} %`,
      state: 'VERBINDLICH',
    },
    {
      symbol: '²⁹⁸Fl',
      labelDe: 'Flerovium-298 Quadrupol-Resonanzanker',
      labelEn: 'Flerovium-298 quadrupole resonance anchor',
      value: `${formatDe(ORDER_633.FLEROVIUM_298_MEV, 6)} MeV`,
      state: 'VERBINDLICH',
    },
    {
      symbol: 'E_Soll,vac',
      labelDe: 'Thorium-229 Vakuum-Sollwert (2.004,27 THz)',
      labelEn: 'Thorium-229 vacuum target value (2,004.27 THz)',
      value: `${formatDe(ORDER_633.TH229_SOLL_EV, 6)} eV`,
      state: 'VERBINDLICH',
    },
    {
      symbol: '²²⁹Th (Ist)',
      labelDe: 'Thorium-229 gemessener Übergangswert (ΔE_vac = 0,066733 eV)',
      labelEn: 'Thorium-229 measured value (ΔE_vac = 0.066733 eV)',
      value: `${formatDe(ORDER_633.TH229_REAL_EV, 6)} eV`,
      state: 'VERBINDLICH',
    },
    {
      symbol: '8,298 eV',
      labelDe: 'Gesperrter Fehlwert (Order-633-Ausschluss)',
      labelEn: 'Locked erroneous value (Order 633 exclusion)',
      value: `${formatDe(ORDER_633.TH229_FORBIDDEN_EV, 6)} eV`,
      state: 'GESPERRT',
    },
    {
      symbol: 'T',
      labelDe: 'Referenztemperatur (Isomer-Fixierung)',
      labelEn: 'Reference temperature (isomer lock)',
      value: `${formatDe(ORDER_633.TEMP_KELVIN, 6)} K`,
      state: 'EINGEFROREN',
    },
    {
      symbol: 'm S d R',
      labelDe: 'Metrische Stabilität der Raumzeit (Bifurkationslimit)',
      labelEn: 'Metric stability of spacetime (bifurcation limit)',
      value: `${formatDe(ORDER_633.M_SDR_RAD, 6)} rad`,
      state: 'VERBINDLICH',
    },
    {
      symbol: 'v_Rayleigh',
      labelDe: 'Rayleigh-Gruppengeschwindigkeit ab G.EDA',
      labelEn: 'Rayleigh group velocity from G.EDA',
      value: `${formatDe(ORDER_633.RAYLEIGH_GROUP_VELOCITY_KM_S, 6)} km/s`,
      state: 'EINGEFROREN',
    },
    {
      symbol: 'κ_Bulk',
      labelDe: 'Laplace-Beltrami-Dämpfung (S², 162 Knoten)',
      labelEn: 'Laplace-Beltrami damping (S², 162 nodes)',
      value: formatDe(ORDER_633.KFEM_BRIDGE_KAPPA, 6),
      state: 'VERBINDLICH',
    },
    {
      symbol: 'R̂',
      labelDe: 'Gelman-Rubin Konvergenzgrenze (7,80 σ · 1,135 Mrd. Stichproben)',
      labelEn: 'Gelman-Rubin convergence limit (7.80 σ · 1.135B samples)',
      value: formatDe(ORDER_633.R_HAT, 6),
      state: 'EINGEFROREN',
    },
  ];

  const packageComponents: {
    name: string;
    roleDe: string;
    roleEn: string;
    statusDe: string;
    statusEn: string;
    links?: { label: string; href: string; download?: string }[];
  }[] = [
    {
      name: 'PARADIGMA_FKG_V20_ORDER633.md',
      roleDe: 'Vollständige Paradigma-Beschreibung (3D-Bran im 4D-Bulk, ORA-80/20-Bilanz, 1/(2π)-Herleitung, 5-Knoten-K-FEM-Regeln).',
      roleEn: 'Complete paradigm specification (3D brane in 4D bulk, ORA 80/20 balance, 1/(2π) derivation, 5-node K-FEM rules).',
      statusDe: 'v16 hinterlegt',
      statusEn: 'v16 archived',
      links: [
        { label: 'Paradigma (.md)', href: '/assets/aistudio/PARADIGMA_FKG_V20_ORDER633_34093d13.md' },
        { label: 'README (v16)', href: '/assets/aistudio/README_a2147fed.md' },
      ],
    },
    {
      name: 'order633_constants.json & schema_fkg_v20_order633_v2.json',
      roleDe: 'Eingefrorene Normkonstanten, Rayleigh-Referenz (3,500000 km/s), 5 Kontinentalknoten und strenges Webhook-Schema (t_nenn-RegEx, sha256_checksum).',
      roleEn: 'Frozen constants, Rayleigh reference (3.500000 km/s), 5 continental nodes and strict webhook schema.',
      statusDe: 'v16 integriert',
      statusEn: 'v16 integrated',
      links: [
        {
          label: 'constants.json',
          href: '/assets/aistudio/order633_constants_7ec92651.json',
          download: 'order633_constants_v16.json',
        },
        {
          label: 'schema_v2.json',
          href: '/assets/aistudio/schema_fkg_v20_order633_v2_dc389e97.json',
          download: 'schema_fkg_v20_order633_v2.json',
        },
      ],
    },
    {
      name: 'tools/ (5 Python-Werkzeuge · Bridge v1.1.0)',
      roleDe: 'Nullphasen-FFT-Bandpass (0,034–0,044 Hz, dezimiert 2 Hz), Laplace-Beltrami-Löser (162 Knoten), Live-Bridge (:8633), Doppelpanel-Grafik und .mseed-Prüfung.',
      roleEn: 'Zero-phase FFT bandpass, Laplace-Beltrami solver (162 nodes), live bridge (:8633), dual-panel plot and .mseed check.',
      statusDe: 'v16 abrufbar',
      statusEn: 'v16 available',
      links: [
        {
          label: 'kfem_live_bridge.py',
          href: '/assets/aistudio/kfem_live_bridge_d4b72e4a.py',
          download: 'kfem_live_bridge.py',
        },
        {
          label: 'kfem_spherical_solver.py',
          href: '/assets/aistudio/kfem_spherical_solver_45779736.py',
          download: 'kfem_spherical_solver.py',
        },
        {
          label: 'multi_node_seedlink_26s.py',
          href: '/assets/aistudio/multi_node_seedlink_26s_ae65c88f.py',
          download: 'multi_node_seedlink_26s.py',
        },
        {
          label: 'plot_kfem_worldmap.py',
          href: '/assets/aistudio/plot_kfem_worldmap_d5cefba2.py',
          download: 'plot_kfem_worldmap.py',
        },
        {
          label: 'verify_mseed_26s.py',
          href: '/assets/aistudio/verify_mseed_26s_3b92f622.py',
          download: 'verify_mseed_26s.py',
        },
      ],
    },
    {
      name: 'unt_lc_android_widget_fkg_v20_order633 (Keystore-Schutz)',
      roleDe: 'Android-APK mit Chronometer-Countdown, WorkManager-Abgleich, evaluateAllContinentalNodes() und explizitem Ausschluss von fkg_webhook_keystore_prefs.xml aus Sicherungen.',
      roleEn: 'Android APK with Chronometer countdown, WorkManager resync and Keystore backup exclusion XML rules.',
      statusDe: 'APK läuft · Schutzregeln da',
      statusEn: 'APK running · rules attached',
      links: [
        {
          label: 'data_extraction_rules.xml',
          href: '/assets/aistudio/data_extraction_rules_9c4168ba.xml',
          download: 'data_extraction_rules.xml',
        },
        {
          label: 'backup_rules.xml',
          href: '/assets/aistudio/backup_rules_d9acae44.xml',
          download: 'backup_rules.xml',
        },
      ],
    },
    {
      name: 'Referenzaufnahme & K-FEM-Doppelkarte',
      roleDe: 'Reale 146-Messpunkt-Live-Aufnahme (02:40:29Z → 02:42:55Z, NUCLEAR_EP) und verifizierte 162-Knoten-Doppelkarte (LOCKED vs. Bulk-Ventil).',
      roleEn: 'Real 146-sample live recording and verified 162-node dual-panel render.',
      statusDe: 'Hier integriert',
      statusEn: 'Integrated here',
      links: [
        {
          label: 'Aufnahme (146 Punkte)',
          href: REFERENCE_RECORDING_URL,
          download: 'fkg_v20_order633_live_aufnahme_20270101_024255.json',
        },
        {
          label: 'K-FEM-Doppelkarte (.png)',
          href: REFERENCE_KFEM_MAP_URL,
          download: 'kfem_3d_bran_weltkarte.png',
        },
      ],
    },
  ];

  const gateLabel =
    seismic.gateStatus === 'PASS'
      ? lang === 'de'
        ? '✓ PASS — Im m S d R-Toleranzsektor'
        : '✓ PASS — Within m S d R tolerance sector'
      : seismic.gateStatus === 'DRIFT_REJECT'
      ? lang === 'de'
        ? '✖ DRIFT_REJECT — Residuum über 1,127300 rad'
        : '✖ DRIFT_REJECT — Residual exceeds 1.127300 rad'
      : lang === 'de'
      ? '— FALLBACK_NOMINAL — Anker-Sollphase aktiv'
      : '— FALLBACK_NOMINAL — Nominal anchor phase active';

  const gateColorClass =
    seismic.gateStatus === 'PASS'
      ? 'text-[#00ff9d]'
      : seismic.gateStatus === 'DRIFT_REJECT'
      ? 'text-[#ff6b6b]'
      : 'text-[#f0c040]';

  const categoryLabels: Record<IntakeCategory, string> = {
    GITHUB_REPO: 'GitHub-Repository',
    ANDROID_APK: 'Android-APK',
    SEEDLINK_MSEED: 'SeedLink / .mseed',
    AUDIT_VORBEREITUNG: '8. Haupt-Audit',
  };

  return (
    <div className="space-y-8 text-[#c8d8f0]">
      {/* Header Overview */}
      <section className="border-b border-[#1a2540] pb-6">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-[#7e92b2] mb-2">
          <span className="text-[#00d4ff] font-medium">FKG V20</span>
          <span aria-hidden="true">·</span>
          <span>ORA Governance Order 633 ({ORDER_633.PACKAGE_VERSION})</span>
          <span aria-hidden="true">·</span>
          <span>{ORDER_633.PROTOCOL}</span>
          <span aria-hidden="true">·</span>
          <span>{ORDER_633.RECORDING_SCHEMA}</span>
          <span aria-hidden="true">·</span>
          <a
            href={ZENODO_V19_GESAMTWERK_URL}
            target="_blank"
            rel="noreferrer"
            className="text-[#00ff9d] hover:text-white underline underline-offset-2 transition-colors"
          >
            DOI: {ZENODO_V19_GESAMTWERK_DOI}
          </a>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <h1
              className="text-2xl sm:text-3xl font-semibold text-white tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              {lang === 'de'
                ? 'Universum-Nennzeit (T_Nenn / UNT-LC), 5-Knoten-Seismik und S²-K-FEM-Prüfkonsole'
                : 'Universe Nominal Time (T_Nenn / UNT-LC), 5-Node Seismics and S² K-FEM Console'}
            </h1>
            <p className="text-sm text-[#94a3b8] leading-relaxed">
              {lang === 'de'
                ? 'Aktueller Stand (v16) nach der Axiomatik der Erweiterten Einstein-Kurzer-Gleichung (E R Y Q) und dem Kurzer-Prinzip (K∞): angeglichen an den realen kfem_live_bridge.py-Kontrakt (v1.1.0), die 146-Messpunkt-Live-Aufnahme, das Webhook-Schema v2, die K-FEM-Doppelkarte (ΔS = 0 Bulk-Export) und die Android-Keystore-Ausschlussregeln.'
                : 'Current release (v16) under the Extended Einstein-Kurzer Equation (E R Y Q) and Kurzer Principle (K∞): aligned with the real kfem_live_bridge.py (v1.1.0) contract, the 146-sample live recording, webhook schema v2, dual-panel K-FEM reference render, and Android Keystore exclusion rules.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={ZENODO_V19_GESAMTWERK_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#0a0f1e] hover:bg-[#131c2e] border border-[#00ff9d]/50 text-[#00ff9d] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>DOI 25027571</span>
            </a>
            <a
              href="/assets/aistudio/order633_constants_7ec92651.json"
              download="order633_constants_v16.json"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#0a0f1e] hover:bg-[#131c2e] border border-[#1a2540] text-white rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-[#00d4ff]" />
              <span>constants (v16)</span>
            </a>
            <a
              href="/assets/aistudio/schema_fkg_v20_order633_v2_dc389e97.json"
              download="schema_fkg_v20_order633_v2.json"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#0a0f1e] hover:bg-[#131c2e] border border-[#1a2540] text-white rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-[#00d4ff]" />
              <span>Schema v2</span>
            </a>
            <a
              href="/assets/aistudio/PARADIGMA_FKG_V20_ORDER633_34093d13.md"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#0a0f1e] hover:bg-[#131c2e] border border-[#1a2540] text-white rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#00d4ff]" />
              <span>Paradigma</span>
            </a>
            <a
              href="/assets/aistudio/README_a2147fed.md"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#0a0f1e] hover:bg-[#131c2e] border border-[#1a2540] text-white rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#94a3b8]" />
              <span>README (v16)</span>
            </a>
          </div>
        </div>
      </section>

      {/* Section 01: Dual-Clock Console + Live Recorder */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">
              {lang === 'de'
                ? '01. Dual-Uhr-Referenz, Ebenentrennung und Live-Aufnahme'
                : '01. Dual-Clock Reference, Plane Separation and Live Recording'}
            </h2>
            <p className="text-xs text-[#94a3b8] mt-0.5">
              {lang === 'de'
                ? 'Strikte Ebenentrennung (keine 33,16×-Umrechnung). Vorzeichenkonvention v12+: −XX,XX s = kompensierte Drift auf T_Nenn, +XX,XX s = relativer UTC-Vorlauf.'
                : 'Strict plane separation (never 33.16× conversion). Sign convention v12+: −XX.XX s = compensated drift on T_Nenn, +XX.XX s = relative UTC lead.'}
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 bg-[#0a0f1e] border border-[#1a2540] rounded-lg self-start sm:self-auto"
            role="tablist"
            aria-label={lang === 'de' ? 'Skalierungsebene wählen' : 'Select scaling plane'}
          >
            {(['NUCLEAR_EP', 'TELLURIC_FL_SEK'] as ScalingPlane[]).map((p) => {
              const active = plane === p;
              return (
                <button
                  key={p}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setPlane(p)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#00d4ff]/15 text-[#00d4ff]'
                      : 'text-[#94a3b8] hover:text-white'
                  }`}
                >
                  {lang === 'de'
                    ? PLANE_CONFIGS[p].shortLabelDe
                    : PLANE_CONFIGS[p].shortLabelEn}
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-lg p-6 space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#1a2540] pb-5">
            <div className="space-y-1">
              <div className="text-xs text-[#94a3b8]">
                {lang === 'de' ? planeCfg.labelDe : planeCfg.labelEn}
              </div>
              <div className="text-3xl sm:text-4xl font-mono font-semibold text-white tabular-nums tracking-tight">
                {snap.tNennFormatted}
              </div>
              <div className="text-xs font-mono text-[#7e92b2] tabular-nums">
                {lang === 'de' ? planeCfg.referenceNoteDe : planeCfg.referenceNoteEn}
              </div>
              <div className="text-[11px] font-mono tabular-nums pt-0.5">
                {T_NENN_SCHEMA_REGEX.test(snap.tNennFormatted) ? (
                  <span className="text-[#00ff9d]">
                    ✓ Schema v2 konform (^0000-00-DDD, HH:MM:SS Uhr$)
                  </span>
                ) : (
                  <span className="text-[#ff6b6b]">
                    ✖ Schema-v2-Formatabweichung
                  </span>
                )}
              </div>
            </div>

            <div className="text-left sm:text-right space-y-1">
              <div className="text-xs text-[#94a3b8]">
                {lang === 'de' ? 'Tageswechsel in' : 'Day rollover in'}
              </div>
              <div className="text-2xl font-mono font-semibold text-[#00d4ff] tabular-nums">
                {snap.rolloverCountdownFormatted}
              </div>
              <div className="text-xs font-mono text-[#7e92b2] tabular-nums">
                Anker: {ORDER_633.ANCHOR_UTC_ISO} ≡ {ORDER_633.ANCHOR_T_NENN_FORMATTED}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <div className="text-xs text-[#94a3b8] mb-1">
                {lang === 'de' ? 'Referenzzeit (UTC)' : 'Reference Time (UTC)'}
              </div>
              <div className="text-base font-mono font-semibold text-white tabular-nums">
                {new Date(nowMs).toISOString().replace('T', ' ').slice(0, 19)}{' '}
                <span className="text-xs font-normal text-[#7e92b2]">UTC</span>
              </div>
              <div className="text-xs font-mono text-[#7e92b2] mt-0.5 tabular-nums">
                {new Date(nowMs).toLocaleString('de-DE')}
              </div>
            </div>

            <div>
              <div className="text-xs text-[#94a3b8] mb-1">
                {lang === 'de' ? 'Skalierungsfaktor' : 'Scaling Factor'}
              </div>
              <div className="text-base font-mono font-semibold text-white tabular-nums">
                {formatDe(snap.scaleFactor, 8)}
              </div>
              <div className="text-xs font-mono text-[#7e92b2] mt-0.5 tabular-nums">
                +{formatDe(snap.dailyShiftSeconds, 6)} s/Tag UTC-Vorlauf
              </div>
            </div>

            <div>
              <div className="text-xs text-[#94a3b8] mb-1">
                {lang === 'de' ? 'Kompensierte Drift (heute)' : 'Compensated Drift (today)'}
              </div>
              <div className="text-base font-mono font-semibold text-[#f0c040] tabular-nums">
                {snap.compensatedDriftFormatted}
              </div>
              <div className="text-xs font-mono text-[#7e92b2] mt-0.5">
                {planeCfg.webhookPlane}
              </div>
            </div>

            <div>
              <div className="text-xs text-[#94a3b8] mb-1">
                {lang === 'de' ? 'UTC-Vorlauf seit Anker T=0' : 'UTC Lead Since Anchor T=0'}
              </div>
              <div className="text-base font-mono font-semibold text-white tabular-nums">
                {snap.utcLeadFormatted}
              </div>
              <div className="text-xs font-mono text-[#7e92b2] mt-0.5 tabular-nums">
                {lang === 'de' ? `Tag-Index: ${snap.dayIndex}` : `Day index: ${snap.dayIndex}`}
              </div>
            </div>
          </div>

          {/* Live Recording Controls (fkg-v20-order633-recording-v2) */}
          <div className="border-t border-[#1a2540] pt-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
              <span className="text-[#94a3b8]">
                {lang === 'de' ? 'Live-Aufnahme (JSON-Export):' : 'Live Recording (JSON export):'}
              </span>
              <select
                value={recordIntervalMs}
                disabled={isRecording}
                onChange={(e) =>
                  setRecordIntervalMs(Number(e.target.value) as RecordingIntervalMs)
                }
                className="bg-[#050810] border border-[#1a2540] rounded-md px-2.5 py-1.5 text-white text-xs disabled:opacity-50"
                aria-label={lang === 'de' ? 'Aufnahme-Intervall wählen' : 'Select recording interval'}
              >
                {RECORDING_INTERVAL_OPTIONS.map((opt) => (
                  <option key={opt.ms} value={opt.ms}>
                    Intervall: {opt.label}
                  </option>
                ))}
              </select>
              {isRecording && (
                <span className="text-[#00ff9d] tabular-nums">
                  ● Aufzeichnung läuft · {recordedCount} Messpunkte
                </span>
              )}
              {!isRecording && recordingInfo && (
                <span className="text-[#00d4ff]">{recordingInfo}</span>
              )}
            </div>

            <button
              type="button"
              onClick={handleToggleRecording}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                isRecording
                  ? 'bg-[#ff6b6b] text-[#050810] hover:bg-[#f87171]'
                  : 'bg-[#00ff9d] text-[#050810] hover:bg-[#34d399]'
              }`}
            >
              {isRecording ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>{lang === 'de' ? 'Aufnahme stoppen & JSON laden' : 'Stop & export JSON'}</span>
                </>
              ) : (
                <>
                  <Radio className="w-3.5 h-3.5" />
                  <span>{lang === 'de' ? 'Live-Aufnahme starten' : 'Start live recording'}</span>
                </>
              )}
            </button>
          </div>

          {!isRecording && lastExport && (
            <div className="bg-[#050810] border border-[#00d4ff]/35 rounded-md px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 text-xs font-mono">
              <span className="text-[#cbd5e1] tabular-nums break-all">
                Letzte Aufnahme: <strong className="text-white">{lastExport.filename}</strong> ({lastExport.sampleCount} Messpunkte · {lastExport.sizeKb} KB)
              </span>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <a
                  href={lastExport.url}
                  download={lastExport.filename}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#00d4ff] text-[#050810] hover:bg-[#38bdf8] rounded-md transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{lang === 'de' ? 'JSON erneut laden' : 'Download JSON again'}</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setAuditError(null);
                    setAuditSummary(
                      analyzeRecordingJson(
                        lastExport.doc as unknown as Record<string, unknown>,
                        lastExport.filename
                      )
                    );
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#0a0f1e] hover:bg-[#131c2e] border border-[#1a2540] text-white rounded-md transition-colors whitespace-nowrap"
                >
                  <FileJson className="w-3.5 h-3.5 text-[#00d4ff]" />
                  <span>{lang === 'de' ? 'Im Prüfer öffnen' : 'Inspect'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Interactive Recording JSON Auditor (v16) */}
          <div className="border-t border-[#1a2540] pt-4 space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5 text-xs font-medium text-white">
                  <FileJson className="w-3.5 h-3.5 text-[#00d4ff]" />
                  <span>
                    {lang === 'de'
                      ? 'Aufnahme-Prüfer (JSON-Analyse für Export- und Referenzdateien)'
                      : 'Recording Auditor (JSON analysis for exports & reference files)'}
                  </span>
                </div>
                <p className="text-[11px] text-[#7e92b2]">
                  {lang === 'de'
                    ? 'Prüft Schema v2 (t_nenn-RegEx), Zeitspanne, Driftverlauf, Zyklus-Index, Moduswechsel und Stationsvollständigkeit.'
                    : 'Checks schema v2 (t_nenn regex), time span, drift range, cycle index, mode transitions and stations.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleUploadRecordingFile}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={auditBusy}
                  onClick={handleLoadReferenceRecording}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#050810] hover:bg-[#131c2e] border border-[#00d4ff]/50 text-[#00d4ff] rounded-md transition-colors whitespace-nowrap disabled:opacity-60"
                >
                  <FileJson className="w-3.5 h-3.5" />
                  <span>
                    {auditBusy
                      ? 'Prüfe…'
                      : 'Referenzaufnahme prüfen (146 Punkte)'}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={auditBusy}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#050810] hover:bg-[#131c2e] border border-[#1a2540] text-white rounded-md transition-colors whitespace-nowrap disabled:opacity-60"
                >
                  <Upload className="w-3.5 h-3.5 text-[#94a3b8]" />
                  <span>JSON hochladen</span>
                </button>
                <a
                  href={REFERENCE_RECORDING_URL}
                  download="fkg_v20_order633_live_aufnahme_20270101_024255.json"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-[#050810] hover:bg-[#131c2e] border border-[#1a2540] text-[#cbd5e1] rounded-md transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Referenz (.json)</span>
                </a>
              </div>
            </div>

            {auditError && (
              <p className="text-xs font-mono text-[#ff6b6b] bg-[#2a1215]/40 border border-[#ff6b6b]/40 rounded-md px-3 py-2">
                {auditError}
              </p>
            )}

            {auditSummary && (
              <div className="bg-[#050810] border border-[#1a2540] rounded-md p-3.5 space-y-2.5 text-[11px] font-mono tabular-nums">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1a2540] pb-2">
                  <span className="text-white font-semibold break-all">
                    {auditSummary.fileName}
                  </span>
                  <span
                    className={
                      auditSummary.tNennValidCount === auditSummary.sampleCount
                        ? 'text-[#00ff9d]'
                        : 'text-[#f0c040]'
                    }
                  >
                    t_nenn-RegEx: {auditSummary.tNennValidCount}/{auditSummary.sampleCount} konform
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-[#cbd5e1]">
                  <div>
                    <div className="text-[#7e92b2]">Schema / Paket</div>
                    <div className="text-white">
                      {auditSummary.schemaVersion} ({auditSummary.packageVersion})
                    </div>
                  </div>
                  <div>
                    <div className="text-[#7e92b2]">Ebene / Messpunkte</div>
                    <div className="text-white">
                      {auditSummary.initialPlane} · {auditSummary.sampleCount} ({auditSummary.intervalMs} ms)
                    </div>
                  </div>
                  <div>
                    <div className="text-[#7e92b2]">Drift-Bereich</div>
                    <div className="text-[#f0c040]">
                      {auditSummary.driftMin !== null && auditSummary.driftMax !== null
                        ? `${formatDe(auditSummary.driftMax, 6)} s → ${formatDe(auditSummary.driftMin, 6)} s`
                        : '—'}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#7e92b2]">Bony-Zyklus / Max |u|</div>
                    <div className="text-white">
                      {auditSummary.cycleMin !== null && auditSummary.cycleMax !== null
                        ? `${auditSummary.cycleMin} → ${auditSummary.cycleMax}`
                        : '—'}{' '}
                      · {formatDe(auditSummary.maxAbsStrainRad, 4)} rad
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1a2540] pt-2 text-[#94a3b8]">
                  <span>
                    UTC: {auditSummary.startedUtcIso} → {auditSummary.stoppedUtcIso} · {auditSummary.uniqueStations} Stationen
                  </span>
                  <span>
                    Modi:{' '}
                    {Object.entries(auditSummary.modeCounts)
                      .map(([k, v]) => `${k} (${v})`)
                      .join(' · ')}
                  </span>
                </div>
                {auditSummary.firstTransition && (
                  <div className="text-[#00d4ff]">
                    Erster Übergang: {auditSummary.firstTransition}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Section 02: Global 5-Node S² K-FEM World Map & Bridge 8633 */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">
              {lang === 'de'
                ? '02. Globale 5-Knoten-Auswertung und S²-K-FEM-Weltkarte'
                : '02. Global 5-Node Evaluation and S² K-FEM World Map'}
            </h2>
            <p className="text-xs text-[#94a3b8] mt-0.5">
              {lang === 'de'
                ? 'Gleichzeitige Auswertung von G.EDA, GE.BKB.--.BHZ, NL.HGN.--.BHZ, IU.ANMO.00.LHZ und IU.KIP.10.BHZ mit 3,500000-km/s-Rayleigh-Laufzeitkorrektur und direkter Abfrage von http://localhost:8633/api/kfem/live.'
                : 'Simultaneous evaluation of G.EDA, GE.BKB.--.BHZ, NL.HGN.--.BHZ, IU.ANMO.00.LHZ and IU.KIP.10.BHZ with 3.500000 km/s Rayleigh travel-time correction and direct query to http://localhost:8633/api/kfem/live.'}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handlePollBridge}
              disabled={bridgeBusy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#0a0f1e] hover:bg-[#131c2e] border border-[#00d4ff]/50 text-[#00d4ff] rounded-md transition-colors whitespace-nowrap disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${bridgeBusy ? 'animate-spin' : ''}`} />
              <span>{lang === 'de' ? 'Bridge 8633 abfragen' : 'Poll Bridge 8633'}</span>
            </button>
            <button
              onClick={() => setCalibrationActive((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                calibrationActive
                  ? 'bg-[#00d4ff]/15 text-[#00d4ff] border border-[#00d4ff]/50'
                  : 'bg-[#00d4ff] text-[#050810] hover:bg-[#38bdf8]'
              }`}
            >
              {calibrationActive
                ? lang === 'de'
                  ? 'Testfenster trennen'
                  : 'Disconnect test window'
                : lang === 'de'
                ? 'Testfenster koppeln (5 Knoten)'
                : 'Couple test window (5 nodes)'}
            </button>
          </div>
        </div>

        {bridgeMsg && (
          <p className="text-xs font-mono text-[#94a3b8] bg-[#0a0f1e] border border-[#1a2540] rounded-md px-3 py-2">
            {bridgeMsg}
          </p>
        )}

        <KfemWorldMap kfem={effectiveKfem} lang={lang} />

        {/* Verified Dual-Panel K-FEM Reference Render (v16) */}
        <figure className="bg-[#0a0f1e] border border-[#1a2540] rounded-lg p-4 space-y-2.5">
          {!refImgError ? (
            <div className="bg-white rounded-md overflow-hidden border border-[#1a2540]">
              <img
                src={REFERENCE_KFEM_MAP_URL}
                alt="Sphärische K-FEM-Doppelkarte: Links stabiler Zustand LOCKED (RMS 0,0005 rad, 0/162 geklemmt, Peak 0,000495 rad), rechts aktives Bulk-Ventil (Export 47,37 rad ins 4D-Bulk, 162/162 geklemmt, Peak 1,4363 rad)"
                referrerPolicy="no-referrer"
                onError={() => setRefImgError(true)}
                className="w-full h-auto block"
              />
            </div>
          ) : (
            <div className="bg-[#050810] border border-[#1a2540] rounded-md p-6 text-center text-xs font-mono text-[#94a3b8]">
              Referenzgrafik kfem_3d_bran_weltkarte.png konnte nicht angezeigt werden.
            </div>
          )}
          <figcaption className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] font-mono text-[#94a3b8]">
            <span>
              Referenzsnapshot (162 S²-Knoten, κ_Bulk = 0,125, m S d R = 1,127300 rad):{' '}
              <strong className="text-[#00ff9d]">LOCKED</strong> (0,0005 rad RMS · 0/162 geklemmt · Peak 0,000495 rad) vs.{' '}
              <strong className="text-[#00d4ff]">Bulk-Ventil aktiv</strong> (1,45 rad → 47,37 rad Export, ΔS = 0 · 162/162 geklemmt · Peak 1,4363 rad).
            </span>
            <a
              href={REFERENCE_KFEM_MAP_URL}
              download="kfem_3d_bran_weltkarte.png"
              className="text-[#00d4ff] hover:text-white underline underline-offset-2 whitespace-nowrap shrink-0"
            >
              PNG laden
            </a>
          </figcaption>
        </figure>

        {/* 5 Continental Nodes Table */}
        <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#1a2540] text-[#94a3b8]">
                  <th className="py-2.5 px-3 font-medium">NSLC</th>
                  <th className="py-2.5 px-3 font-medium">Region</th>
                  <th className="py-2.5 px-3 font-medium text-right">Distanz (G.EDA)</th>
                  <th className="py-2.5 px-3 font-medium text-right">Rayleigh-Δt</th>
                  <th className="py-2.5 px-3 font-medium text-right">Signiertes u_corr</th>
                  <th className="py-2.5 px-3 font-medium text-right">|u_corr|</th>
                  <th className="py-2.5 px-3 font-medium text-right">Gate (1,1273 rad)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1a2540]/60 font-mono tabular-nums">
                {effectiveKfem.nodes.map((node) => {
                  const statusClass =
                    node.gateStatus === 'PASS'
                      ? 'text-[#00ff9d]'
                      : node.gateStatus === 'DRIFT_REJECT'
                      ? 'text-[#ff6b6b]'
                      : 'text-[#f0c040]';
                  return (
                    <tr key={node.id} className="hover:bg-[#11192d]/60">
                      <td className="py-2.5 px-3 text-white font-semibold whitespace-nowrap">
                        {node.nslc}
                      </td>
                      <td className="py-2.5 px-3 text-[#cbd5e1] font-sans">
                        <div>{node.region}</div>
                        {node.locationNote && (
                          <div className="text-[10px] text-[#f0c040] font-mono">
                            {node.locationNote}
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right text-[#cbd5e1] whitespace-nowrap">
                        {formatDe(node.distanceKm, 1)} km
                      </td>
                      <td className="py-2.5 px-3 text-right text-[#94a3b8] whitespace-nowrap">
                        {formatDe(node.rayleighDelaySec, 1)} s
                      </td>
                      <td className={`py-2.5 px-3 text-right whitespace-nowrap ${statusClass}`}>
                        {node.corrResidualSignedRad >= 0 ? '+' : '−'}
                        {formatDe(Math.abs(node.corrResidualSignedRad), 4)} rad
                      </td>
                      <td className="py-2.5 px-3 text-right text-white whitespace-nowrap">
                        {formatDe(node.absResidualRad, 4)} rad
                      </td>
                      <td className={`py-2.5 px-3 text-right font-semibold whitespace-nowrap ${statusClass}`}>
                        {node.gateStatus}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="border-t border-[#1a2540] px-3 py-2 text-[11px] font-mono text-[#7e92b2] flex flex-wrap justify-between gap-2">
            <span>
              t0 = {new Date(windowStartUtcMs).toISOString()} · {effectiveKfem.nodes[0]?.filterSpec}
            </span>
            <span>
              Latenz: {calibrationActive ? '450 ms' : '0 ms'} · v_Rayleigh = 3,500000 km/s
            </span>
          </div>
        </div>
      </section>

      {/* Section 03: Single-Station 26-s Quadrature Inspector */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-white">
              {lang === 'de'
                ? '03. Einzelstation Bony-Puls (26,000000 s · Zeitbezug t0)'
                : '03. Single-Station Bony Pulse (26.000000 s · t0 Reference)'}
            </h2>
            <p className="text-xs text-[#94a3b8] mt-0.5">
              {lang === 'de'
                ? 'Erwartete Phase exakt für Fensterstart t0 (DFT-Index 0); signiertes Residuum in [−π, +π] speist K-FEM, Betrag steuert die m S d R-Prüfgrenze.'
                : 'Expected phase evaluated exactly at window start t0 (DFT index 0); signed residual in [−π, +π] feeds K-FEM, magnitude gates m S d R.'}
            </p>
          </div>
          <div className={`text-xs font-mono font-medium ${gateColorClass}`}>
            {gateLabel}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-5 bg-[#0a0f1e] border border-[#1a2540] rounded-lg p-5 space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="seedlink-endpoint-select"
                  className="block text-xs text-[#94a3b8] mb-1.5"
                >
                  {lang === 'de' ? 'Stationsprofil (Standard: G.EDA.00.LHZ)' : 'Station profile (default: G.EDA.00.LHZ)'}
                </label>
                <select
                  id="seedlink-endpoint-select"
                  value={selectedEndpointId}
                  onChange={(e) => setSelectedEndpointId(e.target.value)}
                  className="w-full bg-[#050810] border border-[#1a2540] focus:border-[#00d4ff] focus:outline-none text-white text-xs font-mono rounded-md px-3 py-2"
                >
                  {SEEDLINK_ENDPOINTS.map((ep) => (
                    <option key={ep.id} value={ep.id}>
                      {formatNslc(ep)} · {ep.region}
                    </option>
                  ))}
                </select>
                {!endpoint.suitableFor26sPhase && (
                  <p className="mt-2 text-xs text-[#f0c040] flex items-start gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                    <span>
                      {lang === 'de'
                        ? 'Kanal LNZ (1-Hz-Teststrom) dient nur dem Verbindungstest; nicht in der 5-Knoten-Auswertung enthalten.'
                        : 'Channel LNZ (1-Hz test stream) is connection-test only; excluded from 5-node evaluation.'}
                    </span>
                  </p>
                )}
              </div>

              <div className="space-y-1.5 border-t border-[#1a2540] pt-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <label htmlFor="phase-offset-slider" className="text-[#94a3b8]">
                    {lang === 'de' ? 'Phasenversatz (Prüfgröße)' : 'Phase offset (test input)'}
                  </label>
                  <span className="text-white tabular-nums">
                    {phaseOffsetRad >= 0 ? '+' : '−'}
                    {formatDe(Math.abs(phaseOffsetRad), 3)} rad
                  </span>
                </div>
                <input
                  id="phase-offset-slider"
                  type="range"
                  min={-2.0}
                  max={2.0}
                  step={0.01}
                  value={phaseOffsetRad}
                  onChange={(e) => setPhaseOffsetRad(parseFloat(e.target.value))}
                  className="w-full accent-[#00d4ff]"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <label htmlFor="amplitude-slider" className="text-[#94a3b8]">
                    {lang === 'de' ? 'Signalamplitude (Schwelle 0,05)' : 'Signal amplitude (threshold 0.05)'}
                  </label>
                  <span className="text-white tabular-nums">
                    {formatDe(signalAmplitude, 2)}
                  </span>
                </div>
                <input
                  id="amplitude-slider"
                  type="range"
                  min={0}
                  max={1.5}
                  step={0.01}
                  value={signalAmplitude}
                  onChange={(e) => setSignalAmplitude(parseFloat(e.target.value))}
                  className="w-full accent-[#00d4ff]"
                />
              </div>
            </div>

            <div className="border-t border-[#1a2540] pt-3 space-y-1.5 text-xs font-mono tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#7e92b2]">Soll-Zyklus t0 / Live:</span>
                <span className="text-white">
                  {phaseT0.bonyCycleIndex} / {phaseT0.bonyPhaseCycles} (Live: {seismic.liveCycleIndex})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7e92b2]">Signiertes Residuum:</span>
                <span className={`font-semibold ${gateColorClass}`}>
                  {seismic.signedResidualRad >= 0 ? '+' : '−'}
                  {formatDe(Math.abs(seismic.signedResidualRad), 4)} rad
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7e92b2]">|Residuum| / m S d R:</span>
                <span className="text-white">
                  {formatDe(seismic.phaseResidualRad, 4)} / {formatDe(ORDER_633.M_SDR_RAD, 6)} rad
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7e92b2]">Abtastrate / Latenz:</span>
                <span className="text-white">
                  {formatDe(seismic.sampleRateHz, 1)} Hz · {seismic.latencyMs} ms
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#0a0f1e] border border-[#1a2540] rounded-lg p-5 space-y-4 flex flex-col justify-between">
            <div className="grid grid-cols-1 md:grid-cols-[1fr_168px] gap-4 items-center">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-[#94a3b8]">
                  <span>26-s-Wellenverlauf (2 Hz Zero-Phase, 104 Abtastwerte)</span>
                  <span className="font-mono text-[11px] tabular-nums">
                    RMS: {formatDe(seismic.rmsAmplitude, 3)}
                  </span>
                </div>
                <svg
                  viewBox={`0 0 ${waveWidth} ${waveHeight}`}
                  className="w-full h-36 bg-[#050810] border border-[#1a2540] rounded-md"
                  role="img"
                  aria-label="Bony-Puls 26-Sekunden-Wellenverlauf"
                >
                  <line x1={wavePadX} y1={wavePadY + plotH / 2} x2={waveWidth - wavePadX} y2={wavePadY + plotH / 2} stroke="#1a2540" strokeDasharray="3 3" />
                  <line x1={wavePadX + plotW / 2} y1={wavePadY} x2={wavePadX + plotW / 2} y2={waveHeight - wavePadY} stroke="#1a2540" strokeDasharray="3 3" />
                  <polyline points={nominalPoints} fill="none" stroke="#64748b" strokeWidth="1.5" strokeDasharray="5 4" />
                  {livePoints && (
                    <polyline
                      points={livePoints}
                      fill="none"
                      stroke={
                        seismic.gateStatus === 'PASS'
                          ? '#00ff9d'
                          : seismic.gateStatus === 'DRIFT_REJECT'
                          ? '#ff6b6b'
                          : '#f0c040'
                      }
                      strokeWidth="2"
                    />
                  )}
                  <text x={wavePadX} y={13} fill="#7e92b2" fontSize="10" fontFamily="monospace">t0 = 0 s</text>
                  <text x={wavePadX + plotW / 2 - 12} y={13} fill="#7e92b2" fontSize="10" fontFamily="monospace">26 s</text>
                  <text x={waveWidth - wavePadX - 26} y={13} fill="#7e92b2" fontSize="10" fontFamily="monospace">52 s</text>
                </svg>
              </div>

              <div className="flex flex-col items-center space-y-1.5">
                <span className="text-xs text-[#94a3b8]">m S d R-Sektor</span>
                <svg
                  viewBox={`0 0 ${polarSize} ${polarSize}`}
                  className="w-36 h-36 bg-[#050810] border border-[#1a2540] rounded-md"
                  role="img"
                  aria-label="m S d R Phasenresiduum-Kreis"
                >
                  <circle cx={pc} cy={pc} r={pr} fill="none" stroke="#1e293b" strokeWidth="1" />
                  <path d={arcPath} fill="rgba(0, 212, 255, 0.14)" stroke="#00d4ff" strokeWidth="1" />
                  <line x1={pc} y1={pc} x2={pc + pr * Math.cos(expAngle)} y2={pc + pr * Math.sin(expAngle)} stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" />
                  <line
                    x1={pc}
                    y1={pc}
                    x2={pc + pr * 0.92 * Math.cos(measAngle)}
                    y2={pc + pr * 0.92 * Math.sin(measAngle)}
                    stroke={
                      seismic.gateStatus === 'PASS'
                        ? '#00ff9d'
                        : seismic.gateStatus === 'DRIFT_REJECT'
                        ? '#ff6b6b'
                        : '#f0c040'
                    }
                    strokeWidth="2.5"
                  />
                  <circle cx={pc} cy={pc} r={3} fill="#e2e8f0" />
                </svg>
                <span className="text-[11px] font-mono text-[#7e92b2] tabular-nums">
                  ±{formatDe(ORDER_633.M_SDR_RAD, 4)} rad
                </span>
              </div>
            </div>

            <div className="border-t border-[#1a2540] pt-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-[#94a3b8]">
                  Vorab-Prüfung & Start der lokalen K-FEM-Brücke (tools/)
                </span>
                <button
                  onClick={() => copyText(diagnosticCmd, 'diag-cmd')}
                  className="inline-flex items-center gap-1.5 text-xs font-mono text-[#00d4ff] hover:text-white transition-colors whitespace-nowrap"
                >
                  {copiedId === 'diag-cmd' ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Kopiert</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Kopieren</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="bg-[#050810] border border-[#1a2540] rounded-md p-3 text-[11px] font-mono text-[#cbd5e1] overflow-x-auto leading-relaxed">
                {diagnosticCmd}
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* Section 04: ORA 80/20 Balance, 1/(2π) Derivation & Frozen Constants */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-white">
              {lang === 'de'
                ? '04. ORA-80/20-Dreikanal-Bilanz, 1/(2π)-Herleitung und Normkonstanten'
                : '04. ORA 80/20 Three-Channel Balance, 1/(2π) Derivation and Constants'}
            </h2>
            <p className="text-xs text-[#94a3b8] mt-0.5">
              {lang === 'de'
                ? 'Referenzwerte gemäß PARADIGMA_FKG_V20_ORDER633.md und order633_constants.json (v16).'
                : 'Reference values per PARADIGMA_FKG_V20_ORDER633.md and order633_constants.json (v16).'}
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-mono text-[#ff6b6b]">
            <Lock className="w-3.5 h-3.5" />
            <span>8,298000 eV gesperrt · Verbindlich: 8,289000 eV</span>
          </div>
        </div>

        {/* ORA 80/20 Three-Channel Balance Strip */}
        <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-lg p-5 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs tabular-nums">
            <div>
              <div className="text-[#94a3b8] font-sans mb-0.5">Thermisch-Kinetisches Relief</div>
              <div className="text-xl font-semibold text-white">80,000000 %</div>
            </div>
            <div>
              <div className="text-[#94a3b8] font-sans mb-0.5">Lossless Bulk-Export (ΔS ≡ 0)</div>
              <div className="text-xl font-semibold text-[#00d4ff]">19,872889 %</div>
            </div>
            <div>
              <div className="text-[#94a3b8] font-sans mb-0.5">Isentropischer Entropie-Puffer E_p</div>
              <div className="text-xl font-semibold text-[#00ff9d]">0,127111 %</div>
            </div>
          </div>
          <div className="w-full h-2 rounded-sm overflow-hidden flex bg-[#050810]">
            <div className="bg-[#475569]" style={{ width: '80%' }} />
            <div className="bg-[#00d4ff]" style={{ width: '19.87%' }} />
            <div className="bg-[#00ff9d]" style={{ width: '0.13%' }} />
          </div>
          <div className="text-[11px] font-mono text-[#7e92b2] tabular-nums">
            ΔE_vac = 8,355733 − 8,289000 = 0,066733 eV (0,798649 %) → E_p = 0,798649 % ÷ 2π ≈ 0,127109 % (Normwert: 0,127111 %)
          </div>
        </div>

        <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#1a2540] text-[#94a3b8]">
                  <th className="py-3 px-4 font-medium">Größe</th>
                  <th className="py-3 px-4 font-medium">Bedeutung in der Kontinuum-Architektur</th>
                  <th className="py-3 px-4 font-medium text-right">Normwert</th>
                  <th className="py-3 px-4 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1a2540]/60">
                {constantsRows.map((row) => {
                  const locked = row.state === 'GESPERRT';
                  return (
                    <tr key={row.symbol} className={locked ? 'bg-[#2a1215]/40' : 'hover:bg-[#11192d]/60'}>
                      <td className="py-2.5 px-4 font-mono font-semibold text-white whitespace-nowrap">{row.symbol}</td>
                      <td className="py-2.5 px-4 text-[#cbd5e1]">{lang === 'de' ? row.labelDe : row.labelEn}</td>
                      <td className={`py-2.5 px-4 font-mono tabular-nums text-right whitespace-nowrap ${locked ? 'text-[#ff6b6b] line-through' : 'text-white'}`}>
                        {row.value}
                      </td>
                      <td className={`py-2.5 px-4 font-mono text-right whitespace-nowrap ${locked ? 'text-[#ff6b6b] font-semibold' : row.state === 'EINGEFROREN' ? 'text-[#00d4ff]' : 'text-[#00ff9d]'}`}>
                        {row.state}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Section 05: v16 Package Inventory & Pre-8th Main Audit Intake */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-white">
              {lang === 'de'
                ? '05. Gesamtpaket (v16), Werkzeuge & Android-Schutzregeln'
                : '05. Package Inventory (v16), Tools & Android Rules'}
            </h2>
            <p className="text-xs text-[#94a3b8] mt-0.5">
              Direktabruf der fünf Python-Werkzeuge, Webhook-Schema v2, Android-Keystore-Ausschlussregeln und Referenzaufnahme.
            </p>
          </div>
          <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-lg divide-y divide-[#1a2540]">
            {packageComponents.map((item) => (
              <div key={item.name} className="p-4 space-y-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-white break-all">{item.name}</span>
                  <span className="text-[11px] font-mono text-[#00d4ff] whitespace-nowrap">
                    {lang === 'de' ? item.statusDe : item.statusEn}
                  </span>
                </div>
                <p className="text-xs text-[#94a3b8] leading-relaxed">
                  {lang === 'de' ? item.roleDe : item.roleEn}
                </p>
                {item.links && item.links.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {item.links.map((lnk) => (
                      <a
                        key={lnk.label}
                        href={lnk.href}
                        download={lnk.download}
                        target={lnk.download ? undefined : '_blank'}
                        rel={lnk.download ? undefined : 'noreferrer'}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-mono bg-[#050810] hover:bg-[#131c2e] border border-[#1a2540] text-[#cbd5e1] hover:text-[#00d4ff] rounded transition-colors"
                      >
                        {lnk.download ? (
                          <Download className="w-3 h-3 shrink-0" />
                        ) : (
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        )}
                        <span>{lnk.label}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-white">
                {lang === 'de'
                  ? '06. Eingangsverzeichnis vor dem 8. Haupt-Audit'
                  : '06. Intake Log Prior to 8th Main Audit'}
              </h2>
              <p className="text-xs text-[#94a3b8] mt-0.5">
                Lokal gespeicherte Ablage für Testläufe, GitHub-Stände, APK-Stände und SeedLink-Mitschnitte.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleExportIntakeJson}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#0a0f1e] hover:bg-[#131c2e] border border-[#1a2540] text-white rounded-md transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>JSON</span>
              </button>
              <button
                onClick={() => setShowAddForm((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#00d4ff] text-[#050810] hover:bg-[#38bdf8] rounded-md transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Eintrag erfassen</span>
              </button>
            </div>
          </div>

          {showAddForm && (
            <form onSubmit={handleAddEntry} className="bg-[#0a0f1e] border border-[#00d4ff]/40 rounded-lg p-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Titel der Ausarbeitung / Lieferung"
                  className="bg-[#050810] border border-[#1a2540] focus:border-[#00d4ff] focus:outline-none rounded-md px-3 py-2 text-xs text-white"
                />
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as IntakeCategory)}
                  className="bg-[#050810] border border-[#1a2540] focus:border-[#00d4ff] focus:outline-none rounded-md px-3 py-2 text-xs text-white font-mono"
                >
                  {(Object.keys(categoryLabels) as IntakeCategory[]).map((cat) => (
                    <option key={cat} value={cat}>{categoryLabels[cat]}</option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                value={newRef}
                onChange={(e) => setNewRef(e.target.value)}
                placeholder="Repository-Verweis, Commit-ID, Dateiname oder Prüfsumme"
                className="w-full bg-[#050810] border border-[#1a2540] focus:border-[#00d4ff] focus:outline-none rounded-md px-3 py-2 text-xs text-white font-mono"
              />
              <textarea
                rows={2}
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Kurze Prüfnotiz (m S d R-Status, Kanal, Abweichung)"
                className="w-full bg-[#050810] border border-[#1a2540] focus:border-[#00d4ff] focus:outline-none rounded-md px-3 py-2 text-xs text-white"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowAddForm(false)} className="px-3 py-1.5 text-xs text-[#94a3b8] hover:text-white">
                  Abbrechen
                </button>
                <button type="submit" className="px-4 py-1.5 text-xs font-medium bg-[#00ff9d] text-[#050810] hover:bg-[#34d399] rounded-md">
                  Speichern
                </button>
              </div>
            </form>
          )}

          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0a0f1e] border border-[#1a2540] rounded-lg w-fit">
            {[
              { id: 'ALL', label: 'Alle' },
              { id: 'GITHUB_REPO', label: 'GitHub' },
              { id: 'ANDROID_APK', label: 'APK' },
              { id: 'SEEDLINK_MSEED', label: 'SeedLink' },
              { id: 'AUDIT_VORBEREITUNG', label: '8. Audit' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setIntakeFilter(tab.id)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  intakeFilter === tab.id ? 'bg-[#1a2540] text-white' : 'text-[#94a3b8] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-lg divide-y divide-[#1a2540]">
            {filteredEntries.map((entry) => (
              <div key={entry.id} className="p-4 flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono text-[#7e92b2]">
                    <span>{entry.dateIso}</span>
                    <span aria-hidden="true">·</span>
                    <span>{categoryLabels[entry.category]}</span>
                    <span aria-hidden="true">·</span>
                    <span className={entry.status === 'BESTAETIGT' ? 'text-[#00ff9d]' : entry.status === 'EINGEGANGEN' ? 'text-[#00d4ff]' : 'text-[#f0c040]'}>
                      {entry.status === 'BESTAETIGT' ? (
                        <span className="inline-flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3" />
                          BESTÄTIGT
                        </span>
                      ) : (
                        entry.status
                      )}
                    </span>
                  </div>
                  <div className="text-sm font-medium text-white">{entry.title}</div>
                  <div className="text-xs font-mono text-[#94a3b8] break-all">{entry.reference}</div>
                  {entry.note && <p className="text-xs text-[#cbd5e1] leading-relaxed pt-0.5">{entry.note}</p>}
                </div>

                {!entry.id.startsWith('v20-') && (
                  <button
                    onClick={() => handleDeleteEntry(entry.id)}
                    className="text-[#7e92b2] hover:text-[#ff6b6b] p-1.5 rounded transition-colors shrink-0"
                    title="Eintrag entfernen"
                    aria-label="Eintrag entfernen"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
