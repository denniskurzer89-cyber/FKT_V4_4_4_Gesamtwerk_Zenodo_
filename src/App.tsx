import React, { useState } from 'react';
import { Header } from './components/Header';
import { UniverseNennzeitTopBar } from './components/UniverseNennzeitClock';
import { ThermodynamicGuard } from './components/ThermodynamicGuard';
import { CausalFidelityExplorer } from './components/CausalFidelityExplorer';
import { SpacetimeCrystallization } from './components/SpacetimeCrystallization';
import { PlanetaryTelluricExplorer } from './components/PlanetaryTelluricExplorer';
import { VolcanicMonitoringModule } from './components/VolcanicMonitoringModule';
import { LocalizationMonitoring } from './components/LocalizationMonitoring';
import { SolarSystemOrbitSimulation } from './components/SolarSystemOrbitSimulation';
import { GoogleDriveModule } from './components/GoogleDriveModule';
import { KFemLohbergModule } from './components/KFemLohbergModule';
import { InsightMatrixModule } from './components/InsightMatrixModule';
import { DocumentReaderModule } from './components/DocumentReaderModule';
import { AuditLedger } from './components/AuditLedger';
import { HistoricFktMcmcSimulation } from './components/HistoricFktMcmcSimulation';
import { DesiBaoSimulationModule } from './components/DesiBaoSimulationModule';
import { FKTAssistantModal } from './components/FKTAssistantModal';
import { FkgLabModule } from './components/FkgLabModule';
import { AllDoisOverviewModule } from './components/AllDoisOverviewModule';
import { StatementsDevelopmentModule } from './components/StatementsDevelopmentModule';
import { FkgV20Order633Module } from './components/FkgV20Order633Module';
import { ViewTab, FKTAxioms, FKTMetrics, Language } from './types';
import { INITIAL_AXIOMS, INITIAL_METRICS, ZENODO_V19_GESAMTWERK_URL, ZENODO_V18_URL, ZENODO_V19_URL, GOOGLE_DRIVE_FOLDER_URL } from './data/fktData';
import { SUBSTACK_CHANNEL_META } from './data/statementsRoadmapData';

