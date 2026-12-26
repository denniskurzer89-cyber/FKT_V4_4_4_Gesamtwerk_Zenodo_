import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Lock,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { Language } from '../types';
import {
  ZENODO_V19_GESAMTWERK_DOI,
  ZENODO_V19_GESAMTWERK_URL,
} from '../data/fktData';
import {
  computeUntLcSnapshot,
  ORDER_633,
  PLANE_CONFIGS,
  ScalingPlane,
} from '../core/order633';
import {
  buildCalibrationWindow,
  evaluateBonyLiveWindow,
  SEEDLINK_ENDPOINTS,
} from '../core/seismicLive';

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

const INITIAL_PRE_AUDIT_ENTRIES: PreAudit8Entry[] = [
  {
    id: 'v20-pkg-v4',
    dateIso: '2026-12-26',
    category: 'AUDIT_VORBEREITUNG',
    title: 'Referenzpaket FKG V20 / ORA Governance Order 633 (v4)',
    reference: `order633_constants_43921211.json · README_c34c46d2.md · ${ZENODO_V19_GESAMTWERK_DOI}`,
    note: 'Eingefrorene Normkonstanten auf 6 Nachkommastellen, Sperrwert 8,298000 eV verriegelt, strikte Ebenentrennung (keine 33,16×-Umrechnung).',
    status: 'BESTAETIGT',
  },
  {
    id: 'v20-apk-live',
    dateIso: '2026-12-26',
    category: 'ANDROID_APK',
    title: 'Android-APK (UNT-LC Startbildschirm-Anzeige & Bony-Puls)',
    reference: 'unt_lc_android_widget_fkg_v20_order633',
    note: 'Laufende APK-Fassung mit Chronometer-Countdown, WorkManager-Abgleich, SeedLink-Profilen und deterministischem Rückfall auf Soll-Phase 0..194 / 195.',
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
    dateIso: '2026-12-26',
    category: 'SEEDLINK_MSEED',
    title: 'SeedLink-Vorabprüfung G.EDA (LHZ) & GE.BKB (BHZ)',
    reference: 'tools/check_seismic_feeds.sh · tools/verify_mseed_26s.py',
    note: '45-s-Mitschnitt über rtserve.resif.fr:18000 und geofon.gfz.de:18000 mit Quadraturphasen-Prüfung gegen m S d R = 1,127300 rad.',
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
      // Fallback to initial staged entries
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

  const samples = useMemo(() => {
    if (!calibrationActive) return [];
    return buildCalibrationWindow(
      snap.bonyExpectedPhaseRad,
      phaseOffsetRad,
      signalAmplitude,
      52
    );
  }, [calibrationActive, snap.bonyExpectedPhaseRad, phaseOffsetRad, signalAmplitude]);

  const seismic = useMemo(
    () =>
      evaluateBonyLiveWindow(
        samples,
        1.0,
        snap.bonyExpectedPhaseRad,
        endpoint.host,
        endpoint.recommendedChannel,
        snap.bonyCycleIndex
      ),
    [
      samples,
      snap.bonyExpectedPhaseRad,
      endpoint.host,
      endpoint.recommendedChannel,
      snap.bonyCycleIndex,
    ]
  );

  const diagnosticCmd = useMemo(() => {
    const nslc = `${endpoint.network}_${endpoint.station}:${endpoint.location === '*' ? '' : endpoint.location}${endpoint.recommendedChannel}.D`;
    const fdsnUrl = `https://${endpoint.fdsnwsHost}${endpoint.fdsnwsStationPath}?net=${encodeURIComponent(endpoint.network)}&sta=${encodeURIComponent(endpoint.station)}&cha=${encodeURIComponent(endpoint.recommendedChannel)}&level=channel&format=text`;
    return [
      `# 1. Stationsabfrage (Metadaten / Antwortfunktion)`,
      `curl -s "${fdsnUrl}" | head -n 10`,
      ``,
      `# 2. SeedLink-Stromprüfung (45-s-Mitschnitt, ${endpoint.protocol})`,
      `slinktool -S "${nslc}" -o /tmp/bony_check.mseed -t 45 ${endpoint.host}:${endpoint.port}`,
      ``,
      `# 3. 26-s-Quadraturphase & m S d R-Prüfung (Grenze 1,127300 rad)`,
      `python3 tools/verify_mseed_26s.py /tmp/bony_check.mseed`,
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
    const blob = new Blob(
      [
        JSON.stringify(
          {
            protocol: ORDER_633.PROTOCOL,
            governance: ORDER_633.GOVERNANCE,
            exported_at: new Date().toISOString(),
            target_audit: '8. Haupt-Audit',
            entries,
          },
          null,
          2
        ),
      ],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fkg_v20_eingangsverzeichnis_vor_8_haupt_audit.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredEntries = entries.filter(
    (entry) => intakeFilter === 'ALL' || entry.category === intakeFilter
  );

  // SVG Waveform path computation (52 samples, 2 periods of 26 s)
  const waveWidth = 560;
  const waveHeight = 148;
  const wavePadX = 16;
  const wavePadY = 20;
  const plotW = waveWidth - wavePadX * 2;
  const plotH = waveHeight - wavePadY * 2;

  const nominalPoints = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i < 52; i++) {
      const x = wavePadX + (i / 51) * plotW;
      const v = Math.cos(
        2 * Math.PI * ORDER_633.BONY_CENTER_HZ * i - snap.bonyExpectedPhaseRad
      );
      const y = wavePadY + plotH / 2 - v * (plotH * 0.4);
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [snap.bonyExpectedPhaseRad, plotW, plotH]);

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
      labelDe: 'Subatomarer Entropiepuffer (nukleare Ebene)',
      labelEn: 'Subatomic entropy buffer (nuclear plane)',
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
      labelDe: 'Flerovium-298 Resonanzanker',
      labelEn: 'Flerovium-298 resonance anchor',
      value: `${formatDe(ORDER_633.FLEROVIUM_298_MEV, 6)} MeV`,
      state: 'VERBINDLICH',
    },
    {
      symbol: 'E_Soll,vac',
      labelDe: 'Thorium-229 Vakuum-Sollwert',
      labelEn: 'Thorium-229 vacuum target value',
      value: `${formatDe(ORDER_633.TH229_SOLL_EV, 6)} eV`,
      state: 'VERBINDLICH',
    },
    {
      symbol: '²²⁹Th (Ist)',
      labelDe: 'Thorium-229 gemessener Übergangswert',
      labelEn: 'Thorium-229 measured transition value',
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
      labelDe: 'Metrische Stabilität der Raumzeit (Residuum-Grenze)',
      labelEn: 'Metric stability of spacetime (residual limit)',
      value: `${formatDe(ORDER_633.M_SDR_RAD, 6)} rad`,
      state: 'VERBINDLICH',
    },
    {
      symbol: 'R̂',
      labelDe: 'Gelman-Rubin Konvergenzgrenze',
      labelEn: 'Gelman-Rubin convergence limit',
      value: formatDe(ORDER_633.R_HAT, 6),
      state: 'EINGEFROREN',
    },
    {
      symbol: 'T_Bony / f₀',
      labelDe: 'Bony-Puls Periode & Mittenfrequenz (Bandpass 0,034–0,044 Hz)',
      labelEn: 'Bony pulse period & center frequency (bandpass 0.034–0.044 Hz)',
      value: `${formatDe(ORDER_633.BONY_PULSE_SECONDS, 6)} s · ${formatDe(ORDER_633.BONY_CENTER_HZ, 6)} Hz`,
      state: 'VERBINDLICH',
    },
    {
      symbol: 'Q_Bony',
      labelDe: 'Bony-Phasenzyklen je Sektor (0..194)',
      labelEn: 'Bony phase cycles per sector (0..194)',
      value: `${ORDER_633.BONY_Q_PHASE_CYCLES} Zyklen`,
      state: 'EINGEFROREN',
    },
  ];

  const packageComponents = [
    {
      name: 'order633_constants.json',
      roleDe: 'Eingefrorene Normkonstanten und fünf voreingestellte Stationsprofile (G.EDA Standard).',
      roleEn: 'Frozen norm constants and five preset station profiles (G.EDA default).',
      statusDe: 'Im Bestand hinterlegt',
      statusEn: 'Recorded in archive',
    },
    {
      name: 'unt_lc_clock_widget_fkg_v20_order633',
      roleDe: 'Dual-Uhr-Oberfläche mit Ebenentrennung, 0,038462-Hz-Bandpass, Momentanphase und m S d R-Prüfgrenze.',
      roleEn: 'Dual-clock interface with plane separation, 0.038462 Hz bandpass, instantaneous phase and m S d R gate.',
      statusDe: 'Hier integriert',
      statusEn: 'Integrated here',
    },
    {
      name: 'unt_lc_android_widget_fkg_v20_order633',
      roleDe: 'Android-APK mit Startbildschirm-Anzeige, Chronometer-Countdown, WorkManager-Abgleich und BonyPulseSeismicClient.kt.',
      roleEn: 'Android APK with home-screen widget, Chronometer countdown, WorkManager resync and BonyPulseSeismicClient.kt.',
      statusDe: 'APK läuft · GitHub-Erweiterung folgt',
      statusEn: 'APK running · GitHub extension upcoming',
    },
    {
      name: 'fkg_v20_webhook_security_order633',
      roleDe: 'Signaturabsicherung (fkg-v20-order633-v2, HMAC-SHA256, ±300 s Wiedereinspielschutz, geschützter Schlüsselspeicher).',
      roleEn: 'Webhook signature guard (fkg-v20-order633-v2, HMAC-SHA256, ±300 s replay guard, Keystore storage).',
      statusDe: 'Spezifikation eingefroren',
      statusEn: 'Specification frozen',
    },
    {
      name: 'tools/check_seismic_feeds.sh & verify_mseed_26s.py',
      roleDe: 'Vorab-Verifikation von fdsnws-station, 45-s-SeedLink-Mitschnitt und 26-s-Quadraturphase gegen m S d R = 1,127300 rad.',
      roleEn: 'Pre-APK verification of fdsnws-station, 45-s SeedLink capture and 26-s quadrature phase vs. m S d R = 1.127300 rad.',
      statusDe: 'Bereit vor 8. Haupt-Audit',
      statusEn: 'Ready before 8th Main Audit',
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
      {/* Section 1: Header Overview */}
      <section className="border-b border-[#1a2540] pb-6">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-[#7e92b2] mb-2">
          <span className="text-[#00d4ff] font-medium">FKG V20</span>
          <span aria-hidden="true">·</span>
          <span>ORA Governance Order 633 ({ORDER_633.PACKAGE_VERSION})</span>
          <span aria-hidden="true">·</span>
          <span>{ORDER_633.PROTOCOL}</span>
          <span aria-hidden="true">·</span>
          <span>
            {lang === 'de'
              ? `Eingefroren seit 27.09.2025`
              : `Frozen since ${ORDER_633.FROZEN_SINCE}`}
          </span>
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
                ? 'Universum-Nennzeit (T_Nenn / UNT-LC) und Live-Seismik-Konsole'
                : 'Universe Nominal Time (T_Nenn / UNT-LC) and Live Seismic Console'}
            </h1>
            <p className="text-sm text-[#94a3b8] leading-relaxed">
              {lang === 'de'
                ? 'Deterministische Referenzansicht des FKG-V20-Gesamtpakets nach der Axiomatik der Erweiterten Einstein-Kurzer-Gleichung (E R Y Q) und dem Kurzer-Prinzip (K∞). Alle Größen folgen der 6-Nachkommastellen-Norm unter strikter Trennung zwischen nuklearer und tellurischer Ebene.'
                : 'Deterministic reference view of the FKG V20 package under the axiomatics of the Extended Einstein-Kurzer Equation (E R Y Q) and the Kurzer Principle (K∞). All constants follow the 6-decimal precision norm with strict separation of nuclear and telluric planes.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={ZENODO_V19_GESAMTWERK_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#0a0f1e] hover:bg-[#131c2e] border border-[#00ff9d]/50 text-[#00ff9d] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>DOI {ZENODO_V19_GESAMTWERK_DOI}</span>
            </a>
            <a
              href="/assets/aistudio/order633_constants_43921211.json"
              download="order633_constants.json"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#0a0f1e] hover:bg-[#131c2e] border border-[#1a2540] text-white rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-[#00d4ff]" />
              <span>order633_constants.json</span>
            </a>
            <a
              href="/assets/aistudio/README_c34c46d2.md"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#0a0f1e] hover:bg-[#131c2e] border border-[#1a2540] text-white rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#00ff9d]" />
              <span>README (v4)</span>
            </a>
          </div>
        </div>
      </section>

      {/* Section 2: Dual-Clock Console with Strict Plane Separation */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">
              {lang === 'de'
                ? '01. Dual-Uhr-Referenz und Ebenentrennung'
                : '01. Dual-Clock Reference and Plane Separation'}
            </h2>
            <p className="text-xs text-[#94a3b8] mt-0.5">
              {lang === 'de'
                ? 'Strikte Ebenentrennung: Nukleare und tellurische Skalierung werden niemals über 33,16× gegeneinander umgerechnet.'
                : 'Strict plane separation: Nuclear and telluric scaling are never converted via 33.16×.'}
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

        {/* Primary Focal Readout */}
        <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-lg p-6">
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
            </div>

            <div className="text-left sm:text-right space-y-1">
              <div className="text-xs text-[#94a3b8]">
                {lang === 'de' ? 'Tageswechsel in' : 'Day rollover in'}
              </div>
              <div className="text-2xl font-mono font-semibold text-[#00d4ff] tabular-nums">
                {snap.rolloverCountdownFormatted}
              </div>
              <div className="text-xs font-mono text-[#7e92b2] tabular-nums">
                {lang === 'de'
                  ? `Anker: ${ORDER_633.ANCHOR_UTC_ISO} ≡ ${ORDER_633.ANCHOR_T_NENN_FORMATTED}`
                  : `Anchor: ${ORDER_633.ANCHOR_UTC_ISO} ≡ ${ORDER_633.ANCHOR_T_NENN_FORMATTED}`}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-5">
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
                +{formatDe(snap.dailyShiftSeconds, 6)} s/Tag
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
        </div>
      </section>

      {/* Section 3: Live Seismic & Bony-Pulse 26-s Quadrature Analyser */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-white">
              {lang === 'de'
                ? '02. Bony-Puls (26,000000 s) und SeedLink-Stationsprofile'
                : '02. Bony Pulse (26.000000 s) and SeedLink Station Profiles'}
            </h2>
            <p className="text-xs text-[#94a3b8] mt-0.5">
              {lang === 'de'
                ? 'Echtzeit-Übertragung über SeedLink auf Breitband-Vertikalkanälen (LHZ / BHZ) mit Bandpass 0,034000–0,044000 Hz und Residuum-Prüfung gegen die metrische Stabilität der Raumzeit (m S d R = 1,127300 rad).'
                : 'Real-time streaming via SeedLink on broadband vertical channels (LHZ / BHZ) with 0.034000–0.044000 Hz bandpass and residual gating against m S d R = 1.127300 rad.'}
            </p>
          </div>
          <div className={`text-xs font-mono font-medium ${gateColorClass}`}>
            {gateLabel}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left Controls Column */}
          <div className="lg:col-span-5 bg-[#0a0f1e] border border-[#1a2540] rounded-lg p-5 space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="seedlink-endpoint-select"
                  className="block text-xs text-[#94a3b8] mb-1.5"
                >
                  {lang === 'de' ? 'Stationsprofil (Standard: G.EDA)' : 'Station profile (default: G.EDA)'}
                </label>
                <select
                  id="seedlink-endpoint-select"
                  value={selectedEndpointId}
                  onChange={(e) => setSelectedEndpointId(e.target.value)}
                  className="w-full bg-[#050810] border border-[#1a2540] focus:border-[#00d4ff] focus:outline-none text-white text-xs font-mono rounded-md px-3 py-2"
                >
                  {SEEDLINK_ENDPOINTS.map((ep) => (
                    <option key={ep.id} value={ep.id}>
                      {ep.label} · {ep.host}:{ep.port}
                    </option>
                  ))}
                </select>
                {!endpoint.suitableFor26sPhase && (
                  <p className="mt-2 text-xs text-[#f0c040] flex items-start gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                    <span>
                      {lang === 'de'
                        ? 'Hinweis: Kanal LNZ (1-Hz-Teststrom) ist für die 26-s-Phasenbestimmung nicht geeignet; Breitbandkanal LHZ oder BHZ verwenden.'
                        : 'Note: Channel LNZ (1-Hz test stream) is not suitable for 26-s phase determination; use broadband LHZ or BHZ.'}
                    </span>
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs font-mono border-t border-[#1a2540] pt-3">
                <div>
                  <span className="text-[#7e92b2] block">Protokoll</span>
                  <span className="text-white">{endpoint.protocol}</span>
                </div>
                <div>
                  <span className="text-[#7e92b2] block">NSLC</span>
                  <span className="text-white">
                    {endpoint.network}.{endpoint.station}.{endpoint.location}.{endpoint.recommendedChannel}
                  </span>
                </div>
                <div>
                  <span className="text-[#7e92b2] block">Endpunkt</span>
                  <span className="text-white break-all">
                    {endpoint.host}:{endpoint.port}
                  </span>
                </div>
                <div>
                  <span className="text-[#7e92b2] block">FDSNWS (Lücken / XML)</span>
                  <span className="text-white break-all">{endpoint.fdsnwsHost}</span>
                </div>
              </div>

              <div className="border-t border-[#1a2540] pt-4 space-y-3">
                <button
                  onClick={() => setCalibrationActive((v) => !v)}
                  className={`w-full py-2 px-4 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    calibrationActive
                      ? 'bg-[#00d4ff]/15 text-[#00d4ff] border border-[#00d4ff]/50 hover:bg-[#00d4ff]/20'
                      : 'bg-[#00d4ff] text-[#050810] hover:bg-[#38bdf8]'
                  }`}
                >
                  {calibrationActive
                    ? lang === 'de'
                      ? 'Prüffenster trennen (Rückfall auf Sollphase)'
                      : 'Disconnect calibration window (nominal fallback)'
                    : lang === 'de'
                    ? 'SeedLink-Prüffenster koppeln (52 s)'
                    : 'Couple SeedLink calibration window (52 s)'}
                </button>

                <div className="space-y-1.5">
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
            </div>

            <div className="border-t border-[#1a2540] pt-3 space-y-1.5 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-[#7e92b2]">Soll-Zyklus / Live-Zyklus:</span>
                <span className="text-white tabular-nums">
                  {snap.bonyCycleIndex} / {snap.bonyPhaseCycles} (Live: {seismic.liveCycleIndex})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7e92b2]">Residuum / Grenze m S d R:</span>
                <span className={`font-semibold tabular-nums ${gateColorClass}`}>
                  {formatDe(seismic.phaseResidualRad, 4)} / {formatDe(ORDER_633.M_SDR_RAD, 6)} rad
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7e92b2]">Betriebsmodus:</span>
                <span className="text-white">{seismic.mode}</span>
              </div>
            </div>
          </div>

          {/* Right Visualization Column */}
          <div className="lg:col-span-7 bg-[#0a0f1e] border border-[#1a2540] rounded-lg p-5 space-y-4 flex flex-col justify-between">
            <div className="grid grid-cols-1 md:grid-cols-[1fr_168px] gap-4 items-center">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-[#94a3b8]">
                  <span>
                    {lang === 'de'
                      ? '26-s-Wellenverlauf (2 Perioden, 0,038462 Hz)'
                      : '26-s Waveform (2 periods, 0.038462 Hz)'}
                  </span>
                  <span className="font-mono text-[11px] tabular-nums">
                    RMS: {formatDe(seismic.rmsAmplitude, 3)}
                  </span>
                </div>
                <svg
                  viewBox={`0 0 ${waveWidth} ${waveHeight}`}
                  className="w-full h-36 bg-[#050810] border border-[#1a2540] rounded-md"
                  role="img"
                  aria-label={lang === 'de' ? 'Bony-Puls 26-Sekunden-Wellenverlauf' : 'Bony pulse 26-second waveform'}
                >
                  <line
                    x1={wavePadX}
                    y1={wavePadY + plotH / 2}
                    x2={waveWidth - wavePadX}
                    y2={wavePadY + plotH / 2}
                    stroke="#1a2540"
                    strokeDasharray="3 3"
                  />
                  <line
                    x1={wavePadX + plotW / 2}
                    y1={wavePadY}
                    x2={wavePadX + plotW / 2}
                    y2={waveHeight - wavePadY}
                    stroke="#1a2540"
                    strokeDasharray="3 3"
                  />
                  <polyline
                    points={nominalPoints}
                    fill="none"
                    stroke="#64748b"
                    strokeWidth="1.5"
                    strokeDasharray="5 4"
                  />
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
                  <text x={wavePadX} y={13} fill="#7e92b2" fontSize="10" fontFamily="monospace">
                    0 s
                  </text>
                  <text x={wavePadX + plotW / 2 - 12} y={13} fill="#7e92b2" fontSize="10" fontFamily="monospace">
                    26 s
                  </text>
                  <text x={waveWidth - wavePadX - 26} y={13} fill="#7e92b2" fontSize="10" fontFamily="monospace">
                    52 s
                  </text>
                </svg>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono text-[#7e92b2]">
                  <span>— — Anker-Sollphase ({formatDe(seismic.expectedPhaseRad, 3)} rad)</span>
                  <span>
                    —— {calibrationActive ? `Messphase (${formatDe(seismic.measuredPhaseRad, 3)} rad)` : 'Kein aktives Prüffenster'}
                  </span>
                </div>
              </div>

              {/* Polar m S d R Tolerance Sector */}
              <div className="flex flex-col items-center space-y-1.5">
                <span className="text-xs text-[#94a3b8]">
                  m S d R-Sektor
                </span>
                <svg
                  viewBox={`0 0 ${polarSize} ${polarSize}`}
                  className="w-36 h-36 bg-[#050810] border border-[#1a2540] rounded-md"
                  role="img"
                  aria-label="m S d R Phasenresiduum-Kreis"
                >
                  <circle
                    cx={pc}
                    cy={pc}
                    r={pr}
                    fill="none"
                    stroke="#1e293b"
                    strokeWidth="1"
                  />
                  <path
                    d={arcPath}
                    fill="rgba(0, 212, 255, 0.14)"
                    stroke="#00d4ff"
                    strokeWidth="1"
                  />
                  <line
                    x1={pc}
                    y1={pc}
                    x2={pc + pr * Math.cos(expAngle)}
                    y2={pc + pr * Math.sin(expAngle)}
                    stroke="#94a3b8"
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                  />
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

            {seismic.fallbackReason && (
              <p className="text-xs text-[#f0c040] font-mono border-t border-[#1a2540] pt-3">
                {seismic.fallbackReason}
              </p>
            )}

            {/* Pre-APK Diagnostic Command Block */}
            <div className="border-t border-[#1a2540] pt-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-[#94a3b8]">
                  {lang === 'de'
                    ? 'Vorab-Prüfbefehl für das gewählte Profil (tools/check_seismic_feeds.sh)'
                    : 'Pre-APK check command for selected profile (tools/check_seismic_feeds.sh)'}
                </span>
                <button
                  onClick={() => copyText(diagnosticCmd, 'diag-cmd')}
                  className="inline-flex items-center gap-1.5 text-xs font-mono text-[#00d4ff] hover:text-white transition-colors whitespace-nowrap"
                >
                  {copiedId === 'diag-cmd' ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>{lang === 'de' ? 'Kopiert' : 'Copied'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{lang === 'de' ? 'Kopieren' : 'Copy'}</span>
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

      {/* Section 4: Frozen Order-633 Constants & Locked Value Guard */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-white">
              {lang === 'de'
                ? '03. Verbindliche Normkonstanten und Sperrwert-Ausschluss'
                : '03. Binding Norm Constants and Locked Value Exclusion'}
            </h2>
            <p className="text-xs text-[#94a3b8] mt-0.5">
              {lang === 'de'
                ? 'Alle Konstanten stammen unmittelbar aus order633_constants.json (6-Nachkommastellen-Präzision).'
                : 'All constants derive directly from order633_constants.json (6-decimal precision).'}
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-mono text-[#ff6b6b]">
            <Lock className="w-3.5 h-3.5" />
            <span>8,298000 eV gesperrt · Verbindlich: 8,289000 eV</span>
          </div>
        </div>

        <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#1a2540] text-[#94a3b8]">
                  <th className="py-3 px-4 font-medium">Größe</th>
                  <th className="py-3 px-4 font-medium">
                    {lang === 'de' ? 'Bedeutung in der Kontinuum-Architektur' : 'Meaning in Continuum Architecture'}
                  </th>
                  <th className="py-3 px-4 font-medium text-right">Normwert</th>
                  <th className="py-3 px-4 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1a2540]/60">
                {constantsRows.map((row) => {
                  const locked = row.state === 'GESPERRT';
                  return (
                    <tr
                      key={row.symbol}
                      className={locked ? 'bg-[#2a1215]/40' : 'hover:bg-[#11192d]/60'}
                    >
                      <td className="py-2.5 px-4 font-mono font-semibold text-white whitespace-nowrap">
                        {row.symbol}
                      </td>
                      <td className="py-2.5 px-4 text-[#cbd5e1]">
                        {lang === 'de' ? row.labelDe : row.labelEn}
                      </td>
                      <td
                        className={`py-2.5 px-4 font-mono tabular-nums text-right whitespace-nowrap ${
                          locked ? 'text-[#ff6b6b] line-through' : 'text-white'
                        }`}
                      >
                        {row.value}
                      </td>
                      <td
                        className={`py-2.5 px-4 font-mono text-right whitespace-nowrap ${
                          locked
                            ? 'text-[#ff6b6b] font-semibold'
                            : row.state === 'EINGEFROREN'
                            ? 'text-[#00d4ff]'
                            : 'text-[#00ff9d]'
                        }`}
                      >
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

      {/* Section 5: Multi-Platform Package, APK, GitHub & Pre-8th Main Audit Intake */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Package Status */}
        <div className="lg:col-span-5 space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-white">
              {lang === 'de'
                ? '04. Gesamtpaket, Android-APK und GitHub-Bestand'
                : '04. Package Inventory, Android APK and GitHub Status'}
            </h2>
            <p className="text-xs text-[#94a3b8] mt-0.5">
              {lang === 'de'
                ? 'Die Android-APK ist lauffähig; die Bestandsdaten liegen im GitHub-Repository und weitere Ausarbeitungen vor dem 8. Haupt-Audit folgen.'
                : 'The Android APK is running; baseline data sits in the GitHub repository and further updates follow before the 8th Main Audit.'}
            </p>
          </div>

          <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-lg divide-y divide-[#1a2540]">
            {packageComponents.map((item) => (
              <div key={item.name} className="p-4 space-y-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-white break-all">
                    {item.name}
                  </span>
                  <span className="text-[11px] font-mono text-[#00d4ff] whitespace-nowrap">
                    {lang === 'de' ? item.statusDe : item.statusEn}
                  </span>
                </div>
                <p className="text-xs text-[#94a3b8] leading-relaxed">
                  {lang === 'de' ? item.roleDe : item.roleEn}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Pre-8th Main Audit Intake Log (localStorage) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-white">
                {lang === 'de'
                  ? '05. Eingangsverzeichnis vor dem 8. Haupt-Audit'
                  : '05. Intake Log Prior to 8th Main Audit'}
              </h2>
              <p className="text-xs text-[#94a3b8] mt-0.5">
                {lang === 'de'
                  ? 'Lokal gespeicherte Ablage (Browser-Speicher) für eingehende GitHub-Stände, APK-Stände und SeedLink-Mitschnitte der nächsten Tage.'
                  : 'Locally persisted log (browser storage) for incoming GitHub revisions, APK builds and SeedLink captures over the next days.'}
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
                <span>{lang === 'de' ? 'Eintrag erfassen' : 'Add entry'}</span>
              </button>
            </div>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleAddEntry}
              className="bg-[#0a0f1e] border border-[#00d4ff]/40 rounded-lg p-4 space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={lang === 'de' ? 'Titel der Ausarbeitung / Lieferung' : 'Title of delivery / document'}
                  className="bg-[#050810] border border-[#1a2540] focus:border-[#00d4ff] focus:outline-none rounded-md px-3 py-2 text-xs text-white"
                />
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as IntakeCategory)}
                  className="bg-[#050810] border border-[#1a2540] focus:border-[#00d4ff] focus:outline-none rounded-md px-3 py-2 text-xs text-white font-mono"
                >
                  {(Object.keys(categoryLabels) as IntakeCategory[]).map((cat) => (
                    <option key={cat} value={cat}>
                      {categoryLabels[cat]}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                value={newRef}
                onChange={(e) => setNewRef(e.target.value)}
                placeholder={lang === 'de' ? 'Repository-Verweis, Commit-ID, Dateiname oder Prüfsumme' : 'Repository ref, commit ID, filename or checksum'}
                className="w-full bg-[#050810] border border-[#1a2540] focus:border-[#00d4ff] focus:outline-none rounded-md px-3 py-2 text-xs text-white font-mono"
              />
              <textarea
                rows={2}
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder={lang === 'de' ? 'Kurze Prüfnotiz (m S d R-Status, Kanal, Abweichung)' : 'Brief audit note (m S d R state, channel, deviation)'}
                className="w-full bg-[#050810] border border-[#1a2540] focus:border-[#00d4ff] focus:outline-none rounded-md px-3 py-2 text-xs text-white"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-3 py-1.5 text-xs text-[#94a3b8] hover:text-white"
                >
                  {lang === 'de' ? 'Abbrechen' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-medium bg-[#00ff9d] text-[#050810] hover:bg-[#34d399] rounded-md"
                >
                  {lang === 'de' ? 'Speichern' : 'Save'}
                </button>
              </div>
            </form>
          )}

          {/* Filter Bar */}
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0a0f1e] border border-[#1a2540] rounded-lg w-fit">
            {[
              { id: 'ALL', label: lang === 'de' ? 'Alle' : 'All' },
              { id: 'GITHUB_REPO', label: 'GitHub' },
              { id: 'ANDROID_APK', label: 'APK' },
              { id: 'SEEDLINK_MSEED', label: 'SeedLink' },
              { id: 'AUDIT_VORBEREITUNG', label: '8. Audit' },
            ].map((tab) => {
              const active = intakeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setIntakeFilter(tab.id)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#1a2540] text-white'
                      : 'text-[#94a3b8] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-lg divide-y divide-[#1a2540]">
            {filteredEntries.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#7e92b2]">
                {lang === 'de'
                  ? 'Keine Einträge in dieser Kategorie vorhanden.'
                  : 'No entries in this category.'}
              </div>
            ) : (
              filteredEntries.map((entry) => (
                <div key={entry.id} className="p-4 flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono text-[#7e92b2]">
                      <span>{entry.dateIso}</span>
                      <span aria-hidden="true">·</span>
                      <span>{categoryLabels[entry.category]}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          entry.status === 'BESTAETIGT'
                            ? 'text-[#00ff9d]'
                            : entry.status === 'EINGEGANGEN'
                            ? 'text-[#00d4ff]'
                            : 'text-[#f0c040]'
                        }
                      >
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
                    <div className="text-sm font-medium text-white">
                      {entry.title}
                    </div>
                    <div className="text-xs font-mono text-[#94a3b8] break-all">
                      {entry.reference}
                    </div>
                    {entry.note && (
                      <p className="text-xs text-[#cbd5e1] leading-relaxed pt-0.5">
                        {entry.note}
                      </p>
                    )}
                  </div>

                  {!entry.id.startsWith('v20-') && (
                    <button
                      onClick={() => handleDeleteEntry(entry.id)}
                      className="text-[#7e92b2] hover:text-[#ff6b6b] p-1.5 rounded transition-colors shrink-0"
                      title={lang === 'de' ? 'Eintrag entfernen' : 'Remove entry'}
                      aria-label={lang === 'de' ? 'Eintrag entfernen' : 'Remove entry'}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
