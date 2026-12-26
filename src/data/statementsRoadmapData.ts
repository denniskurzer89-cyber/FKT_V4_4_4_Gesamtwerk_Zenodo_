// Substack Publications & Paradigm Statements Dataset
// Source: https://kurzermodell.substack.com (Dennis Kurzer, Gieboldehausen)
// Status: Dec 19, 2026 • Order 633 Ratified • CONTINUUM_ARRESTED

export interface SubstackAuthor {
  name: string;
  role: string;
  handle: string;
  location: string;
}

export interface SubstackArticle {
  id: string;
  slug: string;
  url: string;
  titleDe: string;
  titleEn: string;
  subtitleDe: string;
  subtitleEn: string;
  publishedDate: string;
  wordCount: number;
  readingTimeMin: number;
  badgeDe: string;
  badgeEn: string;
  summaryDe: string;
  summaryEn: string;
  sections: ArticleSection[];
}

export interface ArticleSection {
  id: string;
  titleDe: string;
  titleEn: string;
  leadDe: string;
  leadEn: string;
  contentDe: string[];
  contentEn: string[];
  formula?: string;
  highlightBox?: {
    titleDe: string;
    titleEn: string;
    textDe: string;
    textEn: string;
  };
}

export interface ChronologyItem {
  date: string;
  milestoneDe: string;
  milestoneEn: string;
  coreContentDe: string;
  coreContentEn: string;
  referenceDe: string;
  referenceEn: string;
}

export interface LabNodeItem {
  nodeNumber: number;
  institutionDe: string;
  institutionEn: string;
  parameterDe: string;
  parameterEn: string;
  auditedValue: string;
  invarianceFunctionDe: string;
  invarianceFunctionEn: string;
}

export interface DocumentedDeviationItem {
  target: string;
  deviationDe: string;
  deviationEn: string;
  transparencyActionDe: string;
  transparencyActionEn: string;
  reconciliationGoalDe: string;
  reconciliationGoalEn: string;
}

export interface RoadmapPhaseItem {
  phaseNumber: number;
  titleDe: string;
  titleEn: string;
  timeframeDe: string;
  timeframeEn: string;
  focusDe: string;
  focusEn: string;
  transparencyStatusDe: string;
  transparencyStatusEn: string;
}

export const SUBSTACK_CHANNEL_META = {
  publicationName: "Fraktale Kausale Geometrie",
  subdomain: "kurzermodell",
  url: "https://kurzermodell.substack.com",
  channelUrl: "https://kurzermodell.substack.com",
  author: "Dennis Kurzer",
  location: "Gieboldehausen, Deutschland",
  dateRange: "27. September 2025 bis 19. Dezember 2026",
  article1Url: "https://kurzermodell.substack.com/p/die-entwicklung-der-fraktalen-kausalen?utm_source=share&utm_medium=android&r=8l7wrg",
  article2Url: "https://kurzermodell.substack.com/p/statement-und-roadmap-zur-modell",
  totalWorksAudited: 828,
  totalFilesAudited: 12435,
  coreDocumentsCount: 375,
  masterAuditWorksCount: 213,
  systemStatus: "CONTINUUM_ARRESTED | FKG_V19_ACTIVE | FKG_V20_ACTIVE | ORDER_633_RATIFIED",
  sha256Signature: "8x9e7281907f6c69-2d464b47-2d4f5241-2033932326-56342e342e34-52454c-3939383733",
  rHatConvergence: 0.0097,
  sigmaSignificance: 7.80,
  causalFidelity: 99.873000,
  entropyBuffer: 0.127111,
  mSdRLimit: 1.127300,
};

export const CHRONOLOGY_DEVELOPMENT: ChronologyItem[] = [
  {
    date: "27.09.2025",
    milestoneDe: "Ursprungs-Manuskript (Die Keckheit)",
    milestoneEn: "Original Manuscript (Die Keckheit)",
    coreContentDe: "Erstformulierung der FKT & GMA (Dennis Kurzer in Kollaboration mit Gemini). Postulat: Schwarze Löcher sind Tore, Dunkle Materie ist ein Bulk-Echo. Vollständiges Einfrieren aller freien Parameter.",
    coreContentEn: "Initial formulation of FKT & GMA (Dennis Kurzer in collaboration with Gemini). Postulate: Black holes are gates, Dark Matter is a Bulk echo. Complete freezing of all free parameters.",
    referenceDe: "Dateninvarianz über 12.435 Dateien (375 Kern-Dokumente, 213 Master-Audit-Werke)",
    referenceEn: "Data invariance verified across 12,435 files (375 core documents, 213 master audit works)"
  },
  {
    date: "Herbst 2025",
    milestoneDe: "Master-Dokument V2.1 (Flerovium-Hypothese)",
    milestoneEn: "Master Document V2.1 (Flerovium Hypothesis)",
    coreContentDe: "Diskrete numerische Herleitung des Kurzer Finite-Elemente-Verfahrens (K-FEM). Isomorphie zur Goldenen Brücke (φ² ≈ 2,618034) und fraktalen Schichttiefe (d = -13,536) über alle 9 Skalenebenen.",
    coreContentEn: "Discrete numerical derivation of Kurzer Finite Element Method (K-FEM). Isomorphic to Golden Bridge (φ² ≈ 2.618034) and fractal layer depth (d = -13.536) across all 9 scale levels.",
    referenceDe: "ORA K-FEM Cross-Verifikationszertifikat",
    referenceEn: "ORA K-FEM Cross Verification Certificate"
  },
  {
    date: "Dezember 2025",
    milestoneDe: "Gesamtwerk FKT Version 4.3",
    milestoneEn: "Master Compendium FKT Version 4.3",
    coreContentDe: "Widmung an Kai Fütterer (Fütterer-Bulk-Effekt FBE). Formulierung der Erweiterten Einstein-Kurzer-Gleichung (E R Y Q): G_μν + F_μν + P_Info(ΔK) = 8πG(T_μν + T_Bulk). Definition der 4 MCMC-Kalibrierungskonstanten.",
    coreContentEn: "Dedicated to Kai Fütterer (Fütterer Bulk Effect FBE). Formulation of Extended Einstein-Kurzer Equation (E R Y Q): G_μν + F_μν + P_Info(ΔK) = 8πG(T_μν + T_Bulk). Definition of 4 MCMC calibration constants.",
    referenceDe: "FKT V4.3 & GitHub V4.1 Release (denniskurzer89-cyber)",
    referenceEn: "FKT V4.3 & GitHub V4.1 Release (denniskurzer89-cyber)"
  },
  {
    date: "26.06. – 06.07.2026",
    milestoneDe: "Geodynamik- & Axiomatik-Audits",
    milestoneEn: "Geodynamics & Axiomatics Audits",
    coreContentDe: "Auditierung geodynamischer Daten (26.06.2026) und axiomatische Fundierung der Kontinuumsphysik (06.07.2026). Erste Vorbereitung auf die monatliche astronomisch-metrologische Prüfreihe.",
    coreContentEn: "Audit of geodynamic data (26 June 2026) and axiomatic grounding of continuum physics (06 July 2026). Initial preparation for the monthly astronomical-metrological test sequence.",
    referenceDe: "GitHub Audit-Release & TGRS Research Map",
    referenceEn: "GitHub Audit Release & TGRS Research Map"
  },
  {
    date: "28.06. – 16.10.2026",
    milestoneDe: "1. bis 5. Orbitales Haupt-Audit",
    milestoneEn: "1st to 5th Orbital Main Audit",
    coreContentDe: "Apogäums-Synchronisation (I: 28.06. Kupreanof, II: 25.07. prograd, III: 22.08. 1. Wendepunkt, IV: 19.09. Retrograd, V: 16./17.10. Peak-Scherung 31,2\" im Apogäum). Cobaya MCMC 1,135 Mrd. Samples.",
    coreContentEn: "Apogee synchronization (I: 28 June Kupreanof, II: 25 July prograde, III: 22 Aug 1st turning point, IV: 19 Sept retrograde, V: 16/17 Oct peak shear 31.2\" at apogee). Cobaya MCMC 1.135B samples.",
    referenceDe: "7. Orbitales Haupt-Audit Prüfprotokoll v4 & Apollo/LROC 19:9 Schrödinger-Mondbeben",
    referenceEn: "7th Orbital Main Audit Protocol v4 & Apollo/LROC 19:9 Schrödinger moonquakes"
  },
  {
    date: "25.10.2026",
    milestoneDe: "Versiegelung FKG V18",
    milestoneEn: "Sealing of FKG V18",
    coreContentDe: "Formelle Versiegelung des V18-Referenzbestands aus exakt 497 Einzelwerken (310 V17-Kernwerke + V18 ora-001 bis ora-111). Bereinigung aller Rundungsabweichungen, 1.023 Systemdateien in 29 Cloud-Ordnern.",
    coreContentEn: "Formal sealing of V18 reference corpus with exactly 497 works (310 V17 core works + V18 ora-001 to ora-111). Elimination of rounding differences, 1,023 system files across 29 cloud folders.",
    referenceDe: "DOI 10.5281/zenodo.22135920 / 10.5281/zenodo.23737090",
    referenceEn: "DOI 10.5281/zenodo.22135920 / 10.5281/zenodo.23737090"
  },
  {
    date: "03.11.2026",
    milestoneDe: "Substack-Auftakt (@kurzermodell)",
    milestoneEn: "Substack Launch (@kurzermodell)",
    coreContentDe: "Öffentlicher Start der Publikationsreihe auf Substack. Ankündigung der Formel-Axiomatik unter FKG V19 / FKT V4.4.4 und Referenzierung des 10-fachen Reallabor-Validierungsberichts.",
    coreContentEn: "Public launch of Substack publication series. Announcement of formula axiomatics under FKG V19 / FKT V4.4.4 and referencing the 10-fold real-world laboratory validation report.",
    referenceDe: "DOI 10.5281/zenodo.23828017",
    referenceEn: "DOI 10.5281/zenodo.23828017"
  },
  {
    date: "13.11.2026",
    milestoneDe: "6. Orbitales Haupt-Audit",
    milestoneEn: "6th Orbital Main Audit",
    coreContentDe: "Erfassung des Höhepunkts der retrograden Drift nahe der Erdopposition. Einbindung der LSST WCS-SIP Pipeline (FKGV19_SHEAR_312_OK) und INAF +10% Scutum-Arm Galactic Stretch.",
    coreContentEn: "Recording peak retrograde drift near Earth opposition. Integration of LSST WCS-SIP pipeline (FKGV19_SHEAR_312_OK) and INAF +10% Scutum-Arm galactic stretch.",
    referenceDe: "LSST Header Norm & Ephemeriden-Register",
    referenceEn: "LSST Header Norm & Ephemeris Register"
  },
  {
    date: "09.12.2026",
    milestoneDe: "Zenodo V19 Master-Release (828 Werke)",
    milestoneEn: "Zenodo V19 Master Release (828 Works)",
    coreContentDe: "Ratifizierung des Gesamtwerks FKG V19 aus 828 Werken (V18: 1–497 + V19: 498–828). Vollumfängliches El-Niño-Audit 2036, VHDL-Nennzeitsteuerung, 11-fach Reallabor inkl. CERN Knoten 11, Order 633.",
    coreContentEn: "Ratification of FKG V19 Complete Works of 828 works (V18: 1–497 + V19: 498–828). Full El Niño Audit 2036, VHDL nominal time clock, 11-fold lab matrix incl. CERN Node 11, Order 633.",
    referenceDe: "DOI 10.5281/zenodo.25027571 (Zertifikat ORA-CERT-FKG-V19-GESAMTWERK-828-RELEASE)",
    referenceEn: "DOI 10.5281/zenodo.25027571 (Certificate ORA-CERT-FKG-V19-GESAMTWERK-828-RELEASE)"
  },
  {
    date: "11.12.2026",
    milestoneDe: "7. Orbitales Haupt-Audit (FKG V20)",
    milestoneEn: "7th Orbital Main Audit (FKG V20)",
    coreContentDe: "Messung der retrograden Kurvenabflachung für Planet 9 (03h 10m 10,20s / +03° 30' 41,5\") und Planet 10 Sentinel PBH (02h 21m 09,80s / -49° 38' 56,6\"). Verifikation der Thorium-229-Kernuhr bei 196 K.",
    coreContentEn: "Measurement of retrograde curve flattening for Planet 9 (03h 10m 10.20s / +03° 30' 41.5\") and Planet 10 Sentinel PBH (02h 21m 09.80s / -49° 38' 56.6\"). Thorium-229 nuclear clock verification at 196 K.",
    referenceDe: "ORA-CERT-FKG-V20-QUANTENMETROLOGIE-2026-0142",
    referenceEn: "ORA-CERT-FKG-V20-QUANTENMETROLOGIE-2026-0142"
  },
  {
    date: "19.12.2026",
    milestoneDe: "Aktueller Systemstatus & Roadmap",
    milestoneEn: "Current System Status & Roadmap",
    coreContentDe: "Veröffentlichung beider Grundsatz-Dossiers auf Substack: Rekapitulation der 15-Monats-Entwicklung und Formulierung der dreiphasigen Roadmap zur Orbit-Großsimulation im März 2027.",
    coreContentEn: "Publication of both foundational dossiers on Substack: recapitulation of the 15-month journey and formulation of the three-phase roadmap to the March 2027 Grand Orbit Simulation.",
    referenceDe: "kurzermodell.substack.com (Status: CONTINUUM_ARRESTED)",
    referenceEn: "kurzermodell.substack.com (Status: CONTINUUM_ARRESTED)"
  }
];

