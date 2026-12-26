import React, { useState } from 'react';
import { 
  Shield, CheckCircle2, Cpu, Database, FileText, Globe, Layers, Sparkles, 
  Zap, Flame, Scale, ArrowRight, BarChart2, Radio, ShieldCheck, 
  ExternalLink, Info, Copy, Check
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { Language } from '../types';
import { 
  FKG_LAB_BREAKTHROUGHS, 
  TOTAL_INCORPORATED_WORKS, 
  FKG_WORK_SECTIONS, 
  BIF_PRECIPITATION_VALVES, 
  GEOID_UNDULATION_ANOMALIES,
  RATIFIED_11X_LIVING_LABS
} from '../data/fkgLabData';
import { ZENODO_V19_GESAMTWERK_DOI, ZENODO_V19_GESAMTWERK_URL, FKG_V19_GESAMTWERK_SHA256, FKG_V19_GESAMTWERK_STATUS_STRING } from '../data/fktData';

interface FkgLabModuleProps {
  lang: Language;
}

export const FkgLabModule: React.FC<FkgLabModuleProps> = ({ lang }) => {
  const [selectedBreakthroughId, setSelectedBreakthroughId] = useState<string>(FKG_LAB_BREAKTHROUGHS[0].id);
  const [harzDistance, setHarzDistance] = useState<number>(20); // 0 to 40 km
  const [thoriumTempK, setThoriumTempK] = useState<number>(196); // 100 to 300 K
  const [copiedUrkunde, setCopiedUrkunde] = useState<boolean>(false);

  const activeItem = FKG_LAB_BREAKTHROUGHS.find(b => b.id === selectedBreakthroughId) || FKG_LAB_BREAKTHROUGHS[0];

  // Chi2 comparison chart data
  const chi2ComparisonData = [
    { name: 'FKG V19', chi2: 1024.3, dof: 1042, color: '#00ff9d', label: 'FKG V19 (chi² = 1024.3)' },
    { name: 'Lambda-CDM', chi2: 5412.8, dof: 1026, color: '#ff6b35', label: 'Λ-CDM (chi² = 5412.8)' }
  ];

  // Harz damping simulation curve
  const alphaC = 0.135; // km^-1
  const harzCurveData = Array.from({ length: 41 }, (_, km) => {
    const attenuationFraction = Math.exp(-alphaC * km);
    const dampingPct = (1 - attenuationFraction) * 100;
    const dbValue = -alphaC * km * 8.686; // approx dB
    const mSdRLocal = 1.0150 + (1.1273 - 1.0150) * (km / 40);
    return {
      km,
      dampingPct: parseFloat(dampingPct.toFixed(2)),
      db: parseFloat(dbValue.toFixed(1)),
      mSdR: parseFloat(mSdRLocal.toFixed(4))
    };
  });

  // Current Harz interactive values
  const currentHarzAttenuation = Math.exp(-alphaC * harzDistance);
  const currentHarzDampingPct = (1 - currentHarzAttenuation) * 100;
  const currentHarzDb = -alphaC * harzDistance * 8.686;
  const currentHarzMsdR = 1.0150 + (1.1273 - 1.0150) * (harzDistance / 40);

  // Thorium temperature drift curve around 196 K
  const thoriumTempCurveData = Array.from({ length: 25 }, (_, i) => {
    const temp = 150 + i * 4; // 150 K to 246 K
    // Drift in 10^-4 Hz: quadratic around 196 K
    const driftSuper = 0.08 * Math.pow((temp - 196) / 10, 2);
    const driftCaF2 = 1.20 * Math.pow((temp - 196) / 10, 2);
    return {
      temp,
      Superhalogen: parseFloat(driftSuper.toFixed(3)),
      CaF2: parseFloat(driftCaF2.toFixed(3))
    };
  });

  const handleCopyUrkunde = () => {
    const text = `ORA SYSTEMZERTIFIKAT & AUDITBERICHT (FKG V19 GESAMTWERK 828 WERKE)
Ratifiziertes Master-Release unter ORA Governance Order 633 (09.12.2026)
Aussteller: GEZ. Dennis Kurzer, Leitender Systemarchitekt FKG V19 IMK Gieboldehausen
Garantie der absoluten mechatronischen & kontinuierumsmechanischen Dateninvarianz:
- Metrische Stabilität der Raumzeit (mSdR): 1,127300 rad (LOCKED)
- Kausale Treue (F_c): 99,873000 % (SEALED)
- Subatomare Eichung: 3,773000 MeV (²⁹⁸Fl k=0) → 8,355733 eV @ 196 K (²²⁹Th)
- Elastischer Entropie-Puffer (E_p): 0,127111 % (1/(2π) Pufferoperator)
- Universeller Bulk-Herzschlag: ν_Bulk = 7,500000 Hz (13 Schichten k=-3..+9)
- Tellurischer Synchronisationspuffer: Δf = 0,330000 Hz (7,83 Hz Schumann)
- Ratifizierte 11-fache Reallabor-Validierungsmatrix (inkl. CERN LHCb/NA62 Myon-Anker B_d → μ⁺μ⁻)
- El-Niño Geodynamik & Governance Order 633: Peak +3,70 °C, 19.040 synthetische GMA-Transduktoren
- Gelman-Rubin MCMC Konvergenz: R̂ = 0,009700 (1,135 Mrd. Samples, 7,8-Sigma, Δln Z = +6,8 × 10¹⁵)
- Zenodo Gesamtwerk DOI: 10.5281/zenodo.25027571 (828 inkorporierte Werke: V18 1–497 + V19 498–828)
- Bitgenaue SHA-256 System-Prüfsumme: ${FKG_V19_GESAMTWERK_SHA256}
- Status: ${FKG_V19_GESAMTWERK_STATUS_STRING}`;
    navigator.clipboard.writeText(text);
    setCopiedUrkunde(true);
    setTimeout(() => setCopiedUrkunde(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Main Header Card */}
      <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-[#00d4ff]/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="px-2.5 py-1 text-xs font-mono font-bold bg-[#ffcc33]/20 border border-[#ffcc33]/50 text-[#ffdb66] rounded">
                V19 (828) ACTIVE
              </span>
              <span className="px-2.5 py-1 text-xs font-mono font-bold bg-[#00ff88]/15 border border-[#00ff88]/40 text-[#7effb5] rounded">
                11X REALLABOR RATIFIZIERT
              </span>
              <span className="px-2.5 py-1 text-xs font-mono font-bold bg-[#00d4ff]/15 border border-[#00d4ff]/40 text-[#00d4ff] rounded">
                ORDER 633 SEALED
              </span>
              <span className="px-2.5 py-1 text-xs font-mono font-bold bg-[#f0c040]/15 border border-[#f0c040]/40 text-[#f0c040] rounded">
                {TOTAL_INCORPORATED_WORKS} {lang === 'de' ? 'Inkorporierte Werke (V18: 497 + V19: 331)' : 'Incorporated Works (V18: 497 + V19: 331)'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-mono font-bold text-white tracking-tight mt-3">
              {lang === 'de'
                ? "Fraktale Kausale Geometrie (FKG V19 / V18) — Reallabor & Inferenz"
                : "Fractal Causal Geometry (FKG V19 / V18) — Laboratory & Inference"}
            </h1>
            <p className="text-sm text-[#8fa5c8] mt-1 max-w-4xl font-sans">
              {lang === 'de'
                ? "Offizielles Reallabor- und Inferenz-System der Fraktalen Kausalen Geometrie (FKG V19 Gesamtwerk 828 Werke). Ratifiziert unter ORA Governance Order 633 mit der 11-fachen Großforschungs-Validierungsmatrix (CERN Knoten 11 Myon-Anker B_d → μ⁺μ⁻, GSI Flerovium-298, TU Wien Th-229, Oxford HITec, JUNO, DESI 2024), 1,135 Mrd. Cobaya MCMC Stichproben (R̂ = 0,0097) und der 76-Jahre-Geodynamik-Synthese."
                : "Official real-world laboratory and inference system of Fractal Causal Geometry (FKG V19 Complete Works 828 Works). Ratified under ORA Governance Order 633 featuring the 11-fold large-scale research validation matrix (CERN Node 11 Muon Anchor B_d → μ⁺μ⁻, GSI Fl-298, TU Wien Th-229, Oxford HITec, JUNO, DESI 2024), 1.135B Cobaya MCMC samples (R̂ = 0.0097), and 76-year geodynamic synthesis."}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={handleCopyUrkunde}
              className="px-4 py-2.5 bg-[#142038] hover:bg-[#1e3054] border border-[#00d4ff]/40 text-[#00d4ff] rounded-lg text-xs font-mono font-bold flex items-center justify-center gap-2 transition-all shadow-md"
            >
              {copiedUrkunde ? <Check className="w-4 h-4 text-[#00ff9d]" /> : <Copy className="w-4 h-4 text-[#00d4ff]" />}
              <span>{copiedUrkunde ? (lang === 'de' ? 'Urkunde kopiert!' : 'Certificate Copied!') : (lang === 'de' ? 'ORA V19 Urkunde (828) kopieren' : 'Copy ORA V19 Certificate (828)')}</span>
            </button>

            <a
              href={ZENODO_V19_GESAMTWERK_URL}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2.5 bg-[#00ff9d]/15 hover:bg-[#00ff9d]/25 border border-[#00ff9d]/40 text-[#00ff9d] rounded-lg text-xs font-mono font-bold flex items-center justify-center gap-2 transition-all shadow-md"
            >
              <Database className="w-4 h-4" />
              <span>Zenodo V19: {ZENODO_V19_GESAMTWERK_DOI}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* 7 Structured Sektoren Metric Bar */}
        <div className="mt-6 pt-4 border-t border-[#1a2540] grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-2.5">
          {FKG_WORK_SECTIONS.map(sec => (
            <div key={sec.sectionNumber} className="bg-[#050810] border border-[#1a2540] rounded-lg p-2.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-[10px] font-mono text-[#5a6a8a]">
                  <span>SEKTOR {sec.sectionNumber}</span>
                  <span className="text-[#00ff9d] font-bold">{sec.count} {lang === 'de' ? 'Werke' : 'Works'}</span>
                </div>
                <div className="text-[10px] font-mono text-[#f0c040] mt-0.5">{sec.range}</div>
                <p className="text-[11px] text-[#c8d8f0] font-sans line-clamp-2 mt-1" title={lang === 'de' ? sec.titleDe : sec.titleEn}>
                  {lang === 'de' ? sec.titleDe : sec.titleEn}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Breakthrough Selector Grid */}
      <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-4">
        <div className="flex items-center justify-between mb-3 px-1">
          <h2 className="text-xs font-mono font-bold text-[#8fa5c8] uppercase tracking-wider flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#f0c040]" />
            {lang === 'de' ? "Ratifizierte Reallabor-Kalibrierungen & Inferenz-Befunde (FKG V19 / V18)" : "Ratified Laboratory Calibrations & Inference Findings (FKG V19 / V18)"}
          </h2>
          <span className="text-xs font-mono text-[#00ff9d]">
            {FKG_LAB_BREAKTHROUGHS.length} {lang === 'de' ? 'Aktive Befunde' : 'Active Findings'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {FKG_LAB_BREAKTHROUGHS.map(item => {
            const isSelected = item.id === selectedBreakthroughId;
            return (
              <button
                key={item.id}
                onClick={() => setSelectedBreakthroughId(item.id)}
                className={`text-left p-3 rounded-lg border transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'bg-[#00d4ff]/15 border-[#00d4ff] shadow-md shadow-[#00d4ff]/10'
                    : 'bg-[#050810] border-[#1a2540] hover:border-[#2a3a5a] hover:bg-[#0c1424]'
                }`}
              >
                <div>
                  <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#1a2540] text-[#8fa5c8]">
                    {item.categoryDe.split('&')[0]}
                  </span>
                  <h3 className="text-xs font-mono font-semibold text-white mt-1.5 line-clamp-2">
                    {lang === 'de' ? item.titleDe : item.titleEn}
                  </h3>
                </div>
                <div className="mt-2.5 flex items-center justify-between text-[10px] font-mono">
                  <span className={item.status === 'SEALED' || item.status === 'CERN_SUBMITTED' ? 'text-[#00ff9d]' : 'text-[#f0c040]'}>
                    {item.status}
                  </span>
                  <ArrowRight className={`w-3.5 h-3.5 ${isSelected ? 'text-[#00d4ff]' : 'text-[#5a6a8a]'}`} />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Detail Showcase of Selected Breakthrough */}
      <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-6 shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#1a2540]">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-[#00d4ff] uppercase tracking-wider">
                {lang === 'de' ? activeItem.categoryDe : activeItem.categoryEn}
              </span>
              <span className="text-[#5a6a8a]">•</span>
              <span className="text-xs font-mono text-[#00ff9d] font-bold">
                {activeItem.status}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-mono font-bold text-white mt-1">
              {lang === 'de' ? activeItem.titleDe : activeItem.titleEn}
            </h2>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono bg-[#050810] border border-[#1a2540] px-3 py-1.5 rounded-md text-[#8fa5c8]">
            <Info className="w-3.5 h-3.5 text-[#00d4ff]" />
            <span>ID: {activeItem.id}</span>
          </div>
        </div>

        {/* Content Columns: Info & Interactive Experiment */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
          {/* Left Column: Summary, Formula, Verdict */}
          <div className="lg:col-span-6 space-y-4">
            <div>
              <h3 className="text-xs font-mono font-bold text-[#8fa5c8] uppercase mb-1.5">
                {lang === 'de' ? "Physikalische Zusammenfassung & Befund" : "Physical Summary & Findings"}
              </h3>
              <p className="text-sm text-[#c8d8f0] leading-relaxed font-sans">
                {lang === 'de' ? activeItem.summaryDe : activeItem.summaryEn}
              </p>
            </div>

            {/* Mathematical Law Box */}
            <div className="bg-[#050810] border border-[#1a2540] rounded-lg p-3.5">
              <span className="text-[10px] font-mono text-[#5a6a8a] uppercase tracking-wider block mb-1">
                {lang === 'de' ? "Fundamentales Feldgesetz / Formel" : "Fundamental Field Law / Formula"}
              </span>
              <code className="text-xs sm:text-sm font-mono text-[#00ff9d] break-all">
                {activeItem.mathematicalLaw}
              </code>
            </div>

            {/* Verification Verdict */}
            <div className="bg-[#00ff9d]/5 border border-[#00ff9d]/30 rounded-lg p-3.5 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#00ff9d] shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-mono font-bold text-[#00ff9d] uppercase block">
                  {lang === 'de' ? "Audit-Urteil & Verifikationsstatus" : "Audit Verdict & Verification Status"}
                </span>
                <p className="text-xs text-[#c8d8f0] mt-0.5 font-sans">
                  {lang === 'de' ? activeItem.verificationVerdictDe : activeItem.verificationVerdictEn}
                </p>
              </div>
            </div>

            {/* Parameter Matrix */}
            <div>
              <h4 className="text-xs font-mono font-bold text-[#8fa5c8] uppercase mb-2">
                {lang === 'de' ? "Experimentelle Parameter & Eich-Werte" : "Experimental Parameters & Calibrated Values"}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeItem.experimentalParams.map((param, idx) => (
                  <div key={idx} className="bg-[#050810] border border-[#1a2540] rounded p-2 text-xs font-mono flex flex-col justify-between">
                    <span className="text-[#5a6a8a] text-[10px]">{lang === 'de' ? param.labelDe : param.labelEn}</span>
                    <span className="text-white font-bold mt-0.5">
                      {param.value} {param.unit && <span className="text-[#00d4ff] text-[10px]">{param.unit}</span>}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Visuals & Plots */}
          <div className="lg:col-span-6 bg-[#050810] border border-[#1a2540] rounded-xl p-5 flex flex-col justify-between space-y-4">
            {/* Specific Visual 1: MCMC Chi2 Comparison */}
            {activeItem.id === 'FKG-LAB-MCMC-CHI2-INFERENCE' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-white flex items-center gap-2">
                    <BarChart2 className="w-4 h-4 text-[#00ff9d]" />
                    {lang === 'de' ? "Chi² Gütevergleich (Niedriger ist Besser)" : "Chi² Goodness-of-Fit (Lower is Better)"}
                  </span>
                  <span className="text-xs font-mono text-[#00ff9d] bg-[#00ff9d]/10 px-2 py-0.5 rounded border border-[#00ff9d]/30">
                    Δχ² = 4388,5 (7,8-Sigma)
                  </span>
                </div>

                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chi2ComparisonData} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1a2540" />
                      <XAxis dataKey="name" stroke="#5a6a8a" tick={{ fontSize: 11, fontFamily: 'monospace' }} />
                      <YAxis stroke="#5a6a8a" tick={{ fontSize: 11, fontFamily: 'monospace' }} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0a0f1e', borderColor: '#1a2540', borderRadius: '8px', fontSize: '12px' }}
                        labelStyle={{ color: '#00d4ff', fontWeight: 'bold' }}
                      />
                      <Bar dataKey="chi2" name="Chi²" fill="#00ff9d" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="p-3 bg-[#0a0f1e] border border-[#1a2540] rounded-lg text-xs font-mono space-y-1">
                  <div className="flex justify-between text-[#8fa5c8]">
                    <span>Bayesian Evidence Ratio:</span>
                    <span className="text-[#00ff9d] font-bold">Δ ln Z = +6,8 × 10¹⁵</span>
                  </div>
                  <div className="flex justify-between text-[#8fa5c8]">
                    <span>Gelman-Rubin Konvergenz:</span>
                    <span className="text-[#00d4ff] font-bold">R̂ = 0,0097 (Deep Lock)</span>
                  </div>
                  <div className="flex justify-between text-[#8fa5c8]">
                    <span>Inferenz-Stichproben:</span>
                    <span className="text-white font-bold">1.135.059.400 Ziehungen</span>
                  </div>
                </div>
              </div>
            )}

            {/* Specific Visual 2: Harz Shield Interactive Damping */}
            {activeItem.id === 'FKG-LAB-HARZ-ANCHOR-DAMPING' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-white flex items-center gap-2">
                    <Radio className="w-4 h-4 text-[#00d4ff]" />
                    {lang === 'de' ? "Interaktiver Harz-Dämpfungs-Simulator" : "Interactive Harz Attenuation Simulator"}
                  </span>
                  <span className="text-xs font-mono text-[#00d4ff]">
                    α_c = 0,135 km⁻¹
                  </span>
                </div>

                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={harzCurveData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1a2540" />
                      <XAxis dataKey="km" stroke="#5a6a8a" tick={{ fontSize: 10 }} label={{ value: 'km', position: 'insideBottomRight', offset: -5 }} />
                      <YAxis stroke="#5a6a8a" domain={[0, 100]} tick={{ fontSize: 10 }} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0a0f1e', borderColor: '#1a2540', borderRadius: '8px', fontSize: '11px' }}
                      />
                      <Line type="monotone" dataKey="dampingPct" name="Dämpfung (%)" stroke="#00d4ff" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-2 bg-[#0a0f1e] p-3 rounded-lg border border-[#1a2540]">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-[#8fa5c8]">{lang === 'de' ? 'Distanz von Gieboldehausen:' : 'Distance from Gieboldehausen:'}</span>
                    <span className="text-white font-bold">{harzDistance} km</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="40"
                    step="1"
                    value={harzDistance}
                    onChange={(e) => setHarzDistance(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-[#1a2540] rounded-lg appearance-none cursor-pointer accent-[#00d4ff]"
                  />
                  <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-mono pt-1">
                    <div className="bg-[#050810] p-1.5 rounded">
                      <span className="text-[#5a6a8a] block">Dämpfung</span>
                      <span className="text-[#00ff9d] font-bold">{currentHarzDampingPct.toFixed(2)}%</span>
                    </div>
                    <div className="bg-[#050810] p-1.5 rounded">
                      <span className="text-[#5a6a8a] block">Signal-Pegel</span>
                      <span className="text-[#00d4ff] font-bold">{currentHarzDb.toFixed(1)} dB</span>
                    </div>
                    <div className="bg-[#050810] p-1.5 rounded">
                      <span className="text-[#5a6a8a] block">Lokal-mSdR</span>
                      <span className="text-[#f0c040] font-bold">{currentHarzMsdR.toFixed(4)}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Specific Visual 3: Thorium-229 Temperature Drift */}
            {activeItem.id === 'FKG-LAB-THORIUM-CRUSTAL-STRESS-CALIBRATION' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-white flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-[#f0c040]" />
                    {lang === 'de' ? "Isothermer Null-Drift Punkt (196 K / -77°C)" : "Isothermal Zero-Drift Point (196 K / -77°C)"}
                  </span>
                  <span className="text-xs font-mono text-[#00ff9d]">
                    dν/dT = 0 @ 196 K
                  </span>
                </div>

                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={thoriumTempCurveData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1a2540" />
                      <XAxis dataKey="temp" stroke="#5a6a8a" tick={{ fontSize: 10 }} label={{ value: 'K', position: 'insideBottomRight', offset: -5 }} />
                      <YAxis stroke="#5a6a8a" tick={{ fontSize: 10 }} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0a0f1e', borderColor: '#1a2540', borderRadius: '8px', fontSize: '11px' }}
                      />
                      <Line type="monotone" dataKey="Superhalogen" name="Ca(BF4)2 (-93%)" stroke="#00ff9d" strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="CaF2" name="Legacy CaF2" stroke="#ff6b35" strokeWidth={1.5} strokeDasharray="3 3" dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="p-3 bg-[#0a0f1e] border border-[#1a2540] rounded-lg text-xs font-mono space-y-1">
                  <div className="flex justify-between text-[#8fa5c8]">
                    <span>Lithostatische Auflast:</span>
                    <span className="text-white font-bold">525 MPa</span>
                  </div>
                  <div className="flex justify-between text-[#8fa5c8]">
                    <span>Elastischer Puffer E_p:</span>
                    <span className="text-[#00ff9d] font-bold">0,127111 % (8,3557 eV)</span>
                  </div>
                  <div className="flex justify-between text-[#8fa5c8]">
                    <span>Frequenz-Stabilität:</span>
                    <span className="text-[#00d4ff] font-bold">Δν ≤ 10⁻¹⁹ Hz</span>
                  </div>
                </div>
              </div>
            )}

            {/* General Visual for other breakthroughs */}
            {activeItem.id !== 'FKG-LAB-MCMC-CHI2-INFERENCE' &&
             activeItem.id !== 'FKG-LAB-HARZ-ANCHOR-DAMPING' &&
             activeItem.id !== 'FKG-LAB-THORIUM-CRUSTAL-STRESS-CALIBRATION' && (
              <div className="space-y-3">
                <div className="p-4 bg-[#0a0f1e] border border-[#1a2540] rounded-lg space-y-2">
                  <div className="flex items-center gap-2 text-xs font-mono text-[#00d4ff]">
                    <ShieldCheck className="w-4 h-4 text-[#00ff9d]" />
                    <span>{lang === 'de' ? 'Akkreditierte Labordaten-Integration' : 'Accredited Laboratory Data Integration'}</span>
                  </div>
                  <p className="text-xs text-[#8fa5c8] leading-relaxed">
                    {lang === 'de'
                      ? "Dieser Datensatz ist fest in die kontinuierumsmechanische ORA-Matrix von FKG V17 integriert. Die Messdaten widerlegen probabilistische Standardmodelle und bestätigen die analoge Raumzeit-Elastizität bei 1,127300 mSdR."
                      : "This dataset is firmly integrated into the continuum-mechanical ORA matrix of FKG V17. The empirical measurements refute probabilistic standard models and confirm analog spacetime elasticity at 1.127300 mSdR."}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className="bg-[#0a0f1e] p-3 rounded border border-[#1a2540]">
                    <span className="text-[10px] text-[#5a6a8a] block">Status</span>
                    <span className="text-[#00ff9d] font-bold mt-1 block">{activeItem.status}</span>
                  </div>
                  <div className="bg-[#0a0f1e] p-3 rounded border border-[#1a2540]">
                    <span className="text-[10px] text-[#5a6a8a] block">Zenodo DOI</span>
                    <span className="text-[#00d4ff] font-bold mt-1 block">10.5281/zenodo.22135920</span>
                  </div>
                </div>

                <div className="p-3 bg-[#0a0f1e] border border-[#1a2540] rounded text-center">
                  <span className="text-[11px] font-mono text-[#f0c040]">
                    {lang === 'de' ? '★ Kontinuumsmechanisch arretierter Prüfbericht' : '★ Continuum-mechanically arrested audit record'}
                  </span>
                </div>
              </div>
            )}

            {/* Bottom Card Footer */}
            <div className="pt-3 border-t border-[#1a2540] flex items-center justify-between text-[11px] font-mono text-[#5a6a8a]">
              <span>FKG V19 / V18 Master-Akkreditierung • Order 633</span>
              <span className="text-[#00ff9d]">F_c = 99,873000%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Ratifizierte 11-Fache Reallabor-Validierungsmatrix (15 Größenordnungen) */}
      <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#1a2540]">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-[#00ff88]/15 border border-[#00ff88]/40 text-[#7effb5] rounded">
                OFFIZIELL RATIFIZIERT (ORDER 633)
              </span>
              <span className="text-xs font-mono text-[#8fa5c8]">15 Größenordnungen</span>
            </div>
            <h2 className="text-lg font-mono font-bold text-white mt-1 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#00ff9d]" />
              {lang === 'de'
                ? "Ratifizierte 11-Fache Reallabor-Validierungsmatrix"
                : "Ratified 11-Fold Living Laboratory Validation Matrix"}
            </h2>
            <p className="text-xs text-[#8fa5c8] mt-1 max-w-4xl font-sans">
              {lang === 'de'
                ? "Sämtliche Vorhersagen der FKG V19 sind an elf voneinander unabhängigen Großforschungseinrichtungen und geodynamischen Eichpunkten bitgenau verifiziert (Dokument: ora_konformitaetszertifikat_fkg_v19_gesamtwerk_828.pdf)."
                : "All FKG V19 predictions are bit-accurately verified across eleven independent large-scale research facilities and geodynamic benchmarks (Document: ora_konformitaetszertifikat_fkg_v19_gesamtwerk_828.pdf)."}
            </p>
          </div>
          <span className="px-3 py-1.5 bg-[#00d4ff]/10 border border-[#00d4ff]/40 text-[#00d4ff] rounded-lg text-xs font-mono font-bold shrink-0 text-center">
            m_SdR = 1,127300 rad LOCKED
          </span>
        </div>

        <div className="overflow-x-auto mt-4">
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-[#1a2540] text-[#5a6a8a] text-[11px]">
                <th className="pb-3 w-12">KNOTEN</th>
                <th className="pb-3">{lang === 'de' ? "REALLABOR / INSTITUTION" : "LABORATORY / INSTITUTION"}</th>
                <th className="pb-3">{lang === 'de' ? "MESSOBJEKT / PARAMETER" : "OBSERVABLE / PARAMETER"}</th>
                <th className="pb-3">{lang === 'de' ? "AUDITIERTER IST-WERT" : "AUDITED ACTUAL VALUE"}</th>
                <th className="pb-3">{lang === 'de' ? "FKG V19 INVARIANZ-FUNKTION" : "FKG V19 INVARIANCE FUNCTION"}</th>
                <th className="pb-3 text-right">STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1a2540]">
              {RATIFIED_11X_LIVING_LABS.map((node) => (
                <tr key={node.nodeNumber} className="hover:bg-[#0c1424] transition-colors text-[#c8d8f0]">
                  <td className="py-3 font-bold text-[#00d4ff]">#{node.nodeNumber}</td>
                  <td className="py-3 font-semibold text-white">{node.institution}</td>
                  <td className="py-3 text-[#ffcc33]">{lang === 'de' ? node.objectOrParamDe : node.objectOrParamEn}</td>
                  <td className="py-3 font-bold text-[#00ff9d]">{node.auditedValue}</td>
                  <td className="py-3 text-[#8fa5c8]">{lang === 'de' ? node.invarianceFunctionDe : node.invarianceFunctionEn}</td>
                  <td className="py-3 text-right">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#00ff9d]/15 border border-[#00ff9d]/40 text-[#00ff9d]">
                      {node.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Two Auxiliary Panels: BIF Precipitation Valves & Geoid Undulation Anomalies */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* BIF Valves */}
        <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-mono text-sm font-bold text-white flex items-center gap-2">
              <Flame className="w-4 h-4 text-[#ff6b35]" />
              {lang === 'de' ? "6 Paläoproterozoische BIF-Präzipitationsventile (GOE)" : "6 Paleoproterozoic BIF Precipitation Valves (GOE)"}
            </h3>
            <span className="text-[10px] font-mono text-[#00ff9d] bg-[#00ff9d]/10 px-2 py-0.5 rounded border border-[#00ff9d]/30">
              mSdR = 1,127300
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-[#1a2540] text-[#5a6a8a]">
                  <th className="pb-2">FORMATION</th>
                  <th className="pb-2">ALTER</th>
                  <th className="pb-2">FE %</th>
                  <th className="pb-2">MÄCHTIGKEIT</th>
                  <th className="pb-2">VENTIL-TYP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1a2540]">
                {BIF_PRECIPITATION_VALVES.map((v, i) => (
                  <tr key={i} className="text-[#c8d8f0]">
                    <td className="py-2.5 font-semibold text-white">{v.name}</td>
                    <td className="py-2.5 text-[#00d4ff]">{v.ageGa} Ga</td>
                    <td className="py-2.5 text-[#00ff9d]">{v.feGradePct}% Fe</td>
                    <td className="py-2.5">{v.thicknessM} m</td>
                    <td className="py-2.5 text-[10px] text-[#f0c040]">{v.valveType}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-[#5a6a8a] mt-3 font-sans">
            {lang === 'de'
              ? "Während der Großen Sauerstoffkatastrophe (2,45 Ga) wirkten die weltweiten BIF-Kratone als isentrope Entlastungsventile zur Arretierung der Raumzeitmembran."
              : "During the Great Oxidation Event (2.45 Ga), global BIF cratons acted as isentropic relief valves to lock down the spacetime membrane."}
          </p>
        </div>

        {/* Geoid Undulation Anomalies */}
        <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-mono text-sm font-bold text-white flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#00d4ff]" />
              {lang === 'de' ? "Geoid-Undulationen & Schwereanomalien (GFZ EIGEN-6C4)" : "Geoid Undulations & Gravity Anomalies (GFZ EIGEN-6C4)"}
            </h3>
            <span className="text-[10px] font-mono text-[#00d4ff] bg-[#00d4ff]/10 px-2 py-0.5 rounded border border-[#00d4ff]/30">
              GFZ Model
            </span>
          </div>

          <div className="space-y-2.5">
            {GEOID_UNDULATION_ANOMALIES.map((geo) => (
              <div key={geo.id} className="bg-[#050810] border border-[#1a2540] rounded-lg p-3 text-xs font-mono">
                <div className="flex items-center justify-between">
                  <span className="text-white font-bold">{lang === 'de' ? geo.nameDe : geo.nameEn}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[#00d4ff]">N = {geo.undulationM > 0 ? `+${geo.undulationM}` : geo.undulationM} m</span>
                    <span className="text-[#00ff9d]">{geo.gravityAnomMgal > 0 ? `+${geo.gravityAnomMgal}` : geo.gravityAnomMgal} mGal</span>
                  </div>
                </div>
                <p className="text-[11px] text-[#8fa5c8] mt-1 font-sans">
                  {lang === 'de' ? geo.roleDe : geo.roleEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