export function App() {
  const [activeTab, setActiveTab] = useState<ViewTab>('fkg_v20_order633');
  const [lang, setLang] = useState<Language>('de');
  const [axioms, setAxioms] = useState<FKTAxioms>(INITIAL_AXIOMS);
  const [metrics, setMetrics] = useState<FKTMetrics>(INITIAL_METRICS);

  return (
    <div className="min-h-screen bg-[#050810] text-[#c8d8f0] flex flex-col font-sans">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        causalFidelity={metrics.causal_fidelity}
        rHat={metrics.gelman_rubin_rhat}
        lang={lang}
        setLang={setLang}
      />

      {/* Persistent Live Metrology Bar across all views */}
      <UniverseNennzeitTopBar lang={lang} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'fkg_v20_order633' && <FkgV20Order633Module lang={lang} />}

        {activeTab === 'doi_overview' && <AllDoisOverviewModule lang={lang} />}

        {activeTab === 'statements_roadmap' && <StatementsDevelopmentModule lang={lang} />}

        {activeTab === 'fkg_lab' && <FkgLabModule lang={lang} />}

        {activeTab === 'thermodynamic' && (
          <ThermodynamicGuard
            axioms={axioms}
            setAxioms={setAxioms}
            metrics={metrics}
            setMetrics={setMetrics}
            lang={lang}
          />
        )}

        {activeTab === 'causal' && <CausalFidelityExplorer lang={lang} />}

        {activeTab === 'eryq' && <SpacetimeCrystallization lang={lang} />}

        {activeTab === 'planetary' && <PlanetaryTelluricExplorer lang={lang} />}

        {activeTab === 'volcano' && <VolcanicMonitoringModule lang={lang} />}

        {activeTab === 'localization' && <LocalizationMonitoring lang={lang} />}

        {activeTab === 'kfem' && <KFemLohbergModule lang={lang} />}

        {activeTab === 'solarsystem' && <SolarSystemOrbitSimulation lang={lang} />}

        {activeTab === 'historic_mcmc' && <HistoricFktMcmcSimulation lang={lang} />}

        {activeTab === 'desi_bao' && <DesiBaoSimulationModule lang={lang} />}

        {activeTab === 'drive' && <GoogleDriveModule lang={lang} />}

        {activeTab === 'matrix' && <InsightMatrixModule lang={lang} />}

        {activeTab === 'reader' && <DocumentReaderModule lang={lang} />}

        {activeTab === 'ledger' && <AuditLedger lang={lang} />}

        {activeTab === 'assistant' && <FKTAssistantModal lang={lang} />}
      </main>

      <footer className="bg-[#0a0f1e] border-t border-[#1a2540] py-4 text-xs font-mono text-[#5a6a8a]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap text-center md:text-left">
            <span className="text-white font-bold">
              {lang === 'de'
                ? "Offizielle Homepage: Fraktale Kausale Geometrie (FKG V18 / V19)"
                : "Official Homepage: Fractal Causal Geometry (FKG V18 / V19)"}
            </span>
            <span className="hidden md:inline">•</span>
            <span>
              {lang === 'de'
                ? "Gelman-Rubin R̂ = 0,0097 • Kausale Treue F_c = 99,873% • 828 Werke (V18: 497 + V19: 331) • 31 Ordner • 2.496 Dateien"
                : "Gelman-Rubin R̂ = 0.0097 • Causal Fidelity F_c = 99.873% • 828 Works (V18: 497 + V19: 331) • 31 Folders • 2,496 Files"}
            </span>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <a
              href={ZENODO_V19_GESAMTWERK_URL}
              target="_blank"
              rel="noreferrer"
              className="text-[#00ff88] hover:text-[#7effb5] underline font-bold transition-all flex items-center gap-1"
              title="Zenodo V19 Gesamtwerk Erweiterung (09.12.2026, 828 Werke, Governance Order 633)"
            >
              <span>V19 (828) DOI: 10.5281/zenodo.25027571</span>
            </a>
            <span>•</span>
            <a
              href={ZENODO_V18_URL}
              target="_blank"
              rel="noreferrer"
              className="text-[#ffcc33] hover:text-[#ffdb66] underline font-bold transition-all flex items-center gap-1"
              title="Zenodo V18 Referenz-Gesamtwerk (28.10.2026, 497 Werke, 800 S.)"
            >
              <span>V18 DOI: 10.5281/zenodo.23737090</span>
            </a>
            <span>•</span>
            <a
              href={ZENODO_V19_URL}
              target="_blank"
              rel="noreferrer"
              className="text-[#00d4ff] hover:text-[#7aeaff] underline font-bold transition-all flex items-center gap-1"
              title="Zenodo V19 Kurzer-Modell (31.10.2026, 10-fach Reallabor)"
            >
              <span>V19 Kurzer: 10.5281/zenodo.23828017</span>
            </a>
            <span>•</span>
            <a
              href={GOOGLE_DRIVE_FOLDER_URL}
              target="_blank"
              rel="noreferrer"
              className="text-[#4285F4] hover:underline font-bold transition-all flex items-center gap-1"
              title="Google Drive Master (31 Ordner, 2.496 Dateien)"
            >
              <span>Drive: 31 Ordner (2.496 Files)</span>
            </a>
            <span>•</span>
            <a
              href={SUBSTACK_CHANNEL_META.channelUrl}
              target="_blank"
              rel="noreferrer"
              className="text-[#ff6719] hover:text-[#ff8a4c] underline font-bold transition-all flex items-center gap-1"
              title="Substack: @kurzermodell (Dennis Kurzer, 19.12.2026: 7,80σ-Audit & Roadmap)"
            >
              <span>Substack: @kurzermodell (Roadmap & Audits)</span>
            </a>
            <span>•</span>
            <a
              href="/assets/aistudio/fkg_werke_master_register_ab3a148f.csv"
              download="fkg_werke_master_register_ab3a148f.csv"
              className="text-[#00ff9d] hover:text-[#7effb5] underline font-bold transition-all flex items-center gap-1"
              title="ORA Master-Register CSV (735 verifizierte Einträge, Werk_Nr 1–839, Stand 19.12.2026)"
            >
              <span>ORA Master-Register (735 / Nr. 1–839)</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
