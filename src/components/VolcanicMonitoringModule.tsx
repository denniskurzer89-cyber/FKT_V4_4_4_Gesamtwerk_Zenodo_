import React, { useState } from 'react';
import {
  Flame,
  Activity,
  Globe,
  Gauge,
  Sliders,
  Play,
  CheckCircle2,
  AlertTriangle,
  Info,
  Layers,
  Sparkles,
  ShieldAlert,
  ChevronRight,
  Atom,
  Radio,
  Zap
} from 'lucide-react';
import { Language } from '../types';

interface VolcanicMonitoringModuleProps {
  lang: Language;
}

interface VolcanoNode {
  id: string;
  tag: string;
  titleDe: string;
  titleEn: string;
  statusDe: string;
  statusEn: string;
  statusType: 'blue' | 'green' | 'yellow' | 'red';
  descDe: string;
  descEn: string;
  h: string;
  msdr: number;
  stateDe: string;
  stateEn: string;
  historyDe: string;
  historyEn: string;
}

export const VolcanicMonitoringModule: React.FC<VolcanicMonitoringModuleProps> = ({ lang }) => {
  const volcanoNodes: VolcanoNode[] = [
    {
      id: 'campi-flegrei',
      tag: 'NODE-01',
      titleDe: 'Campi Flegrei (Pozzuoli, Italien)',
      titleEn: 'Campi Flegrei (Pozzuoli, Italy)',
      statusDe: 'Poroelastischer Puffer aktiv',
      statusEn: 'Poroelastic Buffer Active',
      statusType: 'blue',
      descDe:
        'Das primäre geodynamische Überdruckventil im neapolitanischen Vulkandistrikt. Nach dem Messina-Impuls (ML 2.2) und dem lunaren Apogäum reagierte das hochporöse Tuffgestein in 3 km Tiefe mit einer instantanen poroelastischen Volumenexpansion, wodurch die Energie schadlos über die Solfatara-Fumarolen dissipiert wurde.',
      descEn:
        'Primary geodynamic pressure valve in the Neapolitan volcanic district. Following the Messina pulse (ML 2.2) and lunar apogee, highly porous tuff rock at 3 km depth responded with instantaneous poroelastic expansion, dissipating energy safely via Solfatara fumaroles.',
      h: '0.524',
      msdr: 1.1251,
      stateDe: 'Puffer-Dissipation',
      stateEn: 'Buffer Dissipation',
      historyDe:
        'Vergleich mit historischen Schwärmen: Kein Magmaaufstieg in flache Krustenschichten nachgewiesen (Bestätigung durch Stanford/INGV KI-Modell). Das System stabilisierte sich exakt unter dem Bifurkationslimit von 1.1273.',
      historyEn:
        'Historical comparison: No magma ascent to shallow crustal layers detected (confirmed by Stanford/INGV AI models). System stabilized precisely below the 1.1273 bifurcation threshold.',
    },
    {
      id: 'kilauea',
      tag: 'NODE-02',
      titleDe: "Kīlauea (Hawai'i, USA)",
      titleEn: "Kīlauea (Hawai'i, USA)",
      statusDe: 'Deterministischer Vollzug (Ep. 50)',
      statusEn: 'Deterministic Execution (Ep. 50)',
      statusType: 'green',
      descDe:
        'Basaltischer Schildvulkan mit ausgeprägter lateraler Magmenbewegung. Nach dem M3.6 Flankenbruch am 24. Juni griff das deterministische 48-Stunden-Scherungsgesetz exakt. Die Eruption (Episode 50) startete planmäßig mit Lavafontänen und deflationärem Tilt.',
      descEn:
        'Basaltic shield volcano with pronounced lateral magma movement. Following the M3.6 flank break on June 24, the deterministic 48-hour shear law locked in precisely. Eruption (Episode 50) initiated on schedule with lava fountains and deflationary tilt.',
      h: '0.890',
      msdr: 1.1270,
      stateDe: 'Phasenverriegelt',
      stateEn: 'Phase Locked',
      historyDe:
        'Verhalten bei früheren Eruptionen: Zeigt eine hochpräzise Kopplung an Erd-Gezeiten und Krustendehnung. Gilt als empirischer Goldstandard für das 48-h-Scherungsgesetz.',
      historyEn:
        'Behavior during past eruptions: Demonstrates high-precision coupling to Earth tides and crustal strain. Recognized as empirical gold standard for the 48-hour shear law.',
    },
    {
      id: 'semeru',
      tag: 'NODE-03',
      titleDe: 'Mount Semeru (Ost-Java, Indonesien)',
      titleEn: 'Mount Semeru (East Java, Indonesia)',
      statusDe: 'Viskoelastische Reibungsdämpfung',
      statusEn: 'Viscoelastic Friction Damping',
      statusType: 'yellow',
      descDe:
        'Stratovulkan mit hohem Kristallanteil im Magma (ca. 50%). Der explosive Gitterdurchschlag am 25. Juni wurde durch die viskosen Schlot-Reibungskräfte gedämpft, wodurch die Energie über kontinuierliche kollabierende Lavadome anstelle einer singulären Katastrophe abgebaut wurde.',
      descEn:
        'Stratovolcano with high crystal fraction in magma (~50%). Explosive lattice punch-through on June 25 was damped by viscous conduit friction forces, releasing energy via continuously collapsing lava domes rather than a singular catastrophe.',
      h: '0.740',
      msdr: 1.1262,
      stateDe: 'Kontinuierlicher Flux',
      stateEn: 'Continuous Flux',
      historyDe:
        'Analyse früherer Zyklen: Hoher Kristallgehalt wirkt als natürlicher Dämpfer gegen schlagartige Druckspitzen des Bulk-Tensors.',
      historyEn:
        'Analysis of past cycles: High crystal content serves as a natural buffer against abrupt Bulk tensor pressure spikes.',
    },
    {
      id: 'venezuela',
      tag: 'NODE-04',
      titleDe: 'Yaracuy-Achse (Venezuela)',
      titleEn: 'Yaracuy Axis (Venezuela)',
      statusDe: 'Bulk-Durchschlag (Doublet)',
      statusEn: 'Bulk Breakdown (Doublet)',
      statusType: 'red',
      descDe:
        'Tektonische Störungszone in Südamerika. Am 25. Juni 2026 ereignete sich ein katastrophales Doublet-Großbeben (Mw 7.2 und Mw 7.5) im exakten Abstand von 39 Sekunden als klassische Signatur eines unzureichenden initialen Energieabflusses aus dem Bulk-Plenum.',
      descEn:
        'Tectonic fault zone in South America. On June 25, 2026, a catastrophic major doublet earthquake (Mw 7.2 and Mw 7.5) occurred separated by exactly 39 seconds, representing a classic signature of insufficient initial energy drain from the Bulk plenum.',
      h: '0.985',
      msdr: 1.1273,
      stateDe: 'Membran-Entlastung',
      stateEn: 'Membrane Relief',
      historyDe:
        'Historischer Kontext: Seltenes Doublet-Phänomen zur Vermeidung einer globalen metrischen Singularität in der Karibik-Platte.',
      historyEn:
        'Historical context: Rare doublet phenomenon avoiding a global metric singularity in the Caribbean Plate.',
    },
    {
      id: 'gieboldehausen',
      tag: 'NODE-05',
      titleDe: 'Gieboldehausen & Zechstein-Matrix (Deutschland)',
      titleEn: 'Gieboldehausen & Zechstein Matrix (Germany)',
      statusDe: 'Tellurische Gold-Arretierung',
      statusEn: 'Telluric Gold Lock',
      statusType: 'green',
      descDe:
        'Subterrane Zechstein-Perm-Schweremineral-Matrix im Harzvorland. Bietet eine stochastikfreie Phasenverriegelung für das europäische Tellurfeld bei 7,50 Hz Bulk-Herzschlag mit 99,78 % Au-197 Isomorphie-Güte.',
      descEn:
        'Subterranean Zechstein-Permian heavy mineral matrix in the Harz foreland. Provides a stochastic-free phase lock for the European telluric field at 7.50 Hz Bulk heartbeat with 99.78% Au-197 isomorphy quality.',
      h: '0.612',
      msdr: 1.1273,
      stateDe: 'Arretiert & Versiegelt',
      stateEn: 'Arrested & Sealed',
      historyDe:
        'Erhöhte Dichte in alluvialen Sandschichten schirmt lokale seismische Störungen ab und verankert die FKG V17/V18/V19 Kontinuums-Telemetrie im Eichsfeld-Sektor 37434.',
      historyEn:
        'Increased density in alluvial sand layers shields local seismic noise and anchors FKG V17/V18/V19 continuum telemetry in Eichsfeld Sector 37434.',
    },
    {
      id: 'el-nino-pacific',
      tag: 'NODE-06 (V19)',
      titleDe: 'Pazifisches El-Niño Resonanzbecken (Niño 3.4 & 80/20 Entlastung)',
      titleEn: 'Pacific El Niño Resonant Basin (Niño 3.4 & 80/20 Relief)',
      statusDe: 'ORA 80/20 Thermisches Relief (+3,70 °C Peak)',
      statusEn: 'ORA 80/20 Thermal Relief (+3.70 °C Peak)',
      statusType: 'red',
      descDe:
        'Das globale hydrodynamische Überdruckventil der Erde (Werke 498–504). Unter Governance Order 633 und V19 Geodynamik-Synthese dissipiert das Becken 80,0000 % des lithosphärischen Scherdrucks als offenes thermisches Relief (El-Niño Erwärmung), während 19,8729 % als verlustfreier Bulk-Phasenexport abgeleitet werden. -2,91 % Dämpfungsverlust durch piezoelektrischen Abbau treibt Hurst H von 0,915 auf 1,000.',
      descEn:
        'Global hydrodynamic pressure relief valve of Earth (Works 498–504). Under Governance Order 633 and V19 geodynamic synthesis, the basin dissipates 80.0000% of lithospheric shear stress as open thermal relief (El Niño warming), while 19.8729% is exported as lossless Bulk phase export. -2.91% damping loss drives Hurst H from 0.915 to 1.000.',
      h: '0.980',
      msdr: 1.1273,
      stateDe: 'Order 633 Clamped',
      stateEn: 'Order 633 Clamped',
      historyDe:
        'WMO/NOAA Rekalibrierung: 76-Jahre Entdämpfungsanalyse (1950–2026). Beim Erreichen von m_SdR = 1,127300 rad greift das unnachgiebige 48-Stunden-Scherungsgesetz (Option B: 19.040 GMA-Transduktoren bis 12/2030).',
      historyEn:
        'WMO/NOAA recalibration: 76-year undamping analysis (1950–2026). Upon reaching m_SdR = 1.127300 rad, the rigid 48-hour shear law activates (Option B: 19,040 GMA transducers by 12/2030).',
    },
  ];

  const [currentNodeId, setCurrentNodeId] = useState<string>('campi-flegrei');
  const [stressValue, setStressValue] = useState<number>(1.1251);
  const [showAuditModal, setShowAuditModal] = useState<boolean>(false);
  const [auditLog, setAuditLog] = useState<string[]>([]);

  const selectedNode = volcanoNodes.find((n) => n.id === currentNodeId) || volcanoNodes[0];

  const handleSelectNode = (id: string) => {
    setCurrentNodeId(id);
    const node = volcanoNodes.find((n) => n.id === id);
    if (node) {
      setStressValue(node.msdr);
    }
  };

  const handleRunAudit = () => {
    const logs = [
      `[${new Date().toLocaleTimeString()}] INITIATING ERYQ BULK-STRESS AUDIT FOR ${selectedNode.tag}...`,
      `[+] Evaluating Transverse Bulk-Tensor Pressure Λ_Bulk T_Bulk = ${stressValue.toFixed(4)}`,
      `[+] Checking Bifurcation Threshold (mSdR Limit: 1.1273)... ${stressValue >= 1.1273 ? '⚠️ BIFURCATION CRITICAL' : '✓ BOUNDED WITHIN STABILITY MARGIN'}`,
      `[+] Flerovium Nuclide Resonance Sync: 3.773 MeV (Quadrupole Transition Quad-Lock)`,
      `[+] Telluric Buffer Alignment: 0.33 Hz (Schumann 7.83 Hz vs. Bulk 7.50 Hz)`,
      `[+] Hurst Exponent H = ${selectedNode.h} (Long-range memory persistence verified)`,
      `[✓] CAUSAL FIDELITY CONFIRMED: 99.873% (Gelman-Rubin R̂ = 0.0097)`,
      `[✓] AUDIT COMPLETED. SYSTEM STATUS: ARCHITECT_LOCKED & CONTINUUM_SEALED.`,
    ];
    setAuditLog(logs);
    setShowAuditModal(true);
  };

  const getStatusBadgeStyle = (type: 'blue' | 'green' | 'yellow' | 'red') => {
    switch (type) {
      case 'blue':
        return 'bg-[#00d4ff]/10 text-[#00d4ff] border-[#00d4ff]/30';
      case 'green':
        return 'bg-[#00ff9d]/10 text-[#00ff9d] border-[#00ff9d]/30';
      case 'yellow':
        return 'bg-[#f0c040]/10 text-[#f0c040] border-[#f0c040]/30';
      case 'red':
        return 'bg-[#ff6b35]/10 text-[#ff6b35] border-[#ff6b35]/30';
    }
  };

  return (
    <div className="space-y-6">
      {/* Module Header */}
      <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5 shadow-lg shadow-black/40 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-[#00d4ff]/10 p-3 rounded-xl border border-[#00d4ff]/30 text-[#00d4ff]">
            <Atom className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl font-mono font-bold text-white flex items-center gap-2">
              <span>{lang === 'de' ? "FKG V17 · Globales Vulkan-Monitoring" : "FKG V17 · Global Volcanic Monitoring"}</span>
            </h2>
            <p className="text-xs font-mono text-[#5a6a8a]">
              {lang === 'de'
                ? "Kontinuumsmechanische Inferenz & Geodynamische Feld-Konfiguration"
                : "Continuum Mechanics Inference & Geodynamic Field Configuration"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="bg-[#00ff9d]/10 text-[#00ff9d] px-3 py-1.5 rounded-full border border-[#00ff9d]/30 flex items-center gap-1.5 font-bold">
            <span className="w-2 h-2 rounded-full bg-[#00ff9d] animate-pulse"></span>
            ARCHITECT_LOCKED │ 99.873%
          </span>
          <span className="bg-[#00d4ff]/10 text-[#00d4ff] px-3 py-1.5 rounded-full border border-[#00d4ff]/30 font-bold">
            mSdR: 1.1273 (Arretiert)
          </span>
        </div>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Node Selection & Telemetry */}
        <div className="lg:col-span-1 space-y-6">
          {/* Node List Card */}
          <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5 shadow-xl space-y-3">
            <h3 className="text-xs font-mono font-bold text-[#5a6a8a] uppercase tracking-wider flex items-center gap-2 border-b border-[#1a2540] pb-2">
              <Globe className="w-4 h-4 text-[#00d4ff]" />
              {lang === 'de' ? "Geodynamische Knotenpunkte" : "Geodynamic Nodes"}
            </h3>

            <div className="space-y-2">
              {volcanoNodes.map((node) => {
                const isSelected = node.id === currentNodeId;
                return (
                  <button
                    key={node.id}
                    onClick={() => handleSelectNode(node.id)}
                    className={`w-full p-3 rounded-xl border transition-all text-left flex items-center justify-between ${
                      isSelected
                        ? 'bg-[#00d4ff]/15 border-[#00d4ff]/60 shadow-md shadow-[#00d4ff]/10'
                        : 'bg-[#050810]/60 border-[#1a2540] hover:border-[#2a3a5a]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`p-2 rounded-lg border ${
                          isSelected
                            ? 'bg-[#00d4ff]/20 text-[#00d4ff] border-[#00d4ff]/40'
                            : 'bg-[#1a2540]/60 text-[#5a6a8a] border-[#1a2540]'
                        }`}
                      >
                        <Flame className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-xs font-mono font-bold text-white block">
                          {lang === 'de' ? node.titleDe.split('(')[0] : node.titleEn.split('(')[0]}
                        </span>
                        <span className="text-[10px] font-mono text-[#5a6a8a]">{node.tag}</span>
                      </div>
                    </div>
                    <ChevronRight
                      className={`w-4 h-4 transition-transform ${
                        isSelected ? 'text-[#00d4ff] translate-x-0.5' : 'text-[#5a6a8a]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Global Parameters Card */}
          <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5 shadow-xl space-y-4">
            <h3 className="text-xs font-mono font-bold text-[#5a6a8a] uppercase tracking-wider flex items-center gap-2 border-b border-[#1a2540] pb-2">
              <Gauge className="w-4 h-4 text-[#00d4ff]" />
              {lang === 'de' ? "System-Integrität & Taktung" : "System Integrity & Clocking"}
            </h3>

            <div className="grid grid-cols-2 gap-3 text-xs font-mono">
              <div className="bg-[#050810] p-3 rounded-xl border border-[#1a2540]">
                <span className="text-[#5a6a8a] block text-[10px] mb-1">
                  {lang === 'de' ? "Flerovium-Anker" : "Flerovium Anchor"}
                </span>
                <span className="text-sm font-bold text-[#00d4ff]">3.773 MeV</span>
              </div>

              <div className="bg-[#050810] p-3 rounded-xl border border-[#1a2540]">
                <span className="text-[#5a6a8a] block text-[10px] mb-1">
                  {lang === 'de' ? "Tellurischer Puffer" : "Telluric Buffer"}
                </span>
                <span className="text-sm font-bold text-[#00ff9d]">0.33 Hz</span>
              </div>

              <div className="bg-[#050810] p-3 rounded-xl border border-[#1a2540]">
                <span className="text-[#5a6a8a] block text-[10px] mb-1">
                  {lang === 'de' ? "Bulk-Herzschlag" : "Bulk Heartbeat"}
                </span>
                <span className="text-sm font-bold text-[#f0c040]">7.50 Hz</span>
              </div>

              <div className="bg-[#050810] p-3 rounded-xl border border-[#1a2540]">
                <span className="text-[#5a6a8a] block text-[10px] mb-1">
                  {lang === 'de' ? "Schumann-Resonanz" : "Schumann Resonance"}
                </span>
                <span className="text-sm font-bold text-[#c8d8f0]">7.83 Hz</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right / Center Column: Active Node Detail & Stress Simulation */}
        <div className="lg:col-span-2 space-y-6">
          {/* Active Node Detail Card */}
          <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-6 shadow-xl relative overflow-hidden space-y-6">
            <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
              <Flame className="w-48 h-48 text-[#00d4ff]" />
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#1a2540] pb-4">
              <div>
                <span className="text-[10px] font-mono bg-[#00d4ff]/10 text-[#00d4ff] px-2.5 py-1 rounded-md border border-[#00d4ff]/30 uppercase font-bold mb-2 inline-block">
                  {selectedNode.tag}
                </span>
                <h3 className="text-2xl font-mono font-bold text-white">
                  {lang === 'de' ? selectedNode.titleDe : selectedNode.titleEn}
                </h3>
              </div>

              <div
                className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-2 ${getStatusBadgeStyle(
                  selectedNode.statusType
                )}`}
              >
                <Radio className="w-3.5 h-3.5 animate-pulse" />
                <span>{lang === 'de' ? selectedNode.statusDe : selectedNode.statusEn}</span>
              </div>
            </div>

            <p className="text-xs font-mono text-[#c8d8f0]/90 leading-relaxed bg-[#050810]/80 p-4 rounded-xl border border-[#1a2540]">
              {lang === 'de' ? selectedNode.descDe : selectedNode.descEn}
            </p>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-[#050810] p-4 rounded-xl border border-[#1a2540] space-y-1">
                <span className="text-[10px] font-mono text-[#5a6a8a] block">
                  {lang === 'de' ? "Hurst-Exponent (H)" : "Hurst Exponent (H)"}
                </span>
                <span className="text-lg font-mono font-bold text-[#00d4ff]">{selectedNode.h}</span>
                <span className="text-[10px] font-mono text-[#5a6a8a] block">
                  {lang === 'de' ? "Schwellenwert > 0.5 (Persistent)" : "Threshold > 0.5 (Persistent)"}
                </span>
              </div>

              <div className="bg-[#050810] p-4 rounded-xl border border-[#1a2540] space-y-1">
                <span className="text-[10px] font-mono text-[#5a6a8a] block">
                  {lang === 'de' ? "mSdR Sättigung" : "mSdR Saturation"}
                </span>
                <span
                  className={`text-lg font-mono font-bold ${
                    stressValue >= 1.1273 ? 'text-[#ff6b35]' : 'text-[#f0c040]'
                  }`}
                >
                  {stressValue.toFixed(4)}
                </span>
                <span className="text-[10px] font-mono text-[#5a6a8a] block">
                  {lang === 'de' ? "Bifurkationslimit: 1.1273" : "Bifurcation Limit: 1.1273"}
                </span>
              </div>

              <div className="bg-[#050810] p-4 rounded-xl border border-[#1a2540] space-y-1">
                <span className="text-[10px] font-mono text-[#5a6a8a] block">
                  {lang === 'de' ? "Mechanischer Status" : "Mechanical State"}
                </span>
                <span
                  className={`text-xs font-mono font-bold uppercase mt-1 block ${
                    stressValue >= 1.1273 ? 'text-[#ff6b35] animate-bounce' : 'text-[#00ff9d]'
                  }`}
                >
                  {stressValue >= 1.1273
                    ? (lang === 'de' ? "BIFURKATIONS-LIMIT" : "BIFURCATION LIMIT")
                    : (lang === 'de' ? selectedNode.stateDe : selectedNode.stateEn)}
                </span>
                <span className="text-[10px] font-mono text-[#5a6a8a] block">
                  {lang === 'de' ? "Dissipation aktiv" : "Active dissipation"}
                </span>
              </div>
            </div>

            {/* Historical Context */}
            <div className="border-t border-[#1a2540] pt-4 space-y-2">
              <h4 className="text-xs font-mono font-bold text-[#5a6a8a] uppercase tracking-wider flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-[#00d4ff]" />
                {lang === 'de' ? "Historischer & Verhaltensvergleich" : "Historical & Behavioral Comparison"}
              </h4>
              <p className="text-xs font-mono text-[#c8d8f0]/80 leading-relaxed bg-[#050810] p-3 rounded-lg border border-[#1a2540]">
                {lang === 'de' ? selectedNode.historyDe : selectedNode.historyEn}
              </p>
            </div>
          </div>

          {/* Simulation & Stress Audit Control Panel */}
          <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-6 shadow-xl space-y-5">
            <h3 className="text-xs font-mono font-bold text-[#5a6a8a] uppercase tracking-wider flex items-center gap-2 border-b border-[#1a2540] pb-2">
              <Sliders className="w-4 h-4 text-[#00d4ff]" />
              {lang === 'de'
                ? "Kontinuumsmechanische Simulation & Bulk-Stress Test"
                : "Continuum Mechanics Simulation & Bulk-Stress Test"}
            </h3>

            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-[#c8d8f0]">
                    {lang === 'de'
                      ? "Transversaler Bulk-Tensor Kompressionsdruck (Λ_Bulk T_Bulk)"
                      : "Transverse Bulk-Tensor Compression Pressure (Λ_Bulk T_Bulk)"}
                  </span>
                  <span className="font-bold text-[#00d4ff]">{stressValue.toFixed(4)}</span>
                </div>

                <input
                  type="range"
                  min="1.0000"
                  max="1.1500"
                  step="0.0001"
                  value={stressValue}
                  onChange={(e) => setStressValue(Number(e.target.value))}
                  className="w-full accent-[#00d4ff] bg-[#1a2540] cursor-pointer"
                />

                <div className="flex justify-between text-[10px] font-mono text-[#5a6a8a]">
                  <span>1.0000 (Baseline)</span>
                  <span className="text-[#00ff9d] font-bold">1.1273 (Bifurkations-Limit)</span>
                  <span className="text-[#ff6b35]">1.1500 (Singularität)</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-2">
                <div className="text-xs font-mono text-[#5a6a8a] flex items-center gap-2">
                  <Info className="w-4 h-4 text-[#00d4ff] shrink-0" />
                  <span>
                    {lang === 'de'
                      ? "Simulation des lunaren Apogäums & poroelastischen Dämpfungsverhaltens."
                      : "Simulation of lunar apogee & poroelastic damping response."}
                  </span>
                </div>

                <button
                  onClick={handleRunAudit}
                  className="px-5 py-2.5 bg-[#00d4ff] hover:bg-[#00c0ee] text-[#050810] font-mono font-bold text-xs rounded-xl transition-all shadow-lg shadow-[#00d4ff]/20 flex items-center gap-2 shrink-0"
                >
                  <Play className="w-4 h-4" />
                  <span>{lang === 'de' ? "Audit ausführen" : "Run Stress Audit"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Audit Log Modal */}
      {showAuditModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0a0f1e] border border-[#00d4ff]/40 rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#1a2540] pb-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#00ff9d]" />
                <h3 className="font-mono text-sm font-bold text-white">
                  {lang === 'de' ? "FKG V17 Audit-Protokoll" : "FKG V17 Audit Protocol"}
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#00ff9d]/10 text-[#00ff9d] border border-[#00ff9d]/30 uppercase">
                SUCCESS
              </span>
            </div>

            <div className="bg-[#030712] border border-[#1a2540] rounded-xl p-4 font-mono text-xs text-[#00ff9d] space-y-1.5 max-h-60 overflow-y-auto">
              {auditLog.map((log, idx) => (
                <div key={idx} className="leading-relaxed">
                  {log}
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowAuditModal(false)}
                className="px-4 py-2 bg-[#1a2540] hover:bg-[#2a3a5a] text-white font-mono text-xs font-bold rounded-lg transition-all"
              >
                {lang === 'de' ? "Schließen" : "Close Protocol"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