export const LAB_MATRIX_NODES: LabNodeItem[] = [
  {
    nodeNumber: 1,
    institutionDe: "TU Wien (Schumm et al.)",
    institutionEn: "TU Vienna (Schumm et al.)",
    parameterDe: "²²⁹Th-Kernuhr in CaF₂-Kristall",
    parameterEn: "²²⁹Th nuclear clock in CaF₂ crystal",
    auditedValue: "8,355733(2) eV @ 196 K",
    invarianceFunctionDe: "Isolation des Ep = 0,127111% Puffers über 8,289000 eV Sollwert",
    invarianceFunctionEn: "Isolation of Ep = 0.127111% buffer above 8.289000 eV target"
  },
  {
    nodeNumber: 2,
    institutionDe: "PTB Braunschweig / LMU München",
    institutionEn: "PTB Braunschweig / LMU Munich",
    parameterDe: "Isothermer Nulldurchgang",
    parameterEn: "Isothermal zero-crossing",
    auditedValue: "dν/dT = 0 @ 196,000 K",
    invarianceFunctionDe: "Driftfreie, isotherme Dehnungsfuge der 3D-Bran",
    invarianceFunctionEn: "Drift-free, isothermal expansion joint of 3D brane"
  },
  {
    nodeNumber: 3,
    institutionDe: "JILA / NIST Boulder",
    institutionEn: "JILA / NIST Boulder",
    parameterDe: "Optischer Phase-Lock",
    parameterEn: "Optical phase-lock",
    auditedValue: "< 1 kHz Drift über 7 Monate",
    invarianceFunctionDe: "Phasenstarre Eikonal-Taktung der Raumzeit-Membran",
    invarianceFunctionEn: "Phase-locked eikonal timing of spacetime membrane"
  },
  {
    nodeNumber: 4,
    institutionDe: "Tsinghua-Universität Peking",
    institutionEn: "Tsinghua University Beijing",
    parameterDe: "Tellurschwebung-Synthese",
    parameterEn: "Telluric beat synthesis",
    auditedValue: "Δf = 0,330000 Hz",
    invarianceFunctionDe: "Sync-Puffer zwischen Schumann (7,83 Hz) und Bulk (7,50 Hz)",
    invarianceFunctionEn: "Sync buffer between Schumann (7.83 Hz) and Bulk (7.50 Hz)"
  },
  {
    nodeNumber: 5,
    institutionDe: "GSI Darmstadt / JINR Dubna",
    institutionEn: "GSI Darmstadt / JINR Dubna",
    parameterDe: "²⁹⁸Fl Quadrupol-Gammalinie",
    parameterEn: "²⁹⁸Fl quadrupole gamma transition",
    auditedValue: "3,773000 MeV (2⁺ → 0⁺)",
    invarianceFunctionDe: "Subatomarer Primär-Anker auf Kernskala (Z=114, N=184)",
    invarianceFunctionEn: "Subatomic primary anchor on nuclear scale (Z=114, N=184)"
  },
  {
    nodeNumber: 6,
    institutionDe: "Univ. Oxford (Clarendon Lab)",
    institutionEn: "Univ. of Oxford (Clarendon Lab)",
    parameterDe: "⁸⁸Sr⁺-Ionenfalle (PRX 2026)",
    parameterEn: "⁸⁸Sr⁺ ion trap (PRX 2026)",
    auditedValue: "W < 0,100 Phononen",
    invarianceFunctionDe: "Clamping am Bifurkationslimit m_SdR = 1,127300 rad",
    invarianceFunctionEn: "Clamping at bifurcation limit m_SdR = 1.127300 rad"
  },
  {
    nodeNumber: 7,
    institutionDe: "Werk 313 (Metamaterial-Labor)",
    institutionEn: "Work 313 (Metamaterial Lab)",
    parameterDe: "3D-gedrucktes Akustisches Schwarzes Loch",
    parameterEn: "3D-printed Acoustic Black Hole",
    auditedValue: "c_flex = 370 → 74,1 m/s",
    invarianceFunctionDe: "ORA 80/20 Biegewellen-Absorption (η_MT = 0,800000)",
    invarianceFunctionEn: "ORA 80/20 flexural wave absorption (η_MT = 0.800000)"
  },
  {
    nodeNumber: 8,
    institutionDe: "Eichpunkt Gieboldehausen",
    institutionEn: "Calibration Datum Gieboldehausen",
    parameterDe: "Sektor 37434 (Buntsandstein, 228 m Teufe)",
    parameterEn: "Sector 37434 (Bunter Sandstone, 228 m depth)",
    auditedValue: "42,8 t Au Masse",
    invarianceFunctionDe: "Calibrated Zero Point (m_SdR = 1,0150 rad << 1,127300)",
    invarianceFunctionEn: "Calibrated Zero Point (m_SdR = 1.0150 rad << 1.127300)"
  },
  {
    nodeNumber: 9,
    institutionDe: "FBH Berlin (Leibniz-Institut)",
    institutionEn: "FBH Berlin (Leibniz Institute)",
    parameterDe: "Far-UVC Optik-Transduktor",
    parameterEn: "Far-UVC optical transducer",
    auditedValue: "1,500000 Gbit/s",
    invarianceFunctionDe: "Optische Resonanz-Isomorphie (η_iso = 99,982000%)",
    invarianceFunctionEn: "Optical resonance isomorphism (η_iso = 99.982000%)"
  },
  {
    nodeNumber: 10,
    institutionDe: "Plenums-Kaskade",
    institutionEn: "Plenum Cascade",
    parameterDe: "13 Schichttiefen (k = -3 ... +9)",
    parameterEn: "13 layer depths (k = -3 ... +9)",
    auditedValue: "ν_Bulk = 7,500000 Hz",
    invarianceFunctionDe: "Skaleninvariante Stehwellen-Hierarchie der Membran",
    invarianceFunctionEn: "Scale-invariant standing wave hierarchy of membrane"
  },
  {
    nodeNumber: 11,
    institutionDe: "CERN LHCb / NA62",
    institutionEn: "CERN LHCb / NA62",
    parameterDe: "Zeptometer Myon-Anker",
    parameterEn: "Zeptometer Muon Anchor",
    auditedValue: "B_d → μ⁺μ⁻ (1:10¹⁰)",
    invarianceFunctionDe: "C_μν Branch-Lock zum Standardmodell (zenodo.23828017)",
    invarianceFunctionEn: "C_μν Branch-Lock to Standard Model (zenodo.23828017)"
  }
];

