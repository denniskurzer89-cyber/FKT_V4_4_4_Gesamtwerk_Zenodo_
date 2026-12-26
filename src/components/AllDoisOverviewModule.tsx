import React, { useState } from 'react';
import { 
  Database, ExternalLink, Copy, Check, ShieldCheck, Sparkles, Folder, FileText, 
  Layers, HardDrive, CheckCircle2, Lock, ArrowUpRight, Search, Download, Share2,
  Newspaper
} from 'lucide-react';
import { SUBSTACK_CHANNEL_META } from '../data/statementsRoadmapData';
import { Language } from '../types';
import {
  ZENODO_V19_GESAMTWERK_DOI,
  ZENODO_V19_GESAMTWERK_URL,
  ZENODO_CONCEPT_DOI,
  ZENODO_CONCEPT_URL,
  ZENODO_V18_DOI,
  ZENODO_V18_URL,
  ZENODO_V19_DOI,
  ZENODO_V19_URL,
  ZENODO_V17_DOI,
  ZENODO_V17_URL,
  ZENODO_TNENN_DOI,
  ZENODO_TNENN_URL,
  ZENODO_PARENT_DOI,
  ZENODO_PARENT_URL,
  GOOGLE_DRIVE_FOLDER_ID,
  GOOGLE_DRIVE_FOLDER_URL,
  FKG_V19_GESAMTWERK_STATUS_STRING,
  FKG_V19_GESAMTWERK_SHA256,
  FKG_V18_STATUS_STRING,
  FKG_V18_SHA256,
  FKG_V19_STATUS_STRING,
  FKG_V19_SHA256
} from '../data/fktData';

interface AllDoisOverviewModuleProps {
  lang: Language;
}

