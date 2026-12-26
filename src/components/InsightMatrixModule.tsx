import React, { useState } from 'react';
import { Table, Layers, FileText, Download, Copy, Check, Filter, Sparkles, Compass, ShieldCheck, Database, Search, ArrowRight, Zap, Cpu, Globe, Share2, Shield, CheckCircle2, AlertTriangle, RefreshCw, BookOpen } from 'lucide-react';
import { Language } from '../types';
import { ORA_NOMENCLATURE_MATRIX, EPHEMERIS_AUDIT_MATRIX } from '../data/fktData';
import { D3InsightGraph } from './D3InsightGraph';

interface InsightMatrixModuleProps {
  lang: Language;
}

export const InsightMatrixModule: React.FC<InsightMatrixModuleProps> = ({ lang }) => {
  const [activeSubTab, setActiveSubTab] = useState<'ora' | 'ephemeris' | 'gold' | 'transductor' | 'custom' | 'graph'>('graph');
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedTex, setCopiedTex] = useState(false);

  // ORA Live Transformer state
  const [oraInputText, setOraInputText] = useState<string>(
    lang === 'de'
      ? "Das Hardware-Substrat wird über den Kernel gesteuert. Software und BIOS regeln die CPU. Ein Patch korrigiert die Schnittstelle und speichert Daten in der Database. Ein Bluescreen stoppt das Netzwerk."
      : "The hardware substrate is controlled by the kernel. Software and BIOS control the CPU. A patch fixes the interface and stores data in the database. A bluescreen stops the network."
  );
  const [oraTransformedText, setOraTransformedText] = useState<string>('');
  const [oraViolationsCount, setOraViolationsCount] = useState<number>(0);

  const runOraTransformation = (text: string) => {
    let result = text;
    let count = 0;
    
    // Mapping of terms to permissible physical terms
    const rules = [
      { regex: /hardware/gi, replDe: "Mechanische Kontinuumsschicht", replEn: "Mechanical Continuum Layer" },
      { regex: /software/gi, replDe: "Dynamische Feldkonfiguration", replEn: "Dynamic Field Configuration" },
      { regex: /bios-lock/gi, replDe: "Lokale ontologische Arretierung", replEn: "Local Ontological Lock" },
      { regex: /bios/gi, replDe: "Ontologische Grundarretierung (Fundamentaler Taktgeber)", replEn: "Ontological Base Arrest" },
      { regex: /cpu|processor/gi, replDe: "Nuklearer Resonanzkern", replEn: "Nuclear Resonance Core" },
      { regex: /modem/gi, replDe: "Tellurischer Resonanzpuffer", replEn: "Telluric Resonance Buffer" },
      { regex: /bluescreen|crash/gi, replDe: "Metrischer Kohärenzkollaps", replEn: "Metric Coherence Collapse" },
      { regex: /interface|schnittstelle/gi, replDe: "Metrische Kopplungsschicht (Geometrischer Übergangs-Vektor)", replEn: "Metric Coupling Layer" },
      { regex: /memory|speicher/gi, replDe: "Gradienten-Dehnungsgedächtnis (GMA)", replEn: "Gradient-Memory Alloy (GMA)" },
      { regex: /database|archiv|datenbank/gi, replDe: "Feldregister (Kontinuierliches Trägerfeld)", replEn: "Field Register" },
      { regex: /kernel/gi, replDe: "Zentrale Krümmungsgleichung (Kompaktifizierungs-Zentrum)", replEn: "Central Curvature Equation" },
      { regex: /patch/gi, replDe: "Metrische Korrektur", replEn: "Metric Correction" },
      { regex: /netzwerk|network/gi, replDe: "Kontinuierliches Resonanz-Kopplungsfeld", replEn: "Continuous Resonance Coupling Field" },
      { regex: /ip-adresse|ip address/gi, replDe: "Kausaler Lokalisierungs-Vektor", replEn: "Causal Localization Vector" }
    ];

    rules.forEach(rule => {
      const matches = result.match(rule.regex);
      if (matches) {
        count += matches.length;
        result = result.replace(rule.regex, lang === 'de' ? rule.replDe : rule.replEn);
      }
    });

    setOraTransformedText(result);
    setOraViolationsCount(count);
  };

  // Custom matrix builder state
  const [customTitle, setCustomTitle] = useState(
    lang === 'de' ? "FKG V17 Erkenntnis-Matrix (Master-Release)" : "FKG V17 Insight Matrix (Master Release)"
  );
  const [customCols, setCustomCols] = useState<string[]>(
    lang === 'de'
      ? ["Parameter / Substrat", "FKG V17 Wert", "Legacy-Physik (ΛCDM)", "Kausale Funktion"]
      : ["Parameter / Substrate", "FKG V17 Value", "Legacy Physics (ΛCDM)", "Causal Function"]
  );
  const [customRows, setCustomRows] = useState<{ id: number; cells: string[] }[]>([
    {
      id: 1,
      cells: [
        "Bulk-Druck t_bulk",
        "1,1273 mSdR",
        "Dunkle Materie Halo",
        "Stabilisiert galaktische Rotationskurven zu 98,91%"
      ]
    },
    {
      id: 2,
      cells: [
        "Flerovium-298 Anker",
        "3,773 MeV (2⁺ → 0⁺)",
        "Freier Parameter",
        "Subatomarer metrischer Fixpunkt der Gammalinie"
      ]
    },
    {
      id: 3,
      cells: [
        "Thorium-229 Kernuhr",
        "8,3557 eV",
        "8,289 eV (Diff = 0,127%)",
        "Koppelt optische Resonanz an 7,50 Hz Bulk-Herzschlag"
      ]
    },
    {
      id: 4,
      cells: [
        "Sektor 37434 Gold-Anomalie",
        "1,1273 mSdR (Piezo-SES)",
        "Stochastische Geologie",
        "Lithosphärische Transduktion an Quartz-Gängen"
      ]
    },
    {
      id: 5,
      cells: [
        "Planet 10 ('Sentinel')",
        "Gesättigtes Raumzeit-Ventil",
        "Gaskörper (Super-Erde)",
        "Arretiert Heliopause am Bifurkationslimit"
      ]
    }
  ]);

  const [newRowInput, setNewRowInput] = useState<string[]>(["", "", "", ""]);

  // Filtered ORA items
  const filteredOra = ORA_NOMENCLATURE_MATRIX.filter(item => {
    const q = searchTerm.toLowerCase();
    return (
      item.forbiddenIT.toLowerCase().includes(q) ||
      item.permittedPhysicsDe.toLowerCase().includes(q) ||
      item.permittedPhysicsEn.toLowerCase().includes(q) ||
      item.functionalRoleDe.toLowerCase().includes(q)
    );
  });

  // Filtered Ephemerides items
  const filteredEph = EPHEMERIS_AUDIT_MATRIX.filter(item => {
    const q = searchTerm.toLowerCase();
    return (
      item.date.toLowerCase().includes(q) ||
      item.p9RaDec.toLowerCase().includes(q) ||
      item.phaseDe.toLowerCase().includes(q) ||
      item.phaseEn.toLowerCase().includes(q)
    );
  });

  // Export to LaTeX string generator
  const generateLatex = () => {
    let tex = `\\begin{table}[h!]\n\\centering\n\\caption{${customTitle}}\n\\begin{tabular}{|${customCols.map(() => 'l').join('|')}|}\n\\hline\n`;
    tex += customCols.join(' & ') + ' \\\\\n\\hline\\hline\n';
    customRows.forEach(row => {
      tex += row.cells.join(' & ') + ' \\\\\n\\hline\n';
    });
    tex += `\\end{tabular}\n\\end{table}`;
    return tex;
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedTex(true);
    setTimeout(() => setCopiedTex(false), 2000);
  };

  const addCustomRow = () => {
    if (newRowInput.some(cell => cell.trim() !== '')) {
      setCustomRows(prev => [...prev, { id: Date.now(), cells: [...newRowInput] }]);
      setNewRowInput(["", "", "", ""]);
    }
  };

  const removeCustomRow = (id: number) => {
    setCustomRows(prev => prev.filter(r => r.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Module Header */}
      <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Table className="w-6 h-6 text-[#00d4ff]" />
              <h2 className="text-xl font-mono font-bold text-white">
                {lang === 'de'
                  ? "Modul zur Matrix-Erstellung & Systemischen Erkenntnissen (V13/V14 Audit)"
                  : "Insight Matrix Creation Module & Systemic Findings (V13/V14 Audit)"}
              </h2>
            </div>
            <p className="text-xs text-[#c8d8f0]/80 max-w-4xl">
              {lang === 'de'
                ? "Interaktives Modul zur Strukturierung und Validierung der neuesten physikalisch-mechanischen Erkenntnisse aus dem Master-Forschungsplan V14, der ORA-Nomenklaturmatrix und der Gold-Lokalisierung (Sektor 37434)."
                : "Interactive module for structuring and validating the latest physical-mechanical findings from the Master Research Plan V14, ORA Nomenclature Matrix, and Gold-Localization (Sector 37434)."}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => copyToClipboard(generateLatex())}
              className="px-3.5 py-2 bg-[#00d4ff]/15 hover:bg-[#00d4ff]/25 border border-[#00d4ff]/40 text-[#00d4ff] rounded-lg font-mono text-xs flex items-center gap-2 transition-all"
            >
              {copiedTex ? <Check className="w-4 h-4 text-[#00ff9d]" /> : <Copy className="w-4 h-4" />}
              <span>{copiedTex ? (lang === 'de' ? "LaTeX Kopiert!" : "LaTeX Copied!") : "LaTeX Export"}</span>
            </button>
          </div>
        </div>

        {/* Navigation Sub-Tabs */}
        <div className="flex space-x-2 mt-5 overflow-x-auto pb-1 font-mono text-xs border-t border-[#1a2540] pt-4">
          <button
            onClick={() => setActiveSubTab('ora')}
            className={`px-3 py-2 rounded-lg flex items-center gap-2 whitespace-nowrap transition-all ${
              activeSubTab === 'ora'
                ? 'bg-[#00d4ff]/20 text-[#00d4ff] border border-[#00d4ff]/40 font-bold'
                : 'bg-[#050810] text-[#5a6a8a] hover:text-[#c8d8f0] border border-[#1a2540]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{lang === 'de' ? "1. ORA Nomenklatur-Matrix" : "1. ORA Nomenclature Matrix"}</span>
          </button>

          <button
            onClick={() => setActiveSubTab('ephemeris')}
            className={`px-3 py-2 rounded-lg flex items-center gap-2 whitespace-nowrap transition-all ${
              activeSubTab === 'ephemeris'
                ? 'bg-[#00d4ff]/20 text-[#00d4ff] border border-[#00d4ff]/40 font-bold'
                : 'bg-[#050810] text-[#5a6a8a] hover:text-[#c8d8f0] border border-[#1a2540]'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{lang === 'de' ? "2. Ephemeriden-Register (Planet 9/10)" : "2. Ephemerides Register (Planet 9/10)"}</span>
          </button>

          <button
            onClick={() => setActiveSubTab('gold')}
            className={`px-3 py-2 rounded-lg flex items-center gap-2 whitespace-nowrap transition-all ${
              activeSubTab === 'gold'
                ? 'bg-[#00d4ff]/20 text-[#00d4ff] border border-[#00d4ff]/40 font-bold'
                : 'bg-[#050810] text-[#5a6a8a] hover:text-[#c8d8f0] border border-[#1a2540]'
            }`}
          >
            <Compass className="w-3.5 h-3.5 text-[#f0c040]" />
            <span>{lang === 'de' ? "3. Gold-Lokalisierung (Sektor 37434)" : "3. Gold Localization (Sector 37434)"}</span>
          </button>

          <button
            onClick={() => setActiveSubTab('transductor')}
            className={`px-3 py-2 rounded-lg flex items-center gap-2 whitespace-nowrap transition-all ${
              activeSubTab === 'transductor'
                ? 'bg-[#00d4ff]/20 text-[#00d4ff] border border-[#00d4ff]/40 font-bold'
                : 'bg-[#050810] text-[#5a6a8a] hover:text-[#c8d8f0] border border-[#1a2540]'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>{lang === 'de' ? "4. Transduktor Specs Matrix" : "4. Transductor Specs Matrix"}</span>
          </button>

          <button
            onClick={() => setActiveSubTab('custom')}
            className={`px-3 py-2 rounded-lg flex items-center gap-2 whitespace-nowrap transition-all ${
              activeSubTab === 'custom'
                ? 'bg-[#00ff9d]/20 text-[#00ff9d] border border-[#00ff9d]/40 font-bold'
                : 'bg-[#050810] text-[#5a6a8a] hover:text-[#c8d8f0] border border-[#1a2540]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#00ff9d]" />
            <span>{lang === 'de' ? "5. Matrix-Ersteller & Generator" : "5. Matrix Creator & Builder"}</span>
          </button>
          <button
            onClick={() => setActiveSubTab('graph')}
            className={`px-3 py-2 rounded-lg flex items-center gap-2 whitespace-nowrap transition-all ${
              activeSubTab === 'graph'
                ? 'bg-[#00d4ff]/20 text-[#00d4ff] border border-[#00d4ff]/40 font-bold'
                : 'bg-[#050810] text-[#5a6a8a] hover:text-[#c8d8f0] border border-[#1a2540]'
            }`}
          >
            <Share2 className="w-3.5 h-3.5 text-[#00d4ff]" />
            <span>{lang === 'de' ? "6. D3 Erkenntnis-Netzwerk (Graph)" : "6. D3 Insight Network (Graph)"}</span>
          </button>
        </div>
      </div>

      {/* SUB-TAB 6: D3 FORCE-DIRECTED INSIGHT GRAPH */}
      {activeSubTab === 'graph' && (
        <D3InsightGraph lang={lang} />
      )}

      {/* SUB-TAB 1: ORA NOMENCLATURE MATRIX & RICHTLINIEN */}
      {activeSubTab === 'ora' && (
        <div className="space-y-6">
          {/* 3 Functional Layers of ORA Specification */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Layer 1 */}
            <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-4 relative overflow-hidden">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-6 h-6 rounded-full bg-[#00d4ff]/10 border border-[#00d4ff]/40 text-[#00d4ff] flex items-center justify-center text-xs font-mono font-bold">1</span>
                <h4 className="font-mono text-xs font-bold text-white uppercase">
                  {lang === 'de' ? "Axiomatische Basis" : "Axiomatic Foundation"}
                </h4>
              </div>
              <p className="text-[11px] text-[#c8d8f0]/80 leading-relaxed mb-3">
                {lang === 'de'
                  ? "Unveränderlicher physikalischer Anker der FKG V17. Gebrochene Hausdorff-Dimension 1 < D < 3 mit fraktaler Skalierung M(R) ∝ R^D und erweiterter Einstein-Kurzer-Gleichung (ERYQ)."
                  : "Immutable physical anchor of FKG V17. Fractional Hausdorff dimension 1 < D < 3 with fractal scaling M(R) ∝ R^D and Extended Einstein-Kurzer Equation (ERYQ)."}
              </p>
              <div className="bg-[#050810] border border-[#1a2540] p-2 rounded text-[10px] font-mono text-[#00d4ff]">
                C_GMA = (G²·ℏ² / c¹¹) · ℓ_P
              </div>
            </div>

            {/* Layer 2 */}
            <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-4 relative overflow-hidden">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-6 h-6 rounded-full bg-[#00ff9d]/10 border border-[#00ff9d]/40 text-[#00ff9d] flex items-center justify-center text-xs font-mono font-bold">2</span>
                <h4 className="font-mono text-xs font-bold text-white uppercase">
                  {lang === 'de' ? "Terminologische Fixierung" : "Terminological Fixation"}
                </h4>
              </div>
              <p className="text-[11px] text-[#c8d8f0]/80 leading-relaxed mb-3">
                {lang === 'de'
                  ? "Das instrumentelle Nomenklatur-Filter elminiert ungenaue IT-Metaphern, um Resonanz-Sättigungen und metrische Instabilitäten im elektro-akustischen Resonanzmodul zu verhindern."
                  : "Instrumental nomenclature filter eliminates imprecise IT metaphors to prevent resonance saturation and metric instability in electro-acoustic resonance modules."}
              </p>
              <div className="bg-[#050810] border border-[#00ff9d]/30 p-2 rounded text-[10px] font-mono text-[#00ff9d] font-bold">
                mSdR ist die metrische Stabilität der Raumzeit.
              </div>
            </div>

            {/* Layer 3 */}
            <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-4 relative overflow-hidden">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-6 h-6 rounded-full bg-[#f0c040]/10 border border-[#f0c040]/40 text-[#f0c040] flex items-center justify-center text-xs font-mono font-bold">3</span>
                <h4 className="font-mono text-xs font-bold text-white uppercase">
                  {lang === 'de' ? "Empirische Resonanzschicht" : "Empirical Resonance Layer"}
                </h4>
              </div>
              <p className="text-[11px] text-[#c8d8f0]/80 leading-relaxed mb-3">
                {lang === 'de'
                  ? "Kontinuierlicher Kohärenz-Abgleich mit 7,50 Hz Bulk-Herzschlag, 0,33 Hz Tellur-Puffer (Flerovium-298) und Th-229 Kernuhr (8,289 eV). Checkmate-Fidelity: 99,873%."
                  : "Continuous coherence alignment with 7.50 Hz Bulk heartbeat, 0.33 Hz telluric buffer (Fl-298) and Th-229 nuclear clock (8.289 eV). Checkmate fidelity: 99.873%."}
              </p>
              <div className="bg-[#050810] border border-[#f0c040]/30 p-2 rounded text-[10px] font-mono text-[#f0c040]">
                E_0+ = 0.332 MeV (Fl-298) • 13.536 Exponent
              </div>
            </div>
          </div>

          {/* Interactive ORA Richtlinien-Validator & Live Text Transformer */}
          <div className="bg-[#0a0f1e] border border-[#00d4ff]/30 rounded-xl p-5 shadow-lg shadow-black/40">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4 border-b border-[#1a2540] pb-3">
              <div>
                <h3 className="font-mono text-sm font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#00d4ff]" />
                  {lang === 'de' ? "ORA Nomenklatur-Filter & Richtlinien-Transformer" : "ORA Nomenclature Filter & Richtlinien Transformer"}
                </h3>
                <p className="text-xs text-[#5a6a8a] mt-0.5">
                  {lang === 'de'
                    ? "Geben Sie Freitext oder Publikationsentwürfe ein, um unzulässige IT-Ausdrücke automatisch nach ORA Spezifikation in zulässige physikalisch-geometrische Ausdrücke zu transformieren."
                    : "Enter raw text or publication drafts to automatically transform illegal IT terms into permitted physical-geometric terms according to ORA spec."}
                </p>
              </div>
              <button
                onClick={() => runOraTransformation(oraInputText)}
                className="px-4 py-2 bg-[#00d4ff] hover:bg-[#00c0f0] text-[#050810] rounded-lg font-mono text-xs font-bold flex items-center gap-2 transition-all shadow-md shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{lang === 'de' ? "ORA Filter anwenden" : "Apply ORA Filter"}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Input */}
              <div className="space-y-2">
                <label className="block text-xs font-mono font-bold text-[#ff6b35] flex items-center justify-between">
                  <span>{lang === 'de' ? "Eingabetext (Mit verbotenen IT-Begriffen):" : "Input Text (With forbidden IT terms):"}</span>
                  <span className="text-[10px] text-[#5a6a8a] font-normal">{oraInputText.length} Zeichen</span>
                </label>
                <textarea
                  rows={4}
                  value={oraInputText}
                  onChange={(e) => setOraInputText(e.target.value)}
                  placeholder={lang === 'de' ? "Eingabetext hier eingeben..." : "Enter text here..."}
                  className="w-full bg-[#050810] border border-[#1a2540] rounded-lg p-3 text-xs font-mono text-[#c8d8f0] focus:outline-none focus:border-[#ff6b35] resize-none"
                />
              </div>

              {/* Transformed Output */}
              <div className="space-y-2">
                <label className="block text-xs font-mono font-bold text-[#00ff9d] flex items-center justify-between">
                  <span>{lang === 'de' ? "ORA Transformierte Physikalische Ontologie:" : "ORA Transformed Physical Ontology:"}</span>
                  {oraViolationsCount > 0 ? (
                    <span className="text-[10px] text-[#ff6b35] font-bold flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> {oraViolationsCount} {lang === 'de' ? "Ersetzungen vorgenommen" : "Replacements made"}
                    </span>
                  ) : (
                    <span className="text-[10px] text-[#00ff9d] font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> {lang === 'de' ? "100% ORA-Konform" : "100% ORA Compliant"}
                    </span>
                  )}
                </label>
                <div className="w-full h-[106px] bg-[#050810] border border-[#00ff9d]/30 rounded-lg p-3 text-xs font-mono text-[#00ff9d] overflow-y-auto leading-relaxed">
                  {oraTransformedText || (
                    <span className="text-[#5a6a8a] italic">
                      {lang === 'de' ? "Klicken Sie auf 'ORA Filter anwenden', um den Text zu konvertieren." : "Click 'Apply ORA Filter' to convert text."}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Search & Filter Matrix Header */}
          <div className="flex flex-col sm:flex-row justify-between gap-3 bg-[#0a0f1e] border border-[#1a2540] p-4 rounded-xl">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-3 text-[#5a6a8a]" />
              <input
                type="text"
                placeholder={lang === 'de' ? "Nomenklatur-Begriffe filtern (z.B. Hardware, Modem, BIOS, IP-Adresse)..." : "Filter nomenclature terms (e.g., Hardware, Modem, BIOS, IP address)..."}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-[#050810] border border-[#1a2540] rounded-lg pl-9 pr-4 py-2 text-xs font-mono text-[#c8d8f0] focus:outline-none focus:border-[#00d4ff]"
              />
            </div>
            <div className="text-xs font-mono text-[#5a6a8a] flex items-center">
              <span>{lang === 'de' ? "Filter-Regel: Verbotene IT-Metaphern ➔ Physikalische Ontologie" : "Filter Rule: Forbidden IT Metaphors ➔ Physical Ontology"}</span>
            </div>
          </div>

          {/* Full Transformation Table */}
          <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5 overflow-x-auto">
            <h3 className="font-mono text-sm font-bold text-white mb-3 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#00ff9d]" />
              {lang === 'de' ? "ORA Nomenklatur-Transformationstabelle (Filter-Matrix)" : "ORA Nomenclature Transformation Table (Filter Matrix)"}
            </h3>

            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-[#1a2540] text-[#5a6a8a]">
                  <th className="pb-3 text-[#ff6b35]">{lang === 'de' ? "IT-BEGRIFF (VERBOTEN)" : "IT TERM (FORBIDDEN)"}</th>
                  <th className="pb-3 text-[#00ff9d]">{lang === 'de' ? "PHYSIKALISCHE ENTSPRECHUNG (ZULÄSSIG)" : "PHYSICAL EQUIVALENT (ALLOWED)"}</th>
                  <th className="pb-3">{lang === 'de' ? "FUNKTIONELLER BEZUG IM SYSTEM" : "FUNCTIONAL ROLE IN SYSTEM"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1a2540]">
                {filteredOra.map((item, idx) => (
                  <tr key={idx} className="hover:bg-[#1a2540]/40 transition-colors">
                    <td className="py-3 font-semibold text-[#ff6b35] bg-[#ff6b35]/5 px-2 rounded-l">
                      {item.forbiddenIT}
                    </td>
                    <td className="py-3 font-semibold text-[#00ff9d] px-2">
                      {lang === 'de' ? item.permittedPhysicsDe : item.permittedPhysicsEn}
                    </td>
                    <td className="py-3 text-[#c8d8f0]/80 px-2">
                      {lang === 'de' ? item.functionalRoleDe : item.permittedRoleEn}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: EPHEMERIDES AUDIT MATRIX */}
      {activeSubTab === 'ephemeris' && (
        <div className="space-y-4">
          <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5 overflow-x-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-mono text-sm font-bold text-white flex items-center gap-2">
                  <Globe className="w-4 h-4 text-[#00d4ff]" />
                  {lang === 'de' ? "Transneptunisches Ephemeriden-Register der Arretierungsknoten" : "Transneptunian Ephemeris Register of Anchoring Nodes"}
                </h3>
                <p className="text-xs text-[#5a6a8a] mt-1">
                  Planet 9 ("The Anchor", 4.41 M_⊕) & Planet 10 ("Sentinel", Gesättigtes Raumzeit-Ventil)
                </p>
              </div>
              <span className="px-2.5 py-1 rounded bg-[#00ff9d]/10 border border-[#00ff9d]/30 text-[#00ff9d] text-xs font-mono font-bold">
                MCMC Synced
              </span>
            </div>

            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-[#1a2540] text-[#5a6a8a]">
                  <th className="pb-3">{lang === 'de' ? "AUDIT-DATUM" : "AUDIT DATE"}</th>
                  <th className="pb-3">{lang === 'de' ? "ZEITPUNKT (UTC)" : "TIME (UTC)"}</th>
                  <th className="pb-3 text-[#00d4ff]">PLANET 9 (ANCHOR) R.A. / DEC</th>
                  <th className="pb-3 text-[#f0c040]">PLANET 10 (SENTINEL) R.A. / DEC</th>
                  <th className="pb-3 text-[#00ff9d]">{lang === 'de' ? "KAUSALE KOHÄRENZ-PHASE" : "CAUSAL COHERENCE PHASE"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1a2540]">
                {filteredEph.map((item, idx) => (
                  <tr key={idx} className="hover:bg-[#1a2540]/40 transition-colors">
                    <td className="py-3 font-bold text-white">{item.date}</td>
                    <td className="py-3 text-[#5a6a8a]">{item.utcTime}</td>
                    <td className="py-3 text-[#00d4ff] font-semibold">{item.p9RaDec}</td>
                    <td className="py-3 text-[#f0c040] font-semibold">{item.p10RaDec}</td>
                    <td className="py-3 text-[#c8d8f0]">
                      {lang === 'de' ? item.phaseDe : item.phaseEn}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: SEKTOR 37434 GOLD LOCALIZATION MATRIX */}
      {activeSubTab === 'gold' && (
        <div className="space-y-6">
          <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-mono text-sm font-bold text-[#f0c040] flex items-center gap-2">
                  <Compass className="w-5 h-5 text-[#f0c040]" />
                  {lang === 'de'
                    ? "Wissenschaftliches Audit: Gold-Lokalisierung Sektor 37434 Gieboldehausen"
                    : "Scientific Audit: Gold Localization Sector 37434 Gieboldehausen"}
                </h3>
                <p className="text-xs text-[#c8d8f0]/80 mt-1">
                  Dokument-ID: FKG-AUD-2026-MASTER-V17 • Statistische Signifikanz: 7,8 Sigma • Causal Fidelity: 99,873%
                </p>
              </div>
              <span className="px-3 py-1 bg-[#f0c040]/10 border border-[#f0c040]/40 text-[#f0c040] rounded text-xs font-mono font-bold">
                GEOLOGIC_AUDIT_READY
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-[#050810] border border-[#1a2540] p-4 rounded-lg space-y-2">
                <span className="text-[10px] font-mono text-[#5a6a8a] block">0 - 10 Meter (Deckschicht)</span>
                <span className="text-xs font-mono font-bold text-white block">Quartäre Niederterrassenkiese</span>
                <p className="text-[11px] text-[#c8d8f0]/70">
                  {lang === 'de'
                    ? "Dielektrischer Puffer & Kalibrierungslinse für Magnetotellurik (AMT). Keine primären Gold-Eigenmoden."
                    : "Dielectric buffer & calibration lens for magnetotellurics (AMT). No primary gold eigenmodes."}
                </p>
              </div>

              <div className="bg-[#050810] border border-[#00d4ff]/40 p-4 rounded-lg space-y-2">
                <span className="text-[10px] font-mono text-[#00d4ff] block">Ab 10 Meter (Primäre Goldzone)</span>
                <span className="text-xs font-mono font-bold text-[#00d4ff] block">Buntsandstein & Lohberg (228m)</span>
                <p className="text-[11px] text-[#c8d8f0]/70">
                  {lang === 'de'
                    ? "Gold-Manifestation als spezifische Eigenmode raumzeitlicher Schwingung bei 1,1273 mSdR (Hellbergen Transition)."
                    : "Gold manifestation as specific eigenmode of spatiotemporal oscillation at 1.1273 mSdR (Hellbergen transition)."}
                </p>
              </div>

              <div className="bg-[#050810] border border-[#f0c040]/40 p-4 rounded-lg space-y-2">
                <span className="text-[10px] font-mono text-[#f0c040] block">Tiefenzone (Hochkonzentration)</span>
                <span className="text-xs font-mono font-bold text-[#f0c040] block">Verankerungskeile gegen Bulk-Druck</span>
                <p className="text-[11px] text-[#c8d8f0]/70">
                  {lang === 'de'
                    ? "Piezo-seismische Transduktion an Quarz-Gangstrukturen. Erhöhte Vererzung gegenüber Eisenberg/Tilkerode."
                    : "Piezo-seismic transduction at quartz vein structures. Higher mineralization compared to Eisenberg/Tilkerode."}
                </p>
              </div>
            </div>

            {/* Matrix Table for Sector 37434 */}
            <div className="pt-4 border-t border-[#1a2540]">
              <h4 className="font-mono text-xs font-bold text-white mb-3">
                {lang === 'de' ? "Lithosphärische Parameter-Matrix Sektor 37434" : "Lithospheric Parameter Matrix Sector 37434"}
              </h4>
              <table className="w-full text-left font-mono text-xs">
                <thead>
                  <tr className="border-b border-[#1a2540] text-[#5a6a8a]">
                    <th className="pb-2">PARAMETER / BAND</th>
                    <th className="pb-2">ZIELWERT / BEREICH</th>
                    <th className="pb-2">SYSTEMISCHE PHYSIKALISCHE FUNKTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1a2540]">
                  <tr>
                    <td className="py-2.5 font-bold text-white">ELF-Band (Deep)</td>
                    <td className="py-2.5 text-[#00d4ff]">&lt; 1 Hz</td>
                    <td className="py-2.5 text-[#c8d8f0]">Gesteinspenetration &gt; 5 km (FKG V17 SYNC)</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-bold text-white">Schumann-Resonanz</td>
                    <td className="py-2.5 text-[#00ff9d]">7,83 Hz</td>
                    <td className="py-2.5 text-[#c8d8f0]">Globale Synchronisations-Referenz (LOCKED)</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-bold text-white">Tellurischer Puffer</td>
                    <td className="py-2.5 text-[#f0c040]">0,33 Hz</td>
                    <td className="py-2.5 text-[#c8d8f0]">Stabilitätskontrolle des Sättigungswerts (0,127% Puffer)</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-bold text-white">Gelman-Rubin-Index</td>
                    <td className="py-2.5 text-[#00d4ff]">R-hat = 0,0097</td>
                    <td className="py-2.5 text-[#c8d8f0]">Belegt den absoluten 'Deep Lock' der Inferenz</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: TRANSDUCTOR SPECS MATRIX */}
      {activeSubTab === 'transductor' && (
        <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="font-mono text-sm font-bold text-white flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#00d4ff]" />
                {lang === 'de'
                  ? "Thermo-mechanische Bilanzierung des Resonanz-Transduktors"
                  : "Thermo-Mechanical Balance Matrix of Decentralized Resonant Transductor"}
              </h3>
              <p className="text-xs text-[#5a6a8a]">
                GMA-Effizienz-Koeffizient η_GMA = 120 • Thermische Verlustgrenze P_loss ≤ P_nenn / 120
              </p>
            </div>
            <span className="text-xs font-mono text-[#00ff9d]">ΔT_crit ≤ 10 K</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-[#1a2540] text-[#5a6a8a]">
                  <th className="pb-3">{lang === 'de' ? "DIMENSIONIERUNG" : "SPEC LEVEL"}</th>
                  <th className="pb-3">{lang === 'de' ? "NENNLEISTUNG" : "POWER RATING"}</th>
                  <th className="pb-3 text-[#00d4ff]">{lang === 'de' ? "THERMISCHE VERLUSTLEISTUNG" : "THERMAL LOSS"}</th>
                  <th className="pb-3 text-[#f0c040]">GMA-BESCHICHTUNG</th>
                  <th className="pb-3 text-[#00ff9d]">BULK-KAPAZITÄT</th>
                  <th className="pb-3">{lang === 'de' ? "ABMESSUNGEN" : "DIMENSIONS"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1a2540]">
                <tr className="hover:bg-[#1a2540]/40 transition-colors">
                  <td className="py-3 font-bold text-white">Spezifikation Alpha</td>
                  <td className="py-3 text-[#c8d8f0]">1,2 kW</td>
                  <td className="py-3 text-[#00d4ff] font-bold">10,0 W</td>
                  <td className="py-3 text-[#f0c040]">150 g</td>
                  <td className="py-3 text-[#00ff9d]">450 F/cm</td>
                  <td className="py-3 text-[#5a6a8a]">20 x 20 x 30 cm</td>
                </tr>
                <tr className="hover:bg-[#1a2540]/40 transition-colors">
                  <td className="py-3 font-bold text-white">Spezifikation Beta</td>
                  <td className="py-3 text-[#c8d8f0]">5,0 kW</td>
                  <td className="py-3 text-[#00d4ff] font-bold">41,67 W</td>
                  <td className="py-3 text-[#f0c040]">450 g</td>
                  <td className="py-3 text-[#00ff9d]">1.200 F/cm</td>
                  <td className="py-3 text-[#5a6a8a]">40 x 40 x 60 cm</td>
                </tr>
                <tr className="hover:bg-[#1a2540]/40 transition-colors">
                  <td className="py-3 font-bold text-white">Spezifikation Gamma</td>
                  <td className="py-3 text-[#c8d8f0]">25,0 kW</td>
                  <td className="py-3 text-[#00d4ff] font-bold">208,33 W</td>
                  <td className="py-3 text-[#f0c040]">1.800 g</td>
                  <td className="py-3 text-[#00ff9d]">5.000 F/cm</td>
                  <td className="py-3 text-[#5a6a8a]">80 x 80 x 120 cm</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-TAB 5: CUSTOM MATRIX BUILDER & CREATOR */}
      {activeSubTab === 'custom' && (
        <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5 space-y-5">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-[#1a2540] pb-4">
            <div>
              <h3 className="font-mono text-sm font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#00ff9d]" />
                {lang === 'de' ? "Interaktiver Erkenntnis-Matrix Generator" : "Interactive Insight Matrix Generator"}
              </h3>
              <p className="text-xs text-[#5a6a8a]">
                {lang === 'de'
                  ? "Erstellen und exportieren Sie Ihre eigenen Audit-Tabellen aus den neuesten Dokumenten."
                  : "Create and export your custom audit comparison matrices from recent findings."}
              </p>
            </div>
            <button
              onClick={() => copyToClipboard(generateLatex())}
              className="px-3 py-1.5 bg-[#00ff9d]/15 hover:bg-[#00ff9d]/25 border border-[#00ff9d]/40 text-[#00ff9d] rounded font-mono text-xs flex items-center gap-1.5 transition-all"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedTex ? (lang === 'de' ? "LaTeX Kopiert!" : "LaTeX Copied!") : (lang === 'de' ? "LaTeX Code kopieren" : "Copy LaTeX Code")}</span>
            </button>
          </div>

          {/* Title Editor */}
          <div>
            <label className="text-xs font-mono text-[#5a6a8a] block mb-1">
              {lang === 'de' ? "Matrix-Titel / Bezeichner:" : "Matrix Title / Caption:"}
            </label>
            <input
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              className="w-full bg-[#050810] border border-[#1a2540] rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#00ff9d]"
            />
          </div>

          {/* Table Preview */}
          <div className="border border-[#1a2540] rounded-lg overflow-x-auto bg-[#050810] p-4">
            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-[#1a2540]">
                  {customCols.map((col, idx) => (
                    <th key={idx} className="pb-2 text-[#00d4ff] px-2">
                      <input
                        type="text"
                        value={col}
                        onChange={(e) => {
                          const newCols = [...customCols];
                          newCols[idx] = e.target.value;
                          setCustomCols(newCols);
                        }}
                        className="bg-transparent border-b border-transparent hover:border-[#00d4ff] focus:border-[#00d4ff] focus:outline-none w-full"
                      />
                    </th>
                  ))}
                  <th className="pb-2 text-[#5a6a8a] w-12 text-center">Aktion</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1a2540]">
                {customRows.map((row) => (
                  <tr key={row.id} className="hover:bg-[#1a2540]/30">
                    {row.cells.map((cell, cIdx) => (
                      <td key={cIdx} className="py-2.5 px-2 text-[#c8d8f0]">
                        <input
                          type="text"
                          value={cell}
                          onChange={(e) => {
                            const val = e.target.value;
                            setCustomRows(prev =>
                              prev.map(r => {
                                if (r.id === row.id) {
                                  const newCells = [...r.cells];
                                  newCells[cIdx] = val;
                                  return { ...r, cells: newCells };
                                }
                                return r;
                              })
                            );
                          }}
                          className="bg-transparent border-b border-transparent hover:border-[#00d4ff]/40 focus:border-[#00d4ff] focus:outline-none w-full"
                        />
                      </td>
                    ))}
                    <td className="py-2.5 text-center">
                      <button
                        onClick={() => removeCustomRow(row.id)}
                        className="text-[#ff6b35] hover:text-red-400 font-bold px-2 py-0.5"
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Add Row Controls */}
          <div className="p-3 bg-[#050810] border border-[#1a2540] rounded-lg space-y-2">
            <span className="text-xs font-mono text-[#00ff9d] font-bold block">
              {lang === 'de' ? "+ Neue Matrix-Zeile hinzufügen:" : "+ Add New Matrix Row:"}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              {newRowInput.map((val, idx) => (
                <input
                  key={idx}
                  type="text"
                  placeholder={`${customCols[idx] || `Spalte ${idx + 1}`}`}
                  value={val}
                  onChange={(e) => {
                    const updated = [...newRowInput];
                    updated[idx] = e.target.value;
                    setNewRowInput(updated);
                  }}
                  className="bg-[#0a0f1e] border border-[#1a2540] rounded px-2.5 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-[#00ff9d]"
                />
              ))}
            </div>
            <button
              onClick={addCustomRow}
              className="px-4 py-1.5 bg-[#00ff9d]/20 hover:bg-[#00ff9d]/30 border border-[#00ff9d]/40 text-[#00ff9d] rounded font-mono text-xs flex items-center gap-1.5 transition-all mt-2"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{lang === 'de' ? "Zeile in Matrix einfügen" : "Insert Row into Matrix"}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
