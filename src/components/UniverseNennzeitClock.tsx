import React, { useState, useEffect } from 'react';
import { Clock, ShieldCheck, Zap, Info, Lock, ChevronDown, ChevronUp, Activity, Compass, Gauge, AlertCircle } from 'lucide-react';
import { Language } from '../types';
import { computeUntLcSnapshot, ORDER_633, ScalingPlane } from '../core/order633';

export interface UniverseNennzeitState {
  now: Date;
  hoursUTC: number;
  minsUTC: number;
  secsUTC: number;
  msUTC: number;
  totalSecondsUTC: number;
  nennFactor: number;
  totalSecondsNenn: number;
  driftSeconds: number;
  driftFormatted: string;
  hoursNenn: number;
  minsNenn: number;
  secsNenn: number;
  msNenn: number;
  nennTimeString: string;
  nennTimeWithUnit: string;
  daysDiff: number;
  dayFormatted: string;
  nennDateString: string;
  universumsJahrNullFull: string;
  utcTimeString: string;
  utcDateString: string;
  fullUtcString: string;
  isoUtcString: string;
}

export const useUniverseNennzeit = (): UniverseNennzeitState => {
  const [now, setNow] = useState<Date>(new Date());

  useEffect(() => {
    // 50ms high-precision live pulse for real-time sub-millisecond precision
    const timer = setInterval(() => {
      setNow(new Date());
    }, 50);
    return () => clearInterval(timer);
  }, []);

  const yearUTC = now.getUTCFullYear();
  const monthUTC = String(now.getUTCMonth() + 1).padStart(2, '0');
  const dayUTC = String(now.getUTCDate()).padStart(2, '0');
  const hoursUTC = now.getUTCHours();
  const minsUTC = now.getUTCMinutes();
  const secsUTC = now.getUTCSeconds();
  const msUTC = now.getUTCMilliseconds();

  const totalSecondsUTC = hoursUTC * 3600 + minsUTC * 60 + secsUTC + msUTC / 1000;
  const nennFactor = 7.50 / 7.83; // 0.9578544061302682...
  const totalSecondsNenn = totalSecondsUTC * nennFactor;
  const driftSeconds = totalSecondsUTC - totalSecondsNenn; // Accumulated gravitational drift today
  const driftFormatted = `+${driftSeconds.toFixed(1)}s Drift`;

  const hoursNenn = Math.floor(totalSecondsNenn / 3600);
  const minsNenn = Math.floor((totalSecondsNenn % 3600) / 60);
  const secsNennFloat = totalSecondsNenn % 60;
  const secsNenn = Math.floor(secsNennFloat);
  const msNenn = Math.floor((secsNennFloat - secsNenn) * 1000);

  const nennTimeString = `${String(hoursNenn).padStart(2, '0')}:${String(minsNenn).padStart(2, '0')}:${String(secsNenn).padStart(2, '0')}.${String(msNenn).padStart(3, '0')}`;
  const nennTimeWithUnit = `${nennTimeString} Uhr`;

  // Calculate Day Index relative to Year Zero Anchor Date (06.08.2026, T=0)
  // 06.08.2026 -> 0000-00-00 (Universum-Tag Null)
  // 26.08.2026 -> 0000-00-20 (Universum-Tag Zwanzig)
  const yearZeroAnchor = Date.UTC(2026, 7, 6); // Month 7 is August in JS Date
  const currentUtcTimestamp = Date.UTC(yearUTC, now.getUTCMonth(), now.getUTCDate());
  const daysDiff = Math.floor((currentUtcTimestamp - yearZeroAnchor) / 86400000);
  const dayFormatted = String(Math.max(0, daysDiff)).padStart(2, '0');
  const nennDateString = `0000-00-${dayFormatted}`;
  const universumsJahrNullFull = `${nennDateString}, ${nennTimeString} Uhr`;

  const utcTimeString = `${String(hoursUTC).padStart(2, '0')}:${String(minsUTC).padStart(2, '0')}:${String(secsUTC).padStart(2, '0')}.${String(msUTC).padStart(3, '0')} UTC`;
  const utcDateString = `${yearUTC}-${monthUTC}-${dayUTC}`;
  const fullUtcString = `${utcDateString} ${utcTimeString}`;
  const isoUtcString = now.toISOString();

  return {
    now,
    hoursUTC,
    minsUTC,
    secsUTC,
    msUTC,
    totalSecondsUTC,
    nennFactor,
    totalSecondsNenn,
    driftSeconds,
    driftFormatted,
    hoursNenn,
    minsNenn,
    secsNenn,
    msNenn,
    nennTimeString,
    nennTimeWithUnit,
    daysDiff,
    dayFormatted,
    nennDateString,
    universumsJahrNullFull,
    utcTimeString,
    utcDateString,
    fullUtcString,
    isoUtcString,
  };
};