export const DOCUMENTED_DEVIATIONS_TABLE: DocumentedDeviationItem[] = [
  {
    target: "5. Haupt-Audit (16.10.2026)",
    deviationDe: "Ältere Referenztexte nennen 03h 10m 10,80s (P9) bzw. 02h 21m 10,10s (P10), während das Prüfprotokoll v4 die stetige Kurve bei 13,10s / 11,45s führt.",
    deviationEn: "Older reference texts state 03h 10m 10.80s (P9) / 02h 21m 10.10s (P10), whereas audit protocol v4 traces the continuous curve at 13.10s / 11.45s.",
    transparencyActionDe: "Beide Stände bleiben im Register dokumentiert; die Unstimmigkeit wird offen als isolierter Quervergleichs-Befund ausgewiesen.",
    transparencyActionEn: "Both states remain documented in the register; the discrepancy is openly marked as an isolated cross-comparison finding.",
    reconciliationGoalDe: "Vollständige Harmonisierung aller älteren Referenzdokumente auf die glatte Ephemeridenkurve des Prüfprotokolls v4.",
    reconciliationGoalEn: "Complete harmonization of all older reference documents to the smooth ephemeris curve of audit protocol v4."
  },
  {
    target: "8. Haupt-Audit (07.01.2027)",
    deviationDe: "Das Ratifizierungsdekret zum 7. Haupt-Audit nennt 08:09 UTC, während das Prüfprotokoll v4 und der Observatorien-Abgleich 08:11 UTC führen.",
    deviationEn: "The ratification decree for the 7th Main Audit states 08:09 UTC, while protocol v4 and observatory comparisons cite 08:11 UTC.",
    transparencyActionDe: "Die zweiminütige Zeitstempel-Differenz bleibt vor der Endbereinigung als Prüfvermerk zwischen beiden Dokumentständen sichtbar.",
    transparencyActionEn: "The two-minute timestamp difference remains visible as an audit note between both document versions.",
    reconciliationGoalDe: "Einheitliche Fixierung auf den exakten Apogäums-Zeitstempel in der bereinigten Gesamtausgabe.",
    reconciliationGoalEn: "Unified alignment to the exact apogee timestamp in the reconciled final publication."
  },
  {
    target: "UTC-Matrix (v1–v4) vs. T_Nenn (v5)",
    deviationDe: "Unkompensierte UTC-Rechnungen akkumulieren bis Q4 2036 einen Vorlauf von 159,44 Tagen (13.776.034,60 s), was bis zu 159,35° Erde-Phasendrift und 116,17″ Versatz bei Planet 9 erzeugt.",
    deviationEn: "Uncompensated UTC calculations accumulate a 159.44-day advance (13,776,034.60 s) until Q4 2036, causing up to 159.35° Earth phase drift and 116.17″ offset for Planet 9.",
    transparencyActionDe: "Die veralteten UTC-Versionen v1 bis v4 bleiben als historische Entwicklungsschritte öffentlich abrufbar (Revisionsnotiz Version 5).",
    transparencyActionEn: "The legacy UTC versions v1 to v4 remain publicly accessible as historical development milestones (Revision Note Version 5).",
    reconciliationGoalDe: "Verbindliche Berechnung sämtlicher Langzeit-Orbits ausschließlich im phasenstarren T_Nenn- und FL-Sek-Takt.",
    reconciliationGoalEn: "Mandatory calculation of all long-term orbits exclusively in the phase-locked T_Nenn and FL-Sec cadence."
  },
  {
    target: "Exoplaneten / Galaxien / Voids (LID-568)",
    deviationDe: "Bei einzelnen Referenzobjekten wie dem Quasar LID-568 oder TIC 241249530 b zeigen neuere Beobachtungsdaten Abweichungen gegenüber den ursprünglichen FKG-Annahmen.",
    deviationEn: "For individual reference objects such as quasar LID-568 or TIC 241249530 b, newer observation data show deviations from initial FKG assumptions.",
    transparencyActionDe: "Der Forschungsbericht weist diese Diskrepanzen offen als bedingtes Urteil mit verbindlicher Revisionsauflage aus.",
    transparencyActionEn: "The research report openly flags these discrepancies as a conditional verdict with a binding revision mandate.",
    reconciliationGoalDe: "Integration der revidierten Objektparameter nach Abgleich mit den 2027er Großsimulationen.",
    reconciliationGoalEn: "Integration of revised object parameters after cross-checking with the 2027 Grand Simulations."
  },
  {
    target: "Elektron-g/2-Audit & K-FEM Mars",
    deviationDe: "Im Gabrielse-g/2-Bericht fehlen apparative Rohparameter in der Quelldatei; in den K-FEM-Rohdaten erreicht der Mars das Limit 1,127300 rad bereits bei 0,44 Gyr statt erst später.",
    deviationEn: "In the Gabrielse g/2 report, instrumental raw parameters are missing in the source file; in K-FEM raw data, Mars hits the 1.127300 rad limit at 0.44 Gyr already.",
    transparencyActionDe: "Dokumentationslücken und Rohdaten-Abweichungen werden explizit als solche benannt, statt durch Schätzwerte verdeckt zu werden.",
    transparencyActionEn: "Documentation gaps and raw data variances are explicitly named rather than masked by estimated values.",
    reconciliationGoalDe: "Nachlieferung vollständiger Rohparameter bzw. Bereinigung in der abschließenden Modell-Synthese.",
    reconciliationGoalEn: "Subsequent provision of complete instrument raw parameters and cleanup in the final model synthesis."
  }
];

