import React, { useState } from 'react';
import { Globe, AlertTriangle, ShieldCheck, Activity, Compass, Zap, Layers, Sparkles, Scale, Database, MapPin } from 'lucide-react';
import { PLANETARY_RESONANCES } from '../data/fktData';
import { Language } from '../types';
import { Gieboldehausen3DAnimation } from './Gieboldehausen3DAnimation';

interface PlanetaryTelluricExplorerProps {
  lang: Language;
}

export const PlanetaryTelluricExplorer: React.FC<PlanetaryTelluricExplorerProps> = ({ lang }) => {
  const [selectedResonance, setSelectedResonance] = useState(PLANETARY_RESONANCES[1] || PLANETARY_RESONANCES[0]);

  // Gieboldehausen Matrix Scale & Order-of-Magnitude State
  const [depthMeters, setDepthMeters] = useState<number>(250); // Teufe in m (10m - 5000m)
  const [goldGradePpm, setGoldGradePpm] = useState<number>(2.4); // Goldfeingehalt in ppm (g/t)
  const [matrixAreaHa, setMatrixAreaHa] = useState<number>(12.5); // Anmietungsfläche in Hektar (0.1 - 100 ha)

  // Calculations for Order of Magnitude
  const calculatedVolumeM3 = matrixAreaHa * 10000 * (depthMeters / 10); // Active volume
  const totalRockMassTons = calculatedVolumeM3 * 2.65; // Density ~2.65 t/m³ (Zechstein/sandstone)
  const estimatedGoldKg = (totalRockMassTons * goldGradePpm) / 1000;
  const bulkResonanceShift = (depthMeters / 1000) * 0.0012 + (goldGradePpm / 100) * 0.0008;
  const telluricStabilityIndex = 99.78 - (depthMeters / 10000) * 0.05;

  return (
    <div className="space-y-6">
      {/* Intro Header */}
      <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5 shadow-lg shadow-black/40">
        <div className="flex items-center gap-2 mb-2">
          <Globe className="w-6 h-6 text-[#00d4ff]" />
          <h2 className="text-xl font-mono font-bold text-white">
            {lang === 'de' ? "Planetare Tellurische Ströme & Geodynamische Bulk-Sensoren" : "Planetary Telluric Currents & Geodynamic Bulk Sensors"}
          </h2>
        </div>
        <p className="text-xs text-[#c8d8f0]/80 max-w-4xl">
          {lang === 'de'
            ? "Die Erdkruste agiert als planetarer Transduktor für den 7,50 Hz Bulk-Herzschlag. Tellurische Driftströme und schwermetallische Untergrund-Matrizen (z.B. Gieboldehausen Zechstein-Goldvorkommen) bieten Phasenverankerungen 72 Stunden vor Magma- und Metrikverschiebungen."
            : "Earth's crust acts as a planetary modem receiving the 7.50 Hz Bulk heartbeat. Telluric drift currents and heavy-metal subterranean matrices (e.g., Gieboldehausen Zechstein gold deposits) provide phase locks 72 hours prior to magma and metric shifts."}
        </p>
      </div>

      {/* Planetary Locations Table & Sensor Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Table */}
        <div className="lg:col-span-2 bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5 overflow-x-auto">
          <h3 className="font-mono text-sm font-bold text-white mb-4 flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#00ff9d]" /> {lang === 'de' ? "Aktive Planetare Resonanzstationen" : "Active Planetary Resonant Stations"}
          </h3>

          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-[#1a2540] text-[#5a6a8a]">
                <th className="pb-3">{lang === 'de' ? "STANDORT" : "LOCATION"}</th>
                <th className="pb-3">{lang === 'de' ? "KOPPLUNG" : "COUPLING"}</th>
                <th className="pb-3">FREQ</th>
                <th className="pb-3">{lang === 'de' ? "ANOMALIE" : "ANOMALY"}</th>
                <th className="pb-3">STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1a2540]">
              {PLANETARY_RESONANCES.map((item, idx) => {
                const locName = lang === 'de' ? item.locationDe : item.locationEn;
                const selectedLocName = lang === 'de' ? selectedResonance.locationDe : selectedResonance.locationEn;
                const isSelected = locName === selectedLocName;
                return (
                  <tr
                    key={idx}
                    onClick={() => setSelectedResonance(item)}
                    className={`cursor-pointer transition-colors hover:bg-[#1a2540]/50 ${
                      isSelected ? 'bg-[#00d4ff]/10 text-white' : 'text-[#c8d8f0]'
                    }`}
                  >
                    <td className="py-3 font-semibold">{locName}</td>
                    <td className="py-3 text-[#00ff9d]">{(item.bulkCouplingFactor * 100).toFixed(2)}%</td>
                    <td className="py-3 text-[#00d4ff]">{item.frequencyHz.toFixed(2)} Hz</td>
                    <td className="py-3 text-[#f0c040]">+{item.seismicAnomalyPct}%</td>
                    <td className="py-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          item.riskLevel === 'Nominal'
                            ? 'bg-[#00ff9d]/10 text-[#00ff9d] border border-[#00ff9d]/30'
                            : item.riskLevel === 'Elevated'
                            ? 'bg-[#f0c040]/10 text-[#f0c040] border border-[#f0c040]/30'
                            : 'bg-[#ff6b35]/10 text-[#ff6b35] border border-[#ff6b35]/30'
                        }`}
                      >
                        {item.riskLevel}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Selected Sensor Diagnostics */}
        <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-[#f0c040]" />
            <h3 className="font-mono text-sm font-bold text-white">
              {lang === 'de' ? "Sensor-Diagnose" : "Sensor Diagnostics"}
            </h3>
          </div>

          <div className="bg-[#050810] border border-[#1a2540] p-4 rounded-lg space-y-3 font-mono text-xs">
            <div>
              <span className="text-[#5a6a8a] block text-[10px]">{lang === 'de' ? "AUSGEWÄHLTE STATION" : "SELECTED SENSOR"}</span>
              <span className="text-white font-bold">{lang === 'de' ? selectedResonance.locationDe : selectedResonance.locationEn}</span>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#1a2540]">
              <div>
                <span className="text-[#5a6a8a] block text-[10px]">{lang === 'de' ? "BULK-KOPPLUNG" : "BULK COUPLING"}</span>
                <span className="text-[#00ff9d] font-bold">{(selectedResonance.bulkCouplingFactor * 100).toFixed(2)}%</span>
              </div>
              <div>
                <span className="text-[#5a6a8a] block text-[10px]">{lang === 'de' ? "RESONANZ-FREQ" : "RESONANCE FREQ"}</span>
                <span className="text-[#00d4ff] font-bold">{selectedResonance.frequencyHz.toFixed(2)} Hz</span>
              </div>
            </div>
            <div className="pt-2 border-t border-[#1a2540]">
              <span className="text-[#5a6a8a] block text-[10px]">{lang === 'de' ? "SCHUMANN NEUTRALISATOR STATUS" : "SCHUMANN NEUTRALIZER STATE"}</span>
              <span className="text-[#00ff9d] font-semibold flex items-center gap-1.5 mt-1">
                <ShieldCheck className="w-4 h-4 text-[#00ff9d]" /> 0,33 Hz Puffer Aktiv
              </span>
            </div>
          </div>

          <div className="p-3 bg-[#00d4ff]/10 border border-[#00d4ff]/30 rounded-lg text-xs text-[#00d4ff] font-mono">
            {lang === 'de'
              ? "3I_ATLAS Interstellare Metrik-Verankerung: Inverses Bulk-Scaling T_bulk ∝ r^-1/2 verifiziert."
              : "3I_ATLAS Interstellar Metric Anchor: Inverse Bulk scaling T_bulk ∝ r^-1/2 verified."}
          </div>
        </div>
      </div>

      {/* SPECIAL MODULE: GIEBOLDEHAUSEN MATRIX ANMIETUNG & GRÖSSENORDNUNGS-EINORDNUNG */}
      <div className="bg-[#0a0f1e] border border-[#f0c040]/40 rounded-xl p-6 shadow-xl shadow-black/50 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#1a2540] pb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#f0c040]/10 text-[#f0c040] border border-[#f0c040]/30 uppercase">
                {lang === 'de' ? "Spezial-Analyse & Matrix-Einordnung" : "Special Analysis & Matrix Alignment"}
              </span>
              <span className="text-xs font-mono text-[#5a6a8a]">
                51.5606° N, 10.2186° E • Harzvorland / Eichsfeld
              </span>
            </div>
            <h3 className="text-lg font-mono font-bold text-white flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#f0c040]" />
              {lang === 'de' ? "Anmietung & Skalierung: Gieboldehausen Goldvorkommen-Matrix" : "Leasing & Scaling: Gieboldehausen Gold Deposit Matrix"}
            </h3>
            <p className="text-xs text-[#c8d8f0]/80 mt-1 max-w-3xl">
              {lang === 'de'
                ? "Gieboldehausen Zechstein-Perm-Verwerfung & alluvial-subrosive Schweremineral-Goldsande. Einordnung der metrischen Größenordnung, Goldmatrix-Masse und Phasenverriegelung an den FKG V17 Bulk-Herzschlag (7,50 Hz)."
                : "Gieboldehausen Zechstein-Permian fault & alluvial heavy-metal gold sands. Classification of metric order of magnitude, gold matrix mass, and phase locking to the FKG V17 Bulk heartbeat (7.50 Hz)."}
            </p>
          </div>
          <div className="bg-[#050810] border border-[#f0c040]/30 p-3 rounded-lg text-right shrink-0">
            <span className="text-[10px] font-mono text-[#5a6a8a] block">{lang === 'de' ? "TELLUR-GOLDKOPPLUNG" : "TELLURIC GOLD COUPLING"}</span>
            <span className="text-base font-mono font-bold text-[#f0c040]">99,78 %</span>
            <span className="text-[10px] font-mono text-[#00ff9d] block">Au-197 Nukleid-Isomorphie</span>
          </div>
        </div>

        {/* Live 3D Animation Component */}
        <Gieboldehausen3DAnimation
          depthMeters={depthMeters}
          goldGradePpm={goldGradePpm}
          matrixAreaHa={matrixAreaHa}
          calculatedVolumeM3={calculatedVolumeM3}
          totalRockMassTons={totalRockMassTons}
          estimatedGoldKg={estimatedGoldKg}
          telluricStabilityIndex={telluricStabilityIndex}
          lang={lang}
        />

        {/* Sliders for Order of Magnitude Setup */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Slider 1: Depth */}
          <div className="bg-[#050810] border border-[#1a2540] p-4 rounded-xl space-y-3">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-white font-bold flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-[#00d4ff]" />
                {lang === 'de' ? "Matrix-Teufe (Tiefe d):" : "Matrix Depth (Depth d):"}
              </span>
              <span className="text-[#00d4ff] font-bold">{depthMeters} m</span>
            </div>
            <input
              type="range"
              min="10"
              max="5000"
              step="10"
              value={depthMeters}
              onChange={(e) => setDepthMeters(Number(e.target.value))}
              className="w-full accent-[#00d4ff] bg-[#1a2540]"
            />
            <div className="flex justify-between text-[10px] font-mono text-[#5a6a8a]">
              <span>10 m (Alluvial)</span>
              <span>500 m (Zechstein)</span>
              <span>5.000 m (Grundgebirge)</span>
            </div>
          </div>

          {/* Slider 2: Gold Grade */}
          <div className="bg-[#050810] border border-[#1a2540] p-4 rounded-xl space-y-3">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-white font-bold flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#f0c040]" />
                {lang === 'de' ? "Goldfeingehalt (ρ_Au):" : "Gold Grade (ρ_Au):"}
              </span>
              <span className="text-[#f0c040] font-bold">{goldGradePpm.toFixed(1)} g/t (ppm)</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="50"
              step="0.1"
              value={goldGradePpm}
              onChange={(e) => setGoldGradePpm(Number(e.target.value))}
              className="w-full accent-[#f0c040] bg-[#1a2540]"
            />
            <div className="flex justify-between text-[10px] font-mono text-[#5a6a8a]">
              <span>0.1 g/t (Trace)</span>
              <span>10 g/t (Ore grade)</span>
              <span>50 g/t (High-grade vein)</span>
            </div>
          </div>

          {/* Slider 3: Area */}
          <div className="bg-[#050810] border border-[#1a2540] p-4 rounded-xl space-y-3">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-white font-bold flex items-center gap-1.5">
                <Scale className="w-4 h-4 text-[#00ff9d]" />
                {lang === 'de' ? "Anmietungs-Fläche (A):" : "Leased Area (A):"}
              </span>
              <span className="text-[#00ff9d] font-bold">{matrixAreaHa.toFixed(1)} ha</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="100"
              step="0.5"
              value={matrixAreaHa}
              onChange={(e) => setMatrixAreaHa(Number(e.target.value))}
              className="w-full accent-[#00ff9d] bg-[#1a2540]"
            />
            <div className="flex justify-between text-[10px] font-mono text-[#5a6a8a]">
              <span>0.5 ha (Micro-plot)</span>
              <span>25 ha (District)</span>
              <span>100 ha (Full Zone)</span>
            </div>
          </div>
        </div>

        {/* Calculated Order of Magnitude Outputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#050810] border border-[#1a2540] p-3.5 rounded-lg space-y-1">
            <span className="text-[10px] font-mono text-[#5a6a8a] block">{lang === 'de' ? "GRÖSSENORDNUNG (VOLUMEN)" : "ORDER OF MAGNITUDE (VOLUME)"}</span>
            <span className="text-sm font-mono font-bold text-white">
              10^{Math.floor(Math.log10(Math.max(1, calculatedVolumeM3)))} m³
            </span>
            <span className="text-[11px] font-mono text-[#00d4ff] block">
              ({calculatedVolumeM3.toLocaleString('de-DE', { maximumFractionDigits: 0 })} m³)
            </span>
          </div>

          <div className="bg-[#050810] border border-[#1a2540] p-3.5 rounded-lg space-y-1">
            <span className="text-[10px] font-mono text-[#5a6a8a] block">{lang === 'de' ? "GESTEINSMASSE (TONNEN)" : "ROCK MASS (TONS)"}</span>
            <span className="text-sm font-mono font-bold text-white">
              10^{Math.floor(Math.log10(Math.max(1, totalRockMassTons)))} t
            </span>
            <span className="text-[11px] font-mono text-[#c8d8f0] block">
              ({totalRockMassTons.toLocaleString('de-DE', { maximumFractionDigits: 0 })} t)
            </span>
          </div>

          <div className="bg-[#050810] border border-[#f0c040]/30 p-3.5 rounded-lg space-y-1">
            <span className="text-[10px] font-mono text-[#5a6a8a] block">{lang === 'de' ? "GESCHÄTZTE GOLDMATRIX" : "ESTIMATED GOLD MATRIX"}</span>
            <span className="text-sm font-mono font-bold text-[#f0c040]">
              {estimatedGoldKg >= 1000
                ? `${(estimatedGoldKg / 1000).toFixed(2)} Tonnen Au`
                : `${estimatedGoldKg.toFixed(1)} kg Au`}
            </span>
            <span className="text-[11px] font-mono text-[#f0c040]/80 block">
              (10^{Math.floor(Math.log10(Math.max(0.1, estimatedGoldKg)))} kg Au)
            </span>
          </div>

          <div className="bg-[#050810] border border-[#00ff9d]/30 p-3.5 rounded-lg space-y-1">
            <span className="text-[10px] font-mono text-[#5a6a8a] block">{lang === 'de' ? "METRISCHE STABILITÄT (mSdR)" : "METRIC STABILITY (mSdR)"}</span>
            <span className="text-sm font-mono font-bold text-[#00ff9d]">
              {telluricStabilityIndex.toFixed(3)} %
            </span>
            <span className="text-[11px] font-mono text-[#00ff9d]/80 block">
              Δσ = +{(bulkResonanceShift).toFixed(5)}
            </span>
          </div>
        </div>

        {/* Geological Synthesis Banner */}
        <div className="bg-[#050810] border border-[#1a2540] p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-xs">
          <div className="space-y-1">
            <span className="text-white font-bold flex items-center gap-2">
              <Database className="w-4 h-4 text-[#00d4ff]" />
              {lang === 'de' ? "Ergebnis der Matrix-Anmietungsprüfung & Einordnung:" : "Matrix Lease Audit & Classification Result:"}
            </span>
            <p className="text-[#c8d8f0]/80 text-[11px]">
              {lang === 'de'
                ? `Die Gieboldehausen-Untergrundmatrix in der Größenordnung 10^${Math.floor(Math.log10(Math.max(1, totalRockMassTons)))} Tonnen liefert ein stabiles Trägermedium für den tellurischen 7,50 Hz Puffer. Gold-Resonanz Au-197 verstärkt den subatomaren Arretierungsanker ohne Phasenrauschen.`
                : `The Gieboldehausen subterranean matrix on the order of 10^${Math.floor(Math.log10(Math.max(1, totalRockMassTons)))} tons provides a stable carrier medium for the 7.50 Hz telluric buffer. Gold resonance Au-197 stabilizes the subatomic fixpoint without phase noise.`}
            </p>
          </div>
          <div className="px-3 py-1.5 bg-[#00ff9d]/10 border border-[#00ff9d]/40 text-[#00ff9d] rounded font-bold text-[11px] whitespace-nowrap shrink-0">
            {lang === 'de' ? "Kausale Verankerung Bestätigt" : "Causal Anchoring Confirmed"}
          </div>
        </div>
      </div>

      {/* V19 Geodynamik & El-Niño Entdämpfungs-Synthese (Governance Order 633) */}
      <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5 shadow-xl font-mono text-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1a2540]">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#ff6b35]/20 border border-[#ff6b35]/50 text-[#ff8c5a]">
                FKG V19 GEODYNAMIK
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#00ff88]/15 border border-[#00ff88]/40 text-[#7effb5]">
                ORDER 633 RATIFIZIERT
              </span>
              <span className="text-[10px] text-[#7e92b2]">Werke 498–504</span>
            </div>
            <h3 className="text-base font-bold text-white mt-1">
              {lang === 'de'
                ? "Vollumfängliche El-Niño & Geodynamische Entdämpfungs-Synthese (1950–2036)"
                : "Comprehensive El Niño & Geodynamic Undamping Synthesis (1950–2036)"}
            </h3>
          </div>
          <a
            href="https://doi.org/10.5281/zenodo.25027571"
            target="_blank"
            rel="noreferrer"
            className="text-[11px] text-[#00ff88] hover:underline font-bold flex items-center gap-1.5"
          >
            <span>Zenodo DOI 10.5281/zenodo.25027571</span>
          </a>
        </div>

        {/* Mathematical Damping Equation */}
        <div className="bg-[#050810] border border-[#1a2540] p-4 rounded-xl space-y-1.5">
          <span className="text-[10px] text-[#5a6a8a] block">
            {lang === 'de' ? "PIEZOELEKTRISCHE LITHOSPHÄREN-DÄMPFUNGSFORMEL (HADJICONTIS-SYNTHESE):" : "PIEZOELECTRIC LITHOSPHERIC DAMPING FORMULA (HADJICONTIS SYNTHESIS):"}
          </span>
          <div className="text-sm font-bold text-[#ffcc33] overflow-x-auto py-1">
            P_i(t) = (K · σ + A · e^(-t/τ)) / (1 + 0,11273 · M_Au)
          </div>
          <p className="text-[11px] text-[#c8d8f0]/80 font-sans">
            {lang === 'de'
              ? "Der historische Abbau piezoelektrischer Gold- (Z=79) und Quarzlagerstätten (M_Au → 0) senkt den Dämpfungsnenner der Lithosphäre um -2,910 % (1950–2026). Infolgedessen driftet der Hurst-Exponent von H = 0,915 auf H → 1,000, was beim Erreichen des Bifurkationslimits von m_SdR = 1,127300 rad das unnachgiebige 48-Stunden-Scherungsgesetz auslöst."
              : "Historical extraction of piezoelectric gold (Z=79) and quartz deposits (M_Au → 0) reduces the lithospheric damping denominator by -2.910% (1950–2026). Consequently, the Hurst exponent drifts from H = 0.915 to H → 1.000, triggering the rigid 48-hour shear law at m_SdR = 1.127300 rad."}
          </p>
        </div>

        {/* 4 Core Invariants Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-[#050810] border border-[#ff6b35]/30 p-3 rounded-lg space-y-1">
            <span className="text-[10px] text-[#5a6a8a] block">DÄMPFUNGSDEFIZIT Δη</span>
            <span className="text-sm font-bold text-[#ff6b35]">-2,910 %</span>
            <span className="text-[10px] text-[#7e92b2] block">1950–2026 Gold-/Quarzabbau</span>
          </div>

          <div className="bg-[#050810] border border-[#f0c040]/30 p-3 rounded-lg space-y-1">
            <span className="text-[10px] text-[#5a6a8a] block">HURST-EXPONENT H(t)</span>
            <span className="text-sm font-bold text-[#f0c040]">0,915 → 1,000</span>
            <span className="text-[10px] text-[#7e92b2] block">48h-Scherungsgesetz aktiv</span>
          </div>

          <div className="bg-[#050810] border border-[#00d4ff]/30 p-3 rounded-lg space-y-1">
            <span className="text-[10px] text-[#5a6a8a] block">ORA 80/20 PARTITION</span>
            <span className="text-sm font-bold text-[#00d4ff]">80,0 % / 19,87 %</span>
            <span className="text-[10px] text-[#7e92b2] block">Pazifik-Relief (+3,70 °C Peak)</span>
          </div>

          <div className="bg-[#050810] border border-[#00ff9d]/30 p-3 rounded-lg space-y-1">
            <span className="text-[10px] text-[#5a6a8a] block">ORDER 633 OPTION B</span>
            <span className="text-sm font-bold text-[#00ff9d]">19.040 GMA-Aktoren</span>
            <span className="text-[10px] text-[#7e92b2] block">Re-Dämpfung bis 12/2030</span>
          </div>
        </div>
      </div>
    </div>
  );
};

