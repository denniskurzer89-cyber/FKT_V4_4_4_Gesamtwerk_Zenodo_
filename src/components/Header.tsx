import React from 'react';
import { Shield, Activity, Database, Cpu, Globe, BookOpen, Bot, Table, Languages, Compass, Volume2, Crosshair, Flame, HardDrive, Grid, Sparkles, Newspaper, Clock } from 'lucide-react';
import { ViewTab, Language } from '../types';
import { FktDataStreamStatus } from './FktDataStreamStatus';

interface HeaderProps {
  activeTab: ViewTab;
  setActiveTab: (tab: ViewTab) => void;
  causalFidelity: number;
  rHat: number;
  lang: Language;
  setLang: (lang: Language) => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  causalFidelity,
  rHat,
  lang,
  setLang,
}) => {
  const tabs: { id: ViewTab; labelDe: string; labelEn: string; icon: React.ReactNode }[] = [
    { id: 'fkg_v20_order633', labelDe: 'FKG V20 · Order 633 (T_Nenn)', labelEn: 'FKG V20 · Order 633 (T_Nenn)', icon: <Clock className="w-4 h-4 text-[#00d4ff]" /> },
    { id: 'doi_overview', labelDe: 'Alle DOIs (V19 828 • V18) & Ordner', labelEn: 'All DOIs (V19 828 • V18) & Folders', icon: <Database className="w-4 h-4 text-[#ffcc33]" /> },
    { id: 'statements_roadmap', labelDe: 'Statements & Roadmap (Substack)', labelEn: 'Statements & Roadmap (Substack)', icon: <Newspaper className="w-4 h-4 text-[#ff6719]" /> },
    { id: 'thermodynamic', labelDe: 'Thermodynamik Guard', labelEn: 'Thermodynamic Guard', icon: <Shield className="w-4 h-4" /> },
    { id: 'fkg_lab', labelDe: 'FKG Reallabor & Inferenz', labelEn: 'FKG Laboratory & Inference', icon: <Sparkles className="w-4 h-4 text-[#00ff9d]" /> },
    { id: 'causal', labelDe: 'Kausale Treue & SCM', labelEn: 'Causal Fidelity & SCM', icon: <Activity className="w-4 h-4" /> },
    { id: 'eryq', labelDe: 'E R Y Q Feld-Simulator', labelEn: 'E R Y Q Field Simulator', icon: <Cpu className="w-4 h-4" /> },
    { id: 'planetary', labelDe: 'Tellurisch & Planetar', labelEn: 'Telluric & Planetary', icon: <Globe className="w-4 h-4" /> },
    { id: 'volcano', labelDe: 'Vulkan-Monitoring', labelEn: 'Volcano Monitoring', icon: <Flame className="w-4 h-4 text-[#ff6b35]" /> },
    { id: 'localization', labelDe: '3D Gold-Lokalisierung', labelEn: '3D Gold Localization', icon: <Crosshair className="w-4 h-4 text-[#f0c040]" /> },
    { id: 'kfem', labelDe: '2D K-FEM Lohberg', labelEn: '2D K-FEM Lohberg', icon: <Grid className="w-4 h-4 text-[#00ff9d]" /> },
    { id: 'solarsystem', labelDe: 'Orbit-Simulation (P9/P10)', labelEn: 'Orbit Simulation (P9/P10)', icon: <Compass className="w-4 h-4 text-[#00d4ff]" /> },
    { id: 'historic_mcmc', labelDe: 'Echtheits- & Manipulations-Überwachung (Historie)', labelEn: 'Authenticity & Audit History (Zenodo)', icon: <Shield className="w-4 h-4 text-[#00ff9d]" /> },
    { id: 'desi_bao', labelDe: 'DESI 2024 BAO Simulation', labelEn: 'DESI 2024 BAO Sampler', icon: <Sparkles className="w-4 h-4 text-[#f0c040]" /> },
    { id: 'drive', labelDe: 'Google Drive Sync', labelEn: 'Google Drive Sync', icon: <HardDrive className="w-4 h-4 text-[#4285F4]" /> },
    { id: 'matrix', labelDe: 'Erkenntnis-Matrix', labelEn: 'Insight Matrix', icon: <Table className="w-4 h-4 text-[#00ff9d]" /> },
    { id: 'reader', labelDe: 'Vorlese-Modul & Scanner', labelEn: 'Audio Reader & Scanner', icon: <Volume2 className="w-4 h-4 text-[#ff6b35]" /> },
    { id: 'ledger', labelDe: 'ORA Master-Register & Logbuch (Nr. 1–839)', labelEn: 'ORA Master Register & Ledger (No. 1–839)', icon: <BookOpen className="w-4 h-4 text-[#00ff9d]" /> },
    { id: 'assistant', labelDe: 'FKG KI-Physik-Guide', labelEn: 'FKG AI Physics Guide', icon: <Bot className="w-4 h-4" /> },
  ];

  return (
    <header className="bg-[#0a0f1e] border-b border-[#1a2540] sticky top-0 z-50 backdrop-blur-md bg-opacity-90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 min-h-16 py-2.5">
          {/* Brand */}
          <div className="flex items-center gap-2.5 shrink-0 min-w-0">
            <div className="w-9 h-9 shrink-0 rounded-lg bg-[#00d4ff]/10 border border-[#00d4ff]/40 flex items-center justify-center text-[#00d4ff]">
              <Shield className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 whitespace-nowrap">
                <span className="font-mono font-bold text-base sm:text-lg text-white tracking-tight whitespace-nowrap shrink-0">
                  FKG V20
                </span>
                <span className="hidden sm:inline text-xs font-mono text-[#00d4ff] whitespace-nowrap shrink-0">
                  Order 633
                </span>
                <span className="hidden xl:inline text-[11px] font-mono text-[#7e92b2] whitespace-nowrap shrink-0">
                  · 828 Werke · 31 Ordner
                </span>
              </div>
              <p className="text-[11px] text-[#7e92b2] hidden md:block font-mono whitespace-nowrap">
                {lang === 'de' ? 'Fraktale Kausale Geometrie · Deterministische Wahrheit' : 'Fractal Causal Geometry · Deterministic Truth'}
              </p>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="hidden xl:flex items-center gap-5 font-mono text-xs border-x border-[#1a2540] px-5 py-1 shrink-0 whitespace-nowrap">
            <div>
              <span className="text-[#5a6a8a]">F_c:</span>{' '}
              <span className="text-[#00ff9d] font-bold tabular-nums">{(causalFidelity * 100).toFixed(3)}%</span>
            </div>
            <div>
              <span className="text-[#5a6a8a]">R̂:</span>{' '}
              <span className="text-[#00d4ff] font-bold tabular-nums">{rHat.toFixed(4)}</span>
            </div>
            <div>
              <span className="text-[#5a6a8a]">Bulk:</span>{' '}
              <span className="text-[#f0c040] font-bold tabular-nums">7,50 Hz</span>
            </div>
          </div>

          {/* Stream Status, Language Switcher & DOI Link */}
          <div className="flex items-center gap-2 shrink-0">
            <FktDataStreamStatus lang={lang} />

            <button
              onClick={() => setLang(lang === 'de' ? 'en' : 'de')}
              className="px-2.5 py-1.5 bg-[#00d4ff]/15 hover:bg-[#00d4ff]/25 border border-[#00d4ff]/40 text-[#00d4ff] rounded-md text-xs font-mono font-bold flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0"
              title="Switch Language / Sprache wechseln"
            >
              <Languages className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{lang === 'de' ? 'DE │ EN' : 'EN │ DE'}</span>
              <span className="sm:hidden">{lang === 'de' ? 'DE' : 'EN'}</span>
            </button>

            <a
              href="https://doi.org/10.5281/zenodo.25027571"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:flex text-xs font-mono bg-[#1a2540] hover:bg-[#3a4a6a] text-[#c8d8f0] px-3 py-1.5 rounded-md border border-[#00ff88]/40 transition-all items-center gap-1.5 whitespace-nowrap shrink-0"
              title="Zenodo V19 Gesamtwerk (09.12.2026, 828 Werke) DOI 10.5281/zenodo.25027571 • V18: 23737090 • V19 Kurzer: 23828017"
            >
              <Database className="w-3.5 h-3.5 text-[#00ff88] shrink-0" />
              <span className="text-[#00ff88] font-bold">DOI</span>
              <span className="text-white hidden sm:inline lg:hidden">25027571</span>
              <span className="text-white hidden lg:inline">10.5281/zenodo.25027571</span>
            </a>
          </div>
        </div>

        {/* Tab Navigation */}
        <nav className="flex space-x-1 overflow-x-auto py-2 no-scrollbar border-t border-[#1a2540]/60">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-md text-xs font-medium whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-[#00d4ff]/15 text-[#00d4ff] border border-[#00d4ff]/40 shadow-sm'
                    : 'text-[#5a6a8a] hover:text-[#c8d8f0] hover:bg-[#1a2540]/40'
                }`}
              >
                {tab.icon}
                <span>{lang === 'de' ? tab.labelDe : tab.labelEn}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