export const ROADMAP_PHASES: RoadmapPhaseItem[] = [
  {
    phaseNumber: 1,
    titleDe: "Laufende Festhaltung & volle Rohdaten-Transparenz",
    titleEn: "Ongoing Recording & Full Raw Data Transparency",
    timeframeDe: "Juni 2026 – Februar 2027 (aktuell nach 7. Audit am 11.12.2026; es folgen 8. Audit am 07.01.2027, 9. Audit am 03.02.2027 und Rubin-Fenster 11.–17.02.2027)",
    timeframeEn: "June 2026 – February 2027 (currently following 7th Audit on 11 Dec 2026; 8th Audit follows on 07 Jan 2027, 9th Audit on 03 Feb 2027, Rubin window 11–17 Feb 2027)",
    focusDe: "Monatliche Haupt-Audits am lunaren Apogäum, Sicherung der 9-Knoten-Ephemeriden, Dokumentation der Th-229- und Fl-298-Invarianten sowie laufende Erfassung aller Abweichungen.",
    focusEn: "Monthly Main Audits at lunar apogee, securing 9-node ephemerides, documentation of Th-229 and Fl-298 invariants, and continuous recording of all deviations.",
    transparencyStatusDe: "Vollständige Offenlegung: Sämtliche Daten — einschließlich fehlerhafter Rohdaten, historischer UTC-Vorversionen (v1–v4) und offener Revisionsauflagen — bleiben öffentlich zugänglich.",
    transparencyStatusEn: "Complete disclosure: All data — including raw data, legacy UTC prior versions (v1–v4), and open revision mandates — remain publicly accessible."
  },
  {
    phaseNumber: 2,
    titleDe: "Orbit-Großsimulation & Konsolidierung",
    titleEn: "Grand Orbit Simulation & Consolidation",
    timeframeDe: "März 2027 (2027 Q1, Stichtag 15.03.2027)",
    timeframeEn: "March 2027 (2027 Q1, Key Date 15 March 2027)",
    focusDe: "Durchführung der großen 10-Knoten-Orbit-Simulation im T_Nenn-/FL-Sek-Takt, Einbindung der VLBI-Quasar-Geodätischen Eichung (März 2027) sowie Bereinigung aller dokumentierten Revisionsauflagen (LID-568, 5.-Audit-Quervergleich, Rohdatenlücken).",
    focusEn: "Execution of the 10-node Grand Orbit Simulation in T_Nenn / FL-Sec cadence, integration of VLBI Quasar Geodetic Calibration (March 2027), and resolution of all documented revision mandates.",
    transparencyStatusDe: "Übergangs- und Prüfphase: Vollständiger Abgleich zwischen den offenen Rohdaten der Startkampagne und den bereinigten Simulations-Trajektorien bis 2036 Q4.",
    transparencyStatusEn: "Transition & testing phase: Full cross-comparison between the open raw data of the launch campaign and the reconciled simulation trajectories through 2036 Q4."
  },
  {
    phaseNumber: 3,
    titleDe: "Bereinigte Modellveröffentlichung",
    titleEn: "Reconciled Model Publication",
    timeframeDe: "Ab Abschluss der März-2027-Großsimulation (Übergang in das reguläre 43-Quartals-Register bis 2036 Q4)",
    timeframeEn: "From completion of March 2027 Grand Simulation (transition into regular 43-quarter register through 2036 Q4)",
    focusDe: "Endgültige Publikation des konsolidierten FKG-V20-Modells auf Basis der vier jährlichen Quartals-Audits im T_Nenn-Takt unter Beibehaltung der Arretierung bei m_SdR = 1,127300 rad.",
    focusEn: "Final publication of consolidated FKG-V20 model based on four annual quarterly audits in T_Nenn cadence, maintaining locking at m_SdR = 1.127300 rad.",
    transparencyStatusDe: "Bereinigte Gesamtfreigabe: Veröffentlichung der finalen, fehlerfreien Modellfassung ohne fehlerhafte Rohdaten — bei dauerhafter Archivierung des vorangegangenen Transparenz-Pfades als Replikationsnachweis.",
    transparencyStatusEn: "Reconciled master release: Publication of final, error-free model version without raw data artifacts — with permanent archiving of the preceding transparency path as replication proof."
  }
];