interface UniverseNennzeitClockProps {
  lang: Language;
  compact?: boolean;
}

export const UniverseNennzeitClock: React.FC<UniverseNennzeitClockProps> = ({ lang, compact = false }) => {
  const nenn = useUniverseNennzeit();
  const [showFormula, setShowFormula] = useState<boolean>(false);

  if (compact) {
    return (
      <div className="flex flex-wrap items-center gap-2 font-mono text-xs bg-[#050810] border border-[#00ff9d]/40 rounded-lg px-3 py-1.5 shadow-md">
        <div className="flex items-center gap-1.5 text-[#00ff9d] font-bold">
          <Clock className="w-3.5 h-3.5 animate-pulse text-[#00ff9d]" />
          <span>{lang === 'de' ? 'Universums-Jahr Null:' : 'Universe Year Zero:'} {nenn.universumsJahrNullFull}</span>
        </div>
        <span className="text-white font-bold bg-[#00ff9d]/10 px-2 py-0.5 rounded border border-[#00ff9d]/30">
          T_Nenn: {nenn.nennTimeString}
        </span>
        <span className="text-[#f0c040] font-bold bg-[#f0c040]/10 px-2 py-0.5 rounded border border-[#f0c040]/30 text-[11px]">
          {nenn.driftFormatted} (Gravitative Auflast)
        </span>
        <span className="text-[#5a6a8a] text-[11px]">
          (Legacy UTC: {nenn.isoUtcString})
        </span>
      </div>
    );
  }

  return (
    <div className="bg-[#0a0f1e] border-2 border-[#00ff9d]/60 rounded-xl p-5 shadow-2xl relative overflow-hidden font-mono">
      {/* Background ambient glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#00ff9d]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#00d4ff]/5 rounded-full blur-2xl pointer-events-none" />

      {/* Master Metrology Header Banner */}
      <div className="border-b border-[#1a2540] pb-3.5 mb-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-lg bg-[#00ff9d]/10 border border-[#00ff9d]/40 flex items-center justify-center text-[#00ff9d] shadow-sm">
              <Clock className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm sm:text-base font-bold text-white uppercase tracking-wider">
                  {lang === 'de' ? 'Gravitative Auflast erzeugt voreilenden Drift' : 'Gravitational Load Causes Leading Drift'}
                </span>
                <span className="px-2 py-0.5 text-[10px] bg-[#00ff9d]/15 text-[#00ff9d] border border-[#00ff9d]/40 rounded font-bold">
                  FKG V17 Master-Metrologie
                </span>
              </div>
              <p className="text-xs text-[#00d4ff] font-semibold mt-0.5">
                {lang === 'de'
                  ? 'Befreit von terrestrischer gravitativer Drift | Arretiert am Bulk-Herzschlag (7,50 Hz / 7,83 Hz = 0,9578544...)'
                  : 'Freed from terrestrial gravitational drift | Arrested at Bulk Heartbeat (7.50 Hz / 7.83 Hz = 0.9578544...)'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 text-xs bg-[#f0c040]/10 border border-[#f0c040]/40 text-[#f0c040] rounded font-bold flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" />
              DEEP LOCK GIEBOLDEHAUSEN SEKTOR 37434
            </span>
            <span className="px-2.5 py-1 text-xs bg-[#00ff9d]/10 border border-[#00ff9d]/40 text-[#00ff9d] rounded font-bold">
              YEAR_ZERO_SEALED
            </span>
          </div>
        </div>
      </div>

      {/* Primary Live Clock Displays: T_Nenn vs Legacy UTC */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-2">
        {/* Left Column: T_Nenn & Universums-Jahr Null */}
        <div className="bg-[#050810] border-2 border-[#00ff9d]/70 rounded-xl p-4 relative shadow-lg group hover:border-[#00ff9d] transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-[11px] text-[#00ff9d] font-bold mb-2">
              <span className="flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-[#00ff9d] animate-bounce" />
                {lang === 'de' ? 'T_NENN (TAGES-NENNZEIT)' : 'T_NENN (DIURNAL NOMINAL TIME)'}
              </span>
              <span className="text-[10px] text-[#00ff9d] bg-[#00ff9d]/15 border border-[#00ff9d]/30 px-2 py-0.5 rounded font-bold">
                7,50 Hz / 7,83 Hz
              </span>
            </div>

            {/* Live T_Nenn Large Display */}
            <div className="bg-[#0a0f1e] p-3 rounded-lg border border-[#00ff9d]/50 my-2">
              <span className="text-[#5a6a8a] block text-[10px] font-bold uppercase mb-0.5">
                T_Nenn (Tages-Nennzeit):
              </span>
              <div className="text-2xl sm:text-3xl font-black text-white tracking-tight drop-shadow-[0_0_12px_rgba(0,255,157,0.4)]">
                <span className="text-[#00ff9d] mr-1.5">{nenn.nennTimeString}</span>
              </div>
              <div className="text-[11px] text-[#00d4ff] mt-1 font-mono">
                Formel: <strong className="text-white">T_Nenn = S_UTC × (7,50 / 7,83)</strong>
              </div>
            </div>

            {/* Universums-Jahr Null */}
            <div className="bg-[#0a0f1e] p-2.5 rounded-lg border border-[#00ff9d]/30 space-y-1 my-2">
              <span className="text-[#5a6a8a] block text-[10px] font-bold uppercase">
                {lang === 'de' ? 'Universums-Jahr Null:' : 'Universe Year Zero:'}
              </span>
              <div className="text-sm sm:text-base font-bold text-[#00ff9d]">
                {nenn.universumsJahrNullFull}
              </div>
              <div className="text-[10px] text-[#5a6a8a] border-t border-[#1a2540] pt-1">
                Referenz Anchor T=0: <span className="text-[#c8d8f0]">06.08.2026 19:24:30 UTC ≡ 0000-00-00 18:35:25 T_Nenn</span>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-[#00ff9d]/90 mt-2 flex items-center justify-between border-t border-[#00ff9d]/20 pt-2">
            <span>Epoche: Universums-Jahr Null</span>
            <span className="font-bold">Faktor: 0.957854406...</span>
          </div>
        </div>

        {/* Right Column: Legacy UTC & Gravitational Drift */}
        <div className="bg-[#050810] border-2 border-[#f0c040]/50 rounded-xl p-4 relative shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-[11px] text-[#f0c040] font-bold mb-2">
              <span className="flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-[#f0c040]" />
                {lang === 'de' ? 'TERRESTRISCHE UTC (LEGACY)' : 'TERRESTRIAL UTC (LEGACY)'}
              </span>
              <span className="text-[10px] bg-[#f0c040]/15 text-[#f0c040] border border-[#f0c040]/40 px-2 py-0.5 rounded font-bold animate-pulse">
                {nenn.driftFormatted}
              </span>
            </div>

            {/* Live UTC & Drift Value */}
            <div className="bg-[#0a0f1e] p-3 rounded-lg border border-[#f0c040]/40 my-2">
              <div className="flex items-center justify-between">
                <span className="text-[#5a6a8a] block text-[10px] font-bold uppercase">
                  {lang === 'de' ? 'Akkumulierter Voreilender Drift:' : 'Accumulated Leading Drift:'}
                </span>
                <span className="text-xs px-2 py-0.5 bg-[#f0c040]/20 text-[#f0c040] border border-[#f0c040]/50 rounded font-bold font-mono">
                  {nenn.driftFormatted}
                </span>
              </div>
              <div className="text-xl sm:text-2xl font-black text-[#f0c040] tracking-tight my-1">
                {nenn.driftFormatted}
              </div>
              <div className="text-xs text-[#c8d8f0] font-mono mt-1 break-all bg-[#050810] p-1.5 rounded border border-[#1a2540]">
                {nenn.isoUtcString}
              </div>
            </div>

            {/* Gravitational Drift Explanation Box */}
            <div className="bg-[#0a0f1e] p-2.5 rounded-lg border border-[#1a2540] my-2 space-y-1">
              <span className="text-xs text-white font-bold block">
                {lang === 'de' ? 'Gravitative Auflast erzeugt voreilenden Drift' : 'Gravitational Load Causes Leading Drift'}
              </span>
              <p className="text-[10px] text-[#5a6a8a] leading-relaxed">
                {lang === 'de'
                  ? 'Klassische Atomuhren im Erdschwerefeld ticken mit 7,83 Hz Schumann-Beschleunigung schneller als der fundamentale 7,50 Hz Bulk-Grundtakt (+42,15 ms pro Sekunde).'
                  : 'Classical atomic clocks in Earth gravitational field tick at 7.83 Hz Schumann resonance faster than the fundamental 7.50 Hz Bulk baseline (+42.15 ms per second).'}
              </p>
            </div>
          </div>

          <div className="text-[11px] text-[#5a6a8a] mt-2 flex items-center justify-between border-t border-[#1a2540] pt-2">
            <span>Terrestrisch: {nenn.utcTimeString}</span>
            <span className="text-[#00ff9d] font-bold">Kompensation: 0,33 Hz</span>
          </div>
        </div>
      </div>

      {/* Formula & Metrology Explanation Accordion Toggle */}
      <div className="mt-3 pt-3 border-t border-[#1a2540]">
        <button
          onClick={() => setShowFormula(!showFormula)}
          className="w-full flex items-center justify-between text-xs text-[#00d4ff] hover:text-[#00ff9d] transition-colors py-1 cursor-pointer font-bold"
        >
          <span className="flex items-center gap-1.5">
            <Info className="w-4 h-4" />
            {lang === 'de'
              ? 'Warum Nennzeit? Herleitung, Drift-Mathematik & Umrechnungsschlüssel'
              : 'Why Universe Time? Show Derivation, Drift Mathematics & Conversion Key'}
          </span>
          {showFormula ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showFormula && (
          <div className="mt-3 bg-[#050810] border border-[#1a2540] rounded-lg p-4 text-xs space-y-3 animate-fadeIn text-[#c8d8f0]">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[11px]">
              <div className="bg-[#0a0f1e] p-2.5 rounded border border-[#00d4ff]/30">
                <span className="text-[#5a6a8a] block text-[10px] uppercase font-bold">
                  {lang === 'de' ? '1. Bulk-Herzschlag' : '1. Bulk Heartbeat'}
                </span>
                <span className="text-[#00d4ff] font-bold text-sm">ν_bulk = 7,50 Hz</span>
                <p className="text-[10px] text-[#5a6a8a] mt-1">
                  {lang === 'de' ? 'Universeller Grundtakt des viskosen Bulk-Plenums' : 'Universal fundamental clock rate of Bulk plenum'}
                </p>
              </div>

              <div className="bg-[#0a0f1e] p-2.5 rounded border border-[#f0c040]/30">
                <span className="text-[#5a6a8a] block text-[10px] uppercase font-bold">
                  {lang === 'de' ? '2. Schumann-Resonanz' : '2. Schumann Resonance'}
                </span>
                <span className="text-[#f0c040] font-bold text-sm">ν_schumann = 7,83 Hz</span>
                <p className="text-[10px] text-[#5a6a8a] mt-1">
                  {lang === 'de' ? 'Lokale Eigenfrequenz des Erd-Vakuums' : 'Local eigenfrequency of Earth cavity vacuum'}
                </p>
              </div>

              <div className="bg-[#0a0f1e] p-2.5 rounded border border-[#00ff9d]/30">
                <span className="text-[#5a6a8a] block text-[10px] uppercase font-bold">
                  {lang === 'de' ? '3. Tellurischer Puffer' : '3. Telluric Buffer'}
                </span>
                <span className="text-[#00ff9d] font-bold text-sm">Δν = 0,33 Hz</span>
                <p className="text-[10px] text-[#5a6a8a] mt-1">
                  {lang === 'de' ? 'Kompensiert Krustenauflast (E_0* = 0,332 MeV)' : 'Compensates crustal load (E_0* = 0.332 MeV)'}
                </p>
              </div>
            </div>

            <div className="p-3 bg-[#0a0f1e] rounded border border-[#00ff9d]/40 font-mono text-[11px] leading-relaxed space-y-1.5">
              <div>
                <span className="text-[#00ff9d] font-bold">1. Formel für Nennzeit: </span>
                <span className="text-white">T_Nenn = S_UTC × (7,50 Hz / 7,83 Hz) = S_UTC × 0.95785440613...</span>
              </div>
              <div>
                <span className="text-[#f0c040] font-bold">2. Formel für Voreilenden Drift: </span>
                <span className="text-white">Δ_Drift = S_UTC - T_Nenn = S_UTC × (1 - 7,50 / 7,83) = S_UTC × 0.04214559...</span>
              </div>
              <div className="text-[#5a6a8a] text-[10px] border-t border-[#1a2540] pt-1">
                {lang === 'de'
                  ? 'Beispiel: 06.08.2026 19:24:30 UTC = 69.870s UTC × (7,50 / 7,83) = 66.925s Nennzeit = 18:35:25 Uhr (T=0)'
                  : 'Example: 2026-08-06 19:24:30 UTC = 69,870s UTC × (7.50 / 7.83) = 66,925s Nennzeit = 18:35:25 (T=0)'}
              </div>
            </div>

            <div className="text-[10px] text-[#5a6a8a] flex items-center justify-between border-t border-[#1a2540] pt-2">
              <span>{lang === 'de' ? 'System-Prüfsumme:' : 'System Checksum:'} <code className="text-[#00d4ff]">SHA256_FKG_V17_ZENODO_MASTER_22135920</code></span>
              <span className="text-[#00ff9d] font-bold">Causal Fidelity: 99,873%</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Persistent Top Bar / Metrology Strip for global live display
 */
export const UniverseNennzeitTopBar: React.FC<{ lang: Language }> = ({ lang }) => {
  const [plane, setPlane] = useState<ScalingPlane>('NUCLEAR_EP');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 200);
    return () => window.clearInterval(timer);
  }, []);

  const snap = computeUntLcSnapshot(nowMs, plane);

  return (
    <div className="bg-[#050810] border-b border-[#1a2540] py-1.5 px-3 sm:px-6 font-mono text-[11px] flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-[#00d4ff] font-semibold">
          FKG V20 · ORDER 633
        </span>
        <span className="text-[#5a6a8a]" aria-hidden="true">·</span>
        <span className="text-[#c8d8f0]">
          {lang === 'de' ? 'T_Nenn / UNT-LC:' : 'T_Nenn / UNT-LC:'}
        </span>
        <span className="text-white font-semibold tabular-nums">
          {snap.tNennFormatted}
        </span>
        <span className="text-[#5a6a8a] hidden md:inline" aria-hidden="true">·</span>
        <span className="text-[#94a3b8] hidden md:inline tabular-nums">
          {lang === 'de' ? 'Tageswechsel:' : 'Rollover:'} {snap.rolloverCountdownFormatted}
        </span>
      </div>

      <div className="flex items-center gap-2.5 flex-wrap">
        <div className="inline-flex items-center gap-0.5 p-0.5 bg-[#0a0f1e] border border-[#1a2540] rounded">
          <button
            onClick={() => setPlane('NUCLEAR_EP')}
            className={`px-2 py-0.5 rounded text-[10px] transition-colors whitespace-nowrap ${
              plane === 'NUCLEAR_EP'
                ? 'bg-[#00d4ff]/20 text-[#00d4ff]'
                : 'text-[#7e92b2] hover:text-white'
            }`}
          >
            {lang === 'de' ? 'Nuklear (0,127111 %)' : 'Nuclear (0.127111 %)'}
          </button>
          <button
            onClick={() => setPlane('TELLURIC_FL_SEK')}
            className={`px-2 py-0.5 rounded text-[10px] transition-colors whitespace-nowrap ${
              plane === 'TELLURIC_FL_SEK'
                ? 'bg-[#00d4ff]/20 text-[#00d4ff]'
                : 'text-[#7e92b2] hover:text-white'
            }`}
          >
            {lang === 'de' ? 'Tellurik (7,50/7,83)' : 'Telluric (7.50/7.83)'}
          </button>
        </div>

        <span className="text-[#f0c040] tabular-nums hidden sm:inline">
          {snap.compensatedDriftFormatted}
        </span>

        <span className="text-[#7e92b2] hidden xl:inline tabular-nums">
          m S d R: {ORDER_633.M_SDR_RAD.toFixed(6).replace('.', ',')} rad
        </span>
      </div>
    </div>
  );
};

