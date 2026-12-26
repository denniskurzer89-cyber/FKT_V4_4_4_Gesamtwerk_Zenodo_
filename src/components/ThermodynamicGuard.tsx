import React, { useState, useEffect, useRef } from 'react';
import { 
  Activity, 
  ShieldCheck, 
  RefreshCw, 
  Lock, 
  Zap, 
  CheckCircle2, 
  Sliders, 
  Clock, 
  Radio, 
  RotateCcw, 
  Sparkles, 
  Check, 
  ArrowUpRight,
  Database
} from 'lucide-react';
import { FKTAxioms, FKTMetrics, Language } from '../types';

interface ThermodynamicGuardProps {
  axioms: FKTAxioms;
  setAxioms: React.Dispatch<React.SetStateAction<FKTAxioms>>;
  metrics: FKTMetrics;
  setMetrics: React.Dispatch<React.SetStateAction<FKTMetrics>>;
  lang: Language;
}

interface AtomicSyncLog {
  id: string;
  utcTimestamp: string;
  nennTimestamp: string;
  sourceDe: string;
  sourceEn: string;
  offsetBeforeMs: number;
  offsetAfterMs: number;
  status: string;
}

export const ThermodynamicGuard: React.FC<ThermodynamicGuardProps> = ({
  axioms,
  setAxioms,
  metrics,
  setMetrics,
  lang,
}) => {
  const [pulseFreq, setPulseFreq] = useState<number>(7.50);
  const [schumannNeutral, setSchumannNeutral] = useState<boolean>(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Sub-millisecond drift compensation state
  const [subMsOffset, setSubMsOffset] = useState<number>(0.1271); // in ms
  const [driftRateUsPerSec] = useState<number>(0.033); // microsec/sec accumulated drift
  const [selectedAtomicSource, setSelectedAtomicSource] = useState<string>('ptb_thorium');
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [lastSyncSuccess, setLastSyncSuccess] = useState<{ time: string; source: string; offsetCleared: number } | null>(null);

  // Initial sync logs
  const [syncLogs, setSyncLogs] = useState<AtomicSyncLog[]>([
    {
      id: "SYNC-20260808-01",
      utcTimestamp: "2026-08-08 19:24:30.000 UTC",
      nennTimestamp: "0000-00-02 18:35:25.000 Uhr",
      sourceDe: "TU Wien / PTB Thorium-229 Kernuhr (8,3557 eV)",
      sourceEn: "TU Wien / PTB Thorium-229 Nuclear Clock (8.3557 eV)",
      offsetBeforeMs: 0.1271,
      offsetAfterMs: 0.0000,
      status: "PHASENSTARR ARRETIERT"
    },
    {
      id: "SYNC-20260806-00",
      utcTimestamp: "2026-08-06 00:00:00.000 UTC",
      nennTimestamp: "0000-00-00 00:00:00.000 Uhr",
      sourceDe: "Gieboldehausen Sektor 37434 Deep-Lock Anker",
      sourceEn: "Gieboldehausen Sector 37434 Deep-Lock Anchor",
      offsetBeforeMs: 0.2945,
      offsetAfterMs: 0.0000,
      status: "YEAR_ZERO_ARRETIERT"
    }
  ]);

  // Live calculation of Causal Fidelity based on current parameters
  useEffect(() => {
    const fc = Math.min(0.9999, Math.max(0.95, 1 - Math.abs(axioms.t_bulk_pressure - 1.1273) * 0.05 - Math.abs(axioms.flerovium_anchor - 3.773) * 0.02));
    const ep = 1 - fc;
    const rhat = Math.max(0.005, 0.0097 * (1 + (1 - fc) * 10));

    setMetrics(prev => ({
      ...prev,
      causal_fidelity: fc,
      gelman_rubin_rhat: rhat,
      t_bulk_pressure: axioms.t_bulk_pressure
    }));

    setAxioms(prev => ({
      ...prev,
      F_c: fc,
      E_p: ep,
      r_hat_target: rhat
    }));
  }, [axioms.t_bulk_pressure, axioms.flerovium_anchor, setAxioms, setMetrics]);

  // Live sub-millisecond drift accumulator simulation (33 nanoseconds per second)
  useEffect(() => {
    const driftInterval = setInterval(() => {
      setSubMsOffset(prev => prev + 0.000033);
    }, 1000);
    return () => clearInterval(driftInterval);
  }, []);

  // Live Canvas Oscilloscope
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let t = 0;

    const render = () => {
      t += 0.05;
      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      // Grid lines
      ctx.strokeStyle = '#1a2540';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 20) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Bulk Pulse Wave
      ctx.beginPath();
      ctx.strokeStyle = '#00d4ff';
      ctx.lineWidth = 2;
      for (let x = 0; x < width; x++) {
        const freq = pulseFreq;
        const y = height / 2 + Math.sin(x * 0.03 * (freq / 7.5) + t) * 25 + Math.sin(x * 0.1 + t * 2) * 4;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Schumann Resonance Wave
      if (schumannNeutral) {
        ctx.beginPath();
        ctx.strokeStyle = '#f0c040';
        ctx.lineWidth = 1.5;
        for (let x = 0; x < width; x++) {
          const y = height / 2 + Math.sin(x * 0.031 * (7.83 / 7.5) + t * 1.04) * 20;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [pulseFreq, schumannNeutral]);

  // Execute manual atomic synchronization
  const handleAtomicSync = () => {
    setIsSyncing(true);

    setTimeout(() => {
      const now = new Date();
      const utcTimeString = `${now.getUTCFullYear()}-${String(now.getUTCMonth()+1).padStart(2,'0')}-${String(now.getUTCDate()).padStart(2,'0')} ${String(now.getUTCHours()).padStart(2,'0')}:${String(now.getUTCMinutes()).padStart(2,'0')}:${String(now.getUTCSeconds()).padStart(2,'0')}.${String(now.getUTCMilliseconds()).padStart(3,'0')} UTC`;
      
      const totalSecs = now.getUTCHours()*3600 + now.getUTCMinutes()*60 + now.getUTCSeconds() + now.getUTCMilliseconds()/1000;
      const nennSecsTotal = totalSecs * (7.50 / 7.83);
      const hNenn = String(Math.floor(nennSecsTotal / 3600)).padStart(2, '0');
      const mNenn = String(Math.floor((nennSecsTotal % 3600) / 60)).padStart(2, '0');
      const sNennFloat = nennSecsTotal % 60;
      const sNenn = String(Math.floor(sNennFloat)).padStart(2, '0');
      const msNenn = String(Math.floor((sNennFloat - Math.floor(sNennFloat)) * 1000)).padStart(3, '0');
      const nennTimeString = `0000-00-02 ${hNenn}:${mNenn}:${sNenn}.${msNenn} Uhr`;

      const sourceMapDe: Record<string, string> = {
        'ptb_thorium': 'TU Wien / PTB Thorium-229 Kernuhr (8,3557 eV)',
        'nist_optical': 'NIST Boulder Yb/Sr Optisches Gitter-Atomzeitorgan',
        'bipm_utc': 'UTC (BIPM) Internationale Atomzeit-Referenz',
        'gieboldehausen_deeplock': 'Gieboldehausen Sektor 37434 Deep-Lock Anker (42,8 t Gold)'
      };

      const sourceMapEn: Record<string, string> = {
        'ptb_thorium': 'TU Wien / PTB Thorium-229 Nuclear Clock (8.3557 eV)',
        'nist_optical': 'NIST Boulder Yb/Sr Optical Lattice Clock',
        'bipm_utc': 'UTC (BIPM) International Atomic Time Standard',
        'gieboldehausen_deeplock': 'Gieboldehausen Sector 37434 Deep-Lock Anchor (42.8 t Gold)'
      };

      const oldOffset = subMsOffset;
      setSubMsOffset(0.0000);
      setIsSyncing(false);

      const sourceNameDe = sourceMapDe[selectedAtomicSource] || 'Offizielle Atomzeitquelle';
      const sourceNameEn = sourceMapEn[selectedAtomicSource] || 'Official Atomic Reference';

      setLastSyncSuccess({
        time: nennTimeString,
        source: lang === 'de' ? sourceNameDe : sourceNameEn,
        offsetCleared: oldOffset
      });

      const newLog: AtomicSyncLog = {
        id: `SYNC-${Date.now().toString(36).toUpperCase()}`,
        utcTimestamp: utcTimeString,
        nennTimestamp: nennTimeString,
        sourceDe: sourceNameDe,
        sourceEn: sourceNameEn,
        offsetBeforeMs: oldOffset,
        offsetAfterMs: 0.0000,
        status: "KAUSAL_RE-ALIGNED"
      };

      setSyncLogs(prev => [newLog, ...prev.slice(0, 7)]);
    }, 600);
  };

  return (
    <div className="space-[#1a2540] space-y-6">
      {/* Top Banner */}
      <div className="bg-[#0a0f1e] border border-[#00d4ff]/30 rounded-xl p-5 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#00d4ff]/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <ShieldCheck className="w-6 h-6 text-[#00ff9d]" />
              <h2 className="text-xl font-bold font-mono text-white">
                {lang === 'de' ? "Thermodynamische Schutzschaltung V4.4.4 Aktiv" : "Thermodynamic Guard V4.4.4 Active"}
              </h2>
            </div>
            <p className="text-xs text-[#c8d8f0]/80">
              {lang === 'de'
                ? "Echtzeit-Überwachung von Bulk-Herzschlag (ν_bulk = 7,50 Hz), Schumann-Neutralisierung und Kausaler Entropiegrenze (E_p = 0,00127)."
                : "Real-time monitoring of Bulk Heartbeat (ν_bulk = 7.50 Hz), Schumann Neutralization, and Causal Entropy Limit (E_p = 0.00127)."}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setAxioms(prev => ({
                  ...prev,
                  t_bulk_pressure: 1.1273,
                  flerovium_anchor: 3.773,
                  active_h2_sync: 7.50
                }));
                setPulseFreq(7.50);
              }}
              className="px-3 py-2 text-xs font-mono bg-[#00d4ff]/15 hover:bg-[#00d4ff]/25 border border-[#00d4ff]/40 text-[#00d4ff] rounded-lg transition-all flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {lang === 'de' ? "Axiom 1,1273 Reset" : "Reset to Axiom 1.1273"}
            </button>
            <div className="px-3 py-2 bg-[#050810] border border-[#00ff9d]/40 rounded-lg text-xs font-mono text-[#00ff9d] flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#00ff9d] animate-ping" />
              MUON_BRANCH_LOCKED
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Live Oscilloscope & Key Gauges */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Live Bulk Heartbeat Oscilloscope */}
        <div className="lg:col-span-2 bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#00d4ff]" />
              <h3 className="font-mono text-sm font-bold text-white">
                {lang === 'de' ? "Bulk-Herzschlag (ν_bulk) vs Schumann-Resonanz" : "Bulk Heartbeat (ν_bulk) vs Schumann Resonance"}
              </h3>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono">
              <span className="flex items-center gap-1 text-[#00d4ff]">
                <span className="w-2.5 h-0.5 bg-[#00d4ff] inline-block" /> Bulk: {pulseFreq.toFixed(2)} Hz
              </span>
              <span className="flex items-center gap-1 text-[#f0c040]">
                <span className="w-2.5 h-0.5 bg-[#f0c040] inline-block" /> Schumann: 7.83 Hz
              </span>
            </div>
          </div>

          <div className="relative rounded-lg overflow-hidden border border-[#1a2540] bg-[#050810]">
            <canvas ref={canvasRef} width={600} height={180} className="w-full h-44 block" />
            <div className="absolute bottom-2 left-3 text-[10px] font-mono text-[#5a6a8a] bg-[#050810]/80 px-2 py-0.5 rounded border border-[#1a2540]">
              Buffer Delta: {axioms.puffer_delta} Hz • Lock Cycles: {axioms.lock_cycles}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            <div className="bg-[#050810] border border-[#1a2540] p-3 rounded-lg">
              <span className="text-[#5a6a8a] block text-[10px]">{lang === 'de' ? "BULK HERZSCHLAG" : "BULK HEARTBEAT"}</span>
              <span className="text-[#00d4ff] text-base font-bold">{pulseFreq.toFixed(2)} Hz</span>
            </div>
            <div className="bg-[#050810] border border-[#1a2540] p-3 rounded-lg">
              <span className="text-[#5a6a8a] block text-[10px]">{lang === 'de' ? "FLEROVIUM ANKER" : "FLEROVIUM ANCHOR"}</span>
              <span className="text-[#f0c040] text-base font-bold">{axioms.flerovium_anchor} MeV</span>
            </div>
            <div className="bg-[#050810] border border-[#1a2540] p-3 rounded-lg">
              <span className="text-[#5a6a8a] block text-[10px]">{lang === 'de' ? "SCHUMANN PUFFER" : "SCHUMANN BUFFER"}</span>
              <span className="text-[#00ff9d] text-base font-bold">{schumannNeutral ? '0.33 Hz' : 'OFF'}</span>
            </div>
            <div className="bg-[#050810] border border-[#1a2540] p-3 rounded-lg">
              <span className="text-[#5a6a8a] block text-[10px]">{lang === 'de' ? "SIGMA STABILITÄT" : "SIGMA STABILITY"}</span>
              <span className="text-white text-base font-bold">7.8-Sigma</span>
            </div>
          </div>
        </div>

        {/* Live Gauges */}
        <div className="space-y-4">
          <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono text-[#5a6a8a]">{lang === 'de' ? "KAUSALE TREUE (F_c)" : "CAUSAL FIDELITY (F_c)"}</span>
              <span className="text-xs font-mono text-[#00ff9d] font-bold">{(metrics.causal_fidelity * 100).toFixed(3)}%</span>
            </div>
            <div className="w-full h-3 bg-[#050810] rounded-full overflow-hidden border border-[#1a2540]">
              <div
                className="h-full bg-gradient-to-r from-[#00d4ff] to-[#00ff9d] transition-all duration-300"
                style={{ width: `${metrics.causal_fidelity * 100}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-[#5a6a8a]">
              {lang === 'de' ? "Zielwert: ≥ 99,873%. Untere Grenze durch Thermodynamik-Guard gesichert." : "Target: ≥ 99.873%. Lower bound strictly controlled by thermodynamic guard."}
            </p>
          </div>

          <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono text-[#5a6a8a]">{lang === 'de' ? "ABWÄRME-ENTROPIE (E_p)" : "WASTE HEAT ENTROPY (E_p)"}</span>
              <span className="text-xs font-mono text-[#ff6b35] font-bold">{(axioms.E_p * 100).toFixed(4)}%</span>
            </div>
            <div className="w-full h-3 bg-[#050810] rounded-full overflow-hidden border border-[#1a2540]">
              <div
                className="h-full bg-gradient-to-r from-[#ff6b35] to-[#f0c040] transition-all duration-300"
                style={{ width: `${Math.min(100, axioms.E_p * 50000)}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-[#5a6a8a]">
              {lang === 'de' ? "Strikte Grenze: E_p ≤ 0,00127. Verhindert thermischen Kollaps im Kontinuum." : "Hard limit: E_p ≤ 0.00127. Prevents thermal runaway in spacetime continuum."}
            </p>
          </div>

          <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono text-[#5a6a8a]">GELMAN-RUBIN (R-hat)</span>
              <span className="text-xs font-mono text-[#00d4ff] font-bold">{metrics.gelman_rubin_rhat.toFixed(4)}</span>
            </div>
            <div className="text-xs text-[#00ff9d] font-mono flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#00ff9d]" />
              {lang === 'de' ? "Konvergiert (R-hat < 0,01)" : "Converged (R-hat < 0.01)"}
            </div>
          </div>
        </div>
      </div>

      {/* NEW MODULE: DRIFTKOMPENSATIONS-MODUL & ATOMZEIT-SYNCHRONISIERUNG */}
      <div className="bg-[#0a0f1e] border border-[#00d4ff]/40 rounded-xl p-5 shadow-2xl relative overflow-hidden space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#1a2540] pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#00d4ff]/10 border border-[#00d4ff]/30 rounded-lg text-[#00d4ff]">
              <Clock className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-mono text-base font-bold text-white">
                  {lang === 'de' ? "Submillisekunden-Driftkompensation & Atomzeit-Metrologie" : "Sub-Millisecond Drift Compensation & Atomic Metrology"}
                </h3>
                <span className="px-2 py-0.5 text-[10px] font-mono bg-[#00ff9d]/15 text-[#00ff9d] border border-[#00ff9d]/30 rounded font-bold">
                  SUB_MS_ALIGNED
                </span>
              </div>
              <p className="text-xs text-[#c8d8f0]/80">
                {lang === 'de'
                  ? "Verfolgung kumulativer Phasenabweichungen im Submillisekundenbereich & manuelle Synchronisierung mit offiziellen Atomzeitquellen zur Verhinderung metrischer Dekohärenz."
                  : "Tracking cumulative sub-millisecond phase offsets & manual synchronization with official atomic time sources to prevent metric decoherence."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleAtomicSync}
              disabled={isSyncing}
              className={`px-4 py-2.5 text-xs font-mono rounded-lg transition-all flex items-center gap-2 font-bold shadow-lg shadow-black/50 ${
                isSyncing
                  ? "bg-[#00d4ff]/30 text-white cursor-wait"
                  : "bg-gradient-to-r from-[#00d4ff] to-[#00ff9d] hover:from-[#00b4ff] hover:to-[#00e48d] text-[#050810]"
              }`}
            >
              <Radio className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
              {isSyncing
                ? (lang === 'de' ? "Atomzeit-Sync läuft..." : "Syncing Atomic Time...")
                : (lang === 'de' ? "Manuelle Atomzeit-Synchronisierung" : "Manual Atomic Clock Sync")}
            </button>
          </div>
        </div>

        {/* Live Offset Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono text-xs">
          <div className="bg-[#050810] border border-[#00d4ff]/30 p-4 rounded-xl relative overflow-hidden">
            <div className="text-[#5a6a8a] text-[10px] mb-1 font-bold">
              {lang === 'de' ? "AKTUELLER DRIFT-OFFSET (Δt)" : "CURRENT DRIFT OFFSET (Δt)"}
            </div>
            <div className="text-xl font-bold text-[#00d4ff] flex items-baseline gap-1">
              <span>{subMsOffset >= 0 ? '+' : ''}{subMsOffset.toFixed(4)}</span>
              <span className="text-xs font-normal text-[#5a6a8a]">ms</span>
            </div>
            <div className="text-[10px] text-[#00ff9d] mt-1 flex items-center gap-1">
              <Check className="w-3 h-3" />
              <span>{(subMsOffset * 1000).toFixed(1)} µs {lang === 'de' ? "Phasenabweichung" : "phase offset"}</span>
            </div>
          </div>

          <div className="bg-[#050810] border border-[#1a2540] p-4 rounded-xl">
            <div className="text-[#5a6a8a] text-[10px] mb-1 font-bold">
              {lang === 'de' ? "AKKUMULIERTE DRIFT-RATE" : "ACCUMULATED DRIFT RATE"}
            </div>
            <div className="text-xl font-bold text-[#f0c040] flex items-baseline gap-1">
              <span>+{driftRateUsPerSec.toFixed(3)}</span>
              <span className="text-xs font-normal text-[#5a6a8a]">µs/s</span>
            </div>
            <div className="text-[10px] text-[#5a6a8a] mt-1">
              ≡ +2,852 ms / {lang === 'de' ? "Tag" : "day"} (0,33 Hz {lang === 'de' ? "Tellurik-Kopplung" : "telluric coupling"})
            </div>
          </div>

          <div className="bg-[#050810] border border-[#1a2540] p-4 rounded-xl">
            <div className="text-[#5a6a8a] text-[10px] mb-1 font-bold">
              {lang === 'de' ? "ZEIT-AUSRICHTUNG (FIDELITY)" : "TEMPORAL FIDELITY"}
            </div>
            <div className="text-xl font-bold text-[#00ff9d]">
              99,9998%
            </div>
            <div className="text-[10px] text-[#00ff9d] mt-1">
              Sub-ms {lang === 'de' ? "Gitter-Arretierung" : "lattice alignment"}
            </div>
          </div>

          <div className="bg-[#050810] border border-[#1a2540] p-4 rounded-xl">
            <div className="text-[#5a6a8a] text-[10px] mb-1 font-bold">
              {lang === 'de' ? "REFERENZ-TAKTERGANISATION" : "ACTIVE ATOMIC STANDARD"}
            </div>
            <div className="text-xs font-bold text-white truncate">
              {selectedAtomicSource === 'ptb_thorium' && "PTB / TU Wien Thorium-229"}
              {selectedAtomicSource === 'nist_optical' && "NIST Boulder Yb/Sr Lattice"}
              {selectedAtomicSource === 'bipm_utc' && "UTC(BIPM) International"}
              {selectedAtomicSource === 'gieboldehausen_deeplock' && "Sektor 37434 Deep-Lock"}
            </div>
            <div className="text-[10px] text-[#00d4ff] mt-1 flex items-center gap-1">
              <Radio className="w-3 h-3 text-[#00d4ff]" />
              <span>{lang === 'de' ? "Phasenstarr verriegelt" : "Phase-locked"}</span>
            </div>
          </div>
        </div>

        {/* Sync Success Banner */}
        {lastSyncSuccess && (
          <div className="bg-[#00ff9d]/10 border border-[#00ff9d]/40 rounded-xl p-3.5 flex items-start sm:items-center justify-between gap-3 text-xs font-mono animate-fadeIn">
            <div className="flex items-center gap-2.5 text-[#00ff9d]">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <div>
                <span className="font-bold block sm:inline">
                  {lang === 'de' ? "Atomzeit-Synchronisierung erfolgreich ausgeführt!" : "Atomic time synchronization completed!"}
                </span>{" "}
                <span className="text-[#c8d8f0]/90">
                  {lang === 'de' ? "Kausale Nennzeit:" : "Causal Nennzeit:"} <strong className="text-white">{lastSyncSuccess.time}</strong> • Offset korrigiert: <strong className="text-[#00d4ff]">{(lastSyncSuccess.offsetCleared * 1000).toFixed(1)} µs → 0.0000 ms</strong> ({lastSyncSuccess.source})
                </span>
              </div>
            </div>
            <button
              onClick={() => setLastSyncSuccess(null)}
              className="text-[#5a6a8a] hover:text-white text-xs px-2 py-1 rounded"
            >
              ✕
            </button>
          </div>
        )}

        {/* Source Selection & Manual Sub-Millisecond Fine Tuning */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {/* Official Atomic Time Source Selector */}
          <div className="bg-[#050810] border border-[#1a2540] p-4 rounded-xl space-y-3">
            <label className="text-xs font-mono font-bold text-[#c8d8f0] flex items-center gap-2">
              <Database className="w-4 h-4 text-[#00d4ff]" />
              {lang === 'de' ? "Offizielle Atomzeitquelle für manuelle Resynchronisierung" : "Official Atomic Reference Source for Manual Sync"}
            </label>

            <select
              value={selectedAtomicSource}
              onChange={(e) => setSelectedAtomicSource(e.target.value)}
              className="w-full bg-[#0a0f1e] border border-[#1a2540] focus:border-[#00d4ff] rounded-lg px-3 py-2 text-xs font-mono text-white outline-none cursor-pointer"
            >
              <option value="ptb_thorium">
                {lang === 'de' ? "1. TU Wien / PTB Thorium-229 Kernuhr (8,3557 eV) [Primär]" : "1. TU Wien / PTB Thorium-229 Nuclear Clock (8.3557 eV) [Primary]"}
              </option>
              <option value="nist_optical">
                {lang === 'de' ? "2. NIST Boulder Optisches Yb/Sr-Gitterzeitorgan (JILA)" : "2. NIST Boulder Yb/Sr Optical Lattice Clock (JILA)"}
              </option>
              <option value="bipm_utc">
                {lang === 'de' ? "3. UTC (BIPM) Internationale Atomzeit-Referenz (Sèvres)" : "3. UTC (BIPM) International Atomic Time Standard (Sèvres)"}
              </option>
              <option value="gieboldehausen_deeplock">
                {lang === 'de' ? "4. Sektor 37434 Gieboldehausen Deep-Lock Anker (42,8 t Gold)" : "4. Sector 37434 Gieboldehausen Deep-Lock Anchor (42.8 t Gold)"}
              </option>
            </select>

            <p className="text-[11px] text-[#5a6a8a] font-mono leading-relaxed">
              {selectedAtomicSource === 'ptb_thorium' && (
                lang === 'de'
                  ? "Die Thorium-229 Kernuhr (Nature 2026, 8,3557 eV vs. 8,289 eV Soll) liefert die präziseste subatomare Taktung mit 0,127111% Entropie-Puffer."
                  : "The Thorium-229 nuclear clock (Nature 2026, 8.3557 eV vs 8.289 eV ideal) provides subatomic precision with 0.127111% entropy buffer."
              )}
              {selectedAtomicSource === 'nist_optical' && (
                lang === 'de'
                  ? "Optische Gitteruhren in Boulder erreichen eine relative Frequenzunsicherheit von 10⁻¹⁸ für sekundenschnelle Phasenabgleiche."
                  : "Optical lattice clocks at Boulder reach a fractional frequency uncertainty of 10⁻¹⁸ for rapid phase adjustments."
              )}
              {selectedAtomicSource === 'bipm_utc' && (
                lang === 'de'
                  ? "BIPM Koordinierte Weltzeit (UTC) dient als globale Makro-Metrologie-Basis zur Messung der erdkrustenbedingten gravitativen Drift."
                  : "BIPM Coordinated Universal Time (UTC) serves as the global macro-metrology baseline to track crustal gravitational drift."
              )}
              {selectedAtomicSource === 'gieboldehausen_deeplock' && (
                lang === 'de'
                  ? "Ontologischer Arretierungsknoten Gieboldehausen (Bunstantstein-Goldkoppler) mit bitgenauer T_Nenn Fixierung am Flerovium-298 Anker."
                  : "Ontological anchoring node Gieboldehausen (Buntsandstein gold coupler) with bit-exact T_Nenn locking at the Flerovium-298 anchor."
              )}
            </p>
          </div>

          {/* Sub-Millisecond Manual Fine Tuning Controls */}
          <div className="bg-[#050810] border border-[#1a2540] p-4 rounded-xl space-y-3 font-mono">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-[#c8d8f0] flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-[#f0c040]" />
                {lang === 'de' ? "Manuelle Offset-Feinkalibrierung (Sub-ms)" : "Manual Sub-ms Offset Fine Calibration"}
              </span>
              <span className="text-[#00d4ff] font-bold text-xs">{subMsOffset >= 0 ? '+' : ''}{subMsOffset.toFixed(4)} ms</span>
            </div>

            <input
              type="range"
              min="-2.0000"
              max="2.0000"
              step="0.0001"
              value={subMsOffset}
              onChange={(e) => setSubMsOffset(parseFloat(e.target.value))}
              className="w-full accent-[#00d4ff] bg-[#0a0f1e] h-2 rounded-lg cursor-pointer"
            />

            <div className="flex items-center justify-between gap-1 pt-1">
              <button
                onClick={() => setSubMsOffset(prev => Math.max(-5.0, prev - 0.100))}
                className="px-2 py-1 bg-[#1a2540] hover:bg-[#2a3a5a] text-[10px] text-[#c8d8f0] rounded border border-[#3a4a6a]"
              >
                -0.100 ms
              </button>
              <button
                onClick={() => setSubMsOffset(prev => Math.max(-5.0, prev - 0.010))}
                className="px-2 py-1 bg-[#1a2540] hover:bg-[#2a3a5a] text-[10px] text-[#c8d8f0] rounded border border-[#3a4a6a]"
              >
                -0.010 ms
              </button>
              <button
                onClick={() => setSubMsOffset(0.0000)}
                className="px-2.5 py-1 bg-[#00d4ff]/20 hover:bg-[#00d4ff]/30 text-[10px] text-[#00d4ff] font-bold rounded border border-[#00d4ff]/40 flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                0.000 ms
              </button>
              <button
                onClick={() => setSubMsOffset(prev => Math.min(5.0, prev + 0.010))}
                className="px-2 py-1 bg-[#1a2540] hover:bg-[#2a3a5a] text-[10px] text-[#c8d8f0] rounded border border-[#3a4a6a]"
              >
                +0.010 ms
              </button>
              <button
                onClick={() => setSubMsOffset(prev => Math.min(5.0, prev + 0.100))}
                className="px-2 py-1 bg-[#1a2540] hover:bg-[#2a3a5a] text-[10px] text-[#c8d8f0] rounded border border-[#3a4a6a]"
              >
                +0.100 ms
              </button>
            </div>
          </div>
        </div>

        {/* Live Sync Ledger History Table */}
        <div className="pt-2">
          <div className="flex items-center justify-between mb-2 font-mono text-xs">
            <span className="text-[#5a6a8a] font-bold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#00ff9d]" />
              {lang === 'de' ? "Atomzeit-Resynchronisations-Ledger (Protokoll)" : "Atomic Resynchronization Ledger (Protocol)"}
            </span>
            <span className="text-[10px] text-[#5a6a8a]">{syncLogs.length} {lang === 'de' ? "Einträge" : "Entries"}</span>
          </div>

          <div className="bg-[#050810] border border-[#1a2540] rounded-lg overflow-x-auto text-[11px] font-mono">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[#1a2540] text-[#5a6a8a] bg-[#0a0f1e]/60">
                  <th className="py-2 px-3">ID</th>
                  <th className="py-2 px-3">{lang === 'de' ? "Atomzeitquelle" : "Atomic Source"}</th>
                  <th className="py-2 px-3">{lang === 'de' ? "Kausale Nennzeit (T_Nenn)" : "Causal Time (T_Nenn)"}</th>
                  <th className="py-2 px-3">{lang === 'de' ? "Offset Vorher" : "Offset Before"}</th>
                  <th className="py-2 px-3">{lang === 'de' ? "Offset Nachher" : "Offset After"}</th>
                  <th className="py-2 px-3">{lang === 'de' ? "Status" : "Status"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1a2540]/60">
                {syncLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#1a2540]/30 transition-colors">
                    <td className="py-2 px-3 text-[#00d4ff] font-bold">{log.id}</td>
                    <td className="py-2 px-3 text-[#c8d8f0] truncate max-w-[200px]">
                      {lang === 'de' ? log.sourceDe : log.sourceEn}
                    </td>
                    <td className="py-2 px-3 text-white font-bold">{log.nennTimestamp}</td>
                    <td className="py-2 px-3 text-[#f0c040]">+{log.offsetBeforeMs.toFixed(4)} ms</td>
                    <td className="py-2 px-3 text-[#00ff9d] font-bold">{log.offsetAfterMs.toFixed(4)} ms</td>
                    <td className="py-2 px-3">
                      <span className="px-2 py-0.5 text-[9px] bg-[#00ff9d]/10 text-[#00ff9d] border border-[#00ff9d]/30 rounded">
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Interactive Parameter Tuning Sliders */}
      <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Sliders className="w-5 h-5 text-[#f0c040]" />
          <h3 className="font-mono text-sm font-bold text-white">
            {lang === 'de' ? "Axiomatische Parameter-Kalibrierung" : "Axiomatic Parameter Calibration"}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Slider 1: t_bulk pressure */}
          <div>
            <div className="flex justify-between items-center text-xs font-mono mb-2">
              <span className="text-[#c8d8f0]">{lang === 'de' ? "Bulk-Druck t_bulk" : "Bulk Pressure t_bulk"}</span>
              <span className="text-[#00d4ff] font-bold">{axioms.t_bulk_pressure.toFixed(4)} mSdR</span>
            </div>
            <input
              type="range"
              min="1.0000"
              max="1.3000"
              step="0.0001"
              value={axioms.t_bulk_pressure}
              onChange={(e) => setAxioms(prev => ({ ...prev, t_bulk_pressure: parseFloat(e.target.value) }))}
              className="w-full accent-[#00d4ff] bg-[#050810] h-2 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-[#5a6a8a] mt-1">
              <span>1.0000</span>
              <span className="text-[#00ff9d]">1.1273 (Axiom)</span>
              <span>1.3000</span>
            </div>
          </div>

          {/* Slider 2: Flerovium Anchor */}
          <div>
            <div className="flex justify-between items-center text-xs font-mono mb-2">
              <span className="text-[#c8d8f0]">{lang === 'de' ? "Flerovium-Anker E_Fl" : "Flerovium Anchor E_Fl"}</span>
              <span className="text-[#f0c040] font-bold">{axioms.flerovium_anchor.toFixed(3)} MeV</span>
            </div>
            <input
              type="range"
              min="3.000"
              max="4.500"
              step="0.001"
              value={axioms.flerovium_anchor}
              onChange={(e) => setAxioms(prev => ({ ...prev, flerovium_anchor: parseFloat(e.target.value) }))}
              className="w-full accent-[#f0c040] bg-[#050810] h-2 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-[#5a6a8a] mt-1">
              <span>3.000 MeV</span>
              <span className="text-[#00ff9d]">3.773 MeV (Insel)</span>
              <span>4.500 MeV</span>
            </div>
          </div>

          {/* Slider 3: Bulk Frequency */}
          <div>
            <div className="flex justify-between items-center text-xs font-mono mb-2">
              <span className="text-[#c8d8f0]">{lang === 'de' ? "Bulk-Herzschlag Frequenz" : "Bulk Heartbeat Frequency"}</span>
              <span className="text-[#00ff9d] font-bold">{pulseFreq.toFixed(2)} Hz</span>
            </div>
            <input
              type="range"
              min="5.00"
              max="10.00"
              step="0.05"
              value={pulseFreq}
              onChange={(e) => setPulseFreq(parseFloat(e.target.value))}
              className="w-full accent-[#00ff9d] bg-[#050810] h-2 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-[#5a6a8a] mt-1">
              <span>5.00 Hz</span>
              <span className="text-[#00ff9d]">7.50 Hz (Resonanz)</span>
              <span>10.00 Hz</span>
            </div>
          </div>
        </div>
      </div>

      {/* MCMC Sampler Log Box */}
      <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#00d4ff]" />
            <h3 className="font-mono text-sm font-bold text-white">
              Cobaya MCMC Production Sampler Config (Sealed)
            </h3>
          </div>
          <span className="text-[11px] font-mono text-[#00ff9d]">
            Rminus1_stop: 0.0097 • 1,135,059,400 samples
          </span>
        </div>
        <pre className="bg-[#050810] border border-[#1a2540] p-4 rounded-lg font-mono text-xs text-[#00d4ff] overflow-x-auto">
{`sampler:
  mcmc:
    Rminus1_stop: 0.0097
    max_samples: 1135059400
    burn_in: 5000
    learn_proposal: true
    proposal_scale: 1.9
    drag: true
    oversample_power: 0.4
    checkpoint: 600
    thermodynamic_guard: active
    waste_heat_limit: 0.00127
    status: ARCHITECTURE_SATURATED`}
        </pre>
      </div>
    </div>
  );
};