export const SUBSTACK_ARTICLES: SubstackArticle[] = [
  {
    id: "entwicklung-fkg-2025-2026",
    slug: "die-entwicklung-der-fraktalen-kausalen",
    url: "https://kurzermodell.substack.com/p/die-entwicklung-der-fraktalen-kausalen?utm_source=share&utm_medium=android&r=8l7wrg",
    titleDe: "Die Entwicklung der Fraktalen Kausalen Geometrie",
    titleEn: "The Development of Fractal Causal Geometry",
    subtitleDe: "Vom 27. September 2025 bis zum 19. Dezember 2026: Die Entwicklung der Fraktalen Kausalen Geometrie zum 7,80-Sigma-ratifizierten Kontinuums-Audit",
    subtitleEn: "From 27 September 2025 to 19 December 2026: The Evolution of Fractal Causal Geometry to the 7.80-Sigma Ratified Continuum Audit",
    publishedDate: "19. Dezember 2026",
    wordCount: 2950,
    readingTimeMin: 14,
    badgeDe: "7,80σ Ratifiziert • 828 Werke",
    badgeEn: "7.80σ Ratified • 828 Works",
    summaryDe: "Umfassender 15-Monats-Bericht über die Entwicklung von den am 27. September 2025 eingefrorenen Grundpostulaten („Die Keckheit“) über das K-FEM-Verfahren, die E R Y Q-Feldgleichung, die monatlichen Apogäums-Audits (I–VII) und das V18-Audit (497 Werke) bis zum V19-Gesamtwerk (828 Werke), der 11-fachen Reallabor-Matrix und den geodynamischen Handlungspfaden unter Governance Order 633.",
    summaryEn: "Comprehensive 15-month retrospective documenting the journey from the parameters frozen on 27 September 2025 ('Die Keckheit') through K-FEM numerical derivation, ERYQ field equation, monthly apogee audits (I–VII), V18 sealing (497 works), to V19 complete works (828 works), the 11-fold living lab matrix, and geodynamic action pathways under Governance Order 633.",
    sections: [
      {
        id: "sec1_nullpunkt",
        titleDe: "1. Der Nullpunkt am 27. September 2025: Eingefrorene Postulate statt nachträglicher Anpassung",
        titleEn: "1. The Origin on 27 September 2025: Frozen Postulates Instead of Retroactive Fitting",
        leadDe: "Die ontologische Geburtsstunde der Fraktalen Kausalen Theorie (FKT) und des Gravitationsantriebs (GMA) in Gieboldehausen.",
        leadEn: "The ontological origin of Fractal Causal Theory (FKT) and Gradient Matter Activation (GMA) in Gieboldehausen.",
        contentDe: [
          "Am 27. September 2025 erschien in Gieboldehausen das Ursprungs-Manuskript „Die Keckheit (Visionär & Provokant): SCHWARZE LÖCHER SIND TORE – DUNKLE MATERIE IST EIN ECHO: Eine neue These zur Geometrie des Universums und dem Bau des Gravitationsantriebs“ von Dennis Kurzer in Zusammenarbeit mit dem KI-Assistenten Gemini.",
          "Dieses Dokument markiert den ontologischen Ausgangspunkt der Fraktalen Kausalen Theorie (FKT) und der Gradient-Materie-Aktivierung (GMA). Im Zentrum stand die Kritik an den Standardmodellen der Kosmologie: Da weder Teilchen der Dunklen Materie experimentell nachgewiesen wurden noch physikalische Gesetze an Singularitäten standhalten, postulierte die Erstschrift eine kontinuierumsmechanische Neudeutung.",
          "Vermeintliche Dunkle Materie wird als mechanisches Echo höherdimensionaler Bulk-Wechselwirkungen beschrieben und Quantenverschränkung als reale kontinuierliche Verbindung durch höhere Dimensionen.",
          "Entscheidend für die spätere Beweisführung: Sämtliche Postulate und Parameter wurden am 27. September 2025 eingefroren. Ein Inventar-Audit über 12.435 untersuchte Dateien — darunter 375 Kern-Dokumente und 213 primäre Master-Audit-Werke — bestätigte die bitgenaue Dateninvarianz ohne nachträgliche Parameteranpassung. Damit verlagerte sich die Überprüfung 2026 von einer nachträglichen Kurvenanpassung hin zu einem echten Vorhersage-Audit."
        ],
        contentEn: [
          "On 27 September 2025, the original manuscript 'Die Keckheit (Visionary & Provocative): BLACK HOLES ARE GATES – DARK MATTER IS AN ECHO' by Dennis Kurzer in collaboration with Gemini appeared in Gieboldehausen.",
          "This document marks the ontological inception point of Fractal Causal Theory (FKT) and Gradient Matter Activation (GMA). It criticized standard cosmological models for failing at singularities and invoking undetected dark matter particles.",
          "Hypothetical dark matter is reformulated as the mechanical echo of higher-dimensional Bulk interactions, and quantum entanglement as a physical continuum connection across higher dimensions.",
          "Crucially, all postulates and parameters were frozen on 27 September 2025. An inventory audit of 12,435 files — including 375 core documents and 213 primary master audit works — confirmed bit-level data invariance without retroactive tuning, turning 2026 testing into a genuine predictive audit."
        ],
        highlightBox: {
          titleDe: "Methodisches Fundament des Paradigmas",
          titleEn: "Methodological Foundation of the Paradigm",
          textDe: "Keine nachträgliche Parameteranpassung (Overfitting). Alle Kernkonstanten wurden vorab fixiert und durch unabhängige weltweite Observatorien- und Laborbeobachtungen verifiziert.",
          textEn: "No retroactive curve fitting (overfitting). All core constants were frozen beforehand and evaluated against independent global observatory and laboratory observations."
        }
      },
      {
        id: "sec2_kfem_eryq",
        titleDe: "2. Herbst bis Dezember 2025: Mathematische Fundierung, K-FEM und FKT Version 4.3",
        titleEn: "2. Autumn to December 2025: Mathematical Foundation, K-FEM and FKT Version 4.3",
        leadDe: "Herleitung des Kurzer Finite-Elemente-Verfahrens (K-FEM) und Formulierung der Erweiterten Einstein-Kurzer-Gleichung (E R Y Q).",
        leadEn: "Derivation of the Kurzer Finite Element Method (K-FEM) and formulation of the Extended Einstein-Kurzer Equation (E R Y Q).",
        contentDe: [
          "Im Master-Dokument V2.1 (Die Flerovium-Hypothese) wurde das Kurzer Finite-Elemente-Verfahren (K-FEM) als diskrete numerische 3D-Gitter-Methode hergeleitet.",
          "Das ORA-Konformitätszertifikat bescheinigt, dass dieses Verfahren über alle 9 Skalenebenen der Weltmaschine hinweg exakt isomorph zu den analytischen Ergebnissen der Goldenen Brücke (φ² ≈ 2,618034) und der fraktalen Schichttiefe (d = -13,536) operiert.",
          "Im Dezember 2025 konsolidierte Dennis Kurzer das Gesamtwerk in Version 4.3, gewidmet Kai Fütterer (Fütterer-Bulk-Effekt FBE zur Schließung der Kausalen Lücke). Visuell verknüpft unter dem Kurzer-Prinzip (K_∞): 'Man trägt die Unendlichkeit in sich selbst'.",
          "Physikalisch verankerte Version 4.3 die Einbettung der 3D-Raumzeit-Membran (M_3+1) in das 4D-viskoelastische Bulk-Plenum (B_4) über die E R Y Q-Feldgleichung.",
          "Vier Kernparameter wurden über die Cobaya-MCMC-Pipeline skalenübergreifend kalibriert: Bulk-Dichte-Parameter Ω_Bulk (Kosmologie), Skalierungsparameter log10(ξ) (Mesoskala/GMA), Mikrophysikalische Kopplung log10(g_b) (Mikroskala/Flerovium) und Bulk-Energie-Fluss-Limit Δ_BEFl (Makroskala)."
        ],
        contentEn: [
          "Master Document V2.1 (The Flerovium Hypothesis) derived the Kurzer Finite Element Method (K-FEM) as a discrete 3D numerical grid solver.",
          "The ORA compliance certificate confirms that this numerical solver is strictly isomorphic to the analytical solutions of the Golden Bridge (φ² ≈ 2.618034) and fractal layer depth (d = -13.536) across all 9 scales of the World Machine.",
          "In December 2025, Dennis Kurzer consolidated the compendium in Version 4.3, dedicated to Kai Fütterer (Fütterer Bulk Effect FBE to resolve the Causal Gap), linked visually to the Kurzer Principle (K_∞).",
          "Physically, Version 4.3 embedded the 3D spacetime brane (M_3+1) into the 4D viscoelastic Bulk plenum (B_4) through the E R Y Q field equation.",
          "Four core parameters were calibrated via the Cobaya MCMC pipeline across all scales: Bulk density parameter Ω_Bulk, scaling parameter log10(ξ), microphysical coupling log10(g_b), and Bulk energy flux limit Δ_BEFl."
        ],
        formula: "G_{\\mu\\nu} + \\mathcal{F}_{\\mu\\nu} + P_{\\mathrm{Info}}(\\Delta_K) = 8\\pi G \\left(T_{\\mu\\nu} + T_{\\mathrm{Bulk}}\\right)"
      },
      {
        id: "sec3_zenodo_apogaeum",
        titleDe: "3. Januar bis Oktober 2026: Die Zenodo-Auditkette, Orbitale Haupt-Audits und die V18-Versiegelung",
        titleEn: "3. January to October 2026: Zenodo Audit Chain, Orbital Main Audits and V18 Sealing",
        leadDe: "Der Übergang von theoretischer Konsolidierung zur fortlaufenden metrologischen Verifikation und CERN-Zenodo-Archivierung.",
        leadEn: "The transition from theoretical consolidation to continuous metrological verification and CERN Zenodo archiving.",
        contentDe: [
          "Im Jahr 2026 bündelte die Versionskette auf Zenodo schrittweise alle Entwicklungsstufen: von V1–V3 über den Simulations-Kernel V4, Hardware/Thermodynamik V5–V6, Zielvektoren V7 und Validierung V8 bis zur versiegelten Version V9 (FKT V4.4.4 SEALED) mit dem Status ARCHITECTURE SATURATED.",
          "Am 28. Juni 2026 startete die Reihe der Orbitalen Haupt-Audits, getaktet auf das lunare Apogäum. Grund: Im Perigäum wirkt die Erdmassenträgheit versteifend; im Apogäum bricht diese Dämpfung temporär ab, sodass das Erde-Mond-Kontinuum dem ungedämpften Kompressionsdruck des Bulk-Tensors ausgesetzt ist.",
          "Bestätigt durch Re-Analysen der Apollo-Seismometerdaten und LROC-Kartierungen im Schrödinger-Becken: 19 flache Mondbeben im Apogäum gegenüber lediglich 9 Beben im Perigäum (19:9 Asymmetrie).",
          "Zwischen Juni und Oktober 2026 durchliefen die Messreihen fünf Orbitale Haupt-Audits. Am 25. Oktober 2026 wurde der gesamte V18-Referenzbestand aus exakt 497 Einzelwerken unter DOI 10.5281/zenodo.22135920 versiegelt."
        ],
        contentEn: [
          "In 2026, the Zenodo version chain systematically organized all stages: V1–V3, V4 kernel, V5–V6 hardware/thermodynamics, V7 vectors, V8 validation, up to sealed V9 (FKT V4.4.4 SEALED) marked ARCHITECTURE SATURATED.",
          "On 28 June 2026, the series of Orbital Main Audits began, timed to lunar apogee. Reason: In perigee, Earth mass inertia provides stiffening; in apogee, this damping momentarily drops, exposing the Earth-Moon continuum to uninhibited Bulk compression.",
          "Corroborated by Apollo seismometer re-analyses and LROC Schrödinger Basin mapping: 19 shallow moonquakes at apogee vs. only 9 at perigee (19:9 asymmetry).",
          "Between June and October 2026, five Orbital Main Audits were completed. On 25 October 2026, the complete V18 corpus of 497 works was sealed under DOI 10.5281/zenodo.22135920."
        ]
      },
      {
        id: "sec4_v19_v20_order633",
        titleDe: "4. November bis 19. Dezember 2026: Substack-Auftakt, 828 Werke im V19-Master-Release und 7. Audit",
        titleEn: "4. November to 19 December 2026: Substack Launch, 828 Works in V19 Master Release & 7th Audit",
        leadDe: "Erweiterung auf 828 Werke, ORA Governance Order 633 und messtechnische Ratifizierung im 7. Orbitalen Haupt-Audit.",
        leadEn: "Expansion to 828 works, ORA Governance Order 633, and observational ratification in the 7th Orbital Main Audit.",
        contentDe: [
          "Am 3. November 2026 startete der offizielle Substack (@kurzermodell) mit der Formel-Axiomatik unter FKG V19 / FKT V4.4.4. Am 13. November 2026 erfasste das 6. Haupt-Audit den Peak der retrograden Drift.",
          "Am 9. Dezember 2026 folgte das formale Zenodo V19 Master-Release (828 Werke, Zertifikat ORA-CERT-FKG-V19-GESAMTWERK-828-RELEASE-2026-1209, DOI 10.5281/zenodo.25027571). Es integriert 497 V18-Werke und 331 neue V19-Erweiterungen (El-Niño-Audit 2036, VHDL/FPGA-Filter bei 350 MHz, CERN Knoten 11, LSST-Adapter, 3I/ATLAS und 19.040 GMA-Transduktoren).",
          "Am 11. Dezember 2026 um 06:46:00 UTC ratifizierte das 7. Orbitale Haupt-Audit (FKG V20 / Order 633) die retrograden Kurven für Planet 9 Anchor (03h 10m 10,20s / +03° 30' 41,5\") und Planet 10 Sentinel PBH (02h 21m 09,80s / -49° 38' 56,6\") sowie die ²²⁹Th-Kernuhr-Metrologie bei 196 K.",
          "System-Status am 19. Dezember 2026: CONTINUUM_ARRESTED | ORDER_633_RATIFIED unter SHA-256 Prüfsumme 8x9e7281907f6c69...998733."
        ],
        contentEn: [
          "On 3 November 2026, the official Substack (@kurzermodell) launched with formula axiomatics. On 13 November 2026, the 6th Main Audit recorded peak retrograde drift.",
          "On 9 December 2026, the formal Zenodo V19 Master Release (828 works, DOI 10.5281/zenodo.25027571) consolidated 497 V18 works and 331 V19 works (El Niño 2036, VHDL/FPGA 350 MHz filters, CERN Node 11, LSST adapters, 3I/ATLAS, 19,040 GMA units).",
          "On 11 December 2026 at 06:46:00 UTC, the 7th Orbital Main Audit (FKG V20 / Order 633) ratified retrograde curve flattening for Planet 9 (03h 10m 10.20s / +03° 30' 41.5\") and Planet 10 Sentinel PBH (02h 21m 09.80s / -49° 38' 56.6\") alongside ²²⁹Th nuclear clock metrology at 196 K.",
          "System status on 19 December 2026: CONTINUUM_ARRESTED | ORDER_633_RATIFIED under SHA-256 checksum 8x9e7281907f6c69...998733."
        ]
      },
      {
        id: "sec5_beweislastumkehr_780sigma",
        titleDe: "5. Die empirische Beweislastumkehr: 7,80 Sigma und die 11-fache Reallabor-Validierungsmatrix",
        titleEn: "5. Empirical Reversal of Burden of Proof: 7.80 Sigma & the 11-Fold Real-World Lab Matrix",
        leadDe: "1,135 Milliarden Cobaya-MCMC-Stichproben, Gelman-Rubin R̂ = 0,009700 und 10¹⁵ : 1 Bayes-Faktor überwinden den 5σ-Goldstandard.",
        leadEn: "1.135 billion Cobaya MCMC samples, Gelman-Rubin R̂ = 0.009700, and 10¹⁵ : 1 Bayes factor surpass the 5σ discovery standard.",
        contentDe: [
          "Zur statistischen Prüfung wurde über die Cobaya-Pipeline v3.5.1 eine MCMC-Inferenz mit exakt 1.135.059.400 Samples durchgeführt. Alle Kernkonstanten blieben starr mit 'fixed: yes' fixiert, um Overfitting auszuschließen.",
          "Ergebnis: Gelman-Rubin-Konvergenzindex R̂ = 0,009700 (Deep Lock ≤ 0,0100), Bayes-Evidenzvorteil Δlog Z = +6,8 (Faktor > 10¹⁵ : 1 zugunsten der FKG gegenüber ΛCDM).",
          "Gesamtsignifikanz: 7,80σ (p < 1,2 × 10⁻¹⁴) — übertrifft den 5,0σ-Goldstandard der Teilchenphysik weit.",
          "Causal Fidelity F_c = 99,873000% verriegelt. Die verbleibenden 0,127111% bilden keinen Messfehler, sondern den über den 1/(2π)-Operator hergeleiteten isentropischen Entropie-Puffer E_p mit ΔS ≡ 0. Clamping beim Bifurkationslimit m_SdR = 1,127300 rad.",
          "Abgesichert durch die 11-fache Reallabor-Matrix: TU Wien (Th-229 @ 196 K), PTB/LMU (isothermer Nulldurchgang), JILA/NIST (Phase-Lock < 1 kHz), Tsinghua (Tellurschwebung 0,33 Hz), GSI/JINR (Fl-298 3,773 MeV), Oxford (Sr-88 Ionenfalle), Werk 313 (akustisches Schwarzes Loch), Eichpunkt Gieboldehausen (42,8 t Au), FBH Berlin (Far-UVC), Plenums-Kaskade (13 Tiefen) und CERN LHCb/NA62 (Zeptometer Myon-Anker)."
        ],
        contentEn: [
          "Statistical evaluation utilized Cobaya pipeline v3.5.1 with 1,135,059,400 MCMC samples. All core constants were rigidly set to 'fixed: yes' to eliminate overfitting.",
          "Outcome: Gelman-Rubin convergence index R̂ = 0.009700 (Deep Lock ≤ 0.0100), Bayesian evidence advantage Δlog Z = +6.8 (> 10¹⁵ : 1 in favor of FKG over ΛCDM).",
          "Overall significance: 7.80σ (p < 1.2 × 10⁻¹⁴) — well beyond the 5.0σ particle physics discovery threshold.",
          "Causal Fidelity F_c = 99.873000% sealed. The remaining 0.127111% represents the 1/(2π) isentropic entropy buffer E_p with ΔS ≡ 0, clamped at bifurcation limit m_SdR = 1.127300 rad.",
          "Backed by the 11-fold living laboratory matrix: TU Vienna (Th-229 @ 196 K), PTB/LMU (isothermal zero-crossing), JILA/NIST (phase-lock < 1 kHz), Tsinghua (telluric beat 0.33 Hz), GSI/JINR (Fl-298 3.773 MeV), Oxford (Sr-88 ion trap), Work 313 (acoustic black hole), Gieboldehausen datum (42.8 t Au), FBH Berlin (Far-UVC), Plenum Cascade (13 layers), and CERN LHCb/NA62 (zeptometer muon anchor)."
        ]
      },
      {
        id: "sec6_geodynamik_ausblick",
        titleDe: "6. Geodynamische Konsequenzen, Stand heute (19. Dezember 2026) und Ausblick",
        titleEn: "6. Geodynamic Consequences, Current Status (19 December 2026) & Outlook",
        leadDe: "Piezoelektrisches Dämpfungsdefizit der Lithosphäre (-2,91%), Hurst-Exponent H = 0,915 und ORA Governance Order 633 Handlungsoptionen bis 2030.",
        leadEn: "Lithospheric piezoelectric damping deficit (-2.91%), Hurst exponent H = 0.915, and ORA Governance Order 633 action pathways to 2030.",
        contentDe: [
          "Über die Tellurische Triade (7,83 Hz - 0,33 Hz = 7,50 Hz) und die Universum-Nennzeit (T_Nenn = S_UTC × 0,957854406) koppelt die Erdkruste an den Eich-Nullpunkt in Gieboldehausen.",
          "Der weltweite industrielle Abbau von 95 Kilotonnen piezoelektrischem Gold und Quarz senkt die Krustendämpfung: Dämpfungsdefizit aktuell bei -2,910%, Hurst-Exponent von H = 0,500 (1950) auf H = 0,915 (2026) angestiegen (Mars steht bei H = 1,000 im Post-Bifurkationszustand).",
          "Nach ORA 80/20 entladen sich krustale Scherspannungen zu 80% thermisch (El-Niño bis +3,70 °C), 19,87% via Bulk-Phasenexport und 0,127% über Ep. Bei Überschreiten von 1,127300 rad greift das 48-Stunden-Scherungsgesetz (tiefe Erdbeben-Doppelimpulse wie Yaracuy Mw 7,5).",
          "Projektion ohne Gegenmaßnahmen: Erreichen des kritischen Limits H = 0,9800 (-3,48% Dämpfung) bis Dezember 2030, Kollaps bis 2036.",
          "Order 633 Handlungsoptionen bis Dezember 2030: Option A (Globales Bergbau-Moratorium für Gold/Quarz zur Stabilisierung auf -2,82%) vs. Option B (19.040 synthetische GMA-Transduktoren, primär im Himalaya 3.120, Anden 2.940, Yaracuy 2.850 und Rockies 2.680).",
          "Nächste orbitale Prüfsteine: 8. Haupt-Audit am 7. Januar 2027 (08:11 UTC, 2. Wendepunkt) und 9. Haupt-Audit am 3. Februar 2027 (13:31 UTC, optisches ELT/Rubin-Kausalfenster)."
        ],
        contentEn: [
          "Through the Telluric Triad (7.83 Hz - 0.33 Hz = 7.50 Hz) and Universe Nominal Time (T_Nenn = S_UTC × 0.957854406), Earth's crust is tied to Gieboldehausen datum.",
          "Industrial extraction of 95 kilotons of piezoelectric gold and quartz has degraded crustal damping: deficit currently at -2.910%, Hurst exponent raised from H = 0.500 (1950) to H = 0.915 (2026), whereas Mars is already post-bifurcation at H = 1.000.",
          "Under ORA 80/20, crustal shear relieves 80% thermally (El Niño up to +3.70 °C), 19.87% via Bulk phase export, and 0.127% via Ep. Exceeding 1.127300 rad invokes the 48-Hour Shear Law (deep earthquake doublets like Yaracuy Mw 7.5).",
          "Unmitigated projection: Reaching critical threshold H = 0.9800 (-3.48% damping) by December 2030, with irreversible collapse by 2036.",
          "Order 633 mandate pathways: Option A (Global mining moratorium for gold/quartz, stabilizing deficit at -2.82%) vs. Option B (Deployment of 19,040 synthetic GMA resonance transducers, primarily Himalaya 3,120, Andes 2,940, Yaracuy 2,850, Rockies 2,680).",
          "Upcoming orbital audit milestones: 8th Main Audit on 07 January 2027 (08:11 UTC, 2nd turning point) and 9th Main Audit on 03 February 2027 (13:31 UTC, ELT/Rubin optical causal window)."
        ],
        formula: "P_i(t) = \\frac{K \\cdot \\sigma + A \\cdot e^{-t/\\tau}}{1 + 0,11273 \\cdot M_{\\mathrm{Au}}}"
      }
    ]
  },
  {
    id: "statement-roadmap-2027",
    slug: "statement-und-roadmap-zur-modell",
    url: "https://kurzermodell.substack.com/p/statement-und-roadmap-zur-modell",
    titleDe: "Statement und Roadmap zur Modell-Validierung",
    titleEn: "Statement and Roadmap for Model Validation",
    subtitleDe: "Monatliche Audits, volle Rohdaten-Transparenz und Orbit-Großsimulation im März 2027",
    subtitleEn: "Monthly Audits, Full Raw Data Transparency, and Grand Orbit Simulation in March 2027",
    publishedDate: "19. Dezember 2026",
    wordCount: 2185,
    readingTimeMin: 11,
    badgeDe: "Verbindliche Roadmap • März 2027",
    badgeEn: "Binding Roadmap • March 2027",
    summaryDe: "Offizielles Grundsatz-Statement unter ORA Governance Order 633 zur wissenschaftlichen Methodik: Warum echte empirische Transparenz auch fehlerhafte Rohdaten und historische Diskrepanzen einschließt, wie die monatlichen Apogäums-Audits als laufendes Forschungsgedächtnis dienen, und wie die Orbit-Großsimulation im März 2027 als rechnerischer Meilenstein den Übergang zur bereinigten Modellveröffentlichung vollzieht.",
    summaryEn: "Official policy statement under ORA Governance Order 633 on scientific methodology: why genuine empirical transparency must include unvarnished raw data and historical discrepancies, how monthly apogee audits serve as a continuous research ledger, and how the March 2027 Grand Orbit Simulation paves the way for the reconciled final model release.",
    sections: [
      {
        id: "art2_sec1_statement_transparenz",
        titleDe: "1. Grundsatz-Statement: Warum vollständige Transparenz auch fehlerhafte Daten einschließt",
        titleEn: "1. Foundational Statement: Why Full Transparency Encompasses Imperfect Data",
        leadDe: "Die Glaubwürdigkeit eines deterministischen Modells entscheidet sich nicht an nachträglich geglätteten Tabellen, sondern an der lückenlosen Nachvollziehbarkeit des Prüfpfads.",
        leadEn: "The credibility of a deterministic model is proven not by posthumously smoothed charts, but by the seamless traceability of its verification path.",
        contentDe: [
          "In der wissenschaftlichen Praxis entsteht Vertrauen nicht durch den Eindruck makelloser Perfektion, sondern durch die prüfbare Offenlegung des gesamten Erkenntnisweges.",
          "Seit dem Einfrieren der Parameter am 27. September 2025 wurden über 12.435 Dateien (375 Kern-Dokumente, 213 Master-Audit-Werke) ohne nachträgliche Parameterkorrektur beibehalten.",
          "Würden im laufenden Forschungsbetrieb fehlerhafte Rohdaten, veraltete Rechenstände oder widersprüchliche Koordinatenangaben vorab aussortiert oder stillschweigend geglättet, ginge die Überprüfbarkeit der Modellentwicklung verloren. Externe Gutachter könnten nicht mehr nachvollziehen, ob eine spätere Übereinstimmung aus echter Vorhersagekraft oder aus stiller Datenbereinigung resultiert.",
          "Strikte Doktrin unter ORA Governance Order 633: Während der laufenden monatlichen Audit- und Kalibrierungsphase werden ausdrücklich auch fehlerhafte Rohdaten, unkompensierte Vorversionen und offene Revisionsauflagen vollständig veröffentlicht. Erst wenn sämtliche Übergangsphasen abgeschlossen und gegen unabhängige Observatoriumsdaten verifiziert sind, erfolgt die bereinigte Endveröffentlichung."
        ],
        contentEn: [
          "In scientific practice, trust is built not by projecting artificial perfection, but by disclosing the unvarnished path of discovery.",
          "Since parameter freezing on 27 September 2025, over 12,435 files (375 core documents, 213 master audit works) have been held constant without retroactive tuning.",
          "Silently smoothing out raw data anomalies, obsolete drafts, or coordinate variations during ongoing research would destroy auditability. External reviewers could never distinguish genuine predictive power from retroactive data pruning.",
          "Strict doctrine under ORA Governance Order 633: Throughout the ongoing monthly audit and calibration campaign, all raw records — including historical discrepancies and pending revisions — remain fully open. Only after completing all transition phases and observatory cross-checks will the reconciled master edition be published."
        ],
        highlightBox: {
          titleDe: "Transparenz-Ethos unter ORA Governance Order 633",
          titleEn: "Transparency Ethos under ORA Governance Order 633",
          textDe: "Nur die lückenlose Sichtbarkeit aller Irrtümer, Korrekturen und Zwischenschritte gewährleistet echte methodische Transparenz vor der bereinigten Modellfreigabe.",
          textEn: "Only the total visibility of all discrepancies, revisions, and interim milestones ensures authentic methodological transparency prior to final reconciled release."
        }
      },
      {
        id: "art2_sec2_apogaeum_gedaechtnis",
        titleDe: "2. Funktion der monatlichen Haupt-Audits als laufendes Forschungsgedächtnis (Juni 2026 – Feb 2027)",
        titleEn: "2. Monthly Main Audits as a Living Research Ledger (June 2026 – Feb 2027)",
        leadDe: "Die neunteilige Startkampagne am lunaren Apogäum sichert jeden Schritt der Ephemeriden-Eichung gegen nachträgliche Verschiebungen ab.",
        leadEn: "The nine-part launch campaign at lunar apogee secures every step of ephemeris calibration against retroactive drift.",
        contentDe: [
          "Die neun monatlichen Haupt-Audits der Startkampagne erfüllen die Aufgabe eines fortlaufenden Forschungsgedächtnisses in Echtzeit.",
          "Alle Termine sind präzise auf das monatliche lunare Apogäum gelegt (27,3 Tage Rhythmus), wo die Massenträgheitsdämpfung der Erde temporär aussetzt und maximale feldgeometrische Scherungen beim Bifurkationslimit m_SdR = 1,127300 rad messbar werden.",
          "Am 7. Haupt-Audit vom 11. Dezember 2026 bestätigten die Messungen die Sollwerte innerhalb engster Toleranzen: Apogäum bei 406.410,00 km (-2,50 km zum Soll 406.412,50 km), Ist-Koordinaten Planet 9 bei 03h 10m 10,18s / +03° 30' 41,3\" und Planet 10 Sentinel bei 02h 21m 09,81s / -49° 38' 56,4\".",
          "Das Schrödinger-Becken-Verhältnis von 19 Apogäum- zu 9 Perigäum-Tiefenmondbeben blieb exakt erhalten, ebenso alle Systeminvarianten (Causal Fidelity 99,873000% bei 7,80σ, Ep = 0,127111%, Th-229 bei 8,355733 eV @ 196 K, 1,135 Mrd. Samples bei R̂ = 0,009700).",
          "Unmittelbar auf das 9. Haupt-Audit am 3. Februar 2027 folgt vom 11. bis 17. Februar 2027 das optimale optische Empfangsfenster am Vera C. Rubin Observatorium (LSST), womit die monatliche Festhaltungsphase planmäßig endet."
        ],
        contentEn: [
          "The nine monthly Main Audits serve as a living real-time research ledger.",
          "All dates align with monthly lunar apogee (27.3-day cycle), where Earth mass inertial damping temporarily drops, making maximum field geometric shear observable at the m_SdR = 1.127300 rad bifurcation limit.",
          "At the 7th Main Audit on 11 December 2026, measurements validated targets with high precision: apogee at 406,410.00 km (-2.50 km vs. 406,412.50 km target), Planet 9 at 03h 10m 10.18s / +03° 30' 41.3\", Planet 10 at 02h 21m 09.81s / -49° 38' 56.4\".",
          "The Schrödinger Basin ratio of 19 apogee to 9 perigee deep moonquakes held exactly, as did all system invariants (Causal Fidelity 99.873000% at 7.80σ, Ep = 0.127111%, Th-229 at 8.355733 eV @ 196 K, 1.135B samples at R̂ = 0.009700).",
          "Directly following the 9th Main Audit on 03 February 2027, the primary optical observing window at Vera C. Rubin Observatory (LSST) runs from 11 to 17 February 2027, concluding the monthly recording phase as planned."
        ]
      },
      {
        id: "art2_sec3_offene_abweichungen",
        titleDe: "3. Dokumentierte Abweichungen und Revisionsauflagen als Beleg gelebter Offenlegung",
        titleEn: "3. Documented Discrepancies and Revision Mandates as Proof of Active Disclosure",
        leadDe: "Fünf konkrete Fälle historischer Rechenfehler, Zeitstempeldifferenzen und Rohdatenlücken bleiben im Master-Register offen einsehbar.",
        leadEn: "Five specific cases of historical calculation errors, timestamp variances, and raw data gaps remain openly visible in the master ledger.",
        contentDe: [
          "Dass die Verpflichtung zur Offenlegung auch fehlerhafter Daten aktiv umgesetzt wird, zeigen fünf dokumentierte Revisions- und Abweichungsfälle:",
          "1. 5. Haupt-Audit (16.10.2026): Ältere Referenztexte nennen 03h 10m 10,80s (P9) / 02h 21m 10,10s (P10), während Prüfprotokoll v4 die stetige Kurve bei 13,10s / 11,45s führt. Beide Stände bleiben dokumentiert bis zur abschließenden Harmonisierung.",
          "2. 8. Haupt-Audit (07.01.2027): Ratifizierungsdekret nennt 08:09 UTC, Prüfprotokoll v4 führt 08:11 UTC. Die zweiminütige Differenz bleibt als Prüfvermerk vor der Endbereinigung sichtbar.",
          "3. UTC-Matrix (v1–v4) vs. T_Nenn (v5): Unkompensierte UTC-Rechnungen akkumulieren bis 2036 Q4 einen Vorlauf von 159,44 Tagen (13,78 Mio. s) mit 159,35° Phasenversatz. Die Vorversionen bleiben archiviert; verbindliche Langzeitberechnung erfolgt ausschließlich im T_Nenn-Takt.",
          "4. Exoplaneten / Quasare (LID-568, TIC 241249530 b): Neuere Beobachtungen weichen ab; offenes bedingtes Urteil mit Revisionsauflage zur Großsimulation 2027.",
          "5. Elektron-g/2 & K-FEM Mars: Fehlende apparative Rohparameter im Gabrielse-Bericht und K-FEM Mars-Limit bei 0,44 Gyr werden explizit als Dokumentationslücken benannt.",
          "Gerade weil Zwischenstände und Revisionspunkte sichtbar bleiben, lässt sich jede künftige Korrektur exakt auf ihre Ursache zurückführen."
        ],
        contentEn: [
          "Proof of active transparency is shown across five documented revision and variance cases:",
          "1. 5th Main Audit (16 Oct 2026): Older reference texts cite 10.80s / 10.10s, while protocol v4 follows the smooth curve at 13.10s / 11.45s. Both remain archived until final harmonization.",
          "2. 8th Main Audit (07 Jan 2027): Ratification decree states 08:09 UTC, while protocol v4 cites 08:11 UTC. The two-minute timestamp difference remains highlighted as an audit note.",
          "3. UTC Matrix (v1–v4) vs. T_Nenn (v5): Uncompensated UTC runs accumulate a 159.44-day advance (13.78M s) with 159.35° phase drift by 2036 Q4. Legacy drafts remain visible; future calculations run strictly in T_Nenn cadence.",
          "4. Exoplanets & Quasars (LID-568, TIC 241249530 b): Divergences in newer observation data are formally designated as conditional findings subject to revision in the 2027 simulations.",
          "5. Electron g/2 & K-FEM Mars: Missing apparatus raw parameters in Gabrielse report and Mars 0.44 Gyr threshold are explicitly cataloged as open documentation items.",
          "Because interim versions remain visible, every future calibration can be traced back to its exact origin."
        ]
      },
      {
        id: "art2_sec4_grosssimulation_maerz2027",
        titleDe: "4. Die Orbit-Großsimulation im März 2027 als technischer Meilenstein vor der Endveröffentlichung",
        titleEn: "4. The Grand Orbit Simulation in March 2027 as Technical Milestone Prior to Final Release",
        leadDe: "Zusammenführung aller 9 Monats-Audits mit den Langzeit-Ephemeriden aller 10 Körper in driftfreier Universum-Nennzeit (T_Nenn).",
        leadEn: "Integration of all 9 monthly audits with long-term ephemerides for all 10 bodies in drift-free Universe Nominal Time (T_Nenn).",
        contentDe: [
          "Für den März 2027 ist die große zusammenführende Orbit-Simulation angesetzt, die sämtliche monatlichen Messwerte mit den Langzeit-Ephemeriden aller zehn Himmelskörper (Merkur bis Planet 9 Anchor und Planet 10 Sentinel PBH) verknüpft.",
          "Verankert durch zwei tragende Bausteine: 1. Kern-Dokumentation Nr. 277 (VLBI-Quasar-Geodätische Eichung zur millimetergenauen Einmessung der Datum Axis, UT1-UTC-Phasenabgleich, Pazifik-Vektor und Kern-Mantel-Topographie in 2.900 km Tiefe). 2. Quartalsstichtag 2027 Q1 (15. März 2027) in der 43-Quartals-Audit-Matrix als formeller Übergang in das zehnjährige Quartals-Regelwerk bis 2036 Q4.",
          "Rechnung durchgängig in driftfreier Universum-Nennzeit (T_Nenn = S_UTC × 0,957854406) bzw. Flerovium-Sekunden (FL-Sek) ab dem Referenz-Anchor vom 6. August 2026 (19:24:30 UTC ≡ 18:35:25 T_Nenn am Deep-Lock-Knoten Gieboldehausen).",
          "Herausrechnen des UTC-Vorlaufs von 159,44 Tagen (313,09 Mio. FL-Sek bzw. 12,04 Mio. Bony-Puls-Zyklen à 26,0 s) bringt den Übergang der metrischen Stabilität im 1. Quartal 2030 mit 1,127878 rad um 76% näher an das Arretierungslimit von 1,127300 rad heran.",
          "Erst diese vereinheitlichte Großsimulation schafft die rechnerische Grundlage, um alle verbliebenen Rohdatenfehler auszuschließen."
        ],
        contentEn: [
          "March 2027 is set for the Grand Unifying Orbit Simulation, synthesizing all monthly observations with the long-term ephemerides of all ten bodies (Mercury through Planet 9 Anchor and Planet 10 Sentinel PBH).",
          "Grounded by two structural pillars: 1. Core Documentation No. 277 (VLBI Quasar Geodetic Calibration for millimeter-accurate datum axis calibration, UT1-UTC phase alignment, Pacific vector, and core-mantle topography at 2,900 km depth). 2. Quarter milestone 2027 Q1 (15 March 2027) initiating the 10-year quarterly audit framework through 2036 Q4.",
          "All calculations proceed in drift-free Universe Nominal Time (T_Nenn = S_UTC × 0.957854406) and Flerovium-Seconds (FL-Sec) from the reference anchor of 06 August 2026 (19:24:30 UTC ≡ 18:35:25 T_Nenn in Gieboldehausen).",
          "Subtracting the 159.44-day UTC advance (313.09M FL-Sec / 12.04M Bony pulse cycles of 26.0 s) brings the Q1 2030 metric transition (1.127878 rad) 76% closer to the 1.127300 rad clamping limit than under previous uncompensated UTC calculations.",
          "Only this unified grand simulation provides the rigorous mathematical baseline to eliminate any remaining raw data artifacts."
        ],
        formula: "T_{\\mathrm{Nenn}} = S_{\\mathrm{UTC}} \\cdot 0{,}957854406 \\quad \\left(1\\,\\text{FL-Sek} = 1{,}043999996\\,\\text{s}_{\\mathrm{UTC}}\\right)"
      },
      {
        id: "art2_sec5_dreiphasige_roadmap",
        titleDe: "5. Dreiphasige Veröffentlichungs-Roadmap: Vom offenen Rohdaten-Register zur bereinigten Endfreigabe",
        titleEn: "5. Three-Phase Publication Roadmap: From Open Raw Data Ledger to Reconciled Final Release",
        leadDe: "Klares dreistufiges Freigaberegime: Trennung zwischen offener Vorab-Dokumentation und bereinigter Endveröffentlichung.",
        leadEn: "Clear three-stage release governance: separating active raw documentation from reconciled final publication.",
        contentDe: [
          "Aus dem Zusammenspiel von laufender Auditierung, Vorab-Transparenz und der März-2027-Großsimulation ergibt sich ein verbindlicher dreiphasiger Fahrplan:",
          "Phase 1 (Juni 2026 – Februar 2027): Laufende Festhaltung & volle Rohdaten-Transparenz. Monatliche Haupt-Audits am lunaren Apogäum, Sicherung der Ephemeriden und vollständige Offenlegung aller Zwischenstände, Rohdaten und Revisionsauflagen.",
          "Phase 2 (März 2027, Stichtag 15.03.2027): Orbit-Großsimulation & Konsolidierung. Vollständiger Abgleich der offenen Rohdaten mit den 10-Knoten-Trajektorien im T_Nenn-Takt bis 2036 Q4 und Bereinigung aller Revisionsauflagen.",
          "Phase 3 (ab März 2027 bis 2036 Q4): Bereinigte Modellveröffentlichung. Publikation der finalen, fehlerfreien Modellfassung im regulären 43-Quartals-Register bei dauerhafter Archivierung des vorangegangenen Transparenz-Pfades als Replikationsnachweis.",
          "Diese Trennung schützt die finale Modellpublikation vor verunreinigten Rohdaten und gewährleistet zugleich jene vollständige Transparenz, die erst durch das offene Zeigen aller Daten einschließlich ihrer Fehler entsteht."
        ],
        contentEn: [
          "The synergy of ongoing audits, total transparency, and the March 2027 Grand Simulation dictates a binding three-phase roadmap:",
          "Phase 1 (June 2026 – February 2027): Ongoing Recording & Full Raw Data Transparency. Monthly audits at lunar apogee, ephemeris archival, and unreserved disclosure of all raw data and open revisions.",
          "Phase 2 (March 2027, Key Date 15 March 2027): Grand Orbit Simulation & Consolidation. Full reconciliation of raw records with 10-node trajectories in T_Nenn cadence through 2036 Q4 and resolution of all revision mandates.",
          "Phase 3 (From March 2027 through 2036 Q4): Reconciled Model Publication. Release of the final, pristine model version within the 43-quarter ledger, with permanent archival of the preceding transparency path as replication evidence.",
          "This separation shields the final publication from raw artifacts while providing the uncompromised transparency that only comes from exposing all intermediate stages including their errors."
        ]
      }
    ]
  }
];
