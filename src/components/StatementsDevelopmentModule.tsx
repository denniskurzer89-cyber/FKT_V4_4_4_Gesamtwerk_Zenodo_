import React, { useState } from 'react';
import { 
  Newspaper, 
  ExternalLink, 
  Calendar, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Compass, 
  ShieldCheck, 
  BookOpen, 
  FileText, 
  ArrowRight, 
  Layers, 
  Activity, 
  Search, 
  Copy, 
  Check, 
  Sparkles,
  Share2,
  ChevronDown,
  ChevronUp,
  Table
} from 'lucide-react';
import { Language } from '../types';
import { 
  SUBSTACK_CHANNEL_META, 
  SUBSTACK_ARTICLES, 
  CHRONOLOGY_DEVELOPMENT, 
  LAB_MATRIX_NODES, 
  DOCUMENTED_DEVIATIONS_TABLE, 
  ROADMAP_PHASES 
} from '../data/statementsRoadmapData';

interface StatementsDevelopmentModuleProps {
  lang: Language;
}

export const StatementsDevelopmentModule: React.FC<StatementsDevelopmentModuleProps> = ({ lang }) => {
  const [activeMainTab, setActiveMainTab] = useState<'overview' | 'article1' | 'article2' | 'roadmap' | 'transparency'>('overview');
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  const article1 = SUBSTACK_ARTICLES[0];
  const article2 = SUBSTACK_ARTICLES[1];

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedUrl(id);
    setTimeout(() => setCopiedUrl(null), 2500);
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Top Banner / Channel Hero */}
      <div className="bg-[#0a0f1e] border-2 border-[#ff6719]/40 rounded-xl p-6 relative overflow-hidden shadow-2xl">
        {/* Subtle orange / cyan ambient glows */}
        <div className="absolute top-0 right-0 w-96 h-48 bg-[#ff6719]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-80 h-32 bg-[#00d4ff]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-2.5 py-1 bg-[#ff6719] text-black font-mono font-bold text-xs rounded-md flex items-center gap-1.5 shadow-sm">
                <Newspaper className="w-3.5 h-3.5" />
                <span>SUBSTACK @kurzermodell</span>
              </span>
              <span className="px-2.5 py-1 bg-[#00ff9d]/15 border border-[#00ff9d]/40 text-[#00ff9d] font-mono font-bold text-xs rounded-md">
                {SUBSTACK_CHANNEL_META.systemStatus}
              </span>
              <span className="px-2.5 py-1 bg-[#ffcc33]/15 border border-[#ffcc33]/40 text-[#ffdb66] font-mono text-xs rounded-md">
                19. Dezember 2026
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {lang === 'de' 
                ? "Statements, Paradigma-Methodik & Entwicklungs-Roadmap" 
                : "Statements, Paradigm Methodology & Development Roadmap"}
            </h1>

            <p className="text-sm text-[#c8d8f0]/90 leading-relaxed">
              {lang === 'de'
                ? "Zwei offizielle Grundsatz-Publikationen von Dennis Kurzer auf Substack zur wissenschaftlichen Methodik der Fraktalen Kausalen Geometrie (FKG V19 / V20): Warum vollständige Transparenz auch fehlerhafte Rohdaten einschließt, wie sich das Paradigma vom 27. September 2025 bis heute entwickelte und welche Rolle die Orbit-Großsimulation im März 2027 einnimmt."
                : "Two official foundational publications by Dennis Kurzer on Substack detailing the scientific methodology of Fractal Causal Geometry (FKG V19 / V20): why total transparency must include raw data discrepancies, how the paradigm evolved from 27 September 2025 to date, and the pivotal role of the March 2027 Grand Orbit Simulation."}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-[#5a6a8a] pt-1">
              <span>Autor: <strong className="text-white">Dennis Kurzer</strong> (Gieboldehausen)</span>
              <span>•</span>
              <span>Kanal: <a href={SUBSTACK_CHANNEL_META.url} target="_blank" rel="noreferrer" className="text-[#ff6719] hover:underline font-bold">kurzermodell.substack.com</a></span>
              <span>•</span>
              <span className="text-[#00ff9d]">7,80σ Goldstandard (1,135 Mrd. Samples)</span>
            </div>
          </div>

          {/* Quick CTA Actions */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 w-full sm:w-auto">
            <a
              href={SUBSTACK_CHANNEL_META.article1Url}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2.5 bg-[#ff6719] hover:bg-[#ff7e38] text-black font-bold rounded-lg text-xs transition-all flex items-center justify-center gap-2 shadow-lg"
            >
              <span>{lang === 'de' ? "Artikel 1 auf Substack lesen" : "Read Article 1 on Substack"}</span>
              <ExternalLink className="w-4 h-4" />
            </a>
            <a
              href={SUBSTACK_CHANNEL_META.article2Url}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2.5 bg-[#1a2540] hover:bg-[#00d4ff] hover:text-black text-white font-bold rounded-lg text-xs transition-all border border-[#00d4ff]/40 flex items-center justify-center gap-2"
            >
              <span>{lang === 'de' ? "Artikel 2 auf Substack lesen" : "Read Article 2 on Substack"}</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Key KPI Stats Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6 pt-5 border-t border-[#1a2540] font-mono text-xs">
          <div className="bg-[#050810]/80 p-2.5 rounded-lg border border-[#1a2540]">
            <span className="text-[10px] text-[#5a6a8a] block uppercase">{lang === 'de' ? "Auditierte Werke" : "Audited Works"}</span>
            <strong className="text-base text-[#ffcc33] font-bold">828</strong>
            <span className="text-[10px] text-[#00ff9d] block">31 Ordner / 2.496 Files</span>
          </div>
          <div className="bg-[#050810]/80 p-2.5 rounded-lg border border-[#1a2540]">
            <span className="text-[10px] text-[#5a6a8a] block uppercase">{lang === 'de' ? "Prüfzeitraum" : "Audit Period"}</span>
            <strong className="text-sm text-white font-bold">27.09.25 → 19.12.26</strong>
            <span className="text-[10px] text-[#00d4ff] block">~15 Monate starr</span>
          </div>
          <div className="bg-[#050810]/80 p-2.5 rounded-lg border border-[#1a2540]">
            <span className="text-[10px] text-[#5a6a8a] block uppercase">{lang === 'de' ? "Cobaya MCMC" : "Cobaya MCMC"}</span>
            <strong className="text-base text-[#00ff9d] font-bold">1,135 Mrd.</strong>
            <span className="text-[10px] text-[#c8d8f0] block">R̂ = 0,0097 (7,80σ)</span>
          </div>
          <div className="bg-[#050810]/80 p-2.5 rounded-lg border border-[#1a2540]">
            <span className="text-[10px] text-[#5a6a8a] block uppercase">{lang === 'de' ? "Causal Fidelity" : "Causal Fidelity"}</span>
            <strong className="text-base text-[#00d4ff] font-bold">99,873 %</strong>
            <span className="text-[10px] text-[#ffdb66] block">Ep = 0,127111 % (1/2π)</span>
          </div>
          <div className="bg-[#050810]/80 p-2.5 rounded-lg border border-[#1a2540]">
            <span className="text-[10px] text-[#5a6a8a] block uppercase">{lang === 'de' ? "mSdR Limit" : "mSdR Limit"}</span>
            <strong className="text-base text-[#ff6719] font-bold">1,127300 rad</strong>
            <span className="text-[10px] text-[#c8d8f0] block">Bifurkations-Clamping</span>
          </div>
          <div className="bg-[#050810]/80 p-2.5 rounded-lg border border-[#1a2540]">
            <span className="text-[10px] text-[#5a6a8a] block uppercase">{lang === 'de' ? "Nächster Meilenstein" : "Next Milestone"}</span>
            <strong className="text-sm text-[#00ff9d] font-bold">März 2027</strong>
            <span className="text-[10px] text-[#5a6a8a] block">Orbit-Großsimulation</span>
          </div>
        </div>
      </div>

      {/* Main Module Tab Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1a2540] pb-2">
        <div className="flex flex-wrap gap-1.5 font-mono text-xs">
          <button
            onClick={() => setActiveMainTab('overview')}
            className={`px-3.5 py-2 rounded-lg font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeMainTab === 'overview'
                ? 'bg-[#00d4ff]/20 text-[#00d4ff] border border-[#00d4ff]/50 shadow-sm'
                : 'bg-[#0a0f1e] text-[#8aa0c2] border border-[#1a2540] hover:text-white'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>{lang === 'de' ? "1. Übersicht & Synthese" : "1. Overview & Synthesis"}</span>
          </button>
          <button
            onClick={() => setActiveMainTab('article1')}
            className={`px-3.5 py-2 rounded-lg font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeMainTab === 'article1'
                ? 'bg-[#ff6719]/20 text-[#ff6719] border border-[#ff6719]/50 shadow-sm'
                : 'bg-[#0a0f1e] text-[#8aa0c2] border border-[#1a2540] hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{lang === 'de' ? "2. Artikel 1: Entwicklung (2025–2026)" : "2. Article 1: Evolution (2025–2026)"}</span>
          </button>
          <button
            onClick={() => setActiveMainTab('article2')}
            className={`px-3.5 py-2 rounded-lg font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeMainTab === 'article2'
                ? 'bg-[#ffcc33]/20 text-[#ffcc33] border border-[#ffcc33]/50 shadow-sm'
                : 'bg-[#0a0f1e] text-[#8aa0c2] border border-[#1a2540] hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{lang === 'de' ? "3. Artikel 2: Statement & Transparenz" : "3. Article 2: Statement & Transparency"}</span>
          </button>
          <button
            onClick={() => setActiveMainTab('roadmap')}
            className={`px-3.5 py-2 rounded-lg font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeMainTab === 'roadmap'
                ? 'bg-[#00ff9d]/20 text-[#00ff9d] border border-[#00ff9d]/50 shadow-sm'
                : 'bg-[#0a0f1e] text-[#8aa0c2] border border-[#1a2540] hover:text-white'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>{lang === 'de' ? "4. 3-Phasen-Roadmap (März 2027)" : "4. 3-Phase Roadmap (March 2027)"}</span>
          </button>
          <button
            onClick={() => setActiveMainTab('transparency')}
            className={`px-3.5 py-2 rounded-lg font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeMainTab === 'transparency'
                ? 'bg-[#a855f7]/20 text-[#c084fc] border border-[#a855f7]/50 shadow-sm'
                : 'bg-[#0a0f1e] text-[#8aa0c2] border border-[#1a2540] hover:text-white'
            }`}
          >
            <Table className="w-3.5 h-3.5" />
            <span>{lang === 'de' ? "5. Transparenz- & Revisions-Register" : "5. Transparency & Revisions"}</span>
          </button>
        </div>

        {/* Global Section Search Bar */}
        <div className="relative min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-[#5a6a8a] absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={lang === 'de' ? "Abschnitte durchsuchen..." : "Search sections..."}
            className="w-full bg-[#050810] border border-[#1a2540] rounded-md pl-8 pr-3 py-1.5 text-xs text-[#c8d8f0] font-mono placeholder:text-[#5a6a8a] focus:outline-none focus:border-[#00d4ff]/60"
          />
        </div>
      </div>

      {/* TAB 1: OVERVIEW & SYNTHESIS */}
      {activeMainTab === 'overview' && (
        <div className="space-y-6">
          {/* Dual Article Showcase Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Card 1: Article 1 */}
            <div className="bg-[#0a0f1e] border border-[#ff6719]/40 hover:border-[#ff6719] rounded-xl p-5 space-y-4 flex flex-col justify-between transition-all shadow-xl group">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#ff6719]/20 text-[#ff6719] font-mono text-[10px] font-bold">
                    {article1.badgeDe}
                  </span>
                  <span className="text-[#5a6a8a] font-mono text-[11px] flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>~{article1.readingTimeMin} min ({article1.wordCount} Wörter)</span>
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white group-hover:text-[#ff6719] transition-colors leading-snug">
                  {lang === 'de' ? article1.subtitleDe : article1.subtitleEn}
                </h3>

                <p className="text-xs text-[#c8d8f0]/80 leading-relaxed">
                  {lang === 'de' ? article1.summaryDe : article1.summaryEn}
                </p>

                <div className="space-y-1.5 text-[11px] font-mono pt-2 border-t border-[#1a2540]">
                  <div className="flex items-center justify-between text-[#8aa0c2]">
                    <span>1. Nullpunkt 27.09.2025:</span>
                    <span className="text-white">12.435 Dateien eingefroren</span>
                  </div>
                  <div className="flex items-center justify-between text-[#8aa0c2]">
                    <span>2. Mathematische Fundierung:</span>
                    <span className="text-[#00d4ff]">K-FEM & E R Y Q Gleichung</span>
                  </div>
                  <div className="flex items-center justify-between text-[#8aa0c2]">
                    <span>3. Inferenz & Beweislastumkehr:</span>
                    <span className="text-[#00ff9d]">7,80σ • 1,135 Mrd. Samples</span>
                  </div>
                  <div className="flex items-center justify-between text-[#8aa0c2]">
                    <span>4. Geodynamik & Order 633:</span>
                    <span className="text-[#ffcc33]">-2,91% Dämpfung • 19.040 GMA</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#1a2540] text-xs">
                <button
                  onClick={() => setActiveMainTab('article1')}
                  className="px-3.5 py-1.5 bg-[#ff6719]/15 hover:bg-[#ff6719] text-[#ff6719] hover:text-black font-bold font-mono rounded-lg transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{lang === 'de' ? "Artikel-Dossier lesen" : "Read Article Dossier"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <a
                  href={article1.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#ff6719] hover:text-white font-mono text-[11px] flex items-center gap-1 transition-colors"
                >
                  <span>Substack</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            {/* Card 2: Article 2 */}
            <div className="bg-[#0a0f1e] border border-[#ffcc33]/40 hover:border-[#ffcc33] rounded-xl p-5 space-y-4 flex flex-col justify-between transition-all shadow-xl group">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#ffcc33]/20 text-[#ffdb66] font-mono text-[10px] font-bold">
                    {article2.badgeDe}
                  </span>
                  <span className="text-[#5a6a8a] font-mono text-[11px] flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>~{article2.readingTimeMin} min ({article2.wordCount} Wörter)</span>
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white group-hover:text-[#ffdb66] transition-colors leading-snug">
                  {lang === 'de' ? `${article2.titleDe}: ${article2.subtitleDe}` : `${article2.titleEn}: ${article2.subtitleEn}`}
                </h3>

                <p className="text-xs text-[#c8d8f0]/80 leading-relaxed">
                  {lang === 'de' ? article2.summaryDe : article2.summaryEn}
                </p>

                <div className="space-y-1.5 text-[11px] font-mono pt-2 border-t border-[#1a2540]">
                  <div className="flex items-center justify-between text-[#8aa0c2]">
                    <span>1. Transparenz-Ethos:</span>
                    <span className="text-white">Volle Offenlegung auch von Fehlern</span>
                  </div>
                  <div className="flex items-center justify-between text-[#8aa0c2]">
                    <span>2. Forschungsgedächtnis:</span>
                    <span className="text-[#00ff9d]">9 monatliche Apogäums-Audits</span>
                  </div>
                  <div className="flex items-center justify-between text-[#8aa0c2]">
                    <span>3. Dokumentierte Abweichungen:</span>
                    <span className="text-[#c084fc]">5 offene Revisionsauflagen</span>
                  </div>
                  <div className="flex items-center justify-between text-[#8aa0c2]">
                    <span>4. Großsimulation März 2027:</span>
                    <span className="text-[#00d4ff]">10 Körper in T_Nenn (VLBI 277)</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#1a2540] text-xs">
                <button
                  onClick={() => setActiveMainTab('article2')}
                  className="px-3.5 py-1.5 bg-[#ffcc33]/15 hover:bg-[#ffcc33] text-[#ffdb66] hover:text-black font-bold font-mono rounded-lg transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{lang === 'de' ? "Roadmap-Dossier lesen" : "Read Roadmap Dossier"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <a
                  href={article2.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#ffdb66] hover:text-white font-mono text-[11px] flex items-center gap-1 transition-colors"
                >
                  <span>Substack</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>

          {/* Core Methodological Tenet Callout */}
          <div className="bg-[#050810] border-2 border-[#00ff9d]/50 rounded-xl p-5 space-y-3 font-mono text-xs">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#00ff9d]" />
              <h4 className="font-bold text-white text-sm">
                {lang === 'de' 
                  ? "Das wissenschaftliche Ethos der Fraktalen Kausalen Geometrie (Dennis Kurzer)"
                  : "The Scientific Ethos of Fractal Causal Geometry (Dennis Kurzer)"}
              </h4>
            </div>
            <blockquote className="p-3 bg-[#0a0f1e] border-l-4 border-[#00ff9d] text-[#c8d8f0] italic leading-relaxed">
              „In der wissenschaftlichen Praxis entsteht Vertrauen nicht durch den Eindruck makelloser Perfektion, sondern durch die prüfbare Offenlegung des gesamten Erkenntnisweges... Würden im laufenden Forschungsbetrieb fehlerhafte Rohdaten, veraltete Rechenstände oder widersprüchliche Koordinatenangaben vorab aussortiert oder stillschweigend korrigiert, ginge die Überprüfbarkeit der Modellentwicklung verloren. Externe Gutachter könnten nicht mehr nachvollziehen, ob eine spätere Übereinstimmung aus echter Vorhersagekraft oder aus stiller Datenbereinigung resultiert.“
            </blockquote>
            <p className="text-[#5a6a8a] text-[11px]">
              {lang === 'de'
                ? "— Zitat aus: Statement und Roadmap zur Modell-Validierung (19. Dezember 2026, Gieboldehausen)"
                : "— Quote from: Statement and Roadmap for Model Validation (19 December 2026, Gieboldehausen)"}
            </p>
          </div>

          {/* Quick Timeline Preview of the 3 Phases */}
          <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5 space-y-4 font-mono text-xs">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-white text-sm flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#00d4ff]" />
                <span>{lang === 'de' ? "Die 3 Phasen bis zur bereinigten Gesamtfreigabe" : "The 3 Phases to the Reconciled Master Release"}</span>
              </h4>
              <button
                onClick={() => setActiveMainTab('roadmap')}
                className="text-[11px] text-[#00d4ff] hover:underline flex items-center gap-1 font-bold"
              >
                <span>{lang === 'de' ? "Vollständige Roadmap anzeigen" : "View full roadmap"}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {ROADMAP_PHASES.map((p) => (
                <div key={p.phaseNumber} className="bg-[#050810] border border-[#1a2540] p-4 rounded-lg space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 bg-[#00d4ff]/20 text-[#00d4ff] font-bold text-[10px] rounded">
                      PHASE {p.phaseNumber}
                    </span>
                    <span className="text-[10px] text-[#5a6a8a]">{p.phaseNumber === 1 ? 'AKTIV' : p.phaseNumber === 2 ? 'MÄRZ 2027' : 'AB 2027'}</span>
                  </div>
                  <h5 className="font-bold text-white text-xs">{lang === 'de' ? p.titleDe : p.titleEn}</h5>
                  <p className="text-[#c8d8f0]/80 text-[11px] leading-relaxed line-clamp-3">
                    {lang === 'de' ? p.focusDe : p.focusEn}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ARTICLE 1 FULL DOSSIER */}
      {activeMainTab === 'article1' && (
        <div className="space-y-6">
          {/* Article 1 Header */}
          <div className="bg-[#0a0f1e] border border-[#ff6719]/40 rounded-xl p-5 space-y-3 font-mono text-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1a2540] pb-3">
              <div>
                <span className="text-[10px] text-[#ff6719] font-bold uppercase block tracking-wider">
                  SUBSTACK PUBLIKATION • ARTIKEL 1
                </span>
                <h2 className="text-base sm:text-lg font-bold text-white mt-0.5">
                  {lang === 'de' ? article1.subtitleDe : article1.subtitleEn}
                </h2>
                <span className="text-[11px] text-[#5a6a8a] block mt-0.5">
                  Veröffentlicht am {article1.publishedDate} • Dennis Kurzer (Gieboldehausen) • {article1.wordCount} Wörter
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleCopy(article1.url, 'art1')}
                  className="px-3 py-1.5 bg-[#1a2540] hover:bg-[#223355] text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedUrl === 'art1' ? <Check className="w-3.5 h-3.5 text-[#00ff9d]" /> : <Share2 className="w-3.5 h-3.5" />}
                  <span>{copiedUrl === 'art1' ? (lang === 'de' ? "Link kopiert!" : "Link copied!") : (lang === 'de' ? "Link teilen" : "Share Link")}</span>
                </button>
                <a
                  href={article1.url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-1.5 bg-[#ff6719] hover:bg-[#ff7e38] text-black font-bold rounded-lg text-xs transition-all flex items-center gap-1.5"
                >
                  <span>{lang === 'de' ? "Auf Substack öffnen" : "Open on Substack"}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <p className="text-[#c8d8f0] leading-relaxed pt-1">
              {lang === 'de' ? article1.summaryDe : article1.summaryEn}
            </p>
          </div>

          {/* Article 1 Sections */}
          <div className="space-y-4">
            {article1.sections
              .filter(sec => {
                if (!searchQuery) return true;
                const q = searchQuery.toLowerCase();
                return (
                  sec.titleDe.toLowerCase().includes(q) ||
                  sec.titleEn.toLowerCase().includes(q) ||
                  sec.leadDe.toLowerCase().includes(q) ||
                  sec.contentDe.some(c => c.toLowerCase().includes(q))
                );
              })
              .map((section) => {
                const isExpanded = activeSectionId === section.id;
                return (
                  <div key={section.id} className="bg-[#0a0f1e] border border-[#1a2540] hover:border-[#ff6719]/40 rounded-xl p-5 space-y-3 font-mono text-xs transition-all">
                    <div 
                      className="flex items-center justify-between gap-3 cursor-pointer select-none"
                      onClick={() => setActiveSectionId(isExpanded ? null : section.id)}
                    >
                      <div>
                        <h3 className="font-bold text-white text-sm hover:text-[#ff6719] transition-colors">
                          {lang === 'de' ? section.titleDe : section.titleEn}
                        </h3>
                        <p className="text-[11px] text-[#00d4ff] mt-0.5">
                          {lang === 'de' ? section.leadDe : section.leadEn}
                        </p>
                      </div>
                      <button className="text-[#5a6a8a] p-1 rounded hover:text-white transition-all">
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>

                    {section.formula && (
                      <div className="p-3 bg-[#050810] border border-[#00d4ff]/30 rounded-lg text-center text-[#00d4ff] font-bold text-sm tracking-wide">
                        {section.formula}
                      </div>
                    )}

                    {section.highlightBox && (
                      <div className="p-3.5 bg-[#050810] border border-[#ff6719]/40 rounded-lg space-y-1">
                        <strong className="text-[#ff6719] text-[11px] block">{lang === 'de' ? section.highlightBox.titleDe : section.highlightBox.titleEn}</strong>
                        <p className="text-[#c8d8f0]/90 text-[11px] leading-relaxed">{lang === 'de' ? section.highlightBox.textDe : section.highlightBox.textEn}</p>
                      </div>
                    )}

                    <div className="space-y-2 text-[#c8d8f0]/90 text-xs leading-relaxed pt-1">
                      {(lang === 'de' ? section.contentDe : section.contentEn).map((paragraph, pIdx) => (
                        <p key={pIdx}>{paragraph}</p>
                      ))}
                    </div>
                  </div>
                );
              })}
          </div>

          {/* 11-Node Real Laboratory Table */}
          <div className="bg-[#0a0f1e] border border-[#00ff9d]/40 rounded-xl p-5 space-y-4 font-mono text-xs shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1a2540] pb-3">
              <div>
                <h4 className="font-bold text-white text-sm flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#00ff9d]" />
                  <span>{lang === 'de' ? "Die 11-fache Reallabor-Validierungsmatrix (7,80σ)" : "The 11-Fold Living Lab Validation Matrix (7.80σ)"}</span>
                </h4>
                <p className="text-[11px] text-[#5a6a8a] mt-0.5">
                  {lang === 'de'
                    ? "Abgleich der am 27.09.2025 fixierten Vorhersagen über 15 Größenordnungen hinweg mit unabhängigen Großforschungslaboren."
                    : "Verification of predictions frozen on 27 Sept 2025 across 15 orders of magnitude against independent laboratories."}
                </p>
              </div>
              <span className="px-2 py-0.5 rounded bg-[#00ff9d]/15 text-[#00ff9d] font-bold text-[10px]">
                11 KNOTEN ARRETIERT
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[11px]">
                <thead>
                  <tr className="border-b border-[#1a2540] text-[10px] text-[#5a6a8a] uppercase tracking-wider">
                    <th className="py-2 px-2">Knoten</th>
                    <th className="py-2 px-2">Reallabor / Institution</th>
                    <th className="py-2 px-2">Messobjekt / Parameter</th>
                    <th className="py-2 px-2 text-[#00ff9d]">Auditierter Ist-Wert</th>
                    <th className="py-2 px-2">Invarianz-Funktion</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1a2540]/60">
                  {LAB_MATRIX_NODES.map((n) => (
                    <tr key={n.nodeNumber} className="hover:bg-[#1a2540]/30 transition-colors">
                      <td className="py-2 px-2 font-bold text-[#ffcc33]">#{n.nodeNumber}</td>
                      <td className="py-2 px-2 text-white font-bold">{lang === 'de' ? n.institutionDe : n.institutionEn}</td>
                      <td className="py-2 px-2 text-[#00d4ff]">{lang === 'de' ? n.parameterDe : n.parameterEn}</td>
                      <td className="py-2 px-2 font-bold text-[#00ff9d]">{n.auditedValue}</td>
                      <td className="py-2 px-2 text-[#c8d8f0]/85 text-[10px]">{lang === 'de' ? n.invarianceFunctionDe : n.invarianceFunctionEn}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Full Chronology Table 2025-2026 */}
          <div className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5 space-y-4 font-mono text-xs">
            <div className="border-b border-[#1a2540] pb-3">
              <h4 className="font-bold text-white text-sm">
                {lang === 'de' ? "Vollständige Chronologie: 27. September 2025 bis 19. Dezember 2026" : "Full Chronology: 27 September 2025 to 19 December 2026"}
              </h4>
              <p className="text-[11px] text-[#5a6a8a] mt-0.5">
                {lang === 'de' ? "10 fundamentale Meilensteine ohne nachträgliche Parameteranpassung." : "10 fundamental milestones without retroactive parameter fitting."}
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[11px]">
                <thead>
                  <tr className="border-b border-[#1a2540] text-[10px] text-[#5a6a8a] uppercase tracking-wider">
                    <th className="py-2 px-2">Datum</th>
                    <th className="py-2 px-2">Meilenstein / Release</th>
                    <th className="py-2 px-2">Kerninhalt & Status</th>
                    <th className="py-2 px-2">Referenz / Zertifikat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1a2540]/60">
                  {CHRONOLOGY_DEVELOPMENT.map((c) => (
                    <tr key={c.date} className="hover:bg-[#1a2540]/30 transition-colors">
                      <td className="py-2 px-2 font-bold text-[#ff6719] whitespace-nowrap">{c.date}</td>
                      <td className="py-2 px-2 font-bold text-white">{lang === 'de' ? c.milestoneDe : c.milestoneEn}</td>
                      <td className="py-2 px-2 text-[#c8d8f0]/90 text-[10px]">{lang === 'de' ? c.coreContentDe : c.coreContentEn}</td>
                      <td className="py-2 px-2 text-[#00ff9d] text-[10px]">{lang === 'de' ? c.referenceDe : c.referenceEn}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ARTICLE 2 FULL DOSSIER */}
      {activeMainTab === 'article2' && (
        <div className="space-y-6">
          {/* Article 2 Header */}
          <div className="bg-[#0a0f1e] border border-[#ffcc33]/40 rounded-xl p-5 space-y-3 font-mono text-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1a2540] pb-3">
              <div>
                <span className="text-[10px] text-[#ffcc33] font-bold uppercase block tracking-wider">
                  SUBSTACK PUBLIKATION • ARTIKEL 2
                </span>
                <h2 className="text-base sm:text-lg font-bold text-white mt-0.5">
                  {lang === 'de' ? `${article2.titleDe}: ${article2.subtitleDe}` : `${article2.titleEn}: ${article2.subtitleEn}`}
                </h2>
                <span className="text-[11px] text-[#5a6a8a] block mt-0.5">
                  Veröffentlicht am {article2.publishedDate} • Dennis Kurzer (Gieboldehausen) • {article2.wordCount} Wörter
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleCopy(article2.url, 'art2')}
                  className="px-3 py-1.5 bg-[#1a2540] hover:bg-[#223355] text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedUrl === 'art2' ? <Check className="w-3.5 h-3.5 text-[#00ff9d]" /> : <Share2 className="w-3.5 h-3.5" />}
                  <span>{copiedUrl === 'art2' ? (lang === 'de' ? "Link kopiert!" : "Link copied!") : (lang === 'de' ? "Link teilen" : "Share Link")}</span>
                </button>
                <a
                  href={article2.url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-1.5 bg-[#ffcc33] hover:bg-[#ffdb66] text-black font-bold rounded-lg text-xs transition-all flex items-center gap-1.5"
                >
                  <span>{lang === 'de' ? "Auf Substack öffnen" : "Open on Substack"}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <p className="text-[#c8d8f0] leading-relaxed pt-1">
              {lang === 'de' ? article2.summaryDe : article2.summaryEn}
            </p>
          </div>

          {/* Article 2 Sections */}
          <div className="space-y-4">
            {article2.sections
              .filter(sec => {
                if (!searchQuery) return true;
                const q = searchQuery.toLowerCase();
                return (
                  sec.titleDe.toLowerCase().includes(q) ||
                  sec.titleEn.toLowerCase().includes(q) ||
                  sec.leadDe.toLowerCase().includes(q) ||
                  sec.contentDe.some(c => c.toLowerCase().includes(q))
                );
              })
              .map((section) => {
                const isExpanded = activeSectionId === section.id;
                return (
                  <div key={section.id} className="bg-[#0a0f1e] border border-[#1a2540] hover:border-[#ffcc33]/40 rounded-xl p-5 space-y-3 font-mono text-xs transition-all">
                    <div 
                      className="flex items-center justify-between gap-3 cursor-pointer select-none"
                      onClick={() => setActiveSectionId(isExpanded ? null : section.id)}
                    >
                      <div>
                        <h3 className="font-bold text-white text-sm hover:text-[#ffdb66] transition-colors">
                          {lang === 'de' ? section.titleDe : section.titleEn}
                        </h3>
                        <p className="text-[11px] text-[#00ff9d] mt-0.5">
                          {lang === 'de' ? section.leadDe : section.leadEn}
                        </p>
                      </div>
                      <button className="text-[#5a6a8a] p-1 rounded hover:text-white transition-all">
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>

                    {section.formula && (
                      <div className="p-3 bg-[#050810] border border-[#00d4ff]/30 rounded-lg text-center text-[#00d4ff] font-bold text-sm tracking-wide">
                        {section.formula}
                      </div>
                    )}

                    {section.highlightBox && (
                      <div className="p-3.5 bg-[#050810] border border-[#ffcc33]/40 rounded-lg space-y-1">
                        <strong className="text-[#ffdb66] text-[11px] block">{lang === 'de' ? section.highlightBox.titleDe : section.highlightBox.titleEn}</strong>
                        <p className="text-[#c8d8f0]/90 text-[11px] leading-relaxed">{lang === 'de' ? section.highlightBox.textDe : section.highlightBox.textEn}</p>
                      </div>
                    )}

                    <div className="space-y-2 text-[#c8d8f0]/90 text-xs leading-relaxed pt-1">
                      {(lang === 'de' ? section.contentDe : section.contentEn).map((paragraph, pIdx) => (
                        <p key={pIdx}>{paragraph}</p>
                      ))}
                    </div>
                  </div>
                );
              })}
          </div>

          {/* Documented Deviations Table */}
          <div className="bg-[#0a0f1e] border border-[#a855f7]/40 rounded-xl p-5 space-y-4 font-mono text-xs shadow-xl">
            <div className="border-b border-[#1a2540] pb-3">
              <h4 className="font-bold text-white text-sm flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#c084fc]" />
                <span>{lang === 'de' ? "Offene Fehlerkultur: 5 dokumentierte Revisionsauflagen & Bereinigungsziele" : "Open Error Culture: 5 Documented Revision Mandates & Targets"}</span>
              </h4>
              <p className="text-[11px] text-[#5a6a8a] mt-0.5">
                {lang === 'de'
                  ? "Transparenz unter ORA Governance Order 633: Abweichungen werden nicht versteckt, sondern offen bis zur Endveröffentlichung geführt."
                  : "Transparency under ORA Governance Order 633: Variances are not hidden, but openly tracked until final publication."}
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[11px]">
                <thead>
                  <tr className="border-b border-[#1a2540] text-[10px] text-[#5a6a8a] uppercase tracking-wider">
                    <th className="py-2 px-2">Prüfobjekt</th>
                    <th className="py-2 px-2">Dokumentierte Abweichung</th>
                    <th className="py-2 px-2">Konsequenz für Transparenz</th>
                    <th className="py-2 px-2 text-[#00ff9d]">Bereinigungsziel (März 2027)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1a2540]/60">
                  {DOCUMENTED_DEVIATIONS_TABLE.map((d) => (
                    <tr key={d.target} className="hover:bg-[#1a2540]/30 transition-colors">
                      <td className="py-2 px-2 font-bold text-white whitespace-nowrap">{d.target}</td>
                      <td className="py-2 px-2 text-[#ffcc33] text-[10px]">{lang === 'de' ? d.deviationDe : d.deviationEn}</td>
                      <td className="py-2 px-2 text-[#c8d8f0]/90 text-[10px]">{lang === 'de' ? d.transparencyActionDe : d.transparencyActionEn}</td>
                      <td className="py-2 px-2 text-[#00ff9d] text-[10px] font-bold">{lang === 'de' ? d.reconciliationGoalDe : d.reconciliationGoalEn}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ROADMAP DETAIL */}
      {activeMainTab === 'roadmap' && (
        <div className="space-y-6">
          <div className="bg-[#0a0f1e] border-2 border-[#00ff9d]/50 rounded-xl p-5 space-y-3 font-mono text-xs">
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <Compass className="w-5 h-5 text-[#00ff9d]" />
              <span>{lang === 'de' ? "Die dreiphasige Veröffentlichungs-Roadmap zur Modell-Validierung" : "The Three-Phase Model Validation Publication Roadmap"}</span>
            </h3>
            <p className="text-[#c8d8f0] leading-relaxed">
              {lang === 'de'
                ? "Aus dem Zusammenspiel von laufender monatlicher Auditierung, vollständiger Vorab-Transparenz und der März-2027-Großsimulation ergibt sich ein verbindlicher dreiphasiger Fahrplan bis zur endgültigen Modellpublikation:"
                : "The synergy of continuous monthly audits, complete advance transparency, and the March 2027 Grand Simulation establishes a binding three-phase roadmap towards final model release:"}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 font-mono text-xs">
            {ROADMAP_PHASES.map((phase) => (
              <div 
                key={phase.phaseNumber}
                className={`bg-[#0a0f1e] border rounded-xl p-5 space-y-3 ${
                  phase.phaseNumber === 1 
                    ? 'border-[#00ff9d]/60 shadow-lg' 
                    : phase.phaseNumber === 2 
                    ? 'border-[#00d4ff]/60' 
                    : 'border-[#ffcc33]/60'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1a2540] pb-2">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded font-bold text-xs ${
                      phase.phaseNumber === 1 ? 'bg-[#00ff9d] text-black' : phase.phaseNumber === 2 ? 'bg-[#00d4ff] text-black' : 'bg-[#ffcc33] text-black'
                    }`}>
                      PHASE {phase.phaseNumber}
                    </span>
                    <h4 className="font-bold text-white text-sm">{lang === 'de' ? phase.titleDe : phase.titleEn}</h4>
                  </div>
                  <span className="text-[11px] text-[#7aeaff] font-bold">
                    {lang === 'de' ? phase.timeframeDe : phase.timeframeEn}
                  </span>
                </div>

                <div className="space-y-2 text-[#c8d8f0] text-xs">
                  <div>
                    <strong className="text-white block text-[11px]">{lang === 'de' ? "Operative Schwerpunkte:" : "Operational Focus:"}</strong>
                    <p className="leading-relaxed mt-0.5">{lang === 'de' ? phase.focusDe : phase.focusEn}</p>
                  </div>
                  <div className="p-3 bg-[#050810] border border-[#1a2540] rounded-lg">
                    <strong className="text-[#00ff9d] block text-[10px] uppercase">{lang === 'de' ? "Veröffentlichungs- & Transparenzstatus:" : "Publication & Transparency Status:"}</strong>
                    <p className="text-[11px] text-white leading-relaxed mt-0.5">{lang === 'de' ? phase.transparencyStatusDe : phase.transparencyStatusEn}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* March 2027 Deep Dive Box */}
          <div className="bg-[#050810] border border-[#00d4ff]/40 rounded-xl p-5 space-y-3 font-mono text-xs">
            <h4 className="font-bold text-white text-sm text-[#00d4ff] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#00d4ff]" />
              <span>{lang === 'de' ? "Technische Spezifikation der Orbit-Großsimulation im März 2027" : "Technical Specification of March 2027 Grand Orbit Simulation"}</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[11px] text-[#c8d8f0]">
              <div className="space-y-2">
                <div>
                  <strong className="text-white block">1. VLBI-Quasar-Geodätische Eichung (Nr. 277):</strong>
                  <p className="text-[10px] text-[#8aa0c2] leading-relaxed">
                    Extra-galaktische Datum Axis, UT1-UTC-Phasenabgleich, Pazifik-Kopplungsvektor und Kern-Mantel-Topographie in 2.900 km Tiefe über Quasar-Phasenscherung.
                  </p>
                </div>
                <div>
                  <strong className="text-white block">2. 43-Quartals-Audit-Matrix (Stichtag 15.03.2027):</strong>
                  <p className="text-[10px] text-[#8aa0c2] leading-relaxed">
                    Formeller Übergang vom 9-Knoten-Monatszyklus in das 10-jährige Quartals-Regelwerk bis 2036 Q4 (4 Audits pro Jahr).
                  </p>
                </div>
              </div>
              <div className="space-y-2">
                <div>
                  <strong className="text-[#00ff9d] block">Universum-Nennzeit (T_Nenn) Taktung:</strong>
                  <p className="text-[10px] text-[#8aa0c2] leading-relaxed">
                    T_Nenn = S_UTC × 0,957854406 bzw. Flerovium-Sekunden ab 06.08.2026 (18:35:25 T_Nenn am Deep-Lock-Knoten Gieboldehausen).
                  </p>
                </div>
                <div>
                  <strong className="text-[#ffcc33] block">76% Annäherung an das Bifurkationslimit:</strong>
                  <p className="text-[10px] text-[#8aa0c2] leading-relaxed">
                    Eliminierung des 159,44-Tage-UTC-Vorlaufs rückt den 2030 Q1 Übergangswert (1,127878 rad) um 76% näher an 1,127300 rad heran.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: TRANSPARENCY & REVISIONS REGISTER */}
      {activeMainTab === 'transparency' && (
        <div className="space-y-6">
          <div className="bg-[#0a0f1e] border-2 border-[#c084fc]/50 rounded-xl p-5 space-y-3 font-mono text-xs">
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <Table className="w-5 h-5 text-[#c084fc]" />
              <span>{lang === 'de' ? "Dokumentierte Abweichungen & Revisionsauflagen als gelebte Offenlegung" : "Documented Variances & Revisions as Living Disclosure"}</span>
            </h3>
            <p className="text-[#c8d8f0] leading-relaxed">
              {lang === 'de'
                ? "Dass die Verpflichtung zur Veröffentlichung auch fehlerhafter oder widersprüchlicher Daten nicht bloß theoretisch postuliert, sondern im Master-Audit-Register aktiv umgesetzt wird, zeigen fünf dokumentierte Revisions- und Abweichungsfälle aus den jüngsten Prüfberichten. Statt Inkonsistenzen aus den Berichten zu tilgen, wurden sie ausdrücklich als Prüfhinweise und Revisionsauflagen im Archiv belassen."
                : "Proof of active transparency is shown across five documented revision and variance cases from recent audit reports. Rather than erasing discrepancies, they are openly highlighted as audit flags and binding revision mandates in the permanent record."}
            </p>
          </div>

          <div className="space-y-4">
            {DOCUMENTED_DEVIATIONS_TABLE.map((item, idx) => (
              <div key={item.target} className="bg-[#0a0f1e] border border-[#1a2540] rounded-xl p-5 space-y-3 font-mono text-xs">
                <div className="flex items-center justify-between border-b border-[#1a2540] pb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded bg-[#a855f7]/20 border border-[#a855f7]/40 text-[#c084fc] flex items-center justify-center font-bold text-xs">
                      {idx + 1}
                    </span>
                    <h4 className="font-bold text-white text-sm">{item.target}</h4>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-[#ffcc33]/15 text-[#ffdb66] font-bold">
                    REVISIONS-AUFLAGE
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[11px]">
                  <div className="bg-[#050810] p-3 rounded-lg border border-[#ffcc33]/30 space-y-1">
                    <strong className="text-[#ffcc33] text-[10px] uppercase block">{lang === 'de' ? "Dokumentierte Abweichung:" : "Documented Variance:"}</strong>
                    <p className="text-[#c8d8f0] leading-relaxed">{lang === 'de' ? item.deviationDe : item.deviationEn}</p>
                  </div>
                  <div className="bg-[#050810] p-3 rounded-lg border border-[#1a2540] space-y-1">
                    <strong className="text-white text-[10px] uppercase block">{lang === 'de' ? "Konsequenz für Transparenz:" : "Consequence for Transparency:"}</strong>
                    <p className="text-[#8aa0c2] leading-relaxed">{lang === 'de' ? item.transparencyActionDe : item.transparencyActionEn}</p>
                  </div>
                  <div className="bg-[#050810] p-3 rounded-lg border border-[#00ff9d]/30 space-y-1">
                    <strong className="text-[#00ff9d] text-[10px] uppercase block">{lang === 'de' ? "Bereinigungsziel vor Endfreigabe:" : "Reconciliation Goal:"}</strong>
                    <p className="text-white leading-relaxed font-bold">{lang === 'de' ? item.reconciliationGoalDe : item.reconciliationGoalEn}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