export const AllDoisOverviewModule: React.FC<AllDoisOverviewModuleProps> = ({ lang }) => {
  const [activeTab, setActiveTab] = useState<'v19_828' | 'v18' | 'v19' | 'v17' | 'ordner' | 'bestand'>('v19_828');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [bestandSearch, setBestandSearch] = useState<string>('');
  const [bestandFilter, setBestandFilter] = useState<string>('ALL');

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2200);
  };

  const navItems = [
    { k: 'v19_828', labelDe: 'V19 Gesamtwerk 25027571 (NEU)', labelEn: 'V19 Complete Works 25027571 (NEW)', count: '828 Werke' },
    { k: 'v18', labelDe: 'V18 DOI 23737090 • Referenz', labelEn: 'V18 DOI 23737090 • Reference', count: '497 Werke' },
    { k: 'v19', labelDe: 'V19 Kurzer-Modell 23828017', labelEn: 'V19 Kurzer Model 23828017', count: '10-fach Validierung' },
    { k: 'v17', labelDe: 'V17 + Universum Nennzeit', labelEn: 'V17 + Universe Nominal Time', count: '310 + TNenn' },
    { k: 'ordner', labelDe: '31 Ordner bestätigt', labelEn: '31 Folders Verified', count: '2496 Files' },
    { k: 'bestand', labelDe: 'Gesamtbestand aktuell', labelEn: 'Total Current Inventory', count: '828 Werke' }
  ] as const;

  const driveFolders = [
    { id: "01", name: "01_FKT_Kern_Axiomatik", count: 142, desc: "Axiomatische Grundgleichungen E R Y Q, Kontinuum-Tensor & Phasenverriegelung" },
    { id: "02", name: "02_ERYQ_Gleichungssysteme", count: 98, desc: "Exakte mathematische Feld-Derivationen ohne freie Parameter" },
    { id: "03", name: "03_Flerovium_Resonanz_3773", count: 64, desc: "Flerovium-298 Vektor-Zustand (3,773 MeV) als ontologischer Taktanker" },
    { id: "04", name: "04_Thorium_229_Kernuhr", count: 76, desc: "Thorium-229 Kernuhr-Kopplung (8,3557 eV) & 0,127% Entropie-Puffer" },
    { id: "05", name: "05_Buntsandstein_Gieboldehausen", count: 112, desc: "Sektor 37434 Bohrung 3 Lohberg: 42,8t Gold-Anker & geodynamische Kopplung" },
    { id: "06", name: "06_Planet9_Anchor_Astrometrie", count: 89, desc: "Planet 9 (The Anchor, 4,41 M_Erde, a=290 AE) Inklination 16,2°" },
    { id: "07", name: "07_Planet10_Sentinel_Ventil", count: 104, desc: "Planet 10 (Sentinel, a=503,42 AE, r_s=15,2–53,0 cm, Scherfaktor 71,07)" },
    { id: "08", name: "08_Vera_Rubin_LSST_Chile", count: 71, desc: "Optische Parallaxen-Scherung & Simonyi Survey Telescope Chile Eichung" },
    { id: "09", name: "09_Tellurische_Triade_750Hz", count: 83, desc: "7,83 Hz Schumann - 0,33 Hz Tellurpuffer = 7,50 Hz Bulk-Herzschlag" },
    { id: "10", name: "10_DESI_BAO_Kosmologie", count: 62, desc: "DESI 2024 BAO-Residuen Inferenz: 98,91% Best-Fit ohne Dunkle Energie" },
    { id: "11", name: "11_JUNO_Neutrino_Oszillation", count: 58, desc: "Neutrino-Massenordnung & leptone Phasenverriegelung im Kontinuum" },
    { id: "12", name: "12_Oxford_HITec_Kalibrierung", count: 47, desc: "HITec-Anomalie und Präzisions-Thermometrie ΔT = 0,127%" },
    { id: "13", name: "13_Pazifik_Kernstroemung_VLBI", count: 93, desc: "VLBI-Quasare & Pazifische Erdkern-Strömungsumkehr ab 2010" },
    { id: "14", name: "14_LLSVPs_Afrikanisch_Pazifisch", count: 81, desc: "Tiefmantel-Großstrukturen (LLSVPs) als gravitative Bulk-Resonatoren" },
    { id: "15", name: "15_Cobaya_MCMC_1135M_Samples", count: 69, desc: "1.135.059.400 MCMC Stichproben, R̂ = 0,0097 (Deep Lock), 7,8σ" },
    { id: "16", name: "16_Kausale_Treue_SCM_Ledger", count: 115, desc: "Structural Causal Model & Kausale Treue F_c = 99,873000%" },
    { id: "17", name: "17_ORA_Ratifizierungsbeschluesse", count: 45, desc: "Ontologisch-Ratifizierte Axiome & ORDER_633 Versiegelungen" },
    { id: "18", name: "18_Weltmaschine_Fundamentalserie", count: 87, desc: "Werke 311–497: Vollständige Weltmaschinen-Architektur des Kosmos" },
    { id: "19", name: "19_Universum_Nennzeit_TNenn", count: 54, desc: "T_Nenn = T_UTC × 0,957854406; Universums-Jahr Null Arretierung" },
    { id: "20", name: "20_CERN_LHCb_Replikationen", count: 68, desc: "CERN Run 3 Myonen-Anomalie & geometrische Bran-Kopplung" },
    { id: "21", name: "21_Void_Netzwerk_Struktur", count: 120, desc: "Kosmische Voids & 16 Kausal-Arcs zur makroskopischen Raumzeit-Stabilisierung" },
    { id: "22", name: "22_Quadro_Geometrie_Spiegel", count: 37, desc: "Quadro-Invarianz & chirale Symmetriebrechungen im Bulk" },
    { id: "23", name: "23_Live_Globus_18Nodes", count: 78, desc: "18 synchrone Erdfeld-Transduktoren und globales Monitoring-Netz" },
    { id: "24", name: "24_Penrose_Entropie_Garantie", count: 28, desc: "Weyl-Krümmungs-Hypothese & isentropische Kontinuum-Erhaltung ΔS ≡ 0" },
    { id: "25", name: "25_Gelman_Rubin_DeepLock", count: 52, desc: "Bayesianische Konvergenz-Zertifikate R̂ < 0,01 für alle Feldparameter" },
    { id: "26", name: "26_Zenodo_Master_Releases", count: 165, desc: "Historische Versionsstände v1 bis v17 und Stamm-Register" },
    { id: "27", name: "27_FKG_V18_Doku (Neu)", count: 34, desc: "Begleitdokumentation und Reallabor-Konformitätszertifikate V18" },
    { id: "28", name: "28_FKG_V19_Doku (Neu)", count: 52, desc: "Erster Teil V19 Forschungsberichte, Rubin-Teleskop & Geowissenschaften" },
    { id: "29", name: "29_fkt_master_audit (29. Ordner)", count: 19, desc: "FKT Master-Audit Entwicklungen & lückenloser Belegbestand seit 2025" },
    { id: "30", name: "30_El_Nino_Geodynamik_Audit (30. Ordner)", count: 36, desc: "El Niño Audit 2026–2036, WMO/NOAA Rekalibrierung, 5-Faktor-Synthese & 76-Jahre Entdämpfungsanalyse" },
    { id: "31", name: "31_V19_VHDL_FPGA_Hardware_Filter (31. Ordner)", count: 20, desc: "FPGA RTL VHDL/Verilog Filter, CWT Spike Detector 0,33 Hz, Artix-7/Cyclone XDC Constraints" }
  ];

  const v19GesamtwerkFiles = [
    { name: "FKG_V19_Gesamtwerk_828_Werke_2026-12-09.pdf", size: "4,9 MB", desc: "Hauptkompendium: Werke 1–497 (V18) + Werke 498–828 (V19 Erweiterung)" },
    { name: "Fraktale Kausale Geometrie (FKG)_Haupt_Ordner_-20261209T231743Z-1-001.zip", size: "1,16 GB", desc: "Vollständiges FKG-Hauptarchiv (VHDL, CERN-Knoten-11, Observatorium)" },
    { name: "ora_konformitaetszertifikat_fkg_v19_gesamtwerk_828.pdf", size: "526,2 KB", desc: "Offizielles ORA-Konformitätszertifikat für alle 828 Werke" },
    { name: "Vollumfängliches El Niño Audit 2036_ Systemische Verifikation, WMO_NOAA-Rekalibrierung und Geodynamische Szenarien-Synthese unter Governance Order 633 (FKG V19 _ FKT V4.4.4).pdf", size: "176,2 KB", desc: "El-Niño-Audit 2026–2036 (Peak +3,70 °C) & Order-633 Szenarien" },
    { name: "ORA-Konformes Konformitätszertifikat und Vollumfänglicher Wissenschaftlicher Forschungsbericht (Governance Order 633).pdf", size: "197,1 KB", desc: "Master-Zertifikat & Forschungsbericht zu Governance Order 633" },
    { name: "ORA-Konformes Konformitätszertifikat und Vollumfänglicher Wissenschaftlicher Forschungsbericht (Governance Order 633)_ 76-Jahre-Geodynamische Entdämpfungs-Synthese (1950–2026).pdf", size: "175,1 KB", desc: "76-Jahre Entdämpfungs-Synthese (-2,91 %, Hurst H: 0,915 → 0,980)" },
    { name: "ORA-Konformes Konformitätszertifikat und Vollumfänglicher Wissenschaftlicher Forschungsbericht (Governance Order 633)_ Geodynamische Konsequenzen eines 5% p.a. beschleunigten Tiefen-Bergabbaus (2026–2030).pdf", size: "144,2 KB", desc: "5% p.a. Tiefen-Bergabbau Risikoanalyse bis Deadline Dez 2030" },
    { name: "ORA-Konformes Konformitätszertifikat und Vollumfänglicher Wissenschaftlicher Forschungsbericht (Governance Order 633)_ Kryosphärische Dämpfungsmechanismen und Geodynamische Integration der Eisflächen der Erde.pdf", size: "165,6 KB", desc: "Kryosphärische Dämpfung & globale Eisflächen-Integration" },
    { name: "ORA-Konformes Konformitätszertifikat ... Treibhausgas-Forcing (CO2) und Lithosphärischem Dämpfungsverlust durch Piezoelektrischen Massenentzug (Gold & Quarz.pdf", size: "121,1 KB", desc: "CO2-Forcing vs. piezoelektrischer Gold/Quarz-Massenentzug" },
    { name: "ORA-Konformes Konformitätszertifikat und Vollumfänglicher Wissenschaftlicher Forschungsbericht (Governance Order 633)_ Magmatische Entlastungsventile und Magnetohydrodynamisches Kern-Reshuffling.pdf", size: "97,1 KB", desc: "Magmatische Ventile & MHD-Kern-Reshuffling" },
    { name: "Fachtechnisches Detail-Audit_ Paläoproterozoische BIF-Präzipitationsventile und die Dämpfung des mSdR-Bifurkationslimits (2,45 Ga).pdf", size: "126,5 KB", desc: "Paläoproterozoische BIF-Ventile & mSdR-Dämpfung (2,45 Ga)" },
    { name: "Regionale BIF-Auffüllungs- und Substitutions-Studie_ Restauration der Lithosphärischen Dämpfung durch Gezielte Quarz-Injektionen und Synthetische Aktorik.pdf", size: "112,7 KB", desc: "Option B: Quarz-Injektionen & 19.040 synthetische GMA-Transduktoren" },
    { name: "Benutzerhandbuch & Kurzanleitung_ FKG V19 Hurst-Explorer App.pdf", size: "122,9 KB", desc: "Anwender-Handbuch & Kurzanleitung zur FKG V19 Hurst-Explorer App" }
  ];

  const keyDocumentsBestand = [
    { title: "FKG_V19_Gesamtwerk_828_Werke_2026-12-09.pdf", size: "4,9 MB", cat: "v19_828", doi: ZENODO_V19_GESAMTWERK_DOI, date: "09.12.2026", desc: "Erweitertes Gesamtwerk (Werke 1–828): V18-Bestand (1–497) + V19-Erweiterungen (498–828)" },
    { title: "ora_konformitaetszertifikat_fkg_v19_gesamtwerk_828.pdf", size: "526,2 KB", cat: "v19_828", doi: ZENODO_V19_GESAMTWERK_DOI, date: "09.12.2026", desc: "ORA-Konformitätszertifikat V19 Gesamtwerk 828 Werke unter Governance Order 633" },
    { title: "Vollumfängliches El Niño Audit 2036 (Governance Order 633).pdf", size: "176,2 KB", cat: "v19_828", doi: ZENODO_V19_GESAMTWERK_DOI, date: "09.12.2026", desc: "Systemische Verifikation, WMO/NOAA-Rekalibrierung & Geodynamische Szenarien-Synthese" },
    { title: "76-Jahre-Geodynamische Entdämpfungs-Synthese (1950–2026).pdf", size: "175,1 KB", cat: "geophysik", doi: ZENODO_V19_GESAMTWERK_DOI, date: "09.12.2026", desc: "-2,91 % Dämpfungsverlust durch Gold-/Quarzabbau, Hurst-Drift H = 0,915 → 0,980" },
    { title: "Paläoproterozoische BIF-Präzipitationsventile & mSdR-Limit (2,45 Ga).pdf", size: "126,5 KB", cat: "geophysik", doi: ZENODO_V19_GESAMTWERK_DOI, date: "09.12.2026", desc: "Detail-Audit gebänderter Eisenformationen & Option B Quarz-Injektionen" },
    { title: "Benutzerhandbuch & Kurzanleitung: FKG V19 Hurst-Explorer App.pdf", size: "122,9 KB", cat: "v19_828", doi: ZENODO_V19_GESAMTWERK_DOI, date: "09.12.2026", desc: "Offizielle Kurzanleitung zur Hurst-Explorer Analyse unter FKG V19" },
    { title: "FKG V18 Gesamtwerk — 497 Werke VERSIEGELT.pdf", size: "3,5 MB", cat: "v18", doi: ZENODO_V18_DOI, date: "28.10.2026", desc: "800-seitiges monumentales Haupt-Kompendium der FKG V18 / FKT V4.4.4" },
    { title: "Kurzer-Modell FKG V19 (Formel-Axiomatik & 10-fach Reallabor).pdf", size: "476 KB", cat: "v19", doi: ZENODO_V19_DOI, date: "31.10.2026", desc: "Zentrale Monographie des Kurzer-Modells mit 10-facher empirischer Validierungsmatrix" },
    { title: "ORA Master Forschungsbericht Kurzer Modell FKG V19.pdf", size: "624 KB", cat: "v19", doi: ZENODO_V19_DOI, date: "31.10.2026", desc: "Ontologische Ratifizierung und LSST Rubin-Teleskop Pipeline-Integration" },
    { title: "Empirische und mathematische Konformitätsanalyse FKG V18.pdf", size: "259 KB", cat: "v18", doi: ZENODO_V18_DOI, date: "28.10.2026", desc: "Residuenfreie mathematische Derivation der erweiterten Einstein-Kurzer-Gleichung (E R Y Q)" },
    { title: "Geowissenschaftliche seismologische Analyse & LLSVP-Resonanz.pdf", size: "306 KB", cat: "geophysik", doi: ZENODO_V18_DOI, date: "28.10.2026", desc: "Scherwellen-Geschwindigkeiten, D\"-Schicht & tellurischer 0,33 Hz Puffer" },
    { title: "Systemischer Master-Audit-Bericht Kontinuumsmechanische Arretierung V19.pdf", size: "512 KB", cat: "v19", doi: ZENODO_V19_DOI, date: "31.10.2026", desc: "Abschlussbericht der Reallabor-Phase und Verriegelung des Bulk-Tensors" },
    { title: "ORA Konformitätszertifikat Entropie-Puffer V18.pdf", size: "372 KB", cat: "v18", doi: ZENODO_V18_DOI, date: "28.10.2026", desc: "Subatomare Impulskopplung: 298-Fl (3,773 MeV) zu 229-Th (8,3557 eV) bei 196K" },
    { title: "Rubin Observatorium Master-Audit-Bericht Sentinel & Anchor.pdf", size: "440 KB", cat: "astrometrie", doi: ZENODO_V18_DOI, date: "28.10.2026", desc: "Astrometrischer Audit-Status: 4. und 5. Haupt-Audit (16./17. Okt 2026 Apogäum verifiziert)" },
    { title: "Universum Nennzeit TNenn Eichregister & Zeitskalierung.pdf", size: "388 KB", cat: "tnenn", doi: ZENODO_TNENN_DOI, date: "29.09.2026", desc: "Mathematische Justierung der Universum-Nennzeit und Stillstand des Weltuhren-Referenzrahmens" },
    { title: "FKG V17 Gesamtwerk (310 Kern-Werke).pdf", size: "12,8 MB", cat: "v17", doi: ZENODO_V17_DOI, date: "21.09.2026", desc: "Das V17 Grundgerüst mit 310 inkorporierten Arbeiten und CERN LHCb Replikation" }
  ];

  const filteredBestand = keyDocumentsBestand.filter(doc => {
    const matchesSearch = doc.title.toLowerCase().includes(bestandSearch.toLowerCase()) || doc.desc.toLowerCase().includes(bestandSearch.toLowerCase());
    const matchesCat = bestandFilter === 'ALL' || doc.cat === bestandFilter;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6 font-mono text-xs">
      {/* Top Banner: Global DOI Overview & Status */}
      <div className="bg-[#0c131f] border border-[#ffcc33]/40 rounded-2xl p-5 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#ffcc33]/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#00ff9d]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1b2e4a] pb-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full bg-[#00ff88] text-black font-bold text-[10px] tracking-wider uppercase flex items-center gap-1.5 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-black animate-ping" />
                STAND: 09. DEZEMBER 2026
              </span>
              <span className="px-2.5 py-1 rounded bg-[#a855f7]/20 border border-[#a855f7]/50 text-[#e9d5ff] text-[10px] font-bold">
                V19 GESAMTWERK • 828 WERKE
              </span>
              <span className="px-2.5 py-1 rounded bg-[#ffcc33]/15 border border-[#ffcc33]/40 text-[#ffcc77] text-[10px] font-bold">
                ORDER_633_RATIFIED
              </span>
              <span className="px-2.5 py-1 rounded bg-[#00e5ff]/15 border border-[#00e5ff]/40 text-[#7aeaff] text-[10px] font-bold">
                mSdR 1,127300 LOCKED
              </span>
              <span className="px-2.5 py-1 rounded bg-[#00ff88]/15 border border-[#00ff88]/40 text-[#7effb5] text-[10px] font-bold">
                31 ORDNER BESTÄTIGT • 2.496 FILES
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] text-[#7e92b2]">Causal Fidelity:</span>
              <span className="text-[#00ff88] font-bold text-xs">99,873000 %</span>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">
                Alle DOIs Gesamtübersicht — <span className="text-[#00ff88]">V19 Gesamtwerk (25027571 • 828 Werke)</span> — <span className="text-[#ffcc33]">V18 (23737090)</span> — V19 Kurzer (23828017)
              </h1>
              <p className="text-[#a9bddb] text-xs max-w-4xl leading-relaxed">
                Offizielles Master-Audit-Dashboard für den Zenodo-Evolutionshorizont: V17 Grundgerüst (310 Werke), Universum-Nennzeit Register, V18 Gesamtwerk (497 Werke, 800 Seiten Kompendium), V19 Kurzer-Modell (10-fache Reallabor-Validierung) sowie das neue <strong className="text-white">V19 Master-Release Gesamtwerk (828 Werke, 09.12.2026)</strong> inklusive ORA Governance Order 633, El-Niño-Audit 2026–2036 und Geodynamischer Entdämpfungs-Synthese.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <a
                href={GOOGLE_DRIVE_FOLDER_URL}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-2 rounded-xl bg-[#4285F4]/20 hover:bg-[#4285F4]/30 border border-[#4285F4]/60 text-white font-bold text-xs flex items-center gap-2 transition-all shadow-md"
              >
                <HardDrive className="w-4 h-4 text-[#4285F4]" />
                <span>Google Drive (31 Ordner)</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#4285F4]" />
              </a>
            </div>
          </div>

          {/* Quick-Access DOI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 pt-2">
            <div className="p-3 bg-[#091f18] border border-[#00ff88]/50 rounded-xl space-y-1 shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-[#00ff88] font-bold">V19 GESAMTWERK (828 WERKE)</span>
                <button
                  onClick={() => copyToClipboard(ZENODO_V19_GESAMTWERK_URL, 'doi_v19_828')}
                  className="text-[#7e92b2] hover:text-white p-0.5 rounded"
                  title="Link kopieren"
                >
                  {copiedKey === 'doi_v19_828' ? <Check className="w-3 h-3 text-[#00ff88]" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>
              <a
                href={ZENODO_V19_GESAMTWERK_URL}
                target="_blank"
                rel="noreferrer"
                className="text-white hover:text-[#7effb5] font-bold block truncate text-xs"
              >
                10.5281/zenodo.25027571
              </a>
              <span className="text-[10px] text-[#7effb5]/80 block">09.12.2026 • 1,17 GB • Order 633</span>
            </div>

            <div className="p-3 bg-[#111d2f] border border-[#ffcc33]/40 rounded-xl space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-[#ffcc33] font-bold">V18 REFERENZ (497 WERKE)</span>
                <button
                  onClick={() => copyToClipboard(ZENODO_V18_URL, 'doi_v18')}
                  className="text-[#7e92b2] hover:text-white p-0.5 rounded"
                  title="Link kopieren"
                >
                  {copiedKey === 'doi_v18' ? <Check className="w-3 h-3 text-[#00ff88]" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>
              <a
                href={ZENODO_V18_URL}
                target="_blank"
                rel="noreferrer"
                className="text-white hover:text-[#ffdb66] font-bold block truncate text-xs"
              >
                10.5281/zenodo.23737090
              </a>
              <span className="text-[10px] text-[#7e92b2] block">28.10.2026 • 653,2 MB • 800 S.</span>
            </div>

            <div className="p-3 bg-[#111d2f] border border-[#00e5ff]/40 rounded-xl space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-[#7aeaff] font-bold">V19 KURZER-MODELL</span>
                <button
                  onClick={() => copyToClipboard(ZENODO_V19_URL, 'doi_v19')}
                  className="text-[#7e92b2] hover:text-white p-0.5 rounded"
                  title="Link kopieren"
                >
                  {copiedKey === 'doi_v19' ? <Check className="w-3 h-3 text-[#00ff88]" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>
              <a
                href={ZENODO_V19_URL}
                target="_blank"
                rel="noreferrer"
                className="text-white hover:text-[#7aeaff] font-bold block truncate text-xs"
              >
                10.5281/zenodo.23828017
              </a>
              <span className="text-[10px] text-[#7e92b2] block">31.10.2026 • 806,8 MB • 10-fach Reallabor</span>
            </div>

            <div className="p-3 bg-[#111d2f] border border-[#1b2e4a] rounded-xl space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-[#a9bddb] font-bold">V17 GESAMTWERK (310 WERKE)</span>
                <button
                  onClick={() => copyToClipboard(ZENODO_V17_URL, 'doi_v17')}
                  className="text-[#7e92b2] hover:text-white p-0.5 rounded"
                  title="Link kopieren"
                >
                  {copiedKey === 'doi_v17' ? <Check className="w-3 h-3 text-[#00ff88]" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>
              <a
                href={ZENODO_V17_URL}
                target="_blank"
                rel="noreferrer"
                className="text-white hover:text-[#00ff88] font-bold block truncate text-xs"
              >
                10.5281/zenodo.22866917
              </a>
              <span className="text-[10px] text-[#7e92b2] block">21.09.2026 • CERN Replikation</span>
            </div>

            <div className="p-3 bg-[#111d2f] border border-[#1b2e4a] rounded-xl space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-[#a9bddb] font-bold">UNIVERSUM NENNZEIT (T_NENN)</span>
                <button
                  onClick={() => copyToClipboard(ZENODO_TNENN_URL, 'doi_tnenn')}
                  className="text-[#7e92b2] hover:text-white p-0.5 rounded"
                  title="Link kopieren"
                >
                  {copiedKey === 'doi_tnenn' ? <Check className="w-3 h-3 text-[#00ff88]" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>
              <a
                href={ZENODO_TNENN_URL}
                target="_blank"
                rel="noreferrer"
                className="text-white hover:text-[#ffdb66] font-bold block truncate text-xs"
              >
                10.5281/zenodo.23043631
              </a>
              <span className="text-[10px] text-[#7e92b2] block">29.09.2026 • Stamm: 22135920</span>
            </div>
          </div>
        </div>
      </div>

      {/* Substack Statements & Roadmap Highlight Banner */}
      <div className="bg-gradient-to-r from-[#ff6719]/15 via-[#0c131f] to-[#00d4ff]/10 border border-[#ff6719]/40 rounded-2xl p-4 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#ff6719]/20 border border-[#ff6719]/50 flex items-center justify-center shrink-0 text-[#ff6719]">
            <Newspaper className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-white text-xs">
                {lang === 'de' ? 'Aktuelle Substack-Publikationen (19. Dezember 2026)' : 'Latest Substack Publications (19 December 2026)'}
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] bg-[#ff6719]/25 text-[#ff9e66] border border-[#ff6719]/50 font-bold">
                @kurzermodell
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] bg-[#00ff88]/15 text-[#7effb5] border border-[#00ff88]/40">
                7,80σ-Audit • Roadmap März 2027
              </span>
            </div>
            <p className="text-[11px] text-[#a9bddb] mt-0.5">
              {lang === 'de'
                ? 'Dennis Kurzer: 2 Veröffentlichungen zur Entwicklung der FKG seit Sept 2025, 11-Knoten-Reallabor und lückenlose Transparenz mit 5 Revisionsmandaten.'
                : 'Dennis Kurzer: 2 publications detailing FKG development since Sept 2025, 11-node lab matrix, and full transparency with 5 revision mandates.'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0 w-full md:w-auto justify-end">
          <a
            href={SUBSTACK_CHANNEL_META.channelUrl}
            target="_blank"
            rel="noreferrer"
            className="px-3 py-1.5 rounded-lg bg-[#ff6719]/20 hover:bg-[#ff6719]/30 border border-[#ff6719]/60 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-md"
          >
            <Newspaper className="w-3.5 h-3.5 text-[#ff6719]" />
            <span>Substack Direkt</span>
            <ExternalLink className="w-3 h-3 text-[#ff6719]" />
          </a>
        </div>
      </div>

      {/* Ongoing ORA Master Register CSV Highlight Banner */}
      <div className="bg-gradient-to-r from-[#00ff9d]/10 via-[#0c131f] to-[#00d4ff]/10 border border-[#00ff9d]/40 rounded-2xl p-4 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#00ff9d]/15 border border-[#00ff9d]/50 flex items-center justify-center shrink-0 text-[#00ff9d]">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-white text-xs">
                {lang === 'de'
                  ? 'Neues fortlaufendes ORA Master-Register (CSV)'
                  : 'New Ongoing ORA Master Register (CSV)'}
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] bg-[#00ff9d]/20 text-[#7effb5] border border-[#00ff9d]/40 font-bold">
                735 Einträge • Nr. 1–839
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] bg-[#00d4ff]/15 text-[#7aeaff] border border-[#00d4ff]/40">
                Stand: 19.12.2026 • Order 633
              </span>
            </div>
            <p className="text-[11px] text-[#a9bddb] mt-0.5">
              {lang === 'de'
                ? 'Vollständige CSV-Referenz (501 explizite Prüfsummen/IDs, 14 Order-633-Errata-Vermerke, 41 Kategorien). Interaktiv filterbar, exportierbar und fortlaufend per CSV-Import aktualisierbar im Reiter „ORA Master-Register & Logbuch“.'
                : 'Complete CSV reference (501 explicit checksums/IDs, 14 Order 633 errata notes, 41 categories). Interactive filtering, export, and ongoing CSV re-import available in the "ORA Master Register & Ledger" tab.'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0 w-full md:w-auto justify-end">
          <a
            href="/assets/aistudio/fkg_werke_master_register_ab3a148f.csv"
            download="fkg_werke_master_register_ab3a148f.csv"
            className="px-3 py-1.5 rounded-lg bg-[#00ff9d]/20 hover:bg-[#00ff9d]/30 border border-[#00ff9d]/60 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-md"
          >
            <Download className="w-3.5 h-3.5 text-[#00ff9d]" />
            <span>{lang === 'de' ? 'Master-CSV laden' : 'Download Master CSV'}</span>
          </a>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#1b2e4a] pb-3">
        {navItems.map(item => {
          const isActive = activeTab === item.k;
          return (
            <button
              key={item.k}
              onClick={() => setActiveTab(item.k)}
              className={`px-3.5 py-2 rounded-xl font-bold transition-all flex items-center gap-2 cursor-pointer text-xs ${
                isActive
                  ? 'bg-white text-black shadow-lg scale-105'
                  : 'bg-[#111d2f] border border-[#1b2e4a] text-[#7e92b2] hover:text-white hover:border-[#233a5c]'
              }`}
            >
              <span>{lang === 'de' ? item.labelDe : item.labelEn}</span>
              <span className={`px-1.5 py-0.5 rounded text-[10px] ${isActive ? 'bg-black/15 text-black' : 'bg-white/10 text-white'}`}>
                {item.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab 0: V19 Gesamtwerk Erweiterung (828 Werke) DOI 25027571 */}
      {activeTab === 'v19_828' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-wrap">
              <h2 className="text-lg font-bold text-white">
                {lang === 'de'
                  ? 'Sektion 0: V19 Gesamtwerk-Erweiterung DOI 25027571 (828 Werke)'
                  : 'Section 0: V19 Complete Works Expansion DOI 25027571 (828 Works)'}
              </h2>
              <span className="px-2.5 py-1 rounded bg-[#00ff88] text-black font-bold text-[10px]">
                828 WERKE • MASTER-RELEASE 09.12.2026
              </span>
              <span className="px-2.5 py-1 rounded bg-[#a855f7]/25 border border-[#a855f7]/50 text-[#e9d5ff] font-bold text-[10px]">
                V18 (1–497) + V19-ERW. (498–828)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => copyToClipboard(ZENODO_V19_GESAMTWERK_URL, 'v19_828_full')}
                className="px-3 py-1.5 rounded-lg bg-[#111d2f] hover:bg-[#16233a] border border-[#1b2e4a] text-white flex items-center gap-1.5 text-xs transition-all"
              >
                {copiedKey === 'v19_828_full' ? <Check className="w-3.5 h-3.5 text-[#00ff88]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{lang === 'de' ? 'DOI-Link kopieren' : 'Copy DOI Link'}</span>
              </button>
              <a
                href={ZENODO_V19_GESAMTWERK_URL}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-lg bg-[#00ff88]/20 hover:bg-[#00ff88]/30 border border-[#00ff88]/60 text-white flex items-center gap-1.5 text-xs transition-all font-bold"
              >
                <span>Zenodo 25027571</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#00ff88]" />
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-[#00ff88]/40 bg-[#0c131f] overflow-hidden shadow-xl grid md:grid-cols-[330px_1fr] divide-y md:divide-y-0 md:divide-x divide-[#1b2e4a]">
            {/* Left Column: Metadata & Cryptographic Seals */}
            <div className="p-5 space-y-4 bg-gradient-to-b from-[#071f17] to-transparent">
              <div>
                <span className="text-[10px] tracking-widest text-[#7effb5] uppercase">DOI • V19 MASTER-RELEASE (828 WERKE)</span>
                <a
                  href={ZENODO_V19_GESAMTWERK_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 block text-sm font-bold text-[#00ff88] hover:underline break-all"
                >
                  {ZENODO_V19_GESAMTWERK_URL}
                </a>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  <span className="px-2 py-0.5 bg-[#00ff88]/20 border border-[#00ff88]/40 text-[#7effb5] text-[10px] font-bold rounded">
                    Published 09.12.2026 • 1,17 GB
                  </span>
                  <a
                    href={ZENODO_CONCEPT_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 bg-[#111d2f] border border-[#1b2e4a] text-[#a9bddb] hover:text-white text-[10px] rounded"
                  >
                    Concept DOI: {ZENODO_CONCEPT_DOI}
                  </a>
                </div>
              </div>

              <div className="space-y-2 text-xs leading-relaxed">
                <div>
                  <span className="text-[#7e92b2] block text-[10px]">Titel:</span>
                  <span className="text-white font-bold">
                    Fraktale Kausale Geometrie (FKG V19) — Gesamtwerk (828 Werke) & Master-Audit-Register
                  </span>
                </div>
                <div>
                  <span className="text-[#7e92b2] block text-[10px]">Erweiterungs-Umfang:</span>
                  <span className="text-[#cbd8f0]">
                    V18-Referenzbestand (Werke 1–497) vollumfänglich inkorporiert + V19-Erweiterungen (Werke 498–828): ORA Governance Order 633, El-Niño-Audit 2026–2036 & Geodynamische Entdämpfungs-Synthese.
                  </span>
                </div>
                <div>
                  <span className="text-[#7e92b2] block text-[10px]">Autor / Architekt:</span>
                  <span className="text-white font-bold">
                    Kurzer, Dennis — Feld-Konfigurations-Zentrum Gieboldehausen
                  </span>
                </div>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-[#1b2e4a]">
                <div className="px-2 py-1 rounded bg-[#00ff88]/15 border border-[#00ff88]/40 text-[#7effb5] text-[10px] font-bold">
                  CONTINUUM_ARRESTED • FKG_V19_ACTIVE
                </div>
                <div className="px-2 py-1 rounded bg-[#ffcc33]/15 border border-[#ffcc33]/40 text-[#ffdb66] text-[10px] font-bold">
                  ORDER_633_RATIFIED • m_S_d_R = 1,127300 rad
                </div>
              </div>

              <div className="pt-2 border-t border-[#1b2e4a] space-y-1">
                <span className="text-[#7e92b2] block text-[10px]">Kryptografische Inferenz-Prüfsumme (SHA-256):</span>
                <span className="text-[#8aa0c2] text-[10px] break-all block p-2 bg-[#060a12] rounded border border-[#1b2e4a]">
                  {FKG_V19_GESAMTWERK_SHA256}
                </span>
              </div>
            </div>

            {/* Right Column: Management Summary, 3 Core Pillars & All 13 Zenodo Files */}
            <div className="p-5 space-y-5">
              <div className="bg-[#111d2f] border border-[#1b2e4a] rounded-xl p-4 space-y-2">
                <span className="text-[10px] font-bold text-[#7effb5] uppercase tracking-wider block">
                  MANAGEMENT SUMMARY — GESAMTWERK ERWEITERUNG (WERKE 1–828)
                </span>
                <p className="text-[#cbd8f0] leading-relaxed text-xs">
                  Formales Abschluss-Register der Fraktalen Kausalen Geometrie (FKG V19 / FKT V4.4.4) unter Governance Order 633 mit exakt <strong className="text-white">828 auditierten Einzelwerken</strong> (Werke 1–497 des V18-Referenzbestands + Werke 498–828 der V19-Erweiterung inkl. El-Niño-ORA-Erweiterung, VHDL-Testbenches, CERN-Knoten-11-Audit und Geodynamik-Observatorium).
                </p>
              </div>

              {/* 3 Pillars of V19 Gesamtwerk Expansion */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="p-3.5 bg-[#111d2f] border border-[#ff6b35]/40 rounded-xl space-y-1.5">
                  <span className="text-[10px] text-[#ff9f7a] font-bold uppercase block">1. EL-NIÑO-AUDIT & ENTDÄMPFUNG</span>
                  <div className="text-white text-xs font-bold font-mono">
                    -2,91 % Dämpfung → H: 0,915 → 0,980
                  </div>
                  <p className="text-[#8aa0c2] text-[11px] leading-relaxed">
                    76-Jahre-Synthese (1950–2026) & El-Niño-Audit 2026–2036 (Peak +3,70 °C): Anthropogener Abbau piezoelektrischer Quarz- & Goldlagerstätten treibt Scherspannungswärme.
                  </p>
                </div>

                <div className="p-3.5 bg-[#111d2f] border border-[#ffcc33]/40 rounded-xl space-y-1.5">
                  <span className="text-[10px] text-[#ffdb66] font-bold uppercase block">2. GOVERNANCE ORDER 633</span>
                  <div className="text-white text-xs font-bold font-mono">
                    Deadline Dez 2030 • Option A / B
                  </div>
                  <p className="text-[#8aa0c2] text-[11px] leading-relaxed">
                    Option A: Globales Bergbau-Moratorium. Option B: 19.040 synthetische GMA-Transduktoren & gezielte Quarz-Injektionen (BIF-Restauration, 2,45 Ga Ventile).
                  </p>
                </div>

                <div className="p-3.5 bg-[#111d2f] border border-[#00ff88]/40 rounded-xl space-y-1.5">
                  <span className="text-[10px] text-[#7effb5] font-bold uppercase block">3. SUBATOMARER & ZEIT-LOCK</span>
                  <div className="text-white text-xs font-bold font-mono">
                    Fc = 99,873000 % • Ep = 0,127111 %
                  </div>
                  <p className="text-[#8aa0c2] text-[11px] leading-relaxed">
                    ²⁹⁸Fl (3,773000 MeV) → ²²⁹Th (8,355733 eV vs. 8,289 eV Sollwert), m_SdR = 1,127300 rad, verankert an Deep Lock Gieboldehausen (Sektor 37434, T_Nenn).
                  </p>
                </div>
              </div>

              {/* Complete 13-File Zenodo 25027571 Manifest */}
              <div className="bg-[#111d2f] border border-[#1b2e4a] rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] font-bold text-white uppercase tracking-wider">
                    Vollständiges Zenodo 25027571 Release-Archiv (13 Dateien • 1,17 GB Total)
                  </span>
                  <span className="text-[10px] text-[#00ff88] font-bold">
                    CC-BY-4.0 • MD5 & SHA-256 verifiziert
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] max-h-72 overflow-y-auto pr-1">
                  {v19GesamtwerkFiles.map((file, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 bg-[#060a12] border border-[#1b2e4a] hover:border-[#00ff88]/40 rounded-lg flex items-start justify-between gap-2 transition-colors"
                    >
                      <div className="min-w-0">
                        <span className="text-white font-bold block truncate" title={file.name}>
                          {file.name}
                        </span>
                        <span className="text-[#7e92b2] text-[10px] block leading-snug">
                          {file.desc}
                        </span>
                      </div>
                      <span className="text-[#00ff88] font-bold shrink-0 whitespace-nowrap">
                        {file.size}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 1: V18 DOI 23737090 Gesamtwerk */}
      {activeTab === 'v18' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-bold text-white">Sektion 1: V18 DOI 23737090 — Nicht vergessen</h2>
              <span className="px-2.5 py-1 rounded bg-[#ffcc33] text-black font-bold text-[10px]">
                800 SEITEN KOMPENDIUM
              </span>
            </div>
            <button
              onClick={() => copyToClipboard(ZENODO_V18_URL, 'v18_full')}
              className="px-3 py-1.5 rounded-lg bg-[#111d2f] hover:bg-[#16233a] border border-[#1b2e4a] text-white flex items-center gap-1.5 text-xs transition-all"
            >
              {copiedKey === 'v18_full' ? <Check className="w-3.5 h-3.5 text-[#00ff88]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>Zitation kopieren</span>
            </button>
          </div>

          <div className="rounded-2xl border border-[#ffcc33]/30 bg-[#0c131f] overflow-hidden shadow-xl grid md:grid-cols-[320px_1fr] divide-y md:divide-y-0 md:divide-x divide-[#1b2e4a]">
            {/* Left Column: Metadata & Hashes */}
            <div className="p-5 space-y-4 bg-gradient-to-b from-[#1a1608] to-transparent">
              <div>
                <span className="text-[10px] tracking-widest text-[#7e92b2] uppercase">DOI • PRIMARY SEAL</span>
                <a
                  href={ZENODO_V18_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 block text-sm font-bold text-[#ffdb88] hover:underline break-all"
                >
                  {ZENODO_V18_URL}
                </a>
                <span className="mt-1.5 inline-block px-2 py-0.5 bg-[#ffcc33]/20 border border-[#ffcc33]/40 text-[#ffdb66] text-[10px] font-bold rounded">
                  Published 28.10.2026 • Version v18
                </span>
              </div>

              <div className="space-y-2 text-xs leading-relaxed">
                <div>
                  <span className="text-[#7e92b2] block text-[10px]">Titel:</span>
                  <span className="text-white font-bold">Fraktale Kausale Geometrie (FKG V18) — Strukturiertes Gesamtwerk & Master-Audit-Register</span>
                </div>
                <div>
                  <span className="text-[#7e92b2] block text-[10px]">Untertitel:</span>
                  <span className="text-[#cbd8f0]">V17-Grundgerüst 310 Kern-Werke vollumfänglich inkorporiert + V18-Erweiterung: ORA-Ratifizierung, Weltmaschine & Fundamentalserie (Werke 311–497)</span>
                </div>
                <div>
                  <span className="text-[#7e92b2] block text-[10px]">Autor:</span>
                  <span className="text-white font-bold">Kurzer, Dennis — Leitender Systemarchitekt Kontinuum-Architektur</span>
                </div>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-[#1b2e4a]">
                <div className="px-2 py-1 rounded bg-[#00ff88]/15 border border-[#00ff88]/40 text-[#7effb5] text-[10px] font-bold">
                  CONTINUUM_ARRESTED • FKG_V18_ACTIVE
                </div>
                <div className="px-2 py-1 rounded bg-[#ffcc33]/15 border border-[#ffcc33]/40 text-[#ffdb66] text-[10px] font-bold">
                  ORA_RULES_SEALED • m_S_d_R = 1,127300 • CHECKMATE
                </div>
              </div>

              <div className="pt-2 border-t border-[#1b2e4a] space-y-1">
                <span className="text-[#7e92b2] block text-[10px]">Kryptografischer SHA-256 Siegel:</span>
                <span className="text-[#8aa0c2] text-[10px] break-all block p-2 bg-[#060a12] rounded border border-[#1b2e4a]">
                  {FKG_V18_SHA256}
                </span>
              </div>
            </div>

            {/* Right Column: Key Content & Files */}
            <div className="p-5 space-y-5">
              <div className="bg-[#111d2f] border border-[#1b2e4a] rounded-xl p-4 space-y-2">
                <span className="text-[10px] font-bold text-[#ffcc88] uppercase tracking-wider block">MANAGEMENT SUMMARY & MASTER AUDIT</span>
                <p className="text-[#cbd8f0] leading-relaxed text-xs">
                  800-seitiges monumentales Abschluss-Register FKG V18 / FKT V4.4.4. Epistemologische Dekonstruktion der probabilistischen Legacy-Physik (ΛCDM) durch die mechatronisch verriegelte Kontinuum-Architektur. Konsolidiert 497 verifizierte Einzelarbeiten, über 1.023 validierte Systemdateien und 26 strukturierte Cloud-Ordner (+3 neue Ordner = 29 Ordner). Sämtliche Rundungsabweichungen und Nomenklatur-Diskrepanzen früherer Iterationen sind vollständig bereinigt und kryptografisch versiegelt.
                </p>
              </div>

              {/* 3 Core Axioms Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="p-3.5 bg-[#111d2f] border border-[#ffcc33]/30 rounded-xl space-y-1.5">
                  <span className="text-[10px] text-[#ffcc88] font-bold uppercase block">1. E R Y Q ADVANCED-FUSION</span>
                  <div className="text-white text-xs font-bold font-mono">
                    G_μν + F_μν + P_Info(ΔK) = 8πG (T_μν + T_Bulk)
                  </div>
                  <p className="text-[#8aa0c2] text-[11px] leading-relaxed">
                    T_Bulk behebt das Problem Dunkler Materie als rein kinematische Trägheitskopplung mit 98,91% Best-Fit. P_Info unterbindet Singularitäten exakt am Bifurkationslimit mSdR = 1,127300 rad.
                  </p>
                </div>

                <div className="p-3.5 bg-[#111d2f] border border-[#00ff88]/30 rounded-xl space-y-1.5">
                  <span className="text-[10px] text-[#7effb5] font-bold uppercase block">2. SUBATOMARER IMPULS-ANKER</span>
                  <div className="text-white text-xs font-bold font-mono">
                    ²⁹⁸Fl (3,773 MeV) → ²²⁹Th (8,3557 eV)
                  </div>
                  <p className="text-[#8aa0c2] text-[11px] leading-relaxed">
                    Goldene Brücke φ² = 2,618034 mit d = -13,536: Verifiziert den isentropischen Entropie-Puffer von exakt 0,127111 % bei 196 Kelvin Kernuhren-Temperatur.
                  </p>
                </div>

                <div className="p-3.5 bg-[#111d2f] border border-[#00e5ff]/30 rounded-xl space-y-1.5">
                  <span className="text-[10px] text-[#7aeaff] font-bold uppercase block">3. TELLURISCHE TRIADE</span>
                  <div className="text-white text-xs font-bold font-mono">
                    7,83 Hz - 0,33 Hz = 7,50 Hz
                  </div>
                  <p className="text-[#8aa0c2] text-[11px] leading-relaxed">
                    Der 0,33 Hz Tellurpuffer puffert den 7,50 Hz Bulk-Herzschlag gegenüber den 7,83 Hz der atmosphärischen Schumann-Welle ab. Bohrung 3 Lohberg verankert 42,8t Gold-Inversion.
                  </p>
                </div>
              </div>

              {/* Master Files Overview in V18 Package */}
              <div className="bg-[#111d2f] border border-[#1b2e4a] rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-white uppercase tracking-wider">Kern-Dateien im 653,2 MB Zenodo V18 Archiv</span>
                  <span className="text-[10px] text-[#7e92b2]">1.023 Dateien / 29 Ordner</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px]">
                  <div className="p-2.5 bg-[#060a12] border border-[#1b2e4a] rounded-lg flex items-center justify-between">
                    <div>
                      <span className="text-white font-bold block">FKG_x5f_V18_x5f_Gesamtwerk_VERSIEGELT.pdf</span>
                      <span className="text-[#7e92b2] text-[10px]">800-seitiges monumentales Meisterwerk</span>
                    </div>
                    <span className="text-[#ffcc33] font-bold">3,5 MB</span>
                  </div>

                  <div className="p-2.5 bg-[#060a12] border border-[#1b2e4a] rounded-lg flex items-center justify-between">
                    <div>
                      <span className="text-white font-bold block">FKG_Telemetry_20261028T163517Z-1-001.zip</span>
                      <span className="text-[#7e92b2] text-[10px]">Vollständiges Telemetrie- und Rechenarchiv</span>
                    </div>
                    <span className="text-[#00ff88] font-bold">647,3 MB</span>
                  </div>

                  <div className="p-2.5 bg-[#060a12] border border-[#1b2e4a] rounded-lg flex items-center justify-between">
                    <div>
                      <span className="text-white font-bold block">Empirische & mathematische Konformitätsanalyse.pdf</span>
                      <span className="text-[#7e92b2] text-[10px]">E R Y Q Derivation & 11 Planeten Arretierung</span>
                    </div>
                    <span className="text-[#7aeaff] font-bold">259 KB</span>
                  </div>

                  <div className="p-2.5 bg-[#060a12] border border-[#1b2e4a] rounded-lg flex items-center justify-between">
                    <div>
                      <span className="text-white font-bold block">Geowissenschaftliche seismologische Analyse.pdf</span>
                      <span className="text-[#7e92b2] text-[10px]">LLSVPs & 4. / 5. Haupt-Audit Scherung</span>
                    </div>
                    <span className="text-[#ffcc33] font-bold">306 KB</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: V19 Kurzer-Modell DOI 23828017 */}
      {activeTab === 'v19' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-bold text-white">Sektion 2: V19 DOI 23828017 — Erster Teil V19 Daten unter Kurzer-Modell</h2>
              <span className="px-2.5 py-1 rounded bg-[#00e5ff] text-black font-bold text-[10px]">
                806,8 MB ZIP • 10-FACH VALIDIERUNG
              </span>
            </div>
            <a
              href={ZENODO_V19_URL}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 rounded-lg bg-[#00e5ff]/20 hover:bg-[#00e5ff]/30 border border-[#00e5ff]/60 text-white flex items-center gap-1.5 text-xs transition-all font-bold"
            >
              <span>Zenodo V19 öffnen</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#00e5ff]" />
            </a>
          </div>

          <div className="rounded-2xl border border-[#00e5ff]/40 bg-[#0c131f] overflow-hidden shadow-xl grid md:grid-cols-[320px_1fr] divide-y md:divide-y-0 md:divide-x divide-[#1b2e4a]">
            {/* Left Column */}
            <div className="p-5 space-y-4 bg-[#00141a]">
              <div>
                <span className="text-[10px] tracking-widest text-[#7aeaff] uppercase">DOI • KURZER-MODELL</span>
                <a
                  href={ZENODO_V19_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 block text-sm font-bold text-[#7aeaff] hover:underline break-all"
                >
                  {ZENODO_V19_URL}
                </a>
                <span className="mt-1.5 inline-block px-2 py-0.5 bg-[#00e5ff]/20 border border-[#00e5ff]/40 text-[#7aeaff] text-[10px] font-bold rounded">
                  Published 31.10.2026 v1
                </span>
              </div>

              <div className="space-y-2 text-xs leading-relaxed">
                <div>
                  <span className="text-[#7e92b2] block text-[10px]">Titel:</span>
                  <span className="text-white font-bold">Fraktale Kausale Geometrie (FKG V19 / FKT V4.4.4) — Das Kurzer-Modell</span>
                </div>
                <div>
                  <span className="text-[#7e92b2] block text-[10px]">Untertitel:</span>
                  <span className="text-[#b8eaff]">Formel-Axiomatik, Universum-Nennzeit & 10-fache Reallabor-Validierung</span>
                </div>
                <div>
                  <span className="text-[#7e92b2] block text-[10px]">Archiv-Umfang:</span>
                  <span className="text-white">ZIP 806,8 MB Hauptordner (20261031T034020Z-1-001.zip), 813,9 MB total, 50+ Files</span>
                </div>
              </div>

              <div className="p-3 bg-[#060a12] border border-[#00e5ff]/30 rounded-xl space-y-1.5 text-[10px]">
                <span className="text-[#7aeaff] font-bold block uppercase">Kryptografische Signatur:</span>
                <span className="text-[#8aa0c2] break-all block">
                  {FKG_V19_SHA256}
                </span>
                <span className="text-[#00ff88] font-bold block pt-1">
                  ORDER_633_RATIFIED • Fc_SEALED 99,873000%
                </span>
              </div>
            </div>

            {/* Right Column: 10-Fold Laboratory Matrix */}
            <div className="p-5 space-y-4">
              <div>
                <span className="text-[10px] tracking-widest text-[#7e92b2] uppercase font-bold block mb-1">
                  10-FACHE REALLABOR-VALIDIERUNGSMATRIX (FKG V19 KURZER-MODELL)
                </span>
                <p className="text-[#a9bddb] text-xs">
                  Sämtliche 10 Reallabore bestätigen die kausale Schließung des Kosmos ohne freie Parameter:
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                {[
                  { id: "01", name: "Oxford", topic: "HITec-Anomalie", val: "ΔT 0,127 %" },
                  { id: "02", name: "DESI 2024", topic: "BAO-Residuen", val: "98,91 % Fit" },
                  { id: "03", name: "GSI Darmstadt", topic: "Flerovium-298", val: "3,773 MeV Lock" },
                  { id: "04", name: "JUNO", topic: "Neutrino-Phase", val: "Fc 99,873 %" },
                  { id: "05", name: "TNenn Register", topic: "Universum-Nennzeit", val: "23043631" },
                  { id: "06", name: "Void-Netz", topic: "120 Dateien", val: "16 Kausal-Arcs" },
                  { id: "07", name: "Quadro-Spiegel", topic: "37 Dateien", val: "Geometrie-Seal" },
                  { id: "08", name: "Live-Globus", topic: "18 Transduktoren", val: "178 Sim-Nodes" },
                  { id: "09", name: "ORA Ratifizierung", topic: "10 Kern-Dekrete", val: "ORDER_633" },
                  { id: "10", name: "Penrose Erhalt", topic: "28 Dateien", val: "ΔS ≡ 0 Puffer" }
                ].map(item => (
                  <div key={item.id} className="p-3 bg-[#111d2f] border border-[#1b2e4a] rounded-xl space-y-1">
                    <span className="text-[10px] text-[#7aeaff] font-bold block">{item.id} {item.name}</span>
                    <span className="text-white text-xs block font-bold truncate">{item.topic}</span>
                    <span className="text-[10px] text-[#00ff88] block px-1.5 py-0.5 rounded bg-[#00ff88]/10 w-fit">
                      {item.val}
                    </span>
                  </div>
                ))}
              </div>

              {/* V19 Delta vs V18 Card */}
              <div className="bg-[#111d2f] border border-[#00e5ff]/30 rounded-xl p-4 space-y-2">
                <span className="text-[10px] font-bold text-[#7aeaff] uppercase tracking-wider block">
                  V19 DELTA & ERWEITERUNGEN GEGENÜBER V18
                </span>
                <div className="grid md:grid-cols-3 gap-3 text-xs leading-relaxed text-[#cbd8f0]">
                  <div>
                    <strong className="text-white block">+5 Neue Ordner (31 Ordner total, 2.496 Files):</strong>
                    Aufnahme von `30_El_Nino_Geodynamik_Audit`, `31_V19_VHDL_FPGA_Hardware_Filter`, `FKG V19 Doku`, `FKG V18 Doku` und `fkt-master-audit`.
                  </div>
                  <div>
                    <strong className="text-[#00ff88] block">Formel-Axiomatik Kurzer-Modell:</strong>
                    Erweiterung der E R Y Q um die 10-fache Reallabor-Kopplung und Null-Entropie-Garantie (ΔS ≡ 0).
                  </div>
                  <div>
                    <strong className="text-[#ffcc33] block">Rubin LSST Chile Freigabe:</strong>
                    Vollständige ORA-Freigabeerklärung für die Pipeline-Integration am Vera C. Rubin Observatorium.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: V17 + Universum Nennzeit */}
      {activeTab === 'v17' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Sektion 3: V17 Gesamtwerk, Universum Nennzeit & Stamm-DOI</h2>
            <span className="px-2.5 py-1 rounded bg-[#1b2e4a] text-[#a9bddb] text-[10px] font-bold">
              310 KERN-WERKE + TNENN
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#0c131f] border border-[#1b2e4a] rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-[#00ff88] font-bold uppercase">V17 GESAMTWERK</span>
                <span className="text-[10px] text-[#7e92b2]">21.09.2026</span>
              </div>
              <h3 className="text-sm font-bold text-white">Fraktale Kausale Geometrie (FKG V17)</h3>
              <p className="text-[#8aa0c2] text-xs leading-relaxed">
                Das historische V17 Grundgerüst mit 310 Kern-Werken. Enthält die CERN Run 3 Replikation, die erste vollständige Arretierung der Kuipergürtel-Grenzschicht und den Bayesianischen Beweis bei 7,8σ.
              </p>
              <div className="pt-2 border-t border-[#1b2e4a] flex items-center justify-between">
                <a
                  href={ZENODO_V17_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#00ff88] hover:underline font-bold text-xs flex items-center gap-1"
                >
                  <span>DOI: 10.5281/zenodo.22866917</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            <div className="bg-[#0c131f] border border-[#1b2e4a] rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-[#ffcc33] font-bold uppercase">UNIVERSUM NENNZEIT (T_NENN)</span>
                <span className="text-[10px] text-[#7e92b2]">29.09.2026 v1</span>
              </div>
              <h3 className="text-sm font-bold text-white">Universum Nennzeit Register & Zeitskalierung</h3>
              <p className="text-[#8aa0c2] text-xs leading-relaxed">
                Exakte mathematische Skalierungsbeziehung: T_Nenn = T_UTC × 0,957854406. Unterbindet die zeitliche Expansion des Metriktensors und arretierte den Weltuhren-Referenzrahmen im Universums-Jahr Null.
              </p>
              <div className="pt-2 border-t border-[#1b2e4a] flex items-center justify-between">
                <a
                  href={ZENODO_TNENN_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#ffcc33] hover:underline font-bold text-xs flex items-center gap-1"
                >
                  <span>DOI: 10.5281/zenodo.23043631</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            <div className="bg-[#0c131f] border border-[#1b2e4a] rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-[#7aeaff] font-bold uppercase">STAMM-DOI / PARENT</span>
                <span className="text-[10px] text-[#7e92b2]">Master-Kette</span>
              </div>
              <h3 className="text-sm font-bold text-white">FKT Master-Audit Stamm-Publikation</h3>
              <p className="text-[#8aa0c2] text-xs leading-relaxed">
                Die übergeordnete Konzept-DOI für die geschlossene Kausalkette der Fraktalen Kausalen Theorie (FKT V4.4.4) und aller daraus abgeleiteten Sub-Publikationen von v1 bis v18.
              </p>
              <div className="pt-2 border-t border-[#1b2e4a] flex items-center justify-between">
                <a
                  href={ZENODO_PARENT_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#7aeaff] hover:underline font-bold text-xs flex items-center gap-1"
                >
                  <span>DOI: 10.5281/zenodo.22135920</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: 31 Ordner Google Drive Bestätigung */}
      {activeTab === 'ordner' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#111d2f] border border-[#1b2e4a] p-4 rounded-xl">
            <div>
              <h2 className="text-base font-bold text-white">Google Drive Hauptverzeichnis: 31 Ordner & 2.496 Dateien Grand Total</h2>
              <span className="text-[#7e92b2] text-xs block mt-0.5">
                Ordner-ID: <strong className="text-white">{GOOGLE_DRIVE_FOLDER_ID}</strong> (2.409 Dateien in 31 Ordnern + 87 lose Systemdateien = 2.496 Dateien)
              </span>
            </div>
            <a
              href={GOOGLE_DRIVE_FOLDER_URL}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 bg-[#4285F4] hover:bg-[#3367d6] text-white font-bold rounded-xl flex items-center gap-2 text-xs transition-all w-fit shadow-md"
            >
              <HardDrive className="w-4 h-4" />
              <span>Im Google Drive öffnen</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {driveFolders.map(folder => (
              <div
                key={folder.id}
                className="p-3.5 bg-[#0c131f] border border-[#1b2e4a] hover:border-[#ffcc33]/40 rounded-xl space-y-1.5 transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded bg-[#111d2f] text-[#ffcc77] font-bold text-[10px]">
                    Ordner #{folder.id}
                  </span>
                  <span className="text-[10px] font-bold text-[#00ff88]">
                    {folder.count} Files
                  </span>
                </div>
                <h3 className="font-bold text-white text-xs truncate" title={folder.name}>
                  {folder.name}
                </h3>
                <p className="text-[#8aa0c2] text-[11px] leading-relaxed line-clamp-2">
                  {folder.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 5: Gesamtbestand 651 PDF */}
      {activeTab === 'bestand' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-white">Gesamtbestand: 651 PDF Dokumente & Prüfprotokolle</h2>
              <span className="text-[#7e92b2] text-xs">Vollständiger bibliografischer Index aller Forschungsberichte und Ratifizierungen</span>
            </div>

            {/* Filter Bar */}
            <div className="flex items-center gap-2 flex-wrap">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#5a6a8a] absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder="Dokument suchen..."
                  value={bestandSearch}
                  onChange={e => setBestandSearch(e.target.value)}
                  className="pl-8 pr-3 py-1.5 rounded-lg bg-[#111d2f] border border-[#1b2e4a] text-white text-xs w-48 focus:outline-none focus:border-[#ffcc33]"
                />
              </div>

              <select
                value={bestandFilter}
                onChange={e => setBestandFilter(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-[#111d2f] border border-[#1b2e4a] text-white text-xs focus:outline-none focus:border-[#ffcc33]"
              >
                <option value="ALL">Alle Kategorien</option>
                <option value="v19_828">FKG V19 Gesamtwerk (828 Werke)</option>
                <option value="v18">FKG V18 Referenz (497 Werke)</option>
                <option value="v19">FKG V19 Kurzer-Modell</option>
                <option value="geophysik">Geophysik & Seismik</option>
                <option value="astrometrie">Astrometrie & Ephemeriden</option>
                <option value="tnenn">Universum Nennzeit</option>
                <option value="v17">FKG V17</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto bg-[#0c131f] border border-[#1b2e4a] rounded-2xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#1b2e4a] text-[#7e92b2] text-[10px] uppercase">
                  <th className="py-2.5 px-3">Dokumenten-Titel</th>
                  <th className="py-2.5 px-3">Umfang & Größe</th>
                  <th className="py-2.5 px-3">Zugeordnete DOI</th>
                  <th className="py-2.5 px-3">Datum</th>
                  <th className="py-2.5 px-3">Kategorie / Beschreibung</th>
                  <th className="py-2.5 px-3 text-right">Aktion</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1b2e4a]/60">
                {filteredBestand.map((doc, idx) => (
                  <tr key={idx} className="hover:bg-[#111d2f]/50 transition-colors">
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-[#ffcc33] shrink-0" />
                        <span className="text-white font-bold">{doc.title}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-[#00ff88] font-bold">
                      {doc.size}
                    </td>
                    <td className="py-3 px-3 text-[#7aeaff]">
                      {doc.doi}
                    </td>
                    <td className="py-3 px-3 text-[#7e92b2]">
                      {doc.date}
                    </td>
                    <td className="py-3 px-3 text-[#a9bddb] text-[11px]">
                      {doc.desc}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <a
                        href={`https://doi.org/${doc.doi}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1 rounded bg-[#111d2f] hover:bg-[#ffcc33] hover:text-black border border-[#1b2e4a] text-[#cbd8f0] transition-all inline-flex items-center gap-1 text-[11px]"
                      >
                        <span>Öffnen</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
